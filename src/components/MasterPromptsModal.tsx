import {
  AlertTriangle,
  Check,
  Code2,
  Copy,
  Cpu,
  Database,
  Layers,
  Lock,
  ShieldCheck,
  TerminalSquare,
  X,
} from 'lucide-react';
import {useRef, useState} from 'react';
import {useFocusTrap} from '../hooks/useFocusTrap';

interface MasterPromptsModalProps {
  isOpen: boolean;
  isMember: boolean;
  onClose: () => void;
  onSignIn?: () => void;
}

interface PromptLayer {
  step: string;
  title: string;
  whatItDoes: string;
  ifIgnored: string;
  icon: typeof Layers;
}

const MASTER_PROMPT_LAYERS: PromptLayer[] = [
  {
    step: '01',
    title: 'Αρχιτεκτονικός Χάρτης & Όρια Full-Stack',
    whatItDoes:
      'Ορίζει ρητά ποιος κώδικας εκτελείται στον client (SPA/Vite/React), ποιος στον server (Express/API routes), πού τηρούνται τα API keys (μόνο server-side `process.env`) και πώς επικοινωνούν τα στρώματα χωρίς εκτεθειμένα credentials.',
    ifIgnored:
      'Χωρίς κατανόηση αυτού του ορίου, ο χρήστης καταλήγει να βάζει κλειδιά στον browser ή να σπάει το routing μεταξύ dev & production.',
    icon: Cpu,
  },
  {
    step: '02',
    title: 'Συμβόλαιο Δεδομένων & Security Gates (Schema + Rules)',
    whatItDoes:
      'Συνδέει τα TypeScript interfaces με τη βάση δεδομένων (`firebase-blueprint.json`, `firestore.rules`, αυστηρά `hasAll`/`hasOnly` και owner-only PII isolation) ώστε κανένα πεδίο να μην αποθηκεύεται ανεξέλεγκτα.',
    ifIgnored:
      'Αν παραμεληθεί, η βάση μένει είτε εντελώς ανοιχτή σε μη εξουσιοδοτημένες εγγραφές είτε κλειδώνει τους νόμιμους χρήστες με permission errors.',
    icon: Database,
  },
  {
    step: '03',
    title: 'Τεκμηριωμένη Λογική AI, RAG & Anti-Jailbreak Guardrails',
    whatItDoes:
      'Επιβάλλει φιλτραρισμένο retrieval (`philosopher_id`), structured JSON outputs, rate limiting ανά session/UID και προστασία από prompt injection πριν κληθεί το γλωσσικό μοντέλο.',
    ifIgnored:
      'Δίχως αυτό το στρώμα, η AI «εφευρίσκει» ανύπαρκτα χωρία (hallucinations), καταναλώνει ανεξέλεγκτα quota και εκτρέπεται εκτός πλαισίου.',
    icon: ShieldCheck,
  },
  {
    step: '04',
    title: 'Σχεδιαστικό Σύστημα & Προσβασιμότητα (Design + WCAG)',
    whatItDoes:
      'Κωδικοποιεί παλέτα (contrast tokens, light/dark), τυπογραφική κλίμακα, layout grids, `useFocusTrap` στα modals και 44px touch targets ώστε η διεπαφή να μην υποβαθμίζεται σε γενόσημο template.',
    ifIgnored:
      'Οδηγεί σε άμορφα UI, αδύνατη πλοήγηση από πληκτρολόγιο/κινητό και οπτικό θόρυβο που ακυρώνει την αξία του περιεχομένου.',
    icon: Layers,
  },
  {
    step: '05',
    title: 'Ανθεκτικότητα, Fallbacks & Verification Pipeline',
    whatItDoes:
      'Ορίζει graceful degradation (π.χ. lexical fallback αν καθυστερήσουν τα embeddings, Firestore Lite έναντι WebChannel timeouts, offline caching, `tsc --noEmit` & production build check).',
    ifIgnored:
      'Η εφαρμογή καταρρέει στο πρώτο σφάλμα δικτύου, extension browser ή deployment εκτός τοπικού περιβάλλοντος.',
    icon: TerminalSquare,
  },
];

const SAMPLE_MASTER_PROMPT = `# FULL-STACK ARCHITECTURAL MASTER PROMPT (Ψηφιακή Αγορά Blueprint)
## 1. Runtime & Security Contract
- Frontend: React 19 + TypeScript + Tailwind CSS v4 (Strict token palette, WCAG AA, useFocusTrap modals)
- Backend: Express + Vite SSR/Static middleware; ALL AI & PDF endpoints on server (/api/*)
- Secrets Isolation: GEMINI_API_KEY exclusively in process.env on server; verifyMemberBearerToken() on member endpoints

## 2. Data & Auth Rules Synchronization
- Single source of truth schema mirrored between TypeScript types, firebase-blueprint.json & firestore.rules
- Auth: signInWithPopup + granular FirebaseError mapping + owner-only /users/{uid} PII document

## 3. Grounded RAG & Guardrail Pipeline
- Strict corpus filter per entity ID before prompt assembly -> semantic + lexical fallback scoring
- Anti-injection detector + per-IP/UID rate limit + mandatory citation & Markdown formatting verification

## 4. Build & Verification Gate
- Execute 'npm run lint' (tsc --noEmit) and 'npm run build' after structural edits before shipping.`;

export function MasterPromptsModal({
  isOpen,
  isMember,
  onClose,
  onSignIn,
}: MasterPromptsModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);

  useFocusTrap(isOpen, dialogRef, onClose);

  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(SAMPLE_MASTER_PROMPT);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Ignore clipboard rejection
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2B2A25]/65 dark:bg-[#1B1B18]/80 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="master-prompts-title"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#9D9D8C] dark:border-[#6E6E60] bg-[#F4EFE2] dark:bg-[#25241F] text-[#2B2A25] dark:text-[#ECE6D4] shadow-2xl p-6 sm:p-8 space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#9D9D8C]/40 dark:border-[#6E6E60]/50 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#8A5A3B]/15 dark:bg-[#C59B6D]/15 text-[#8A5A3B] dark:text-[#C59B6D] flex items-center justify-center shrink-0">
              <Code2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-serif-slab font-semibold uppercase tracking-wider text-[#8A5A3B] dark:text-[#C59B6D]">
                Προνόμια Μελών · Αρχιτεκτονική Εφαρμογών
              </p>
              <h2
                id="master-prompts-title"
                className="font-display text-xl sm:text-2xl font-bold tracking-tight"
              >
                Open Source Master Prompts — Full-Stack Οδηγοί Αρχιτεκτονικής
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Κλείσιμο παραθύρου Open Source Master Prompts"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-[#5C5C50] dark:text-[#B5B2A2] hover:bg-[#9D9D8C]/20 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Core Definition & Critical Warning */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-5 rounded-xl border border-[#8A5A3B]/45 dark:border-[#C59B6D]/50 bg-[#ECE6D4] dark:bg-[#1B1B18] space-y-2">
            <h3 className="font-display text-lg font-bold text-[#2B2A25] dark:text-[#ECE6D4]">
              Τι είναι τα Open Source Master Prompts;
            </h3>
            <p className="text-sm text-[#5C5C50] dark:text-[#B5B2A2] leading-relaxed">
              Είναι <strong>ψηφιακοί οδηγοί δημιουργίας αρχιτεκτονικής εφαρμογών</strong> —
              ολοκληρωμένα <em>Master System Prompts Full-Stack</em> που συμπυκνώνουν
              τεχνολογία παραγωγής (frontend, backend API, ασφάλεια, βάσεις δεδομένων,
              RAG και ελέγχους ποιότητας) και δίδονται{' '}
              <strong>έτοιμα προγραμματισμένα</strong> για χρήση από μηχανικούς και δημιουργούς.
            </p>
          </div>

          <div className="p-5 rounded-xl border border-[#8A5A3B]/65 dark:border-[#C59B6D]/65 bg-[#8A5A3B]/10 dark:bg-[#C59B6D]/10 space-y-2">
            <div className="flex items-center gap-2 text-[#8A5A3B] dark:text-[#C59B6D] font-bold text-sm">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>Γιατί είναι άχρηστα χωρίς κατανόηση</span>
            </div>
            <p className="text-sm text-[#2B2A25] dark:text-[#ECE6D4] leading-relaxed">
              Εάν ο χρήστης <strong>δεν γνωρίζει τι ακριβώς κάνει</strong> κάθε εντολή και
              κάθε αρχιτεκτονικό όριο μέσα στο prompt, το εργαλείο αυτό του είναι{' '}
              <strong>εντελώς άχρηστο</strong>: οδηγεί σε παραμέληση κρίσιμων δικλίδων
              ασφαλείας και σε <strong>ευτελισμό ποιοτικών υπηρεσιών</strong> που
              σχεδιάστηκαν για σοβαρή μηχανική παραγωγή.
            </p>
          </div>
        </div>

        {/* Layer-by-Layer Breakdown */}
        <div className="space-y-3">
          <h3 className="font-display text-lg font-bold text-[#2B2A25] dark:text-[#ECE6D4]">
            Τι ακριβώς κάνει κάθε στρώμα ενός Master System Prompt Full-Stack:
          </h3>

          <div className="space-y-3">
            {MASTER_PROMPT_LAYERS.map((layer) => {
              const Icon = layer.icon;
              return (
                <article
                  key={layer.step}
                  className="p-4 sm:p-5 rounded-xl border border-[#9D9D8C]/45 dark:border-[#6E6E60]/55 bg-[#ECE6D4]/85 dark:bg-[#1B1B18]/75 space-y-2"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-[#8A5A3B]/15 dark:bg-[#C59B6D]/20 text-[#8A5A3B] dark:text-[#C59B6D] font-serif-slab text-xs font-bold">
                      <Icon className="w-3.5 h-3.5" />
                      Στρώμα {layer.step}
                    </span>
                    <h4 className="font-display text-base sm:text-lg font-bold text-[#2B2A25] dark:text-[#ECE6D4]">
                      {layer.title}
                    </h4>
                  </div>

                  <p className="text-sm text-[#2B2A25] dark:text-[#ECE6D4] leading-relaxed">
                    <strong>Τι εκτελεί:</strong> {layer.whatItDoes}
                  </p>
                  <p className="text-xs text-[#5C5C50] dark:text-[#B5B2A2] pt-1 border-t border-[#9D9D8C]/30 dark:border-[#6E6E60]/35">
                    <strong className="text-[#8A5A3B] dark:text-[#C59B6D]">
                      Αν αγνοηθεί:
                    </strong>{' '}
                    {layer.ifIgnored}
                  </p>
                </article>
              );
            })}
          </div>
        </div>

        {/* Member Blueprint Preview / Copyable Prompt */}
        <div className="rounded-xl border border-[#9D9D8C]/50 dark:border-[#6E6E60]/60 bg-[#ECE6D4] dark:bg-[#1B1B18] p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-serif-slab font-bold uppercase tracking-wider text-[#8A5A3B] dark:text-[#C59B6D]">
                Δείγμα Προγραμματισμένου Προτύπου
              </p>
              <h4 className="font-display text-base font-bold text-[#2B2A25] dark:text-[#ECE6D4]">
                Full-Stack Architecture Master Prompt Blueprint
              </h4>
            </div>

            {isMember ? (
              <button
                type="button"
                onClick={() => void handleCopy()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg bg-[#8A5A3B] hover:bg-[#73492E] dark:bg-[#C59B6D] dark:hover:bg-[#D4AE82] text-[#F4EFE2] dark:text-[#1B1B18] text-xs font-semibold transition-colors cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Αντιγράφηκε' : 'Αντιγραφή Blueprint'}</span>
              </button>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8A5A3B] dark:text-[#C59B6D]">
                <Lock className="w-3.5 h-3.5" />
                <span>Αντιγραφή διαθέσιμη σε Μέλη</span>
              </span>
            )}
          </div>

          <pre className="p-3.5 rounded-lg border border-[#9D9D8C]/40 dark:border-[#6E6E60]/50 bg-[#F4EFE2] dark:bg-[#25241F] text-xs font-mono text-[#2B2A25] dark:text-[#ECE6D4] overflow-x-auto whitespace-pre-wrap leading-relaxed">
            {SAMPLE_MASTER_PROMPT}
          </pre>
        </div>

        {/* Footer Actions */}
        <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-[#9D9D8C]/40 dark:border-[#6E6E60]/50">
          {!isMember && onSignIn ? (
            <button
              type="button"
              onClick={() => {
                onClose();
                onSignIn();
              }}
              className="px-4 py-2.5 min-h-[44px] rounded-xl bg-[#8A5A3B] hover:bg-[#73492E] text-[#F4EFE2] text-sm font-semibold transition-colors cursor-pointer"
            >
              Σύνδεση / Δημιουργία Λογαριασμού
            </button>
          ) : (
            <span />
          )}

          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 min-h-[44px] rounded-xl border border-[#9D9D8C]/60 dark:border-[#6E6E60] text-sm font-semibold text-[#2B2A25] dark:text-[#ECE6D4] hover:bg-[#ECE6D4] dark:hover:bg-[#1B1B18] transition-colors cursor-pointer"
          >
            Κλείσιμο
          </button>
        </div>
      </div>
    </div>
  );
}
