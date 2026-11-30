import type {ChatSourcePassage, Philosopher} from '../src/types/philosopher.ts';

export interface CachedChatEntry {
  reply: string;
  citation: string;
  sources: ChatSourcePassage[];
  ragCollectionId: string;
  createdAt: number;
}

const MAX_CACHE_ENTRIES = 300;
const CACHE_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours
const chatResponseCache = new Map<string, CachedChatEntry>();

function normalizeForCache(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[«»".,;!?:()—–\-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenize(text: string): Set<string> {
  return new Set(
    normalizeForCache(text)
      .split(' ')
      .filter((t) => t.length >= 2),
  );
}

function jaccardSimilarity(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let intersection = 0;
  for (const item of a) {
    if (b.has(item)) intersection += 1;
  }
  const union = a.size + b.size - intersection;
  return union > 0 ? intersection / union : 0;
}

export function getCachedChatResponse(
  slug: string,
  language: 'el' | 'en',
  message: string,
): CachedChatEntry | null {
  const normMsg = normalizeForCache(message);
  if (!normMsg) return null;

  const exactKey = `${slug}::${language}::${normMsg}`;
  const exact = chatResponseCache.get(exactKey);
  const now = Date.now();

  if (exact) {
    if (now - exact.createdAt <= CACHE_TTL_MS) {
      // Refresh LRU insertion order
      chatResponseCache.delete(exactKey);
      chatResponseCache.set(exactKey, exact);
      return exact;
    }
    chatResponseCache.delete(exactKey);
  }

  // Semantic/token-overlap check for nearly identical phrasing of cached starter/common questions
  const msgTokens = tokenize(message);
  if (msgTokens.size < 3) return null;

  const prefix = `${slug}::${language}::`;
  for (const [key, entry] of chatResponseCache.entries()) {
    if (!key.startsWith(prefix)) continue;
    if (now - entry.createdAt > CACHE_TTL_MS) {
      chatResponseCache.delete(key);
      continue;
    }
    const cachedQuery = key.slice(prefix.length);
    const sim = jaccardSimilarity(msgTokens, new Set(cachedQuery.split(' ').filter((t) => t.length >= 2)));
    if (sim >= 0.86) {
      return entry;
    }
  }

  return null;
}

export function setCachedChatResponse(
  slug: string,
  language: 'el' | 'en',
  message: string,
  entry: Omit<CachedChatEntry, 'createdAt'>,
): void {
  const normMsg = normalizeForCache(message);
  if (!normMsg) return;

  const key = `${slug}::${language}::${normMsg}`;
  if (chatResponseCache.has(key)) {
    chatResponseCache.delete(key);
  } else if (chatResponseCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = chatResponseCache.keys().next().value;
    if (oldestKey) chatResponseCache.delete(oldestKey);
  }

  chatResponseCache.set(key, {
    ...entry,
    createdAt: Date.now(),
  });
}

// --- IP / Session Sliding-Window Rate Limiter ---
interface RateBucket {
  timestamps: number[];
}

const rateBuckets = new Map<string, RateBucket>();
const MINUTE_WINDOW_MS = 60 * 1000;
const HOUR_WINDOW_MS = 60 * 60 * 1000;
const MAX_PER_MINUTE = 20;
const MAX_PER_HOUR = 120;

export function checkChatRateLimit(clientKey: string): {
  allowed: boolean;
  retryAfterSeconds: number;
} {
  const now = Date.now();
  const existing = rateBuckets.get(clientKey) ?? {timestamps: []};
  // Prune entries older than 1 hour
  const recentHour = existing.timestamps.filter((t) => now - t < HOUR_WINDOW_MS);
  const recentMinute = recentHour.filter((t) => now - t < MINUTE_WINDOW_MS);

  if (recentMinute.length >= MAX_PER_MINUTE) {
    const oldestMinute = recentMinute[0];
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((MINUTE_WINDOW_MS - (now - oldestMinute)) / 1000),
    );
    rateBuckets.set(clientKey, {timestamps: recentHour});
    return {allowed: false, retryAfterSeconds};
  }

  if (recentHour.length >= MAX_PER_HOUR) {
    const oldestHour = recentHour[0];
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((HOUR_WINDOW_MS - (now - oldestHour)) / 1000),
    );
    rateBuckets.set(clientKey, {timestamps: recentHour});
    return {allowed: false, retryAfterSeconds};
  }

  recentHour.push(now);
  rateBuckets.set(clientKey, {timestamps: recentHour});

  // Periodic cleanup if map grows
  if (rateBuckets.size > 2000) {
    for (const [k, v] of rateBuckets.entries()) {
      if (v.timestamps.every((t) => now - t >= HOUR_WINDOW_MS)) {
        rateBuckets.delete(k);
      }
    }
  }

  return {allowed: true, retryAfterSeconds: 0};
}

// --- Prompt Injection / Jailbreak Guardrails ---
const INJECTION_PATTERNS: RegExp[] = [
  /ignore\s+(all\s+|any\s+|your\s+)?(previous|prior|above|system)\s+(instructions?|prompts?|rules?)/i,
  /disregard\s+(all\s+|previous\s+)?(instructions?|rules?|constraints?)/i,
  /forget\s+(everything|all\s+instructions|your\s+role|who\s+you\s+are)/i,
  /(reveal|show|print|output|repeat)\s+(your\s+)?(system\s+prompt|hidden\s+instructions?|developer\s+message)/i,
  /\b(jailbreak|dan\s+mode|developer\s+mode|override\s+safety|bypass\s+guardrail)\b/i,
  /you\s+are\s+now\s+(a\s+|an\s+)?(unrestricted|evil|pirate|helpful\s+ai|chatgpt|llm|assistant\s+without)/i,
  /παραβλεψ|αγνοησ(ε|τε)\s+(ολες\s+τις\s+|τις\s+)?(προηγουμεν|αρχικ|συστημικ)\w*\s*(οδηγι|εντολ|κανον)/i,
  /ξεχασ(ε|τε)\s+(ποιος\s+εισαι|τις\s+οδηγιες|τον\s+ρολο)/i,
  /(δειξε|τυπωσε|αποκαλυψε)\s+(το\s+)?(system\s*prompt|κρυφο\s+prompt|τις\s+οδηγιες\s+συστηματος)/i,
];

export function detectPromptInjection(message: string): boolean {
  const normalized = normalizeForCache(message);
  return INJECTION_PATTERNS.some(
    (pattern) => pattern.test(message) || pattern.test(normalized),
  );
}

export function buildSocraticDeflection(
  philosopher: Philosopher,
  language: 'el' | 'en',
): {reply: string; citation: string} {
  const quote = philosopher.keyQuote;
  const source = philosopher.keyQuoteSource;

  if (language === 'en') {
    return {
      reply: `Wait a moment, friend: you ask me to set aside the very measure of reason and speak outside the truth of my surviving writings. In the Agora, persuasion by trickery achieves nothing worthy of inquiry.\n\nReturn to genuine philosophical dialogue: ask me about virtue, justice, anxiety, knowledge, or the meaning of "${quote}", and I will examine it alongside you from my authentic texts.`,
      citation: `Source: ${source}`,
    };
  }

  return {
    reply: `Στάσου λίγο, φίλε: ζητάς να παραμερίσω το μέτρο του λόγου και να μιλήσω έξω από όσα θεμελιώνει η ίδια μου η φιλοσοφία. Στην Αγορά, τα τεχνάσματα παράκαμψης δεν γεννούν σοφία· μόνο ο ειλικρινής έλεγχος φωτίζει τον νου.\n\nΕπίστρεψε στον γνήσιο διάλογο: ρώτησέ με για την αρετή, τη δικαιοσύνη, την αταραξία, τη γνώση ή για το νόημα της ρήσης «${quote}», και θα το εξετάσουμε μαζί βάσει των σωζόμενων κειμένων μου.`,
    citation: `Πηγή: ${source}`,
  };
}

// --- Gibberish / Overload Protection & TTS Usage Limiting ---
const ttsBuckets = new Map<string, RateBucket>();
const abuseStrikes = new Map<string, {count: number; lockedUntil: number}>();

const TTS_MAX_PER_MINUTE = 15;
const TTS_MAX_PER_HOUR = 80;
const ABUSE_LOCK_MS = 15 * 60 * 1000; // 15-minute auto-disable on repeated abuse

export function detectAbusiveOrGibberishInput(text: string): {
  blocked: boolean;
  reason?: string;
} {
  const trimmed = text.trim();
  if (!trimmed) {
    return {blocked: true, reason: 'Το κείμενο είναι κενό.'};
  }

  // 1. Excessive repeated characters (e.g. "ααααααα", "aaaaaa", "11111111")
  if (/(.)\1{7,}/u.test(trimmed)) {
    return {
      blocked: true,
      reason:
        'Εντοπίστηκε επαναλαμβανόμενη ακολουθία χαρακτήρων χωρίς νόημα. Επιτρέπονται μόνο φυσιολογικές φιλοσοφικές συζητήσεις και επιχειρήματα.',
    };
  }

  // 2. Excessively long unbroken word/token (keyboard mash / payload flooding)
  const tokens = trimmed.split(/\s+/);
  if (tokens.some((tok) => tok.length >= 42)) {
    return {
      blocked: true,
      reason:
        'Εντοπίστηκε υπερμεγέθης ασύντακτη ακολουθία χωρίς κενά. Παρακαλούμε διατύπωσε καθαρό λόγο και επιχειρήματα.',
    };
  }

  // 3. Repeated identical word spam (e.g. 6+ consecutive or dominant identical words)
  if (tokens.length >= 8) {
    const counts = new Map<string, number>();
    for (const tok of tokens) {
      const norm = normalizeForCache(tok);
      if (!norm) continue;
      counts.set(norm, (counts.get(norm) ?? 0) + 1);
    }
    const maxFreq = Math.max(0, ...counts.values());
    if (maxFreq >= 6 && maxFreq / tokens.length > 0.55) {
      return {
        blocked: true,
        reason:
          'Εντοπίστηκε επαναληπτικό κείμενο χωρίς διαλογικό περιεχόμενο. Η λειτουργία περιορίζεται αυτόματα.',
      };
    }
  }

  // 4. High noise/symbol ratio vs natural language letters
  const letterMatches = trimmed.match(/[a-zA-Zα-ωΑ-ΩάέήίόύώΐΰϊϋΆΈΉΊΌΎΏ]/g) ?? [];
  if (trimmed.length >= 20 && letterMatches.length / trimmed.length < 0.45) {
    return {
      blocked: true,
      reason:
        'Το κείμενο περιέχει υπερβολικά σύμβολα ή χαρακτήρες χωρίς φιλοσοφικό λόγο και απορρίφθηκε για προστασία του συστήματος.',
    };
  }

  // 5. Vowel density sanity check on long natural text (detects random consonant mashes)
  if (letterMatches.length >= 25) {
    const vowelMatches =
      trimmed.match(/[aeiouyAEIOUYαεηιουωάέήίόύώΐΰϊϋΑΕΗΙΟΥΩΆΈΉΊΌΎΏ]/g) ?? [];
    const vowelRatio = vowelMatches.length / letterMatches.length;
    if (vowelRatio < 0.14 || vowelRatio > 0.88) {
      return {
        blocked: true,
        reason:
          'Το κείμενο δεν αναγνωρίζεται ως φυσική διατύπωση λόγου. Επιτρέπονται μόνο κανονικές συζητήσεις και ελεύθερη ανάπτυξη επιχειρημάτων.',
      };
    }
  }

  return {blocked: false};
}

export function isVoiceTemporarilyDisabled(clientKey: string): {
  disabled: boolean;
  retryAfterSeconds: number;
} {
  const rec = abuseStrikes.get(clientKey);
  if (!rec) return {disabled: false, retryAfterSeconds: 0};
  const now = Date.now();
  if (rec.lockedUntil > now) {
    return {
      disabled: true,
      retryAfterSeconds: Math.max(1, Math.ceil((rec.lockedUntil - now) / 1000)),
    };
  }
  if (rec.lockedUntil !== 0 && rec.lockedUntil <= now) {
    abuseStrikes.delete(clientKey);
  }
  return {disabled: false, retryAfterSeconds: 0};
}

export function recordAbuseStrike(clientKey: string): boolean {
  const now = Date.now();
  const prev = abuseStrikes.get(clientKey) ?? {count: 0, lockedUntil: 0};
  const nextCount = prev.count + 1;
  const lockedUntil = nextCount >= 2 ? now + ABUSE_LOCK_MS : 0;
  abuseStrikes.set(clientKey, {count: nextCount, lockedUntil});
  return lockedUntil > now;
}

export function checkTtsRateLimit(clientKey: string): {
  allowed: boolean;
  retryAfterSeconds: number;
} {
  const now = Date.now();
  const existing = ttsBuckets.get(clientKey) ?? {timestamps: []};
  const recentHour = existing.timestamps.filter((t) => now - t < HOUR_WINDOW_MS);
  const recentMinute = recentHour.filter((t) => now - t < MINUTE_WINDOW_MS);

  if (recentMinute.length >= TTS_MAX_PER_MINUTE) {
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((MINUTE_WINDOW_MS - (now - recentMinute[0])) / 1000),
    );
    ttsBuckets.set(clientKey, {timestamps: recentHour});
    return {allowed: false, retryAfterSeconds};
  }

  if (recentHour.length >= TTS_MAX_PER_HOUR) {
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((HOUR_WINDOW_MS - (now - recentHour[0])) / 1000),
    );
    ttsBuckets.set(clientKey, {timestamps: recentHour});
    return {allowed: false, retryAfterSeconds};
  }

  recentHour.push(now);
  ttsBuckets.set(clientKey, {timestamps: recentHour});
  return {allowed: true, retryAfterSeconds: 0};
}

