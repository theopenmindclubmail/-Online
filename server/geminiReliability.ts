import {
  type GenerateContentParameters,
  type GenerateContentResponse,
  type GoogleGenAI,
  ThinkingLevel,
} from '@google/genai';

export interface ParsedGeminiError {
  code?: number;
  status?: string;
  message: string;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function parseGeminiErrorDetails(error: unknown): ParsedGeminiError {
  if (!error) {
    return {message: 'Άγνωστο σφάλμα επικοινωνίας με το AI.'};
  }

  const rawObj = error as {
    status?: unknown;
    code?: unknown;
    message?: unknown;
    error?: {code?: unknown; status?: unknown; message?: unknown};
  };

  let code =
    typeof rawObj.code === 'number'
      ? rawObj.code
      : typeof rawObj.status === 'number'
        ? rawObj.status
        : typeof rawObj.error?.code === 'number'
          ? rawObj.error.code
          : undefined;

  let status =
    typeof rawObj.status === 'string'
      ? rawObj.status
      : typeof rawObj.error?.status === 'string'
        ? rawObj.error.status
        : undefined;

  let message =
    typeof rawObj.message === 'string'
      ? rawObj.message
      : typeof rawObj.error?.message === 'string'
        ? rawObj.error.message
        : String(error);

  const trimmed = message.trim();
  if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
    try {
      const parsed = JSON.parse(trimmed) as {
        code?: unknown;
        status?: unknown;
        message?: unknown;
        error?: {code?: unknown; status?: unknown; message?: unknown};
      };
      const inner = parsed.error ?? parsed;
      if (typeof inner.code === 'number') code = inner.code;
      if (typeof inner.status === 'string') status = inner.status;
      if (typeof inner.message === 'string') message = inner.message;
    } catch {
      // Ignore malformed JSON wrapper
    }
  }

  return {code, status, message};
}

export function isTransientGeminiError(error: unknown): boolean {
  const details = parseGeminiErrorDetails(error);
  const msgLower = details.message.toLowerCase();
  const statusUpper = (details.status ?? '').toUpperCase();

  if (
    details.code === 503 ||
    details.code === 502 ||
    details.code === 504 ||
    details.code === 500 ||
    details.code === 429
  ) {
    return true;
  }

  if (
    statusUpper === 'UNAVAILABLE' ||
    statusUpper === 'INTERNAL' ||
    statusUpper === 'DEADLINE_EXCEEDED' ||
    statusUpper === 'RESOURCE_EXHAUSTED'
  ) {
    return true;
  }

  return (
    msgLower.includes('high demand') ||
    msgLower.includes('unavailable') ||
    msgLower.includes('overloaded') ||
    msgLower.includes('try again later') ||
    msgLower.includes('temporarily') ||
    msgLower.includes('timeout') ||
    msgLower.includes('etimedout') ||
    msgLower.includes('econnreset') ||
    msgLower.includes('fetch failed') ||
    msgLower.includes('socket hang up')
  );
}

export function formatGeminiErrorForClient(
  error: unknown,
  lang: 'el' | 'en' = 'el',
): {statusCode: number; message: string} {
  const details = parseGeminiErrorDetails(error);
  const msgLower = details.message.toLowerCase();
  const statusUpper = (details.status ?? '').toUpperCase();

  if (
    details.code === 403 ||
    statusUpper === 'PERMISSION_DENIED' ||
    details.code === 400 && msgLower.includes('api_key') ||
    msgLower.includes('api_key_invalid')
  ) {
    return {
      statusCode: 403,
      message:
        lang === 'en'
          ? 'API key or permission error. Please check your app Settings > Secrets panel.'
          : 'Σφάλμα πρόσβασης ή κλειδιού API. Παρακαλούμε έλεγξε τις ρυθμίσεις Secrets της εφαρμογής.',
    };
  }

  if (
    details.code === 503 ||
    statusUpper === 'UNAVAILABLE' ||
    msgLower.includes('high demand') ||
    msgLower.includes('overloaded') ||
    msgLower.includes('temporarily')
  ) {
    return {
      statusCode: 503,
      message:
        lang === 'en'
          ? 'The AI model is experiencing temporary high demand. Automatic retries completed; please try again in a few seconds.'
          : 'Οι διακομιστές AI δέχονται αυτή τη στιγμή αυξημένο φόρτο. Έγιναν αυτόματες προσπάθειες επανασύνδεσης, αλλά η υπηρεσία παραμένει προσωρινά απασχολημένη. Δοκίμασε ξανά σε λίγα δευτερόλεπτα.',
    };
  }

  if (details.code === 429 || statusUpper === 'RESOURCE_EXHAUSTED') {
    return {
      statusCode: 429,
      message:
        lang === 'en'
          ? 'Temporary AI request quota reached. Please wait a few seconds and try again.'
          : 'Προσωρινό όριο αιτημάτων στην υπηρεσία AI. Περίμενε λίγα δευτερόλεπτα και δοκίμασε ξανά.',
    };
  }

  if (details.code === 404 || statusUpper === 'NOT_FOUND') {
    return {
      statusCode: 404,
      message:
        lang === 'en'
          ? 'The requested AI model could not be reached right now. Please try again.'
          : 'Το μοντέλο AI δεν είναι διαθέσιμο προσωρινά. Παρακαλούμε δοκίμασε ξανά.',
    };
  }

  if (details.code === 400 || statusUpper === 'INVALID_ARGUMENT') {
    return {
      statusCode: 400,
      message:
        lang === 'en'
          ? 'The AI request payload could not be processed. Please try again with natural text.'
          : 'Μη έγκυρη μορφή αιτήματος προς το μοντέλο AI. Δοκίμασε ξανά με φυσιολογικό κείμενο.',
    };
  }

  return {
    statusCode: 502,
    message:
      lang === 'en'
        ? 'Temporary connection error with the AI archive. Please try again.'
        : 'Παρουσιάστηκε προσωρινό σφάλμα επικοινωνίας με το αρχείο AI. Παρακαλούμε δοκίμασε ξανά.',
  };
}

function buildFallbackParams(
  params: GenerateContentParameters,
  fallbackModel: string,
): GenerateContentParameters {
  const nextConfig = params.config ? {...params.config} : undefined;
  if (
    fallbackModel === 'gemini-3.1-flash-lite' &&
    nextConfig &&
    'thinkingConfig' in nextConfig
  ) {
    nextConfig.thinkingConfig = {thinkingLevel: ThinkingLevel.MINIMAL};
  }
  return {
    ...params,
    model: fallbackModel,
    ...(nextConfig ? {config: nextConfig} : {}),
  };
}

export async function generateContentWithRetry(
  ai: GoogleGenAI,
  params: GenerateContentParameters,
  options?: {
    fallbackModel?: string;
    maxPrimaryRetries?: number;
  },
): Promise<GenerateContentResponse> {
  const maxPrimaryRetries = options?.maxPrimaryRetries ?? 2;
  let lastError: unknown;

  for (let attempt = 0; attempt <= maxPrimaryRetries; attempt++) {
    try {
      return await ai.models.generateContent(params);
    } catch (err) {
      lastError = err;
      if (!isTransientGeminiError(err) || attempt === maxPrimaryRetries) {
        break;
      }
      const delayMs = 650 * Math.pow(2, attempt) + Math.floor(Math.random() * 250);
      await sleep(delayMs);
    }
  }

  if (options?.fallbackModel && isTransientGeminiError(lastError)) {
    const fallbackParams = buildFallbackParams(params, options.fallbackModel);
    for (let attempt = 0; attempt <= 1; attempt++) {
      try {
        return await ai.models.generateContent(fallbackParams);
      } catch (err) {
        lastError = err;
        if (!isTransientGeminiError(err) || attempt === 1) {
          break;
        }
        await sleep(700 + Math.floor(Math.random() * 250));
      }
    }
  }

  throw lastError;
}

export async function generateContentStreamWithRetry(
  ai: GoogleGenAI,
  params: GenerateContentParameters,
  fallbackModel = 'gemini-3.1-flash-lite',
): Promise<AsyncGenerator<GenerateContentResponse>> {
  let lastError: unknown;

  for (let attempt = 0; attempt <= 2; attempt++) {
    try {
      return await ai.models.generateContentStream(params);
    } catch (err) {
      lastError = err;
      if (!isTransientGeminiError(err) || attempt === 2) {
        break;
      }
      const delayMs = 650 * Math.pow(2, attempt) + Math.floor(Math.random() * 250);
      await sleep(delayMs);
    }
  }

  if (fallbackModel && isTransientGeminiError(lastError)) {
    const fallbackParams = buildFallbackParams(params, fallbackModel);
    return await ai.models.generateContentStream(fallbackParams);
  }

  throw lastError;
}
