import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Compass,
  Download,
  Eye,
  Feather,
  Flame,
  GitBranch,
  Landmark,
  Loader2,
  LogIn,
  MessageCircle,
  Pause,
  Play,
  Plus,
  Scale,
  ScrollText,
  Send,
  ShieldAlert,
  Sparkles,
  Square,
  Trash2,
  Users,
  Volume2,
} from 'lucide-react';
import {Fragment, useEffect, useMemo, useRef, useState, type ReactNode} from 'react';
import {PHILOSOPHERS, getPhilosopherBySlug} from '../data/philosophers';
import {useAuth} from '../lib/auth';
import type {Philosopher} from '../types/philosopher';
import {SymposiumExplainerModal} from './SymposiumExplainerModal';

interface SymposiumViewProps {
  onNavigateHome: () => void;
  onNavigateSettings: () => void;
  onSelectPhilosopher: (slug: string) => void;
}

type TemplateCategory =
  | 'all'
  | 'ethics'
  | 'cosmos'
  | 'polis'
  | 'stoa_ataraxia'
  | 'epistemology';

interface SymposiumTemplate {
  id: string;
  category: Exclude<TemplateCategory, 'all'>;
  categoryLabel: string;
  title: string;
  topic: string;
  slugs: string[];
  description: string;
}

interface SymposiumSpeech {
  slug: string;
  philosopherName: string;
  speech: string;
  citation: string;
}

interface SymposiumRound {
  id: string;
  topic: string;
  symposiumTitle: string;
  moderatorNote: string;
  speeches: SymposiumSpeech[];
}

const TEMPLATE_CATEGORIES: Array<{id: TemplateCategory; label: string}> = [
  {id: 'all', label: 'Όλα τα Πρότυπα (12)'},
  {id: 'ethics', label: 'Ηθική & Ευδαιμονία'},
  {id: 'cosmos', label: 'Φύση & Κόσμος'},
  {id: 'polis', label: 'Πόλις & Ρητορική'},
  {id: 'stoa_ataraxia', label: 'Στοά & Αταραξία'},
  {id: 'epistemology', label: 'Γνώση & Ψυχή'},
];

const SYMPOSIUM_TEMPLATES: SymposiumTemplate[] = [
  {
    id: 'eudaimonia-3',
    category: 'ethics',
    categoryLabel: 'Ηθική & Ευδαιμονία',
    title: 'Τρίπτυχο Ευδαιμονίας (3 Φιλόσοφοι)',
    topic:
      'Τι συνιστά την αληθινή ευδαιμονία του ανθρώπου και ποιος είναι ο ρόλος της αρετής απέναντι στην ηδονή;',
    slugs: ['sokratis', 'aristotelis', 'epikouros'],
    description:
      'Σωκράτης, Αριστοτέλης και Επίκουρος σε πυκνή σύγκριση αρετής, μεσότητας και αταραξίας.',
  },
  {
    id: 'virtue-character-6',
    category: 'ethics',
    categoryLabel: 'Ηθική & Ευδαιμονία',
    title: 'Αρετή, Έξις & Αυτογνωσία (6 Φιλόσοφοι)',
    topic:
      'Διδάσκεται η αρετή ή διαμορφώνεται μέσα από την άσκηση, το μέτρο και τη φιλοσοφική εξέταση του βίου;',
    slugs: [
      'sokratis',
      'platon',
      'aristotelis',
      'epikouros',
      'epiktitos',
      'mousonios-roufos',
    ],
    description:
      'Έξι ηθικοί στοχαστές από την Ακαδημία, το Λύκειο, τον Κήπο και τη Ρωμαϊκή Στοά.',
  },
  {
    id: 'presocratic-triad-3',
    category: 'cosmos',
    categoryLabel: 'Φύση & Κόσμος',
    title: 'Αρχή, Ροή & Όν (3 Φιλόσοφοι)',
    topic:
      'Βρίσκεται η αλήθεια της φύσης στη διαρκή μεταβολή ή στην ακίνητη ενότητα του Όντος;',
    slugs: ['thalis', 'irakleitos', 'parmenidis'],
    description:
      'Η θεμελιώδης προσωκρατική αντιπαράθεση Μιλήτου, Εφέσου και Ελέας.',
  },
  {
    id: 'presocratic-cosmos-6',
    category: 'cosmos',
    categoryLabel: 'Φύση & Κόσμος',
    title: 'Περί Φύσεως & Αρχής του Κόσμου (6 Φιλόσοφοι)',
    topic:
      'Ποια είναι η βαθύτερη αρχή της φύσης — τα στοιχεία, τα άτομα, ο Λόγος ή το Άπειρον;',
    slugs: [
      'thalis',
      'anaximandros',
      'irakleitos',
      'parmenidis',
      'empedoklis',
      'dimokritos',
    ],
    description:
      'Έξι Προσωκρατικοί (Μίλητος, Έφεσος, Ελέα, Ακράγαντας, Άβδηρα) σε διάλογο κοσμολογίας.',
  },
  {
    id: 'ionia-elea-cosmos-9',
    category: 'cosmos',
    categoryLabel: 'Φύση & Κόσμος',
    title: 'Πανόραμα Προσωκρατικής Κοσμολογίας (9 Φιλόσοφοι)',
    topic:
      'Πώς γεννιέται η τάξη του κόσμου από το Άπειρον, τον Νου, τη Φιλότητα και τα Άτομα;',
    slugs: [
      'thalis',
      'anaximandros',
      'anaximenis',
      'xenofanis',
      'irakleitos',
      'parmenidis',
      'empedoklis',
      'anaxagoras',
      'dimokritos',
    ],
    description:
      'Εννέα κορυφαίοι φυσικοί φιλόσοφοι της αρχαιότητας σε κοινή κοσμολογική σύνοδο.',
  },
  {
    id: 'polis-rhetoric-3',
    category: 'polis',
    categoryLabel: 'Πόλις & Ρητορική',
    title: 'Μέτρο Ανθρώπου & Δικαιοσύνη (3 Φιλόσοφοι)',
    topic:
      'Είναι ο άνθρωπος «πάντων χρημάτων μέτρον» ή υπάρχει αντικειμενικό Αγαθό στην Πολιτεία;',
    slugs: ['protagoras', 'sokratis', 'platon'],
    description:
      'Ο σοφιστικός σχετικισμός του Πρωταγόρα απέναντι στον σωκρατικό και πλατωνικό έλεγχο.',
  },
  {
    id: 'polis-justice-6',
    category: 'polis',
    categoryLabel: 'Πόλις & Ρητορική',
    title: 'Δικαιοσύνη, Πόλις & Πειθώ (6 Φιλόσοφοι)',
    topic:
      'Βασίζεται η δικαιοσύνη στη φύση, στον νόμο της πόλης ή στην πειθώ του λόγου;',
    slugs: [
      'protagoras',
      'gorgias',
      'sokratis',
      'platon',
      'aristotelis',
      'ploutarchos',
    ],
    description:
      'Σοφιστές και Κλασικοί στοχαστές αναμετρώνται γύρω από τη ρητορική, τον νόμο και το κοινό αγαθό.',
  },
  {
    id: 'stoic-compass-3',
    category: 'stoa_ataraxia',
    categoryLabel: 'Στοά & Αταραξία',
    title: 'Εφ’ ημίν & Εσωτερική Ελευθερία (3 Φιλόσοφοι)',
    topic:
      'Πώς μπορεί ο άνθρωπος να παραμείνει ελεύθερος και γαλήνιος εν μέσω εξωτερικών ανατροπών;',
    slugs: ['epiktitos', 'markos-avrilios', 'diogenis-kynikos'],
    description:
      'Επίκτητος, Μάρκος Αυρήλιος και Διογένης ο Κυνικός για την αυτάρκεια και την εσωτερική ακρόπολη.',
  },
  {
    id: 'stoa-garden-6',
    category: 'stoa_ataraxia',
    categoryLabel: 'Στοά & Αταραξία',
    title: 'Στοά εναντίον Κήπου (6 Φιλόσοφοι)',
    topic:
      'Οφείλει ο σοφός να συμμετέχει στα κοινά και την πρόνοια ή να καλλιεργεί την ηρεμία στον Κήπο;',
    slugs: [
      'zenon-kitieus',
      'chrysippos',
      'epikouros',
      'filodimos',
      'epiktitos',
      'ieroklis-stoikos',
    ],
    description:
      'Οι μεγάλοι εκπρόσωποι της Στοάς και του Επικούρειου Κήπου σε αντιπαράθεση ηθικής πράξης.',
  },
  {
    id: 'epistemology-6',
    category: 'epistemology',
    categoryLabel: 'Γνώση & Ψυχή',
    title: 'Όρια Γνώσης, Εποχή & Νους (6 Φιλόσοφοι)',
    topic:
      'Πού σταματούν οι αισθήσεις και πώς διακρίνεται η αληθής επιστήμη από τη δόξα και την αμφιβολία;',
    slugs: [
      'parmenidis',
      'sokratis',
      'platon',
      'aristotelis',
      'pyrrhon',
      'plotinos',
    ],
    description:
      'Ελεατική αλήθεια, Ιδέες, λογική απόδειξη, σκεπτική εποχή και νεοπλατωνική θέαση.',
  },
  {
    id: 'grand-schools-9',
    category: 'epistemology',
    categoryLabel: 'Γνώση & Ψυχή',
    title: 'Το Μεγάλο Συμπόσιο των Σχολών (9 Φιλόσοφοι)',
    topic:
      'Μπορεί ο ανθρώπινος νους να φτάσει στη βέβαιη αλήθεια ή οφείλει διαρκή έλεγχο και εσωτερική κάθαρση;',
    slugs: [
      'irakleitos',
      'pythagoras',
      'parmenidis',
      'sokratis',
      'platon',
      'aristotelis',
      'pyrrhon',
      'plotinos',
      'ypatia',
    ],
    description:
      'Εννέα κορυφαίες μορφές από την Ιωνία έως τη Νεοπλατωνική Αλεξάνδρεια.',
  },
  {
    id: 'full-academy-10',
    category: 'epistemology',
    categoryLabel: 'Γνώση & Ψυχή',
    title: 'Πλήρης Ακαδημία Δέκα Στοχαστών (10 Φιλόσοφοι)',
    topic:
      'Ποιος είναι ο ύψιστος σκοπός της φιλοσοφίας: η γνώση του κόσμου, η κάθαρση της ψυχής ή η τέχνη του βίου;',
    slugs: [
      'thalis',
      'irakleitos',
      'sokratis',
      'platon',
      'aristotelis',
      'epikouros',
      'zenon-kitieus',
      'sextos-empeirikos',
      'plotinos',
      'ypatia',
    ],
    description:
      'Δέκα φιλόσοφοι όλων των εποχών στην ανώτατη ολομέλεια της Ψηφιακής Αγοράς.',
  },
];

const QUICK_TOPICS = [
  'Τι είναι πραγματικά η ευδαιμονία και πώς κατακτάται στη σημερινή εποχή;',
  'Πώς πρέπει να στέκεται ο πολίτης απέναντι στην εξουσία και τον άδικο νόμο;',
  'Υπάρχει αμετάβλητη αλήθεια πέρα από τις αισθήσεις ή όλα ρέουν διαρκώς;',
  'Πώς νικάται ο φόβος του θανάτου, της αβεβαιότητας και της απώλειας;',
];

function renderFormattedText(text: string): ReactNode {
  if (!text) return null;
  const tokens = text.split(/(\*\*[^*\n]+?\*\*|\*[^*\n]+?\*)/g);
  return tokens.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-bold text-[#2B2A25] dark:text-[#ECE6D4]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={idx} className="italic font-serif-slab">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <Fragment key={idx}>{part}</Fragment>;
  });
}

function getSymbolicEmblem(philosopher: Philosopher): {
  icon: typeof Compass;
  label: string;
} {
  const slug = philosopher.slug;
  const school = philosopher.school.toLowerCase();

  if (slug === 'sokratis') return {icon: Flame, label: 'Μαιευτική Φλόγα'};
  if (slug === 'platon' || school.includes('ακαδημ')) {
    return {icon: Landmark, label: 'Ακαδημία'};
  }
  if (slug === 'aristotelis' || school.includes('περίπατ') || school.includes('λύκει')) {
    return {icon: Scale, label: 'Περίπατος & Μεσότης'};
  }
  if (school.includes('στοά') || school.includes('στωικ')) {
    return {icon: Compass, label: 'Στοά & Εφ’ ημίν'};
  }
  if (school.includes('κήπος') || school.includes('επικούρ')) {
    return {icon: Feather, label: 'Κήπος Αταραξίας'};
  }
  if (school.includes('σκεπτικ')) {
    return {icon: Eye, label: 'Σκεπτική Εποχή'};
  }
  if (philosopher.eraPeriod === 'late_antiquity') {
    return {icon: Sparkles, label: 'Νεοπλατωνικό Εν'};
  }
  if (philosopher.eraPeriod === 'presocratic') {
    return {icon: BookOpen, label: 'Αρχή & Φύσις'};
  }
  return {icon: ScrollText, label: 'Κλασικό Τεκμήριο'};
}

function base64WavToObjectUrl(base64: string): string {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const blob = new Blob([bytes], {type: 'audio/wav'});
  return URL.createObjectURL(blob);
}

function normalizeSymposiumError(raw?: string, fallback = 'Δεν κατέστη δυνατή η διεξαγωγή του Συμποσίου.'): string {
  if (!raw || !raw.trim()) return fallback;
  const trimmed = raw.trim();
  const lower = trimmed.toLowerCase();
  if (
    lower.includes('high demand') ||
    lower.includes('unavailable') ||
    lower.includes('"code":503')
  ) {
    return 'Οι διακομιστές AI δέχονται αυτή τη στιγμή αυξημένο φόρτο. Πάτησε «Δοκίμασε ξανά» σε λίγα δευτερόλεπτα.';
  }
  if (lower.includes('resource_exhausted') || lower.includes('"code":429')) {
    return 'Προσωρινό όριο αιτημάτων στην υπηρεσία AI. Περίμενε λίγα δευτερόλεπτα και δοκίμασε ξανά.';
  }
  if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
    return fallback;
  }
  return trimmed;
}

export function SymposiumView({
  onNavigateHome,
  onNavigateSettings,
  onSelectPhilosopher,
}: SymposiumViewProps) {
  const {user, authLoading, signInWithGoogle, getIdToken} = useAuth();

  const [selectedSlugs, setSelectedSlugs] = useState<string[]>([
    'sokratis',
    'aristotelis',
    'epikouros',
  ]);
  const [topic, setTopic] = useState<string>(SYMPOSIUM_TEMPLATES[0].topic);
  const [appliedTemplateTitle, setAppliedTemplateTitle] = useState<string>(
    SYMPOSIUM_TEMPLATES[0].title,
  );
  const [templateCategory, setTemplateCategory] = useState<TemplateCategory>('all');
  const [rounds, setRounds] = useState<SymposiumRound[]>([]);
  const [followUpTopic, setFollowUpTopic] = useState('');
  const [activeSpeakerSlug, setActiveSpeakerSlug] = useState<string | null>(null);
  const [loadingSymposium, setLoadingSymposium] = useState(false);
  const [symposiumError, setSymposiumError] = useState<string | null>(null);
  const [showBuilder, setShowBuilder] = useState(true);
  const [showExplainer, setShowExplainer] = useState(false);

  // Premium TTS Voice Dialogue State
  const [voiceModeEnabled, setVoiceModeEnabled] = useState(false);
  const [voiceAutoDisabledMsg, setVoiceAutoDisabledMsg] = useState<string | null>(null);
  const [speakingKey, setSpeakingKey] = useState<string | null>(null);
  const [loadingAudioKey, setLoadingAudioKey] = useState<string | null>(null);
  const [isPlayingSequence, setIsPlayingSequence] = useState(false);

  const mindmapRef = useRef<HTMLElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCacheRef = useRef<Map<string, string>>(new Map());
  const sequenceCancelRef = useRef<boolean>(false);

  const stopAllAudio = () => {
    sequenceCancelRef.current = true;
    setIsPlayingSequence(false);
    setSpeakingKey(null);
    setLoadingAudioKey(null);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current = null;
    }
  };

  useEffect(() => {
    const cache = audioCacheRef.current;
    return () => {
      stopAllAudio();
      for (const url of cache.values()) {
        URL.revokeObjectURL(url);
      }
      cache.clear();
    };
  }, []);

  const sortedPhilosophers = useMemo(
    () => [...PHILOSOPHERS].sort((a, b) => a.name.localeCompare(b.name, 'el')),
    [],
  );

  const invitedPhilosophers = useMemo(
    () =>
      selectedSlugs
        .map((s) => getPhilosopherBySlug(s))
        .filter((p): p is Philosopher => Boolean(p)),
    [selectedSlugs],
  );

  const filteredTemplates = useMemo(() => {
    if (templateCategory === 'all') return SYMPOSIUM_TEMPLATES;
    return SYMPOSIUM_TEMPLATES.filter((tpl) => tpl.category === templateCategory);
  }, [templateCategory]);

  const handleSetCount = (targetCount: number) => {
    const clamped = Math.min(10, Math.max(2, targetCount));
    setAppliedTemplateTitle(`Προσαρμοσμένη σύνθεση (${clamped} φιλόσοφοι)`);
    setSelectedSlugs((prev) => {
      if (prev.length === clamped) return prev;
      if (prev.length > clamped) return prev.slice(0, clamped);
      const next = [...prev];
      const preferredOrder = [
        'sokratis',
        'platon',
        'aristotelis',
        'epikouros',
        'epiktitos',
        'irakleitos',
        'parmenidis',
        'markos-avrilios',
        'plotinos',
        'ypatia',
        ...PHILOSOPHERS.map((p) => p.slug),
      ];
      for (const candidate of preferredOrder) {
        if (next.length >= clamped) break;
        if (!next.includes(candidate)) {
          next.push(candidate);
        }
      }
      return next;
    });
  };

  const handleChangeSeat = (seatIdx: number, nextSlug: string) => {
    setAppliedTemplateTitle('Χειροκίνητη σύνθεση Mindmap');
    setSelectedSlugs((prev) => {
      const existingIdx = prev.indexOf(nextSlug);
      const next = [...prev];
      if (existingIdx !== -1 && existingIdx !== seatIdx) {
        next[existingIdx] = next[seatIdx];
      }
      next[seatIdx] = nextSlug;
      return next;
    });
  };

  const handleAddSeat = () => {
    if (selectedSlugs.length >= 10) return;
    handleSetCount(selectedSlugs.length + 1);
  };

  const handleRemoveSeat = (seatIdx: number) => {
    if (selectedSlugs.length <= 2) return;
    setAppliedTemplateTitle('Χειροκίνητη σύνθεση Mindmap');
    setSelectedSlugs((prev) => prev.filter((_, i) => i !== seatIdx));
  };

  const handleApplyTemplate = (tpl: SymposiumTemplate) => {
    stopAllAudio();
    setSelectedSlugs(tpl.slugs);
    setTopic(tpl.topic);
    setAppliedTemplateTitle(tpl.title);
    setRounds([]);
    setSymposiumError(null);
    setShowBuilder(true);
    setTimeout(() => {
      mindmapRef.current?.scrollIntoView({behavior: 'smooth', block: 'start'});
    }, 60);
  };

  const fetchAndCacheSpeechAudio = async (
    speechKey: string,
    slug: string,
    text: string,
  ): Promise<string | null> => {
    const cached = audioCacheRef.current.get(speechKey);
    if (cached) return cached;

    const token = await getIdToken();
    if (!token) {
      setVoiceAutoDisabledMsg('Απαιτείται ενεργός λογαριασμός μέλους για ηχητική απόδοση.');
      return null;
    }

    setLoadingAudioKey(speechKey);
    try {
      const resp = await fetch('/api/symposium/tts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({slug, text}),
      });

      const data = (await resp.json()) as {
        audioBase64?: string;
        error?: string;
        autoDisabled?: boolean;
      };

      if (!resp.ok || !data.audioBase64) {
        const msg = normalizeSymposiumError(
          data.error,
          'Δεν κατέστη δυνατή η παραγωγή ήχου TTS.',
        );
        if (data.autoDisabled) {
          setVoiceModeEnabled(false);
        }
        setVoiceAutoDisabledMsg(msg);
        return null;
      }

      const objectUrl = base64WavToObjectUrl(data.audioBase64);
      audioCacheRef.current.set(speechKey, objectUrl);
      return objectUrl;
    } catch {
      setVoiceAutoDisabledMsg('Πρόβλημα δικτύου κατά τη φωνητική σύνθεση TTS.');
      return null;
    } finally {
      setLoadingAudioKey((prev) => (prev === speechKey ? null : prev));
    }
  };

  const playAudioUrl = (speechKey: string, slug: string, url: string): Promise<boolean> => {
    return new Promise((resolve) => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      const audio = new Audio(url);
      audioRef.current = audio;
      setSpeakingKey(speechKey);
      setActiveSpeakerSlug(slug);
      document
        .getElementById(`symposium-bubble-${slug}`)
        ?.scrollIntoView({behavior: 'smooth', block: 'nearest'});

      audio.onended = () => {
        setSpeakingKey((prev) => (prev === speechKey ? null : prev));
        if (audioRef.current === audio) audioRef.current = null;
        resolve(true);
      };
      audio.onerror = () => {
        setSpeakingKey((prev) => (prev === speechKey ? null : prev));
        if (audioRef.current === audio) audioRef.current = null;
        resolve(false);
      };
      void audio.play().catch(() => {
        setSpeakingKey((prev) => (prev === speechKey ? null : prev));
        if (audioRef.current === audio) audioRef.current = null;
        resolve(false);
      });
    });
  };

  const handleToggleSingleSpeech = async (roundId: string, entry: SymposiumSpeech) => {
    const speechKey = `${roundId}::${entry.slug}`;
    if (speakingKey === speechKey) {
      stopAllAudio();
      return;
    }
    stopAllAudio();
    setVoiceAutoDisabledMsg(null);
    const url = await fetchAndCacheSpeechAudio(speechKey, entry.slug, entry.speech);
    if (!url) return;
    await playAudioUrl(speechKey, entry.slug, url);
  };

  const playRoundSequentially = async (round: SymposiumRound) => {
    stopAllAudio();
    sequenceCancelRef.current = false;
    setIsPlayingSequence(true);
    setVoiceAutoDisabledMsg(null);

    for (const entry of round.speeches) {
      if (sequenceCancelRef.current) break;
      const speechKey = `${round.id}::${entry.slug}`;
      const url = await fetchAndCacheSpeechAudio(speechKey, entry.slug, entry.speech);
      if (sequenceCancelRef.current || !url) break;
      const completed = await playAudioUrl(speechKey, entry.slug, url);
      if (!completed || sequenceCancelRef.current) break;
    }

    setIsPlayingSequence(false);
    setSpeakingKey(null);
  };

  const runSymposiumRound = async (promptText: string, isFollowUp = false) => {
    const cleanPrompt = promptText.trim();
    if (!cleanPrompt || loadingSymposium) return;

    stopAllAudio();
    setSymposiumError(null);
    setVoiceAutoDisabledMsg(null);
    setLoadingSymposium(true);
    try {
      const token = await getIdToken();
      if (!token) {
        setSymposiumError(
          'Απαιτείται ενεργός λογαριασμός μέλους για τη διεξαγωγή του Ψηφιακού Συμποσίου.',
        );
        return;
      }

      const lastRound = rounds[rounds.length - 1];
      const previousRoundSummary =
        isFollowUp && lastRound
          ? `Θέμα: ${lastRound.topic}\n${lastRound.speeches
              .map((s) => `${s.philosopherName}: ${s.speech.slice(0, 220)}`)
              .join('\n')}`
          : undefined;

      const resp = await fetch('/api/symposium', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          slugs: selectedSlugs,
          topic: cleanPrompt,
          previousRoundSummary,
        }),
      });

      const data = (await resp.json()) as {
        error?: string;
        autoDisabled?: boolean;
        symposiumTitle?: string;
        moderatorNote?: string;
        speeches?: SymposiumSpeech[];
      };

      if (!resp.ok || !data.speeches) {
        const cleanErr = normalizeSymposiumError(data.error);
        if (data.autoDisabled) {
          setVoiceModeEnabled(false);
          setVoiceAutoDisabledMsg(
            cleanErr || 'Η φωνητική λειτουργία απενεργοποιήθηκε αυτόματα λόγω περιορισμού χρήσης.',
          );
        }
        setSymposiumError(cleanErr);
        return;
      }

      const nextRound: SymposiumRound = {
        id: `round-${Date.now()}`,
        topic: cleanPrompt,
        symposiumTitle: data.symposiumTitle || `Συμπόσιο: ${cleanPrompt}`,
        moderatorNote: data.moderatorNote || '',
        speeches: data.speeches,
      };

      setRounds((prev) => (isFollowUp ? [...prev, nextRound] : [nextRound]));
      setActiveSpeakerSlug(data.speeches[0]?.slug ?? null);
      if (isFollowUp) {
        setFollowUpTopic('');
      } else {
        setShowBuilder(false);
      }

      if (voiceModeEnabled) {
        void playRoundSequentially(nextRound);
      }
    } catch {
      setSymposiumError('Πρόβλημα σύνδεσης κατά το κάλεσμα του Ψηφιακού Συμποσίου.');
    } finally {
      setLoadingSymposium(false);
    }
  };

  const handleDownloadTranscript = () => {
    if (rounds.length === 0) return;
    const text = rounds
      .map((round, rIdx) => {
        const header = `=== ΓΥΡΟΣ ${rIdx + 1}: ${round.symposiumTitle} ===\nΘέμα: ${round.topic}\n${round.moderatorNote}\n`;
        const body = round.speeches
          .map(
            (s) =>
              `\n[${s.philosopherName}]\n${s.speech.replace(/\*\*/g, '')}\n${s.citation}\n`,
          )
          .join('\n');
        return `${header}${body}`;
      })
      .join('\n\n');

    const blob = new Blob([text], {type: 'text/plain;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'psifiako-symposio-agoras.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  // Member Gate if logged out
  if (!authLoading && !user) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14">
        <div className="rounded-2xl border border-[#8A5A3B]/50 dark:border-[#C59B6D]/50 bg-[#F4EFE2] dark:bg-[#25241F] p-6 sm:p-10 text-center space-y-5">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#8A5A3B]/15 dark:bg-[#C59B6D]/15 text-[#8A5A3B] dark:text-[#C59B6D] flex items-center justify-center">
            <Users className="w-7 h-7" />
          </div>
          <p className="text-xs font-serif-slab font-semibold uppercase tracking-wider text-[#8A5A3B] dark:text-[#C59B6D]">
            Προνόμια Μελών στην Ψηφιακή Αγορά
          </p>
          <h1 className="font-display text-3xl font-extrabold text-[#2B2A25] dark:text-[#ECE6D4]">
            Ψηφιακό Συμπόσιο Φιλοσόφων
          </h1>
          <p className="text-sm sm:text-base text-[#5C5C50] dark:text-[#B5B2A2] max-w-xl mx-auto leading-relaxed">
            Η δημιουργία και το κάλεσμα Ψηφιακού Συμποσίου με 3 έως 10 φιλοσόφους
            επιλογής σου (μέσω mindmap, θεματικών προτύπων και φωνητικής απόδοσης TTS)
            διατίθεται αποκλειστικά με δωρεάν λογαριασμό μέλους.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] rounded-xl bg-[#8A5A3B] hover:bg-[#73492E] text-[#F4EFE2] text-sm font-semibold transition-colors cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>Σύνδεση / Δημιουργία Λογαριασμού με Google</span>
            </button>
            <button
              type="button"
              onClick={() => setShowExplainer(true)}
              className="px-4 py-3 min-h-[44px] rounded-xl border border-[#8A5A3B]/55 text-sm font-semibold text-[#8A5A3B] dark:text-[#C59B6D] cursor-pointer"
            >
              Πώς λειτουργεί
            </button>
            <button
              type="button"
              onClick={onNavigateSettings}
              className="px-4 py-3 min-h-[44px] rounded-xl border border-[#9D9D8C]/60 text-sm font-medium text-[#5C5C50] dark:text-[#B5B2A2] cursor-pointer"
            >
              Ρυθμίσεις
            </button>
          </div>
        </div>

        <SymposiumExplainerModal
          isOpen={showExplainer}
          isMember={false}
          onClose={() => setShowExplainer(false)}
          onLaunchSymposium={() => {}}
          onSignIn={() => void signInWithGoogle()}
        />
      </div>
    );
  }

  // Split seats cleanly into Left Wing & Right Wing for visual Mindmap branches
  const mindmapRows: Array<{
    left?: {philosopher: Philosopher; idx: number};
    right?: {philosopher: Philosopher; idx: number};
  }> = [];
  for (let i = 0; i < invitedPhilosophers.length; i += 2) {
    mindmapRows.push({
      left: {philosopher: invitedPhilosophers[i], idx: i},
      right: invitedPhilosophers[i + 1]
        ? {philosopher: invitedPhilosophers[i + 1], idx: i + 1}
        : undefined,
    });
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#9D9D8C]/40 dark:border-[#6E6E60]/50 pb-6">
        <div className="space-y-1">
          <p className="text-xs font-serif-slab font-semibold tracking-wider uppercase text-[#8A5A3B] dark:text-[#C59B6D]">
            Ψυχαγωγία &amp; Διαλεκτική · Προνόμιο Μελών
          </p>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-[#2B2A25] dark:text-[#ECE6D4]">
            Ψηφιακό Συμπόσιο Φιλοσόφων
          </h1>
          <p className="text-sm text-[#5C5C50] dark:text-[#B5B2A2] max-w-2xl">
            Επίλεξε στον χάρτη mindmap (έως 10) ή φόρτωσε ένα από τα 12 έτοιμα θεματικά
            πρότυπα (3, 6, 9 ή 10 στοχαστών) και άκουσε ή διάβασε τον διάλογό τους βάσει
            των αυθεντικών τους έργων.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowExplainer(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[42px] rounded-xl border border-[#8A5A3B]/55 dark:border-[#C59B6D]/60 text-xs sm:text-sm font-semibold text-[#8A5A3B] dark:text-[#C59B6D] hover:bg-[#8A5A3B]/10 transition-colors cursor-pointer"
          >
            <BookOpen className="w-4 h-4" />
            <span>Οδηγός Συμποσίου</span>
          </button>

          {rounds.length > 0 && (
            <button
              type="button"
              onClick={() => setShowBuilder((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[42px] rounded-xl border border-[#9D9D8C]/60 dark:border-[#6E6E60] bg-[#F4EFE2] dark:bg-[#25241F] text-xs sm:text-sm font-semibold text-[#2B2A25] dark:text-[#ECE6D4] cursor-pointer"
            >
              <GitBranch className="w-4 h-4 text-[#8A5A3B] dark:text-[#C59B6D]" />
              <span>{showBuilder ? 'Απόκρυψη Mindmap' : 'Επεξεργασία Mindmap'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onNavigateHome}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[42px] rounded-xl border border-[#9D9D8C]/55 dark:border-[#6E6E60] text-xs sm:text-sm font-medium text-[#5C5C50] dark:text-[#B5B2A2] hover:text-[#2B2A25] dark:hover:text-[#ECE6D4] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Αρχείο</span>
          </button>
        </div>
      </div>

      {/* Stage 1: Templates + Visual Mindmap Philosopher Builder */}
      {showBuilder && (
        <div className="space-y-8">
          {/* Curated Theme & Count Templates */}
          <section className="rounded-2xl border border-[#9D9D8C]/45 dark:border-[#6E6E60]/55 bg-[#F4EFE2] dark:bg-[#25241F] p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-serif-slab font-bold uppercase tracking-wider text-[#8A5A3B] dark:text-[#C59B6D]">
                  Έτοιμες Προτάσεις &amp; Κατηγορίες Διδασκαλίας
                </p>
                <h2 className="font-display text-xl font-bold text-[#2B2A25] dark:text-[#ECE6D4]">
                  Πρότυπα Συμποσίου ανά Θέμα &amp; Αριθμό (3, 6, 9, 10)
                </h2>
              </div>

              {/* Quick Count Buttons */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs text-[#5C5C50] dark:text-[#B5B2A2] mr-1">
                  Μέγεθος:
                </span>
                {[3, 6, 9, 10].map((count) => (
                  <button
                    key={count}
                    type="button"
                    onClick={() => handleSetCount(count)}
                    className={`px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      selectedSlugs.length === count
                        ? 'bg-[#8A5A3B] dark:bg-[#C59B6D] text-[#F4EFE2] dark:text-[#1B1B18]'
                        : 'border border-[#9D9D8C]/55 dark:border-[#6E6E60] bg-[#ECE6D4] dark:bg-[#1B1B18] text-[#2B2A25] dark:text-[#ECE6D4] hover:border-[#8A5A3B]'
                    }`}
                  >
                    {count}
                  </button>
                ))}
              </div>
            </div>

            {/* Category Tabs */}
            <div className="flex flex-wrap gap-2">
              {TEMPLATE_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setTemplateCategory(cat.id)}
                  className={`px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    templateCategory === cat.id
                      ? 'bg-[#2B2A25] dark:bg-[#ECE6D4] text-[#ECE6D4] dark:text-[#1B1B18]'
                      : 'border border-[#9D9D8C]/45 dark:border-[#6E6E60]/55 text-[#5C5C50] dark:text-[#B5B2A2] hover:text-[#2B2A25] dark:hover:text-[#ECE6D4]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Template Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredTemplates.map((tpl) => {
                const isApplied = appliedTemplateTitle === tpl.title;
                return (
                  <article
                    key={tpl.id}
                    className={`p-4 rounded-xl border flex flex-col justify-between gap-3 transition-colors ${
                      isApplied
                        ? 'border-[#8A5A3B] dark:border-[#C59B6D] bg-[#ECE6D4] dark:bg-[#1B1B18] ring-1 ring-[#8A5A3B]/25'
                        : 'border-[#9D9D8C]/45 dark:border-[#6E6E60]/55 bg-[#ECE6D4]/85 dark:bg-[#1B1B18]/80'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-serif-slab font-bold uppercase tracking-wider text-[#8A5A3B] dark:text-[#C59B6D]">
                          {tpl.categoryLabel}
                        </span>
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded border border-[#8A5A3B]/40 text-[#8A5A3B] dark:text-[#C59B6D]">
                          {tpl.slugs.length} Φιλόσοφοι
                        </span>
                      </div>
                      <h3 className="font-display text-base font-bold text-[#2B2A25] dark:text-[#ECE6D4]">
                        {tpl.title}
                      </h3>
                      <p className="text-xs text-[#5C5C50] dark:text-[#B5B2A2] leading-relaxed">
                        {tpl.description}
                      </p>
                      <p className="text-[11px] text-[#5C5C50] dark:text-[#B5B2A2] pt-1">
                        <strong className="text-[#2B2A25] dark:text-[#ECE6D4]">Σύνθεση:</strong>{' '}
                        {tpl.slugs
                          .map((s) => getPhilosopherBySlug(s)?.name ?? s)
                          .join(', ')}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleApplyTemplate(tpl)}
                      className={`w-full py-2 min-h-[38px] rounded-lg border text-xs font-semibold transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5 ${
                        isApplied
                          ? 'border-[#8A5A3B] bg-[#8A5A3B] text-[#F4EFE2] dark:border-[#C59B6D] dark:bg-[#C59B6D] dark:text-[#1B1B18]'
                          : 'border-[#8A5A3B]/60 dark:border-[#C59B6D]/60 text-[#8A5A3B] dark:text-[#C59B6D] hover:bg-[#8A5A3B] hover:text-[#F4EFE2] dark:hover:bg-[#C59B6D] dark:hover:text-[#1B1B18]'
                      }`}
                    >
                      {isApplied && <CheckCircle2 className="w-3.5 h-3.5" />}
                      <span>Εφαρμογή στον Χάρτη Mindmap</span>
                    </button>
                  </article>
                );
              })}
            </div>
          </section>

          {/* Visual Mindmap Selection & Central Topic Hub */}
          <section
            id="symposium-mindmap-canvas"
            ref={mindmapRef}
            className="scroll-mt-20 rounded-2xl border border-[#8A5A3B]/50 dark:border-[#C59B6D]/55 bg-[#F4EFE2] dark:bg-[#25241F] p-5 sm:p-7 space-y-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-serif-slab font-bold uppercase tracking-wider text-[#8A5A3B] dark:text-[#C59B6D]">
                  Χάρτης Mindmap · {appliedTemplateTitle}
                </p>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#2B2A25] dark:text-[#ECE6D4]">
                  Χάρτης Προσκεκλημένων ({invitedPhilosophers.length} / 10 Έδρες)
                </h2>
              </div>

              {selectedSlugs.length < 10 && (
                <button
                  type="button"
                  onClick={handleAddSeat}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl border border-[#8A5A3B]/60 dark:border-[#C59B6D]/60 bg-[#ECE6D4] dark:bg-[#1B1B18] text-xs font-semibold text-[#8A5A3B] dark:text-[#C59B6D] hover:bg-[#8A5A3B]/10 transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Προσθήκη Φιλοσόφου</span>
                </button>
              )}
            </div>

            {/* Central Mindmap Hub: Symposium Topic */}
            <div className="max-w-3xl mx-auto">
              <div className="p-5 rounded-2xl border-2 border-[#8A5A3B] dark:border-[#C59B6D] bg-[#ECE6D4] dark:bg-[#1B1B18] space-y-3 shadow-sm">
                <label
                  htmlFor="symposium-topic-input"
                  className="block text-xs font-serif-slab font-bold uppercase tracking-wider text-[#8A5A3B] dark:text-[#C59B6D] text-center"
                >
                  Κεντρικός Πυρήνας Mindmap · Θέμα / Ερώτημα Συμποσίου
                </label>
                <textarea
                  id="symposium-topic-input"
                  rows={2}
                  maxLength={500}
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="Γράψε το ερώτημα ή φιλοσοφικό δίλημμα που θέτεις στους καλεσμένους σου..."
                  className="w-full p-3 rounded-xl border border-[#9D9D8C]/60 dark:border-[#6E6E60] bg-[#F4EFE2] dark:bg-[#25241F] text-sm sm:text-base text-[#2B2A25] dark:text-[#ECE6D4] focus:outline-none focus:ring-2 focus:ring-[#8A5A3B] dark:focus:ring-[#C59B6D]"
                />
                <div className="flex flex-wrap gap-2 justify-center">
                  {QUICK_TOPICS.map((qt, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setTopic(qt)}
                      className="text-left px-2.5 py-1.5 rounded-lg border border-[#9D9D8C]/45 dark:border-[#6E6E60]/55 bg-[#F4EFE2] dark:bg-[#25241F] hover:border-[#8A5A3B] text-[11px] text-[#5C5C50] dark:text-[#B5B2A2] hover:text-[#2B2A25] dark:hover:text-[#ECE6D4] transition-colors cursor-pointer"
                    >
                      {qt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Central Vertical Stem from Hub to Mindmap Spine */}
              <div className="flex flex-col items-center" aria-hidden="true">
                <div className="w-0.5 h-6 bg-[#8A5A3B]/60 dark:bg-[#C59B6D]/60" />
              </div>
            </div>

            {/* True Visual Branching Mindmap Tree (Left Wing -- Spine -- Right Wing) */}
            <div className="relative space-y-4">
              {/* Desktop Vertical Mindmap Spine */}
              <div
                aria-hidden="true"
                className="hidden md:block absolute left-1/2 top-0 bottom-0 w-0.5 -translate-x-1/2 bg-[#8A5A3B]/40 dark:bg-[#C59B6D]/40"
              />

              {mindmapRows.map((row, rowIdx) => (
                <div
                  key={rowIdx}
                  className="grid grid-cols-1 md:grid-cols-[1fr_48px_1fr] gap-4 md:gap-0 items-center"
                >
                  {/* Left Mindmap Branch Node */}
                  {row.left ? (
                    <MindmapSeatNode
                      philosopher={row.left.philosopher}
                      idx={row.left.idx}
                      side="left"
                      canRemove={selectedSlugs.length > 2}
                      sortedPhilosophers={sortedPhilosophers}
                      onChangeSeat={handleChangeSeat}
                      onRemoveSeat={handleRemoveSeat}
                    />
                  ) : (
                    <div className="hidden md:block" aria-hidden="true" />
                  )}

                  {/* Spine Junction Dot */}
                  <div
                    aria-hidden="true"
                    className="hidden md:flex items-center justify-center relative"
                  >
                    <span className="w-3.5 h-3.5 rounded-full border-2 border-[#8A5A3B] dark:border-[#C59B6D] bg-[#F4EFE2] dark:bg-[#25241F] z-10" />
                  </div>

                  {/* Right Mindmap Branch Node */}
                  {row.right ? (
                    <MindmapSeatNode
                      philosopher={row.right.philosopher}
                      idx={row.right.idx}
                      side="right"
                      canRemove={selectedSlugs.length > 2}
                      sortedPhilosophers={sortedPhilosophers}
                      onChangeSeat={handleChangeSeat}
                      onRemoveSeat={handleRemoveSeat}
                    />
                  ) : (
                    <div className="hidden md:block" aria-hidden="true" />
                  )}
                </div>
              ))}
            </div>

            {/* Premium Voice Dialogue (TTS) Toggle & Usage Limits Disclaimer */}
            <div className="rounded-2xl border border-[#8A5A3B]/55 dark:border-[#C59B6D]/55 bg-[#ECE6D4] dark:bg-[#1B1B18] p-4 sm:p-5 space-y-3.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-[#8A5A3B] dark:text-[#C59B6D] font-bold text-sm">
                    <Volume2 className="w-4 h-4 shrink-0" />
                    <span>
                      Επιλογή Premium: Ψηφιακή Φωνητική Συνομιλία (Επαγγελματικό TTS)
                    </span>
                  </div>
                  <p className="text-xs text-[#5C5C50] dark:text-[#B5B2A2] leading-relaxed">
                    Οι απαντήσεις κάθε φιλοσόφου στο Συμπόσιο εκφωνούνται ζωντανά με
                    επαγγελματικές φωνές TTS (διαφορετική φωνητική χροιά ανά στοχαστή),
                    επιτρέποντας φυσική ηχητική ακρόαση του διαλόγου.
                  </p>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={voiceModeEnabled}
                  onClick={() => {
                    setVoiceAutoDisabledMsg(null);
                    setVoiceModeEnabled((prev) => !prev);
                  }}
                  className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    voiceModeEnabled
                      ? 'bg-[#8A5A3B] dark:bg-[#C59B6D] text-[#F4EFE2] dark:text-[#1B1B18]'
                      : 'border border-[#9D9D8C]/60 dark:border-[#6E6E60] bg-[#F4EFE2] dark:bg-[#25241F] text-[#2B2A25] dark:text-[#ECE6D4]'
                  }`}
                >
                  <Volume2 className="w-4 h-4" />
                  <span>
                    {voiceModeEnabled
                      ? 'Φωνητικό TTS: Ενεργό'
                      : 'Ενεργοποίηση Φωνητικού TTS'}
                  </span>
                </button>
              </div>

              {/* Mandatory Disclaimer & Anti-Overload Policy */}
              <div className="p-3.5 rounded-xl border border-[#8A5A3B]/45 dark:border-[#C59B6D]/45 bg-[#F4EFE2] dark:bg-[#25241F] flex items-start gap-2.5 text-xs text-[#5C5C50] dark:text-[#B5B2A2] leading-relaxed">
                <ShieldAlert className="w-4 h-4 text-[#8A5A3B] dark:text-[#C59B6D] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-[#2B2A25] dark:text-[#ECE6D4]">
                    Disclaimer &amp; Περιορισμοί Χρήσης Φωνητικής Λειτουργίας:
                  </strong>{' '}
                  Η φωνητική σύνθεση TTS υπόκειται σε όρια δίκαιης χρήσης (έως{' '}
                  <strong>500 χαρακτήρες</strong> ανά ερώτηση, <strong>15 ηχητικά/λεπτό</strong>{' '}
                  και <strong>80/ώρα</strong>). Κάθε περίεργη είσοδος, επαναλαμβανόμενο spam ή
                  πολύ μεγάλα ασύντακτα κείμενα χωρίς νόημα που στοχεύουν στην επιβάρυνση του
                  συστήματος{' '}
                  <strong>περιορίζονται και απενεργοποιούνται αυτόματα</strong>.
                  Επιτρέπονται αποκλειστικά οι <strong>φυσιολογικές συζητήσεις και η ελεύθερη ανάπτυξη επιχειρημάτων</strong>.
                </div>
              </div>
            </div>

            {(symposiumError || voiceAutoDisabledMsg) && (
              <div
                role="alert"
                className="p-4 rounded-xl border border-[#8A5A3B]/65 bg-[#8A5A3B]/10 text-sm text-[#2B2A25] dark:text-[#ECE6D4] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-[#8A5A3B] dark:text-[#C59B6D] shrink-0 mt-0.5" />
                  <span>{symposiumError || voiceAutoDisabledMsg}</span>
                </div>
                {symposiumError && topic.trim() && (
                  <button
                    type="button"
                    disabled={loadingSymposium}
                    onClick={() => void runSymposiumRound(topic, false)}
                    className="self-start sm:self-auto px-3.5 py-1.5 rounded-lg border border-[#8A5A3B] dark:border-[#C59B6D] text-xs font-semibold text-[#8A5A3B] dark:text-[#C59B6D] hover:bg-[#8A5A3B]/15 whitespace-nowrap cursor-pointer"
                  >
                    Δοκίμασε ξανά
                  </button>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[#9D9D8C]/35 dark:border-[#6E6E60]/45">
              <p className="text-xs text-[#5C5C50] dark:text-[#B5B2A2]">
                Κάθε φιλόσοφος θα αντλήσει αυστηρά από τα δικά του σωζόμενα αρχαία αποσπάσματα.
              </p>

              <button
                type="button"
                disabled={loadingSymposium || !topic.trim()}
                onClick={() => void runSymposiumRound(topic, false)}
                className="inline-flex items-center gap-2 px-6 py-3 min-h-[46px] rounded-xl bg-[#8A5A3B] hover:bg-[#73492E] disabled:opacity-60 dark:bg-[#C59B6D] dark:hover:bg-[#D4AE82] text-[#F4EFE2] dark:text-[#1B1B18] text-sm font-bold transition-colors cursor-pointer"
              >
                {loadingSymposium ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Συγκρότηση Συμποσίου...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>
                      Κάλεσμα Ψηφιακού Συμποσίου ({invitedPhilosophers.length} Φιλόσοφοι)
                    </span>
                  </>
                )}
              </button>
            </div>
          </section>
        </div>
      )}

      {/* Stage 2: Symposium Dialogue Theatre (Symbolic Icons + Speech Bubbles + Live TTS) */}
      {rounds.length > 0 && (
        <section className="space-y-6">
          {/* Symposium Circle Bar + Audio Controls */}
          <div className="rounded-2xl border border-[#8A5A3B]/45 dark:border-[#C59B6D]/50 bg-[#F4EFE2] dark:bg-[#25241F] p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs font-serif-slab font-bold uppercase tracking-wider text-[#8A5A3B] dark:text-[#C59B6D]">
                Κύκλος Προσκεκλημένων Στοχαστών
              </p>
              <div className="flex flex-wrap items-center gap-2">
                {isPlayingSequence ? (
                  <button
                    type="button"
                    onClick={stopAllAudio}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#8A5A3B] text-[#F4EFE2] dark:bg-[#C59B6D] dark:text-[#1B1B18] text-xs font-semibold cursor-pointer"
                  >
                    <Square className="w-3.5 h-3.5" />
                    <span>Διακοπή Φωνητικού Συμποσίου</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => void playRoundSequentially(rounds[rounds.length - 1])}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#8A5A3B] dark:border-[#C59B6D] text-xs font-semibold text-[#8A5A3B] dark:text-[#C59B6D] hover:bg-[#8A5A3B]/10 cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Ακρόαση Ολόκληρου Γύρου (TTS)</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleDownloadTranscript}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#9D9D8C]/55 dark:border-[#6E6E60] text-xs font-semibold text-[#2B2A25] dark:text-[#ECE6D4] hover:border-[#8A5A3B] cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Εξαγωγή Πρακτικών (.txt)</span>
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {invitedPhilosophers.map((p) => {
                const emblem = getSymbolicEmblem(p);
                const EmblemIcon = emblem.icon;
                const isActive = activeSpeakerSlug === p.slug;
                return (
                  <button
                    key={p.slug}
                    type="button"
                    onClick={() => {
                      setActiveSpeakerSlug(p.slug);
                      document
                        .getElementById(`symposium-bubble-${p.slug}`)
                        ?.scrollIntoView({behavior: 'smooth', block: 'center'});
                    }}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                      isActive
                        ? 'border-[#8A5A3B] dark:border-[#C59B6D] bg-[#8A5A3B]/15 dark:bg-[#C59B6D]/15 text-[#2B2A25] dark:text-[#ECE6D4]'
                        : 'border-[#9D9D8C]/45 dark:border-[#6E6E60]/55 bg-[#ECE6D4] dark:bg-[#1B1B18] text-[#5C5C50] dark:text-[#B5B2A2] hover:text-[#2B2A25] dark:hover:text-[#ECE6D4]'
                    }`}
                  >
                    <EmblemIcon className="w-3.5 h-3.5 text-[#8A5A3B] dark:text-[#C59B6D]" />
                    <span>{p.name}</span>
                  </button>
                );
              })}
            </div>

            {voiceAutoDisabledMsg && (
              <div
                role="alert"
                className="p-3 rounded-xl border border-[#8A5A3B]/60 bg-[#8A5A3B]/10 text-xs text-[#2B2A25] dark:text-[#ECE6D4] flex items-start gap-2"
              >
                <AlertTriangle className="w-4 h-4 text-[#8A5A3B] dark:text-[#C59B6D] shrink-0 mt-0.5" />
                <span>{voiceAutoDisabledMsg}</span>
              </div>
            )}
          </div>

          {/* Rounds & Illustrated Speech Bubbles */}
          {rounds.map((round, roundIdx) => (
            <div
              key={round.id}
              className="rounded-2xl border border-[#9D9D8C]/50 dark:border-[#6E6E60]/55 bg-[#ECE6D4]/65 dark:bg-[#1B1B18]/60 p-5 sm:p-8 space-y-7"
            >
              {/* Round Banner */}
              <div className="text-center max-w-2xl mx-auto space-y-2 border-b border-[#9D9D8C]/35 dark:border-[#6E6E60]/45 pb-5">
                <p className="text-[11px] font-serif-slab font-bold uppercase tracking-widest text-[#8A5A3B] dark:text-[#C59B6D]">
                  Γύρος {roundIdx + 1} · {round.symposiumTitle}
                </p>
                <p className="font-display text-xl sm:text-2xl font-bold text-[#2B2A25] dark:text-[#ECE6D4]">
                  «{round.topic}»
                </p>
                {round.moderatorNote && (
                  <p className="text-xs sm:text-sm text-[#5C5C50] dark:text-[#B5B2A2] italic">
                    {round.moderatorNote}
                  </p>
                )}
              </div>

              {/* Speech Bubbles Row per Philosopher */}
              <div className="space-y-6">
                {round.speeches.map((entry, idx) => {
                  const philosopher = getPhilosopherBySlug(entry.slug);
                  if (!philosopher) return null;
                  const emblem = getSymbolicEmblem(philosopher);
                  const EmblemIcon = emblem.icon;
                  const isEven = idx % 2 === 0;
                  const speechKey = `${round.id}::${philosopher.slug}`;
                  const isSpeaking = speakingKey === speechKey;
                  const isLoadingAudio = loadingAudioKey === speechKey;
                  const isFocused = isSpeaking || activeSpeakerSlug === philosopher.slug;

                  return (
                    <div
                      key={speechKey}
                      id={
                        roundIdx === rounds.length - 1
                          ? `symposium-bubble-${philosopher.slug}`
                          : undefined
                      }
                      className={`flex flex-col sm:flex-row items-start gap-4 sm:gap-5 ${
                        isEven ? '' : 'sm:flex-row-reverse'
                      }`}
                    >
                      {/* Symbolic Philosopher Avatar + Emblem Column */}
                      <div className="flex sm:flex-col items-center gap-3 sm:gap-1.5 sm:w-28 shrink-0">
                        <div className="relative">
                          <div
                            className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full overflow-hidden border-2 bg-[#F4EFE2] dark:bg-[#25241F] transition-colors ${
                              isSpeaking
                                ? 'border-[#8A5A3B] dark:border-[#C59B6D] ring-4 ring-[#8A5A3B]/30 dark:ring-[#C59B6D]/30'
                                : isFocused
                                  ? 'border-[#8A5A3B] dark:border-[#C59B6D]'
                                  : 'border-[#9D9D8C] dark:border-[#6E6E60]'
                            }`}
                          >
                            <img
                              src={philosopher.statueImageUrl}
                              alt={philosopher.name}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          </div>
                          {/* Small Symbolic Icon Badge attached to Philosopher */}
                          <span
                            title={emblem.label}
                            className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full border border-[#8A5A3B]/60 dark:border-[#C59B6D]/70 bg-[#F4EFE2] dark:bg-[#25241F] text-[#8A5A3B] dark:text-[#C59B6D] flex items-center justify-center shadow-xs"
                          >
                            <EmblemIcon className="w-3.5 h-3.5" />
                          </span>
                        </div>

                        <div className="sm:text-center">
                          <p className="font-display text-sm font-bold text-[#2B2A25] dark:text-[#ECE6D4] leading-tight">
                            {philosopher.name}
                          </p>
                          <p className="text-[10px] text-[#5C5C50] dark:text-[#B5B2A2]">
                            {isSpeaking ? 'Ομιλεί τώρα...' : emblem.label}
                          </p>
                        </div>
                      </div>

                      {/* Speech Bubble («Συννεφάκι» with pointer toward philosopher icon) */}
                      <div
                        className={`relative flex-1 rounded-2xl border p-4 sm:p-5 bg-[#F4EFE2] dark:bg-[#25241F] shadow-sm space-y-3 ${
                          isFocused
                            ? 'border-[#8A5A3B] dark:border-[#C59B6D]'
                            : 'border-[#9D9D8C]/55 dark:border-[#6E6E60]/60'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`hidden sm:block absolute top-6 w-3 h-3 rotate-45 bg-[#F4EFE2] dark:bg-[#25241F] ${
                            isFocused
                              ? 'border-[#8A5A3B] dark:border-[#C59B6D]'
                              : 'border-[#9D9D8C]/55 dark:border-[#6E6E60]/60'
                          } ${
                            isEven
                              ? '-left-[7px] border-l border-b'
                              : '-right-[7px] border-r border-t'
                          }`}
                        />

                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#9D9D8C]/30 dark:border-[#6E6E60]/35 pb-2">
                          <div className="flex items-center gap-2 text-xs text-[#8A5A3B] dark:text-[#C59B6D] font-serif-slab font-semibold">
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>
                              {philosopher.name} · {philosopher.school}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={isLoadingAudio}
                              onClick={() => void handleToggleSingleSpeech(round.id, entry)}
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition-colors cursor-pointer ${
                                isSpeaking
                                  ? 'border-[#8A5A3B] bg-[#8A5A3B] text-[#F4EFE2] dark:border-[#C59B6D] dark:bg-[#C59B6D] dark:text-[#1B1B18]'
                                  : 'border-[#8A5A3B]/55 dark:border-[#C59B6D]/55 text-[#8A5A3B] dark:text-[#C59B6D] hover:bg-[#8A5A3B]/10'
                              }`}
                            >
                              {isLoadingAudio ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : isSpeaking ? (
                                <Pause className="w-3 h-3" />
                              ) : (
                                <Play className="w-3 h-3" />
                              )}
                              <span>
                                {isLoadingAudio
                                  ? 'Φόρτωση ήχου...'
                                  : isSpeaking
                                    ? 'Παύση'
                                    : 'Ακρόαση TTS'}
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={() => onSelectPhilosopher(philosopher.slug)}
                              className="text-[11px] font-semibold underline underline-offset-2 text-[#5C5C50] dark:text-[#B5B2A2] hover:text-[#8A5A3B] dark:hover:text-[#C59B6D] cursor-pointer"
                            >
                              Προφίλ →
                            </button>
                          </div>
                        </div>

                        <div className="text-sm sm:text-[15px] leading-relaxed text-[#2B2A25] dark:text-[#ECE6D4] whitespace-pre-line">
                          {renderFormattedText(entry.speech)}
                        </div>

                        <p className="text-xs font-serif-slab text-[#8A5A3B] dark:text-[#C59B6D] pt-1 border-t border-[#9D9D8C]/25 dark:border-[#6E6E60]/30">
                          {entry.citation}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}

          {/* Host Follow-Up Prompt Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void runSymposiumRound(followUpTopic, true);
            }}
            className="rounded-2xl border border-[#8A5A3B]/50 dark:border-[#C59B6D]/50 bg-[#F4EFE2] dark:bg-[#25241F] p-4 sm:p-5 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="symposium-followup-input"
                className="block text-xs font-serif-slab font-bold uppercase tracking-wider text-[#8A5A3B] dark:text-[#C59B6D]"
              >
                Επόμενος Γύρος Συμποσίου · Θέσε νέα ερώτηση ή αντίρρηση στον ίδιο κύκλο
              </label>

              <button
                type="button"
                onClick={() => setVoiceModeEnabled((prev) => !prev)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8A5A3B] dark:text-[#C59B6D] cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>
                  {voiceModeEnabled
                    ? 'Αυτόματη Φωνητική Εκφώνηση: Ενεργή'
                    : 'Αυτόματη Φωνητική Εκφώνηση: Ανενεργή'}
                </span>
              </button>
            </div>

            {symposiumError && (
              <div
                role="alert"
                className="p-3 rounded-xl border border-[#8A5A3B]/65 bg-[#8A5A3B]/10 text-xs sm:text-sm text-[#2B2A25] dark:text-[#ECE6D4] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
              >
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-[#8A5A3B] dark:text-[#C59B6D] shrink-0 mt-0.5" />
                  <span>{symposiumError}</span>
                </div>
                {followUpTopic.trim() && (
                  <button
                    type="button"
                    disabled={loadingSymposium}
                    onClick={() => void runSymposiumRound(followUpTopic, true)}
                    className="self-start sm:self-auto px-3 py-1 rounded-lg border border-[#8A5A3B] dark:border-[#C59B6D] text-xs font-semibold text-[#8A5A3B] dark:text-[#C59B6D] hover:bg-[#8A5A3B]/15 whitespace-nowrap cursor-pointer"
                  >
                    Δοκίμασε ξανά
                  </button>
                )}
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                id="symposium-followup-input"
                type="text"
                maxLength={500}
                value={followUpTopic}
                onChange={(e) => setFollowUpTopic(e.target.value)}
                placeholder="Π.χ. Πώς θα απαντούσατε στον ισχυρισμό ότι..."
                className="flex-1 px-4 py-2.5 min-h-[44px] rounded-xl border border-[#9D9D8C]/60 dark:border-[#6E6E60] bg-[#ECE6D4] dark:bg-[#1B1B18] text-sm text-[#2B2A25] dark:text-[#ECE6D4] focus:outline-none focus:ring-2 focus:ring-[#8A5A3B] dark:focus:ring-[#C59B6D]"
              />
              <button
                type="submit"
                disabled={loadingSymposium || !followUpTopic.trim()}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-[#8A5A3B] hover:bg-[#73492E] disabled:opacity-60 dark:bg-[#C59B6D] dark:hover:bg-[#D4AE82] text-[#F4EFE2] dark:text-[#1B1B18] text-sm font-semibold whitespace-nowrap cursor-pointer"
              >
                {loadingSymposium ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                <span>Συνέχιση Συμποσίου</span>
              </button>
            </div>
          </form>
        </section>
      )}

      <SymposiumExplainerModal
        isOpen={showExplainer}
        isMember={Boolean(user)}
        onClose={() => setShowExplainer(false)}
        onLaunchSymposium={() => setShowBuilder(true)}
        onSignIn={() => void signInWithGoogle()}
      />
    </div>
  );
}

function MindmapSeatNode({
  philosopher,
  idx,
  side,
  canRemove,
  sortedPhilosophers,
  onChangeSeat,
  onRemoveSeat,
}: {
  philosopher: Philosopher;
  idx: number;
  side: 'left' | 'right';
  canRemove: boolean;
  sortedPhilosophers: Philosopher[];
  onChangeSeat: (seatIdx: number, nextSlug: string) => void;
  onRemoveSeat: (seatIdx: number) => void;
}) {
  const emblem = getSymbolicEmblem(philosopher);
  const EmblemIcon = emblem.icon;

  return (
    <div className="relative p-4 rounded-xl border border-[#9D9D8C]/55 dark:border-[#6E6E60]/60 bg-[#ECE6D4]/90 dark:bg-[#1B1B18]/85 flex flex-col gap-3">
      {/* Desktop horizontal Mindmap branch connector to central spine */}
      <span
        aria-hidden="true"
        className={`hidden md:block absolute top-1/2 -translate-y-1/2 w-6 h-0.5 bg-[#8A5A3B]/50 dark:bg-[#C59B6D]/50 ${
          side === 'left' ? '-right-6' : '-left-6'
        }`}
      />

      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-10 h-10 rounded-full overflow-hidden border border-[#8A5A3B]/60 dark:border-[#C59B6D]/60 shrink-0 bg-[#F4EFE2] dark:bg-[#25241F]">
            <img
              src={philosopher.statueImageUrl}
              alt={philosopher.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[11px] font-serif-slab font-bold text-[#8A5A3B] dark:text-[#C59B6D]">
              <EmblemIcon className="w-3.5 h-3.5 shrink-0" />
              <span>
                Κλάδος {String(idx + 1).padStart(2, '0')} · {emblem.label}
              </span>
            </div>
            <p className="text-xs text-[#5C5C50] dark:text-[#B5B2A2] truncate">
              {philosopher.era} · {philosopher.school}
            </p>
          </div>
        </div>

        {canRemove && (
          <button
            type="button"
            onClick={() => onRemoveSeat(idx)}
            aria-label={`Αφαίρεση θέσης ${idx + 1}`}
            className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#5C5C50] hover:text-[#8A5A3B] hover:bg-[#9D9D8C]/20 transition-colors cursor-pointer shrink-0"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      <div>
        <label htmlFor={`symposium-seat-${idx}`} className="sr-only">
          Επιλογή φιλοσόφου για τη θέση {idx + 1}
        </label>
        <select
          id={`symposium-seat-${idx}`}
          value={philosopher.slug}
          onChange={(e) => onChangeSeat(idx, e.target.value)}
          className="w-full px-3 py-2.5 min-h-[42px] rounded-lg border border-[#9D9D8C]/60 dark:border-[#6E6E60] bg-[#F4EFE2] dark:bg-[#25241F] text-sm font-semibold text-[#2B2A25] dark:text-[#ECE6D4] focus:outline-none focus:ring-2 focus:ring-[#8A5A3B] dark:focus:ring-[#C59B6D] cursor-pointer"
        >
          {sortedPhilosophers.map((p) => (
            <option key={p.slug} value={p.slug}>
              {p.name} — {p.school} ({p.era})
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
