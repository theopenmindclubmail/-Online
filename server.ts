import {GoogleGenAI, ThinkingLevel, Type} from '@google/genai';
import dotenv from 'dotenv';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import firebaseConfig from './firebase-applet-config.json' with {type: 'json'};
import {
  buildSocraticDeflection,
  checkChatRateLimit,
  checkTtsRateLimit,
  detectAbusiveOrGibberishInput,
  detectPromptInjection,
  getCachedChatResponse,
  isVoiceTemporarilyDisabled,
  recordAbuseStrike,
  setCachedChatResponse,
} from './server/chatCache.ts';
import {
  formatGeminiErrorForClient,
  generateContentStreamWithRetry,
  generateContentWithRetry,
} from './server/geminiReliability.ts';
import {buildArchivalPdf, buildChatReplyPdf} from './server/pdfGenerator.ts';
import {
  buildSocraticRagSystemPrompt,
  buildSymposiumPrompt,
  buildTraditionComparisonPrompt,
  retrieveTopCorpusChunks,
} from './server/ragEngine.ts';
import {injectPhilosopherSeoIntoHtml} from './server/seoMeta.ts';
import {getPhilosopherBySlug} from './src/data/philosophers.ts';
import {
  getNormalizedDatabaseSnapshot,
  toCorpusChunkRecords,
  toPhilosopherRecord,
  toPhilosopherWorkRecords,
} from './src/data/philosophersSchema.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';
const MAX_MESSAGE_LENGTH = 500;

function getAiClient(apiVersion?: string): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    ...(apiVersion ? {apiVersion} : {}),
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function splitReplyAndCitation(
  fullText: string,
  fallbackCitation: string,
): {reply: string; citation: string} {
  const lines = fullText.trim().split('\n');
  const lastLine = lines[lines.length - 1]?.trim() ?? '';
  if (lastLine.startsWith('Πηγή:') || lastLine.startsWith('Source:')) {
    return {
      reply: lines.slice(0, -1).join('\n').trim(),
      citation: lastLine,
    };
  }
  return {
    reply: fullText.trim(),
    citation: fallbackCitation,
  };
}

function getClientKey(req: express.Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  const ip =
    typeof forwarded === 'string'
      ? forwarded.split(',')[0].trim()
      : req.ip || 'unknown';
  const sessionHeader = req.headers['x-agora-session'];
  const session = typeof sessionHeader === 'string' ? sessionHeader.slice(0, 48) : '';
  return session ? `${ip}:${session}` : ip;
}

function resolveOriginUrl(req: express.Request): string {
  if (process.env.APP_URL) {
    return process.env.APP_URL.replace(/\/$/, '');
  }
  const proto = req.headers['x-forwarded-proto'] || req.protocol || 'https';
  const host = req.headers['x-forwarded-host'] || req.get('host') || `localhost:${PORT}`;
  return `${proto}://${host}`;
}

async function verifyMemberBearerToken(req: express.Request): Promise<{uid: string} | null> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const idToken = authHeader.slice(7).trim();
  if (!idToken || idToken.length > 4096) {
    return null;
  }
  try {
    const resp = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(firebaseConfig.apiKey)}`,
      {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({idToken}),
      },
    );
    if (!resp.ok) return null;
    const data = (await resp.json()) as {users?: Array<{localId?: string}>};
    const uid = data.users?.[0]?.localId;
    return uid ? {uid} : null;
  } catch {
    return null;
  }
}

async function startServer() {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({limit: '256kb'}));

  app.get('/api/health', (_req, res) => {
    res.json({status: 'ok'});
  });

  // Normalized schema catalog endpoints (restricted works strictly serialize pdf_url: null)
  app.get('/api/philosophers', (req, res) => {
    const includeEmbeddings = req.query.includeEmbeddings === 'true';
    const snapshot = getNormalizedDatabaseSnapshot(includeEmbeddings);
    res.json({
      count: snapshot.philosophers.length,
      ...snapshot,
    });
  });

  app.get('/api/philosophers/:slug', (req, res) => {
    const philosopher = getPhilosopherBySlug(req.params.slug);
    if (!philosopher) {
      res.status(404).json({error: 'Ο φιλόσοφος δεν βρέθηκε στο αρχείο.'});
      return;
    }
    const includeEmbeddings = req.query.includeEmbeddings === 'true';
    res.json({
      philosopher: toPhilosopherRecord(philosopher),
      works: toPhilosopherWorkRecords(philosopher),
      corpus_chunks: toCorpusChunkRecords(philosopher, includeEmbeddings),
    });
  });

  // Grounded Philosopher AI Chat endpoint (Guardrails + Caching + Strict RAG + SSE Streaming)
  app.post('/api/chat', async (req, res) => {
    let headersSentAsSse = false;
    try {
      const {
        slug,
        message,
        history = [],
        language = 'el',
        focusWorkTitle,
        stream = true,
      } = req.body as {
        slug?: string;
        message?: string;
        history?: Array<{role: 'user' | 'assistant'; content: string}>;
        language?: 'el' | 'en';
        focusWorkTitle?: string;
        stream?: boolean;
      };

      const safeLang: 'el' | 'en' = language === 'en' ? 'en' : 'el';

      if (!slug || !message || !message.trim()) {
        res.status(400).json({
          error:
            safeLang === 'en'
              ? 'Philosopher and message are required.'
              : 'Απαιτείται φιλόσοφος και μήνυμα.',
        });
        return;
      }

      const trimmedQuery = message.trim();
      if (trimmedQuery.length > MAX_MESSAGE_LENGTH) {
        res.status(400).json({
          error:
            safeLang === 'en'
              ? `Message exceeds the ${MAX_MESSAGE_LENGTH}-character limit.`
              : `Το μήνυμα υπερβαίνει το όριο των ${MAX_MESSAGE_LENGTH} χαρακτήρων.`,
        });
        return;
      }

      const rate = checkChatRateLimit(getClientKey(req));
      if (!rate.allowed) {
        res.setHeader('Retry-After', String(rate.retryAfterSeconds));
        res.status(429).json({
          error:
            safeLang === 'en'
              ? `Please pause for reflection and try again in ${rate.retryAfterSeconds}s.`
              : `Πάρε μια στιγμή στοχασμού και δοκίμασε ξανά σε ${rate.retryAfterSeconds} δευτερόλεπτα.`,
        });
        return;
      }

      const philosopher = getPhilosopherBySlug(slug);
      if (!philosopher) {
        res.status(404).json({error: 'Ο φιλόσοφος δεν βρέθηκε στο αρχείο.'});
        return;
      }

      const safeHistory = Array.isArray(history)
        ? history
            .slice(-6)
            .filter(
              (m) =>
                m &&
                (m.role === 'user' || m.role === 'assistant') &&
                typeof m.content === 'string',
            )
            .map((m) => ({
              role: m.role,
              content: m.content.slice(0, 1200),
            }))
        : [];

      // Guardrail 1: Prompt Injection / Jailbreak protection (zero API cost, dignified Socratic deflection)
      if (detectPromptInjection(trimmedQuery)) {
        const deflection = buildSocraticDeflection(philosopher, safeLang);
        const primaryChunks = toCorpusChunkRecords(philosopher, false).slice(0, 2);

        if (!stream) {
          res.json({
            reply: deflection.reply,
            citation: deflection.citation,
            sources: primaryChunks,
            ragCollectionId: philosopher.ragCollectionId,
            guardrailTriggered: true,
          });
          return;
        }

        res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache, no-transform');
        res.setHeader('Connection', 'keep-alive');
        res.flushHeaders?.();
        res.write(`data: ${JSON.stringify({type: 'sources', sources: primaryChunks})}\n\n`);
        res.write(`data: ${JSON.stringify({type: 'delta', text: deflection.reply})}\n\n`);
        res.write(
          `data: ${JSON.stringify({
            type: 'done',
            reply: deflection.reply,
            citation: deflection.citation,
            sources: primaryChunks,
            ragCollectionId: philosopher.ragCollectionId,
            guardrailTriggered: true,
          })}\n\n`,
        );
        res.end();
        return;
      }

      // Guardrail 2: <150ms Semantic/Exact Cache for starter questions & common queries
      const canUseCache = safeHistory.length === 0 && !focusWorkTitle;
      if (canUseCache) {
        const cached = getCachedChatResponse(philosopher.slug, safeLang, trimmedQuery);
        if (cached) {
          if (!stream) {
            res.json({...cached, cached: true});
            return;
          }
          res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
          res.setHeader('Cache-Control', 'no-cache, no-transform');
          res.setHeader('Connection', 'keep-alive');
          res.flushHeaders?.();
          res.write(`data: ${JSON.stringify({type: 'sources', sources: cached.sources})}\n\n`);
          res.write(`data: ${JSON.stringify({type: 'delta', text: cached.reply})}\n\n`);
          res.write(
            `data: ${JSON.stringify({
              type: 'done',
              reply: cached.reply,
              citation: cached.citation,
              sources: cached.sources,
              ragCollectionId: cached.ragCollectionId,
              cached: true,
            })}\n\n`,
          );
          res.end();
          return;
        }
      }

      const ai = getAiClient();
      if (!ai) {
        res.status(503).json({
          error:
            safeLang === 'en'
              ? 'GEMINI_API_KEY is not configured in server Secrets.'
              : 'Το GEMINI_API_KEY δεν έχει ρυθμιστεί στα Secrets της εφαρμογής.',
        });
        return;
      }

      // 1. Strict RAG Retrieval: top 5-8 chunks filtered strictly by philosopher_id
      const retrievedChunks = await retrieveTopCorpusChunks(ai, philosopher, trimmedQuery, 6);

      // 2. Build Global System Prompt + philosophical_method_prompt + School Persona Modifier + Anti-Jailbreak
      const systemInstruction = buildSocraticRagSystemPrompt(
        philosopher,
        retrievedChunks,
        safeLang,
        focusWorkTitle,
      );

      // 3. Keep last 6 messages for low-latency dialogue
      const contents = [
        ...safeHistory.map((msg) => ({
          role: msg.role === 'assistant' ? 'model' : 'user',
          parts: [{text: msg.content}],
        })),
        {
          role: 'user',
          parts: [{text: trimmedQuery}],
        },
      ];

      const fallbackCitation =
        safeLang === 'en'
          ? `Source: ${retrievedChunks[0]?.passageRef ?? philosopher.keyQuoteSource}`
          : `Πηγή: ${retrievedChunks[0]?.passageRef ?? philosopher.keyQuoteSource}`;

      if (!stream) {
        const response = await generateContentWithRetry(
          ai,
          {
            model: 'gemini-4-hydrogen',
            contents,
            config: {
              systemInstruction,
              thinkingConfig: {thinkingLevel: ThinkingLevel.LOW},
            },
          },
          {fallbackModel: 'gemini-3.1-flash-lite'},
        );
        const fullText = (response.text ?? '').trim();
        if (!fullText) {
          res.status(502).json({error: 'Κενή απόκριση από το μοντέλο διαλόγου.'});
          return;
        }
        const {reply, citation} = splitReplyAndCitation(fullText, fallbackCitation);
        if (canUseCache) {
          setCachedChatResponse(philosopher.slug, safeLang, trimmedQuery, {
            reply,
            citation,
            sources: retrievedChunks,
            ragCollectionId: philosopher.ragCollectionId,
          });
        }
        res.json({
          reply,
          citation,
          sources: retrievedChunks,
          ragCollectionId: philosopher.ragCollectionId,
        });
        return;
      }

      // SSE Streaming Response
      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('Connection', 'keep-alive');
      res.flushHeaders?.();
      headersSentAsSse = true;

      const writeEvent = (payload: Record<string, unknown>) => {
        res.write(`data: ${JSON.stringify(payload)}\n\n`);
      };

      writeEvent({type: 'sources', sources: retrievedChunks});

      const streamResponse = await generateContentStreamWithRetry(
        ai,
        {
          model: 'gemini-4-hydrogen',
          contents,
          config: {
            systemInstruction,
            thinkingConfig: {thinkingLevel: ThinkingLevel.LOW},
          },
        },
        'gemini-3.1-flash-lite',
      );

      let fullText = '';
      for await (const chunk of streamResponse) {
        const piece = chunk.text ?? '';
        if (piece) {
          fullText += piece;
          writeEvent({type: 'delta', text: piece});
        }
      }

      if (!fullText.trim()) {
        writeEvent({type: 'error', error: 'Κενή απόκριση από το μοντέλο διαλόγου.'});
        res.end();
        return;
      }

      const {reply, citation} = splitReplyAndCitation(fullText, fallbackCitation);
      if (canUseCache) {
        setCachedChatResponse(philosopher.slug, safeLang, trimmedQuery, {
          reply,
          citation,
          sources: retrievedChunks,
          ragCollectionId: philosopher.ragCollectionId,
        });
      }

      writeEvent({
        type: 'done',
        reply,
        citation,
        sources: retrievedChunks,
        ragCollectionId: philosopher.ragCollectionId,
      });
      res.end();
    } catch (error: unknown) {
      console.error('Gemini chat error:', error);
      const formatted = formatGeminiErrorForClient(
        error,
        req.body?.language === 'en' ? 'en' : 'el',
      );
      if (headersSentAsSse) {
        res.write(`data: ${JSON.stringify({type: 'error', error: formatted.message})}\n\n`);
        res.end();
        return;
      }
      res.status(formatted.statusCode).json({error: formatted.message});
    }
  });

  // Member-only Cross-Cultural Comparison endpoint (Ancient Egypt / Dzogchen)
  app.post('/api/chat/compare', async (req, res) => {
    try {
      const member = await verifyMemberBearerToken(req);
      if (!member) {
        res.status(401).json({
          error: 'Η σύγκριση με άλλους πολιτισμούς είναι διαθέσιμη μόνο με λογαριασμό μέλους.',
        });
        return;
      }

      const rate = checkChatRateLimit(`${getClientKey(req)}:${member.uid}`);
      if (!rate.allowed) {
        res.setHeader('Retry-After', String(rate.retryAfterSeconds));
        res.status(429).json({
          error: `Πάρε μια στιγμή στοχασμού και δοκίμασε ξανά σε ${rate.retryAfterSeconds} δευτερόλεπτα.`,
        });
        return;
      }

      const {slug, question = '', answer = '', tradition} = req.body as {
        slug?: string;
        question?: string;
        answer?: string;
        tradition?: 'egypt' | 'dzogchen';
      };

      if (!slug || !answer.trim() || (tradition !== 'egypt' && tradition !== 'dzogchen')) {
        res.status(400).json({error: 'Μη έγκυρο αίτημα σύγκρισης.'});
        return;
      }

      const philosopher = getPhilosopherBySlug(slug);
      if (!philosopher) {
        res.status(404).json({error: 'Ο φιλόσοφος δεν βρέθηκε.'});
        return;
      }

      const ai = getAiClient();
      if (!ai) {
        res.status(503).json({
          error: 'Το GEMINI_API_KEY δεν έχει ρυθμιστεί στα Secrets της εφαρμογής.',
        });
        return;
      }

      const {systemInstruction, userPrompt} = buildTraditionComparisonPrompt(
        tradition,
        philosopher.name,
        question.slice(0, 500),
        answer.slice(0, 2200),
      );

      const response = await generateContentWithRetry(
        ai,
        {
          model: 'gemini-4-hydrogen',
          contents: userPrompt,
          config: {
            systemInstruction,
            thinkingConfig: {thinkingLevel: ThinkingLevel.LOW},
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                title: {type: Type.STRING},
                summary: {type: Type.STRING},
                keyParallel: {type: Type.STRING},
                keyDifference: {type: Type.STRING},
                sourceRef: {type: Type.STRING},
              },
              required: ['title', 'summary', 'keyParallel', 'keyDifference', 'sourceRef'],
            },
          },
        },
        {fallbackModel: 'gemini-3.1-flash-lite'},
      );

      const parsed = JSON.parse((response.text ?? '{}').trim()) as {
        title?: string;
        summary?: string;
        keyParallel?: string;
        keyDifference?: string;
        sourceRef?: string;
      };

      res.json({
        tradition,
        title:
          parsed.title ||
          (tradition === 'egypt'
            ? 'Η προοπτική της Αρχαίας Αιγύπτου'
            : 'Η προοπτική του Dzogchen'),
        summary: parsed.summary || '',
        keyParallel: parsed.keyParallel || '',
        keyDifference: parsed.keyDifference || '',
        sourceRef:
          parsed.sourceRef ||
          (tradition === 'egypt' ? 'Διδασκαλία Πταχοτέπ & Μάατ' : 'Γκαράμπ Ντορτζέ — Τρία Λόγια'),
      });
    } catch (error: unknown) {
      console.error('Comparison error:', error);
      const formatted = formatGeminiErrorForClient(error, 'el');
      res.status(formatted.statusCode).json({error: formatted.message});
    }
  });

  // Member-only Multi-Philosopher Digital Symposium endpoint
  app.post('/api/symposium', async (req, res) => {
    try {
      const member = await verifyMemberBearerToken(req);
      if (!member) {
        res.status(401).json({
          error: 'Το Ψηφιακό Συμπόσιο Φιλοσόφων είναι διαθέσιμο αποκλειστικά με λογαριασμό μέλους.',
        });
        return;
      }

      const rate = checkChatRateLimit(`${getClientKey(req)}:${member.uid}:symposium`);
      if (!rate.allowed) {
        res.setHeader('Retry-After', String(rate.retryAfterSeconds));
        res.status(429).json({
          error: `Πάρε μια στιγμή στοχασμού και δοκίμασε ξανά σε ${rate.retryAfterSeconds} δευτερόλεπτα.`,
        });
        return;
      }

      const {slugs, topic, previousRoundSummary} = req.body as {
        slugs?: string[];
        topic?: string;
        previousRoundSummary?: string;
      };

      const cleanTopic = typeof topic === 'string' ? topic.trim().slice(0, MAX_MESSAGE_LENGTH) : '';
      if (!cleanTopic) {
        res.status(400).json({error: 'Πληκτρολόγησε ένα θέμα ή ερώτημα για το Συμπόσιο.'});
        return;
      }

      const uniqueSlugs = Array.isArray(slugs)
        ? Array.from(new Set(slugs.filter((s): s is string => typeof s === 'string'))).slice(0, 10)
        : [];
      const invitedPhilosophers = uniqueSlugs
        .map((s) => getPhilosopherBySlug(s))
        .filter((p): p is NonNullable<typeof p> => Boolean(p));

      if (invitedPhilosophers.length < 2) {
        res.status(400).json({
          error: 'Επίλεξε τουλάχιστον 2 φιλοσόφους (έως 10) για να ξεκινήσει το Συμπόσιο.',
        });
        return;
      }

      if (detectPromptInjection(cleanTopic)) {
        res.json({
          symposiumTitle: 'Όρια Φιλοσοφικού Συμποσίου',
          moderatorNote:
            'Το Συμπόσιο της Ψηφιακής Αγοράς παραμένει αυστηρά εντός των σωζόμενων αρχαίων κειμένων.',
          speeches: invitedPhilosophers.map((p) => ({
            slug: p.slug,
            philosopherName: p.name,
            speech: buildSocraticDeflection(p, 'el').reply,
            citation: `Πηγή: ${p.keyQuoteSource}`,
          })),
          guardrailTriggered: true,
        });
        return;
      }

      const abuseCheck = detectAbusiveOrGibberishInput(cleanTopic);
      if (abuseCheck.blocked) {
        const autoDisabled = recordAbuseStrike(`${getClientKey(req)}:${member.uid}`);
        res.status(400).json({
          error:
            abuseCheck.reason ||
            'Το αίτημα περιορίστηκε αυτόματα. Επιτρέπονται μόνο φυσιολογικές φιλοσοφικές συζητήσεις.',
          autoDisabled,
        });
        return;
      }

      const ai = getAiClient();
      if (!ai) {
        res.status(503).json({
          error: 'Το GEMINI_API_KEY δεν έχει ρυθμιστεί στα Secrets της εφαρμογής.',
        });
        return;
      }

      const participants = await Promise.all(
        invitedPhilosophers.map(async (philosopher) => ({
          philosopher,
          chunks: await retrieveTopCorpusChunks(ai, philosopher, cleanTopic, 5),
        })),
      );

      const {systemInstruction, userPrompt} = buildSymposiumPrompt(
        cleanTopic,
        participants,
        typeof previousRoundSummary === 'string' ? previousRoundSummary : undefined,
      );

      const response = await generateContentWithRetry(
        ai,
        {
          model: 'gemini-4-hydrogen',
          contents: userPrompt,
          config: {
            systemInstruction,
            thinkingConfig: {thinkingLevel: ThinkingLevel.LOW},
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                symposiumTitle: {type: Type.STRING},
                moderatorNote: {type: Type.STRING},
                speeches: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      slug: {type: Type.STRING},
                      philosopherName: {type: Type.STRING},
                      speech: {type: Type.STRING},
                      citation: {type: Type.STRING},
                    },
                    required: ['slug', 'philosopherName', 'speech', 'citation'],
                  },
                },
              },
              required: ['symposiumTitle', 'moderatorNote', 'speeches'],
            },
          },
        },
        {fallbackModel: 'gemini-3.1-flash-lite'},
      );

      const parsed = JSON.parse((response.text ?? '{}').trim()) as {
        symposiumTitle?: string;
        moderatorNote?: string;
        speeches?: Array<{
          slug?: string;
          philosopherName?: string;
          speech?: string;
          citation?: string;
        }>;
      };

      const speechBySlug = new Map(
        (parsed.speeches ?? []).map((item) => [item.slug ?? '', item]),
      );

      const orderedSpeeches = participants.map(({philosopher, chunks}) => {
        const matched = speechBySlug.get(philosopher.slug);
        return {
          slug: philosopher.slug,
          philosopherName: philosopher.name,
          speech:
            matched?.speech?.trim() ||
            `Με βάση τις πηγές μου («${philosopher.keyQuote}»), το ζήτημα αυτό απαιτεί προσεκτική διάκριση του **λόγου** και της *αρετής*.`,
          citation:
            matched?.citation?.trim() ||
            `Πηγή: ${chunks[0]?.passageRef ?? philosopher.keyQuoteSource}`,
        };
      });

      res.json({
        symposiumTitle: parsed.symposiumTitle || `Συμπόσιο: ${cleanTopic}`,
        moderatorNote:
          parsed.moderatorNote ||
          `Διαλογική συνάντηση ${participants.length} στοχαστών βάσει των σωζόμενων πρωτογενών πηγών.`,
        speeches: orderedSpeeches,
      });
    } catch (error: unknown) {
      console.error('Symposium API error:', error);
      const formatted = formatGeminiErrorForClient(error, 'el');
      res.status(formatted.statusCode).json({error: formatted.message});
    }
  });

  // Member-only Premium TTS Voice Synthesis for Digital Symposium speeches
  app.post('/api/symposium/tts', async (req, res) => {
    try {
      const member = await verifyMemberBearerToken(req);
      if (!member) {
        res.status(401).json({
          error: 'Η φωνητική συνομιλία TTS του Συμποσίου διατίθεται μόνο σε εγγεγραμμένα μέλη.',
        });
        return;
      }

      const key = `${getClientKey(req)}:${member.uid}`;
      const lockout = isVoiceTemporarilyDisabled(key);
      if (lockout.disabled) {
        res.status(429).json({
          error: `Η φωνητική λειτουργία απενεργοποιήθηκε προσωρινά λόγω επαναλαμβανόμενων μη έγκυρων αιτημάτων. Δοκίμασε ξανά σε ${Math.ceil(lockout.retryAfterSeconds / 60)} λεπτά.`,
          autoDisabled: true,
        });
        return;
      }

      const ttsRate = checkTtsRateLimit(key);
      if (!ttsRate.allowed) {
        res.setHeader('Retry-After', String(ttsRate.retryAfterSeconds));
        res.status(429).json({
          error: `Όριο χρήσης ηχητικής σύνθεσης (fair-use). Δοκίμασε ξανά σε ${ttsRate.retryAfterSeconds} δευτερόλεπτα.`,
          autoDisabled: true,
        });
        return;
      }

      const {slug, text} = req.body as {
        slug?: string;
        text?: string;
      };

      const rawText = typeof text === 'string' ? text.trim() : '';
      if (!rawText) {
        res.status(400).json({error: 'Απαιτείται κείμενο ομιλίας για ηχητική απόδοση.'});
        return;
      }

      if (rawText.length > 1500) {
        const autoDisabled = recordAbuseStrike(key);
        res.status(400).json({
          error:
            'Υπερβολικά μεγάλο κείμενο για φωνητική σύνθεση (όριο 1.500 χαρακτήρων). Η λειτουργία περιορίζεται αυτόματα.',
          autoDisabled,
        });
        return;
      }

      const cleanedText = rawText
        .replace(/\*\*([\s\S]+?)\*\*/g, '$1')
        .replace(/\*([^*\n]+?)\*/g, '$1')
        .replace(/\[[^\]]+\]/g, '')
        .replace(/\s+/g, ' ')
        .trim();

      const abuseCheck = detectAbusiveOrGibberishInput(cleanedText);
      if (abuseCheck.blocked || detectPromptInjection(cleanedText)) {
        const autoDisabled = recordAbuseStrike(key);
        res.status(400).json({
          error:
            abuseCheck.reason ||
            'Το κείμενο περιορίστηκε αυτόματα. Επιτρέπονται μόνο φυσιολογικές φιλοσοφικές συζητήσεις.',
          autoDisabled,
        });
        return;
      }

      const ai = getAiClient('v1beta');
      if (!ai) {
        res.status(503).json({
          error: 'Το GEMINI_API_KEY δεν έχει ρυθμιστεί στα Secrets της εφαρμογής.',
        });
        return;
      }

      const philosopher = slug ? getPhilosopherBySlug(slug) : undefined;
      let voiceName: 'Charon' | 'Fenrir' | 'Kore' | 'Puck' | 'Zephyr' = 'Charon';
      let voiceStyle =
        'Dignified, serene, articulate classical philosophical speaker reading Greek naturally with measured rhythm';

      if (philosopher) {
        const school = philosopher.school.toLowerCase();
        if (philosopher.slug === 'ypatia') {
          voiceName = 'Kore';
          voiceStyle =
            'Poised, luminous, scholarly female philosopher voice speaking Greek clearly and gracefully';
        } else if (
          ['sokratis', 'platon', 'parmenidis', 'thalis', 'anaximandros', 'plotinos', 'proklos'].includes(
            philosopher.slug,
          )
        ) {
          voiceName = 'Charon';
          voiceStyle =
            'Warm, deep, contemplative elder sage voice speaking Greek thoughtfully and deliberately';
        } else if (
          ['aristotelis', 'epiktitos', 'markos-avrilios', 'chrysippos', 'sextos-empeirikos'].includes(
            philosopher.slug,
          ) ||
          school.includes('στοά')
        ) {
          voiceName = 'Fenrir';
          voiceStyle =
            'Firm, analytical, composed philosophical voice speaking Greek with precision and gravitas';
        } else if (
          ['epikouros', 'irakleitos', 'empedoklis', 'filodimos', 'ploutarchos'].includes(
            philosopher.slug,
          ) ||
          school.includes('κήπος')
        ) {
          voiceName = 'Puck';
          voiceStyle =
            'Calm, expressive, engaging philosophical voice speaking Greek clearly with warmth';
        } else {
          voiceName = 'Zephyr';
        }
      }

      const ttsResponse = await generateContentWithRetry(
        ai,
        {
          model: 'gemini-3.8-flash-lite-tts',
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text: cleanedText,
                  speechMetadata: {
                    style: voiceStyle,
                  },
                },
              ],
            },
          ],
          config: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: {voiceName},
              },
            },
          },
        },
        {fallbackModel: 'gemini-3.8-flash-tts'},
      );

      const base64Audio =
        ttsResponse.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

      if (!base64Audio) {
        res.status(502).json({
          error: 'Δεν παρήχθη ηχητικό απόσπασμα από το μοντέλο TTS.',
        });
        return;
      }

      res.json({
        audioBase64: base64Audio,
        mimeType: 'audio/wav',
        voiceName,
      });
    } catch (error: unknown) {
      console.error('Symposium TTS error:', error);
      const formatted = formatGeminiErrorForClient(error, 'el');
      res.status(formatted.statusCode).json({error: formatted.message});
    }
  });

  // Member-only Chat Answer PDF Export endpoint
  app.post('/api/chat/pdf', async (req, res) => {
    try {
      const member = await verifyMemberBearerToken(req);
      if (!member) {
        res.status(401).json({
          error: 'Η λήψη απαντήσεων του chat σε PDF είναι διαθέσιμη μόνο με λογαριασμό μέλους.',
        });
        return;
      }

      const {
        slug,
        question = '',
        answer = '',
        citation = '',
        comparisons = [],
      } = req.body as {
        slug?: string;
        question?: string;
        answer?: string;
        citation?: string;
        comparisons?: Array<{
          traditionLabel: string;
          title: string;
          summary: string;
          keyParallel: string;
          keyDifference: string;
          sourceRef: string;
        }>;
      };

      const philosopher = slug ? getPhilosopherBySlug(slug) : undefined;
      if (!philosopher || !answer.trim()) {
        res.status(400).json({error: 'Απαιτείται έγκυρος φιλόσοφος και κείμενο απάντησης.'});
        return;
      }

      const pdfBuffer = buildChatReplyPdf({
        philosopherName: philosopher.name,
        era: philosopher.era,
        school: philosopher.school,
        question: question.slice(0, 600),
        answer: answer.slice(0, 6000),
        citation: citation.slice(0, 300),
        comparisons: Array.isArray(comparisons) ? comparisons.slice(0, 2) : [],
      });

      const filename = `${philosopher.slug}-dialogue-reply.pdf`;
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Cache-Control', 'no-store');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.send(pdfBuffer);
    } catch (error: unknown) {
      console.error('Chat PDF export error:', error);
      res.status(500).json({error: 'Αποτυχία δημιουργίας αρχείου PDF.'});
    }
  });

  // Public Domain / CC PDF Download endpoint (cacheable by Service Worker for offline use)
  app.get('/api/pdf/:slug/:workIndex', (req, res) => {
    const {slug, workIndex} = req.params;
    const philosopher = getPhilosopherBySlug(slug);
    const idx = Number.parseInt(workIndex, 10);

    if (!philosopher || Number.isNaN(idx) || idx < 0 || idx >= philosopher.works.length) {
      res.status(404).json({error: 'Το έργο δεν βρέθηκε.'});
      return;
    }

    const work = philosopher.works[idx];
    if (!work.isDownloadable || work.pdfUrl === null) {
      res.status(403).json({
        error: 'Μη διαθέσιμο προς λήψη: το έργο προστατεύεται από πνευματικά δικαιώματα.',
      });
      return;
    }

    const pdfBuffer = buildArchivalPdf({
      workTitle: work.title,
      originalTitle: work.originalTitle,
      philosopherName: philosopher.name,
      era: philosopher.era,
      school: philosopher.school,
      preservationLabel: philosopher.preservationLabel,
      licenseType: work.licenseType,
      keyQuote: philosopher.keyQuote,
      keyQuoteSource: philosopher.keyQuoteSource,
      survivingDetails: philosopher.survivingDetails,
      focusAreas: philosopher.focusAreas,
      authenticCorpusNotes: philosopher.authenticCorpusNotes,
    });

    const filename = `${philosopher.slug}-archive-${idx + 1}.pdf`;
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(pdfBuffer);
  });

  if (!isProduction) {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true, hmr: false, ws: false},
      appType: 'spa',
    });

    // Prevent Vite client from attempting a WebSocket connection when HMR is disabled
    app.get('/@vite/client', (req, res, next) => {
      const origSetHeader = res.setHeader.bind(res);
      const origEnd = res.end.bind(res);
      const chunks: Buffer[] = [];

      res.setHeader = ((name: string, value: number | string | readonly string[]) => {
        if (name.toLowerCase() === 'content-length') return res;
        return origSetHeader(name, value);
      }) as typeof res.setHeader;

      res.write = ((chunk: unknown) => {
        if (chunk) {
          chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)));
        }
        return true;
      }) as typeof res.write;

      res.end = ((chunk?: unknown) => {
        if (chunk) {
          chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)));
        }
        let body = Buffer.concat(chunks).toString('utf-8');
        body = body
          .replace(
            'let wsTransport = createWebSocketModuleRunnerTransport({',
            'let wsTransport = { connect: async () => {}, disconnect: async () => {}, send: () => {} }; const _disabledWsTransport = false && createWebSocketModuleRunnerTransport({',
          )
          .replace(
            'setupForwardConsoleHandler(transport, forwardConsole);',
            '/* ForwardConsole disabled */',
          );
        origSetHeader('Content-Length', Buffer.byteLength(body));
        return origEnd(body);
      }) as typeof res.end;

      next();
    });

    // Inject dynamic Open Graph + JSON-LD for /philosopher/:slug even in dev
    app.get('/philosopher/:slug', async (req, res, next) => {
      const philosopher = getPhilosopherBySlug(req.params.slug);
      if (!philosopher) {
        next();
        return;
      }
      try {
        const rawHtml = fs.readFileSync(path.resolve(__dirname, 'index.html'), 'utf-8');
        const seoHtml = injectPhilosopherSeoIntoHtml(
          rawHtml,
          philosopher,
          resolveOriginUrl(req),
        );
        const transformed = await vite.transformIndexHtml(req.originalUrl, seoHtml);
        res.status(200).set({'Content-Type': 'text/html'}).end(transformed);
      } catch (err) {
        next(err);
      }
    });

    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    const distIndexHtml = path.join(distPath, 'index.html');
    app.use(express.static(distPath));

    app.get('/philosopher/:slug', (req, res) => {
      const rawHtml = fs.readFileSync(distIndexHtml, 'utf-8');
      const philosopher = getPhilosopherBySlug(req.params.slug);
      if (!philosopher) {
        res.sendFile(distIndexHtml);
        return;
      }
      const seoHtml = injectPhilosopherSeoIntoHtml(
        rawHtml,
        philosopher,
        resolveOriginUrl(req),
      );
      res.status(200).set({'Content-Type': 'text/html'}).send(seoHtml);
    });

    app.get('/{*splat}', (_req, res) => {
      res.sendFile(distIndexHtml);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Ψηφιακή Αγορά server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
