import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  Check,
  Compass,
  Copy,
  FileDown,
  Image as ImageIcon,
  Loader2,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import {Fragment, useEffect, useRef, useState, type ReactNode} from 'react';
import {useAuth} from '../lib/auth';
import {useLanguage} from '../lib/i18n';
import type {
  ChatMessage,
  ChatSourcePassage,
  Philosopher,
  TraditionComparison,
  TraditionKey,
} from '../types/philosopher';
import type {WisdomCardPayload} from './WisdomCardModal';

export interface ChatPromptRequest {
  question: string;
  focusWorkTitle?: string;
  nonce: number;
}

interface PhilosopherChatProps {
  philosopher: Philosopher;
  promptRequest?: ChatPromptRequest | null;
  onClearPromptRequest?: () => void;
  onCreateWisdomCard?: (payload: WisdomCardPayload) => void;
  variant: 'mobile-inline' | 'desktop-panel';
}

interface SavedDialogueEntry {
  slug: string;
  philosopherName: string;
  updatedAt: number;
  messages: ChatMessage[];
}

const STORAGE_KEY = 'agora-saved-dialogues-v1';
const SESSION_KEY = 'agora-chat-session-id';
const MAX_INPUT_CHARS = 500;

function stripMarkdown(text: string): string {
  return text
    .replace(/\*\*([\s\S]+?)\*\*/g, '$1')
    .replace(/\*([^*\n]+?)\*/g, '$1');
}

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

function getOrCreateSessionId(): string {
  try {
    const existing = sessionStorage.getItem(SESSION_KEY);
    if (existing) return existing;
    const generated = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    sessionStorage.setItem(SESSION_KEY, generated);
    return generated;
  } catch {
    return 'anonymous';
  }
}

function loadSavedDialogue(slug: string): ChatMessage[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Record<string, SavedDialogueEntry>;
    return parsed[slug]?.messages ?? [];
  } catch {
    return [];
  }
}

function saveDialogueToStorage(philosopher: Philosopher, messages: ChatMessage[]): boolean {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed: Record<string, SavedDialogueEntry> = raw ? JSON.parse(raw) : {};
    parsed[philosopher.slug] = {
      slug: philosopher.slug,
      philosopherName: philosopher.name,
      updatedAt: Date.now(),
      messages,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
    return true;
  } catch {
    return false;
  }
}

export function PhilosopherChat({
  philosopher,
  promptRequest,
  onClearPromptRequest,
  onCreateWisdomCard,
  variant,
}: PhilosopherChatProps) {
  const {lang, t} = useLanguage();
  const {user, enrichedEdition, getIdToken} = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    loadSavedDialogue(philosopher.slug),
  );
  const [input, setInput] = useState('');
  const language: 'el' | 'en' = lang;
  const [isLoading, setIsLoading] = useState(false);
  const [streamingId, setStreamingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isMobileExpanded, setIsMobileExpanded] = useState(false);
  const [activePassage, setActivePassage] = useState<ChatSourcePassage | null>(null);
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);
  const [comparingKey, setComparingKey] = useState<string | null>(null);
  const [pdfDownloadingId, setPdfDownloadingId] = useState<string | null>(null);
  const [memberActionError, setMemberActionError] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Sync saved dialogue when philosopher changes
  useEffect(() => {
    setMessages(loadSavedDialogue(philosopher.slug));
    setError(null);
    setMemberActionError(null);
    setInput('');
    setIsMobileExpanded(false);
    setActivePassage(null);
    setStreamingId(null);
    setSavedNotice(false);
  }, [philosopher.slug]);

  // Handle incoming promptRequest from Big Questions, Dilemmas, or CopyrightModal
  useEffect(() => {
    if (promptRequest && promptRequest.question.trim()) {
      const isVisible =
        containerRef.current !== null && containerRef.current.getClientRects().length > 0;
      if (!isVisible) return;

      if (variant === 'mobile-inline') {
        setIsMobileExpanded(true);
      }
      inputRef.current?.focus();
      void sendMessage(promptRequest.question, promptRequest.focusWorkTitle);
      onClearPromptRequest?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [promptRequest?.nonce, philosopher.slug]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  // Lock body scroll when mobile expanded reader mode is open
  useEffect(() => {
    if (variant !== 'mobile-inline' || !isMobileExpanded) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [variant, isMobileExpanded]);

  const sendMessage = async (textToSend?: string, focusWorkTitle?: string) => {
    const query = (textToSend ?? input).trim().slice(0, MAX_INPUT_CHARS);
    if (!query || isLoading) return;

    if (variant === 'mobile-inline') {
      setIsMobileExpanded(true);
    }

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: query,
      timestamp: Date.now(),
    };

    const assistantMsgId = `a-${Date.now() + 1}`;
    const placeholderAssistant: ChatMessage = {
      id: assistantMsgId,
      role: 'assistant',
      content: '',
      questionText: query,
      timestamp: Date.now(),
    };

    const priorHistory = messages.slice(-6).map((m) => ({role: m.role, content: m.content}));
    setMessages((prev) => [...prev, userMsg, placeholderAssistant]);
    if (!textToSend) setInput('');
    setIsLoading(true);
    setStreamingId(assistantMsgId);
    setError(null);
    setMemberActionError(null);
    setSavedNotice(false);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-agora-session': getOrCreateSessionId(),
        },
        body: JSON.stringify({
          slug: philosopher.slug,
          message: query,
          language,
          focusWorkTitle,
          stream: true,
          history: priorHistory,
        }),
      });

      const contentType = res.headers.get('content-type') ?? '';
      if (!res.ok || !contentType.includes('text/event-stream')) {
        const errData = (await res.json().catch(() => ({}))) as {error?: string};
        throw new Error(
          errData.error ||
            t('Αποτυχία απάντησης από το αρχείο.', 'Failed to retrieve a response from the archive.'),
        );
      }

      const reader = res.body?.getReader();
      if (!reader) {
        throw new Error(
          t('Δεν ήταν δυνατή η ανάγνωση της ροής απάντησης.', 'Unable to read response stream.'),
        );
      }

      const decoder = new TextDecoder();
      let buffer = '';
      let streamSources: ChatSourcePassage[] = [];

      while (true) {
        const {done, value} = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, {stream: true});

        const parts = buffer.split('\n\n');
        buffer = parts.pop() ?? '';

        for (const rawPart of parts) {
          const line = rawPart
            .split('\n')
            .find((l) => l.startsWith('data: '));
          if (!line) continue;

          const jsonStr = line.slice(6).trim();
          if (!jsonStr) continue;

          const event = JSON.parse(jsonStr) as {
            type: 'sources' | 'delta' | 'done' | 'error';
            text?: string;
            reply?: string;
            citation?: string;
            sources?: ChatSourcePassage[];
            error?: string;
          };

          if (event.type === 'sources' && event.sources) {
            streamSources = event.sources;
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantMsgId ? {...m, sources: streamSources} : m,
              ),
            );
          } else if (event.type === 'delta' && event.text) {
            const deltaText = event.text;
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantMsgId
                  ? {...m, content: m.content + deltaText}
                  : m,
              ),
            );
          } else if (event.type === 'done') {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantMsgId
                  ? {
                      ...m,
                      content: event.reply ?? m.content,
                      citation: event.citation,
                      questionText: m.questionText ?? query,
                      sources: event.sources ?? streamSources,
                    }
                  : m,
              ),
            );
          } else if (event.type === 'error') {
            throw new Error(
              event.error ||
                t('Σφάλμα κατά τη δημιουργία απάντησης.', 'Error generating philosophical reply.'),
            );
          }
        }
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : t('Σφάλμα σύνδεσης.', 'Connection error.');
      setError(msg);
      setMessages((prev) =>
        prev.filter((m) => !(m.id === assistantMsgId && !m.content.trim())),
      );
    } finally {
      setIsLoading(false);
      setStreamingId(null);
    }
  };

  const resolveQuestionForAssistant = (msgIdx: number, msg: ChatMessage): string => {
    if (msg.questionText?.trim()) return msg.questionText;
    for (let i = msgIdx - 1; i >= 0; i -= 1) {
      if (messages[i]?.role === 'user' && messages[i]?.content.trim()) {
        return messages[i].content;
      }
    }
    return philosopher.starterQuestions[0] ?? 'Φιλοσοφικό ερώτημα';
  };

  const handleCompareTradition = async (
    msg: ChatMessage,
    msgIdx: number,
    tradition: TraditionKey,
  ) => {
    if (!user) return;
    const key = `${msg.id}-${tradition}`;
    if (comparingKey === key) return;

    setComparingKey(key);
    setMemberActionError(null);
    try {
      const token = await getIdToken();
      if (!token) {
        throw new Error('Η συνεδρία μέλους έληξε. Συνδέσου ξανά από τις Ρυθμίσεις.');
      }
      const res = await fetch('/api/chat/compare', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          slug: philosopher.slug,
          question: resolveQuestionForAssistant(msgIdx, msg),
          answer: msg.content,
          tradition,
        }),
      });

      const payload = (await res.json()) as {
        comparison?: TraditionComparison;
        error?: string;
      };
      if (!res.ok || !payload.comparison) {
        throw new Error(payload.error || 'Δεν ήταν δυνατή η φόρτωση της σύγκρισης.');
      }

      const comp = payload.comparison;
      setMessages((prev) =>
        prev.map((m) =>
          m.id === msg.id
            ? {
                ...m,
                comparisons: {
                  ...(m.comparisons ?? {}),
                  [tradition]: comp,
                },
              }
            : m,
        ),
      );
    } catch (err: unknown) {
      setMemberActionError(
        err instanceof Error ? err.message : 'Σφάλμα κατά τη διαπολιτισμική σύγκριση.',
      );
    } finally {
      setComparingKey(null);
    }
  };

  const handleDownloadReplyPdf = async (msg: ChatMessage, msgIdx: number) => {
    if (!user || pdfDownloadingId === msg.id) return;
    setPdfDownloadingId(msg.id);
    setMemberActionError(null);

    try {
      const token = await getIdToken();
      if (!token) {
        throw new Error('Η συνεδρία μέλους έληξε. Συνδέσου ξανά από τις Ρυθμίσεις.');
      }

      const comparisonList = Object.values(msg.comparisons ?? {});
      const res = await fetch('/api/chat/pdf', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          slug: philosopher.slug,
          question: resolveQuestionForAssistant(msgIdx, msg),
          answer: msg.content,
          citation: msg.citation ?? `Πηγή: ${philosopher.keyQuoteSource}`,
          comparisons: comparisonList,
        }),
      });

      if (!res.ok) {
        const errData = (await res.json().catch(() => ({}))) as {error?: string};
        throw new Error(errData.error || 'Αποτυχία δημιουργίας αρχείου PDF.');
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${philosopher.slug}-dialogue.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    } catch (err: unknown) {
      setMemberActionError(
        err instanceof Error ? err.message : 'Αδυναμία εξαγωγής της απάντησης σε PDF.',
      );
    } finally {
      setPdfDownloadingId(null);
    }
  };

  const handleCopyWithCitation = async (msg: ChatMessage) => {
    const cleanContent = stripMarkdown(msg.content);
    const formatted = `${philosopher.name}:\n${cleanContent}\n\n${msg.citation ?? `${t('Πηγή', 'Source')}: ${philosopher.keyQuoteSource}`}`;
    try {
      await navigator.clipboard.writeText(formatted);
      setCopiedMsgId(msg.id);
      setTimeout(() => {
        setCopiedMsgId((curr) => (curr === msg.id ? null : curr));
      }, 2200);
    } catch {
      // Clipboard fallback ignored if blocked
    }
  };

  const handleSaveDialogue = () => {
    if (messages.length === 0) return;
    const ok = saveDialogueToStorage(philosopher, messages);
    if (ok) {
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2500);
    }
  };

  const handleResetDialogue = () => {
    setMessages([]);
    setError(null);
    setMemberActionError(null);
    setActivePassage(null);
    setSavedNotice(false);
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, SavedDialogueEntry>;
        delete parsed[philosopher.slug];
        localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
      }
    } catch {
      // Ignore storage cleanup error
    }
  };

  const firstName =
    lang === 'en' && philosopher.nameEn
      ? philosopher.nameEn
      : philosopher.name.split(' ')[0];
  const hasConversation = messages.length > 0 || isLoading || !!error;
  const isFullMobileReader = variant === 'mobile-inline' && isMobileExpanded;

  return (
    <div
      ref={containerRef}
      className={
        isFullMobileReader
          ? 'fixed inset-0 z-40 flex flex-col bg-[#F4EFE2] dark:bg-[#25241F] text-[#2B2A25] dark:text-[#ECE6D4]'
          : `relative rounded-2xl border border-[#9D9D8C]/55 dark:border-[#6E6E60]/60 bg-[#F4EFE2] dark:bg-[#25241F] flex flex-col ${
              variant === 'desktop-panel' ? 'lg:h-[calc(100vh-7.5rem)] lg:sticky lg:top-20' : ''
            }`
      }
    >
      {/* Chat Header */}
      <div className="px-4 py-3 border-b border-[#9D9D8C]/35 dark:border-[#6E6E60]/45 flex items-center justify-between gap-2 shrink-0">
        <div className="min-w-0 flex items-center gap-2.5">
          {isFullMobileReader && (
            <button
              type="button"
              onClick={() => setIsMobileExpanded(false)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[38px] rounded-lg border border-[#9D9D8C]/55 dark:border-[#6E6E60]/60 bg-[#ECE6D4] dark:bg-[#1B1B18] text-xs font-semibold text-[#2B2A25] dark:text-[#ECE6D4] shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              {t('Επιστροφή στο Προφίλ', 'Back to Profile')}
            </button>
          )}
          <div className="min-w-0">
            <h2 className="font-serif-slab text-sm sm:text-base font-semibold text-[#2B2A25] dark:text-[#ECE6D4] truncate">
              {isFullMobileReader
                ? philosopher.name
                : t(`Διάλογος με τον ${firstName}`, `Dialogue with ${firstName}`)}
            </h2>
            {!isFullMobileReader && (
              <p className="text-[11px] text-[#5C5C50] dark:text-[#B5B2A2] truncate">
                {t(
                  'Αποκλειστικά βάσει σωζόμενων κειμένων & μαρτυριών',
                  'Strictly grounded in surviving works & testimonies',
                )}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {messages.length > 0 && (
            <>
              <button
                type="button"
                onClick={handleSaveDialogue}
                aria-label={t('Αποθήκευση Διαλόγου', 'Save Dialogue')}
                title={t('Αποθήκευση Διαλόγου', 'Save Dialogue')}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[34px] rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                  savedNotice
                    ? 'border-[#8A5A3B] bg-[#8A5A3B]/15 text-[#8A5A3B] dark:border-[#C59B6D] dark:text-[#C59B6D]'
                    : 'border-[#9D9D8C]/45 dark:border-[#6E6E60]/55 text-[#5C5C50] dark:text-[#B5B2A2] hover:text-[#2B2A25] dark:hover:text-[#ECE6D4]'
                }`}
              >
                {savedNotice ? (
                  <>
                    <BookmarkCheck className="w-3.5 h-3.5" />
                    <span className={isFullMobileReader ? 'inline' : 'hidden sm:inline'}>
                      {t('Αποθηκεύτηκε', 'Saved')}
                    </span>
                  </>
                ) : (
                  <>
                    <Bookmark className="w-3.5 h-3.5" />
                    <span className={isFullMobileReader ? 'inline' : 'hidden sm:inline'}>
                      {t('Αποθήκευση Διαλόγου', 'Save Dialogue')}
                    </span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleResetDialogue}
                aria-label={t('Νέα συνομιλία', 'New conversation')}
                title={t('Νέα συνομιλία', 'New conversation')}
                className="p-2 rounded-lg text-[#5C5C50] dark:text-[#B5B2A2] hover:bg-[#9D9D8C]/20 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Scrollable Conversation Area */}
      {(variant === 'desktop-panel' || hasConversation || isFullMobileReader) && (
        <div
          ref={scrollRef}
          className={`flex-1 overflow-y-auto px-4 py-4 space-y-4 ${
            variant === 'mobile-inline' && !isFullMobileReader ? 'max-h-[46vh]' : ''
          }`}
        >
          {messages.length === 0 && !isLoading && !error && (
            <div className="space-y-3 text-sm text-[#5C5C50] dark:text-[#B5B2A2] leading-relaxed">
              <p className="font-serif-slab italic text-[#2B2A25] dark:text-[#ECE6D4]">
                «{philosopher.keyQuote}»
              </p>
              <p className="text-xs">— {philosopher.keyQuoteSource}</p>
              <p className="pt-2 border-t border-[#9D9D8C]/30 dark:border-[#6E6E60]/40">
                {t(
                  `Θέσε μια ερώτηση παρακάτω. Κάθε απάντηση αντλείται αυστηρά από το διασωθέν έργο (${philosopher.preservationLabel}) με παραπομπές στα πρωτότυπα χωρία.`,
                  `Ask a question below. Every reply is strictly grounded in surviving works (${philosopher.preservationLabel}) with authentic passage citations.`,
                )}
              </p>
            </div>
          )}

          {messages.map((msg, msgIdx) => {
            const isStreamingThis = streamingId === msg.id;
            const sources = msg.sources ?? [];
            const egyptComparison = msg.comparisons?.egypt;
            const dzogchenComparison = msg.comparisons?.dzogchen;

            return (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[92%] rounded-xl px-4 py-3 text-base leading-relaxed whitespace-pre-line ${
                    msg.role === 'user'
                      ? 'bg-[#8A5A3B] text-[#F4EFE2] dark:bg-[#C59B6D] dark:text-[#1B1B18]'
                      : 'bg-[#ECE6D4] dark:bg-[#1B1B18] text-[#2B2A25] dark:text-[#ECE6D4] border border-[#9D9D8C]/40 dark:border-[#6E6E60]/50'
                  }`}
                >
                  {msg.role === 'assistant'
                    ? msg.content
                      ? renderFormattedText(msg.content)
                      : isStreamingThis
                        ? '...'
                        : ''
                    : msg.content}
                </div>

                {/* Clickable Citation Chips + Copy + Wisdom Card + Member Actions */}
                {msg.role === 'assistant' && !isStreamingThis && msg.content.trim() && (
                  <div className="mt-2 max-w-[94%] space-y-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {msg.citation && (
                        <button
                          type="button"
                          onClick={() => {
                            const matched =
                              sources.find((s) =>
                                msg.citation?.toLowerCase().includes(s.passageRef.toLowerCase()),
                              ) ??
                              sources[0] ?? {
                                id: `${msg.id}-primary`,
                                passageRef:
                                  msg.citation?.replace(/^(Πηγή:|Source:)\s*/i, '') ??
                                  philosopher.keyQuoteSource,
                                textAncient: philosopher.keyQuote,
                                textModernEl: philosopher.authenticCorpusNotes,
                              };
                            setActivePassage(matched);
                          }}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[32px] rounded-lg border border-[#8A5A3B]/45 dark:border-[#C59B6D]/50 bg-[#ECE6D4] dark:bg-[#1B1B18] hover:border-[#8A5A3B] dark:hover:border-[#C59B6D] text-xs font-medium text-[#8A5A3B] dark:text-[#C59B6D] text-left transition-colors cursor-pointer"
                        >
                          <BookOpen className="w-3.5 h-3.5 shrink-0" />
                          <span>[{msg.citation}]</span>
                        </button>
                      )}

                      {sources.slice(0, 3).map((src) => (
                        <button
                          key={src.id}
                          type="button"
                          onClick={() => setActivePassage(src)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[32px] rounded-lg border border-[#9D9D8C]/50 dark:border-[#6E6E60]/55 bg-[#F4EFE2] dark:bg-[#25241F] hover:border-[#8A5A3B] dark:hover:border-[#C59B6D] text-[11px] font-medium text-[#5C5C50] dark:text-[#B5B2A2] hover:text-[#2B2A25] dark:hover:text-[#ECE6D4] transition-colors cursor-pointer"
                        >
                          <span>{src.passageRef}</span>
                        </button>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleCopyWithCitation(msg)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 min-h-[30px] rounded-md text-[11px] font-medium text-[#5C5C50] dark:text-[#B5B2A2] hover:text-[#2B2A25] dark:hover:text-[#ECE6D4] hover:bg-[#9D9D8C]/15 transition-colors cursor-pointer"
                      >
                        {copiedMsgId === msg.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#8A5A3B] dark:text-[#C59B6D]" />
                            <span>{t('Αντιγράφηκε με πηγή', 'Copied with citation')}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>{t('Αντιγραφή Απάντησης με Πηγή', 'Copy Reply with Source')}</span>
                          </>
                        )}
                      </button>

                      {onCreateWisdomCard && (
                        <button
                          type="button"
                          onClick={() =>
                            onCreateWisdomCard({
                              philosopher,
                              quoteText: stripMarkdown(msg.content),
                              citation:
                                msg.citation ?? `${t('Πηγή', 'Source')}: ${philosopher.keyQuoteSource}`,
                            })
                          }
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 min-h-[30px] rounded-md text-[11px] font-semibold text-[#8A5A3B] dark:text-[#C59B6D] hover:bg-[#8A5A3B]/10 transition-colors cursor-pointer"
                        >
                          <ImageIcon className="w-3.5 h-3.5" />
                          <span>{t('Δημιουργία Κάρτας Σοφίας', 'Create Wisdom Card')}</span>
                        </button>
                      )}

                      {variant === 'mobile-inline' && !isFullMobileReader && (
                        <button
                          type="button"
                          onClick={() => setIsMobileExpanded(true)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 min-h-[30px] rounded-md text-[11px] font-semibold text-[#8A5A3B] dark:text-[#C59B6D] underline underline-offset-4 cursor-pointer"
                        >
                          {t('Πλήρης προβολή ανάγνωσης', 'Full reading view')}
                        </button>
                      )}
                    </div>

                    {/* Member-Only Exclusive Actions (Strictly Hidden When Signed Out) */}
                    {user && (
                      <div className="pt-1.5 border-t border-[#9D9D8C]/30 dark:border-[#6E6E60]/35 flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          disabled={pdfDownloadingId === msg.id}
                          onClick={() => void handleDownloadReplyPdf(msg, msgIdx)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[32px] rounded-lg border border-[#8A5A3B]/50 dark:border-[#C59B6D]/55 bg-[#ECE6D4] dark:bg-[#1B1B18] hover:border-[#8A5A3B] dark:hover:border-[#C59B6D] text-[11px] font-semibold text-[#8A5A3B] dark:text-[#C59B6D] transition-colors cursor-pointer disabled:opacity-60"
                        >
                          {pdfDownloadingId === msg.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <FileDown className="w-3.5 h-3.5" />
                          )}
                          <span>Κατέβασμα σε PDF</span>
                        </button>

                        <button
                          type="button"
                          disabled={comparingKey === `${msg.id}-egypt`}
                          onClick={() => void handleCompareTradition(msg, msgIdx, 'egypt')}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[32px] rounded-lg border text-[11px] font-semibold transition-colors cursor-pointer ${
                            egyptComparison
                              ? 'border-[#8A5A3B] dark:border-[#C59B6D] bg-[#8A5A3B]/15 dark:bg-[#C59B6D]/15 text-[#8A5A3B] dark:text-[#C59B6D]'
                              : 'border-[#9D9D8C]/55 dark:border-[#6E6E60]/60 bg-[#F4EFE2] dark:bg-[#25241F] hover:border-[#8A5A3B] dark:hover:border-[#C59B6D] text-[#2B2A25] dark:text-[#ECE6D4]'
                          }`}
                        >
                          {comparingKey === `${msg.id}-egypt` ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Compass className="w-3.5 h-3.5" />
                          )}
                          <span>Τι λέει η Αρχαία Αίγυπτος</span>
                        </button>

                        <button
                          type="button"
                          disabled={comparingKey === `${msg.id}-dzogchen`}
                          onClick={() => void handleCompareTradition(msg, msgIdx, 'dzogchen')}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[32px] rounded-lg border text-[11px] font-semibold transition-colors cursor-pointer ${
                            dzogchenComparison
                              ? 'border-[#8A5A3B] dark:border-[#C59B6D] bg-[#8A5A3B]/15 dark:bg-[#C59B6D]/15 text-[#8A5A3B] dark:text-[#C59B6D]'
                              : 'border-[#9D9D8C]/55 dark:border-[#6E6E60]/60 bg-[#F4EFE2] dark:bg-[#25241F] hover:border-[#8A5A3B] dark:hover:border-[#C59B6D] text-[#2B2A25] dark:text-[#ECE6D4]'
                          }`}
                        >
                          {comparingKey === `${msg.id}-dzogchen` ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Sparkles className="w-3.5 h-3.5" />
                          )}
                          <span>Τι λέει η διδασκαλία Dzogchen</span>
                        </button>
                      </div>
                    )}

                    {/* Rendered Member Cross-Cultural Comparison Cards */}
                    {user && (egyptComparison || dzogchenComparison) && (
                      <div className="space-y-2.5 pt-1">
                        {[egyptComparison, dzogchenComparison]
                          .filter((c): c is TraditionComparison => Boolean(c))
                          .map((comp) => {
                            const imagePath =
                              comp.tradition === 'egypt'
                                ? '/src/assets/images/egypt_maat_sanctuary_1795825610325.jpg'
                                : '/src/assets/images/dzogchen_tibetan_sanctuary_1795825610906.jpg';
                            return (
                              <div
                                key={comp.tradition}
                                className="rounded-xl border border-[#8A5A3B]/45 dark:border-[#C59B6D]/50 bg-[#ECE6D4]/85 dark:bg-[#1B1B18]/85 p-3.5 space-y-2 text-xs sm:text-sm"
                              >
                                <div className="flex items-start gap-3">
                                  {enrichedEdition && (
                                    <img
                                      src={imagePath}
                                      alt={comp.title}
                                      referrerPolicy="no-referrer"
                                      className="w-16 h-16 rounded-lg object-cover border border-[#9D9D8C]/50 shrink-0"
                                    />
                                  )}
                                  <div className="min-w-0 flex-1">
                                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8A5A3B] dark:text-[#C59B6D]">
                                      Συγκριτική Προσέγγιση
                                    </p>
                                    <h4 className="font-display font-bold text-base text-[#2B2A25] dark:text-[#ECE6D4]">
                                      {comp.title}
                                    </h4>
                                  </div>
                                </div>
                                <div className="text-[#2B2A25] dark:text-[#ECE6D4] leading-relaxed whitespace-pre-line">
                                  {renderFormattedText(comp.summary)}
                                </div>
                                <div className="grid grid-cols-1 gap-1.5 pt-1 border-t border-[#9D9D8C]/35 dark:border-[#6E6E60]/40 text-xs">
                                  <p className="text-[#2B2A25] dark:text-[#ECE6D4]">
                                    <strong className="text-[#8A5A3B] dark:text-[#C59B6D]">
                                      Κοινός τόπος:{' '}
                                    </strong>
                                    {renderFormattedText(comp.keyParallel)}
                                  </p>
                                  <p className="text-[#2B2A25] dark:text-[#ECE6D4]">
                                    <strong className="text-[#8A5A3B] dark:text-[#C59B6D]">
                                      Ειδοποιός διαφορά:{' '}
                                    </strong>
                                    {renderFormattedText(comp.keyDifference)}
                                  </p>
                                  <p className="text-[11px] italic text-[#5C5C50] dark:text-[#B5B2A2]">
                                    Πηγή: {comp.sourceRef}
                                  </p>
                                </div>
                              </div>
                            );
                          })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {isLoading && (
            <div className="flex items-center gap-2.5 text-sm text-[#5C5C50] dark:text-[#B5B2A2] py-1">
              <span className="inline-block w-2 h-2 rounded-full bg-[#8A5A3B] dark:bg-[#C59B6D] animate-bounce" />
              <span className="font-serif-slab italic">
                {t(
                  `Ο ${firstName} ανατρέχει στα σωζόμενα χωρία...`,
                  `${firstName} is consulting the surviving passages...`,
                )}
              </span>
            </div>
          )}

          {error && (
            <div className="p-3 rounded-xl border border-[#8A5A3B]/50 bg-[#8A5A3B]/10 text-sm text-[#2B2A25] dark:text-[#ECE6D4]">
              {error}
            </div>
          )}

          {memberActionError && (
            <div className="p-3 rounded-xl border border-[#8A5A3B]/50 bg-[#8A5A3B]/10 text-xs sm:text-sm text-[#2B2A25] dark:text-[#ECE6D4]">
              {memberActionError}
            </div>
          )}
        </div>
      )}

      {/* Source Passage Drawer */}
      {activePassage && (
        <div
          className="border-t border-[#8A5A3B]/50 dark:border-[#C59B6D]/50 bg-[#ECE6D4] dark:bg-[#1B1B18] px-4 py-3.5 space-y-2 shrink-0"
          role="region"
          aria-label={t('Πρωτότυπο Απόσπασμα Πηγής', 'Primary Source Passage')}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8A5A3B] dark:text-[#C59B6D]">
                {t('Αυθεντικό Χωρίο Corpus', 'Authentic Corpus Passage')}
              </p>
              <p className="font-display font-bold text-base text-[#2B2A25] dark:text-[#ECE6D4]">
                {activePassage.passageRef}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActivePassage(null)}
              aria-label={t('Κλείσιμο αποσπάσματος', 'Close passage')}
              className="p-1.5 rounded-lg text-[#5C5C50] dark:text-[#B5B2A2] hover:bg-[#9D9D8C]/20 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="font-serif-slab italic text-sm text-[#2B2A25] dark:text-[#ECE6D4] leading-relaxed">
            «{activePassage.textAncient}»
          </p>
          <p className="text-xs text-[#5C5C50] dark:text-[#B5B2A2] leading-relaxed">
            {activePassage.textModernEl}
          </p>
        </div>
      )}

      {/* Starter Questions + Input Box (500-char guardrail) */}
      <div className="p-3.5 sm:p-4 border-t border-[#9D9D8C]/30 dark:border-[#6E6E60]/40 space-y-3 shrink-0 bg-[#F4EFE2] dark:bg-[#25241F]">
        {messages.length === 0 && (
          <div className="flex flex-wrap gap-2">
            {philosopher.starterQuestions.slice(0, 3).map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => void sendMessage(q)}
                disabled={isLoading}
                className="text-left px-3 py-1.5 min-h-[36px] rounded-lg border border-[#9D9D8C]/55 dark:border-[#6E6E60]/60 bg-[#ECE6D4]/75 dark:bg-[#1B1B18]/75 hover:border-[#8A5A3B] dark:hover:border-[#C59B6D] text-xs font-medium text-[#2B2A25] dark:text-[#ECE6D4] transition-colors cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendMessage();
          }}
          className="space-y-1.5"
        >
          <div className="flex items-center gap-2">
            <input
              ref={inputRef}
              type="text"
              value={input}
              maxLength={MAX_INPUT_CHARS}
              onChange={(e) => setInput(e.target.value.slice(0, MAX_INPUT_CHARS))}
              placeholder={t(
                `Ρώτησε τον ${firstName}... (βάσει των αυθεντικών του έργων)`,
                `Ask ${firstName}... (grounded in surviving works)`,
              )}
              aria-label={t('Ερώτηση προς τον φιλόσοφο', 'Question for the philosopher')}
              disabled={isLoading}
              className="flex-1 min-w-0 px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#9D9D8C]/60 dark:border-[#6E6E60] bg-[#ECE6D4] dark:bg-[#1B1B18] text-sm sm:text-base text-[#2B2A25] dark:text-[#ECE6D4] placeholder:text-[#5C5C50]/80 dark:placeholder:text-[#B5B2A2]/75 focus:outline-none focus:ring-2 focus:ring-[#8A5A3B] dark:focus:ring-[#C59B6D]"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              aria-label={t('Αποστολή ερώτησης', 'Send question')}
              className="min-w-[44px] min-h-[44px] px-4 rounded-xl bg-[#8A5A3B] hover:bg-[#73492E] disabled:opacity-50 dark:bg-[#C59B6D] dark:hover:bg-[#D4AE82] text-[#F4EFE2] dark:text-[#1B1B18] flex items-center justify-center transition-colors shrink-0 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>

          {input.length >= 380 && (
            <p className="text-[11px] text-right tabular-nums text-[#5C5C50] dark:text-[#B5B2A2]">
              {input.length} / {MAX_INPUT_CHARS}
            </p>
          )}
        </form>
      </div>
    </div>
  );
}
