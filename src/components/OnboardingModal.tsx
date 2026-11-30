import {
  ArrowRight,
  BookOpen,
  Compass,
  Gamepad2,
  MessageSquare,
  Search,
  Shuffle,
  UserPlus,
  X,
} from 'lucide-react';
import {useEffect, useRef, useState} from 'react';
import {useFocusTrap} from '../hooks/useFocusTrap';

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTryExample: (slug: string, question: string) => void;
}

interface MindmapStep {
  number: string;
  title: string;
  subtitle: string;
  description: string;
  icon: typeof Search;
  branchSide: 'left' | 'right';
}

interface StarterExample {
  slug: string;
  philosopherName: string;
  era: string;
  question: string;
  hint: string;
}

const MINDMAP_STEPS: MindmapStep[] = [
  {
    number: '01',
    title: 'Εξερεύνησε το Αρχείο των 68 Φιλοσόφων',
    subtitle: 'Πρώτο Βήμα · Πλοήγηση & Αναζήτηση',
    description:
      'Φιλτράρισε κατά εποχή (Προσωκρατικοί, Κλασικοί, Ελληνιστικοί, Ρωμαϊκοί, Ύστερη Αρχαιότητα), κατά έννοια (Λόγος, Ευδαιμονία, Αταραξία) ή αναζήτησε απευθείας στοχαστή.',
    icon: Search,
    branchSide: 'left',
  },
  {
    number: '02',
    title: 'Άνοιξε το Προφίλ & τις Αυθεντικές Πηγές',
    subtitle: 'Δεύτερο Βήμα · Πρωτογενή Κείμενα',
    description:
      'Δες αν τα έργα σώζονται ακέραια, αποσπασματικά ή μέσω μαρτυριών. Πάτησε «Σωζόμενα Έργα & Άδειες» πάνω αριστερά για επίσημους online συνδέσμους (Βικιθήκη, Perseus, Internet Archive).',
    icon: BookOpen,
    branchSide: 'right',
  },
  {
    number: '03',
    title: 'Συνομίλησε με τον Φιλόσοφο (AI Chat)',
    subtitle: 'Τρίτο Βήμα · Τεκμηριωμένος Διάλογος',
    description:
      'Γράψε την ερώτησή σου ή επίλεξε έτοιμη ερώτηση εκκίνησης. Ο διάλογος απαντά αυστηρά βάσει των σωζόμενων κειμένων (DK, SVF, CAG, OCT, Πάπυροι) και παράγει «Κάρτα Σοφίας».',
    icon: MessageSquare,
    branchSide: 'left',
  },
  {
    number: '04',
    title: 'Δοκίμασε Παιχνίδια, Ερωτήσεις, Κουίζ & City',
    subtitle: 'Τέταρτο Βήμα · Βιωματική Μελέτη',
    description:
      'Πέρα από το αρχείο, σύγκρινε φιλοσόφους στις «20 Μεγάλες Ερωτήσεις», παίξε τον Σωκρατικό Έλεγχο, ανακάλυψε τη σχολή σου στα «Κουίζ» ή παίξε «Unlock the City» με μνημεία.',
    icon: Gamepad2,
    branchSide: 'right',
  },
  {
    number: '05',
    title: 'Προαιρετικός Λογαριασμός Μέλους (Ρυθμίσεις)',
    subtitle: 'Πέμπτο Βήμα · Προσωπικά Εργαλεία',
    description:
      'Όλη η βασική πλατφόρμα είναι δωρεάν χωρίς εγγραφή. Με προφίλ Google στις Ρυθμίσεις ξεκλειδώνεις εξαγωγή απαντήσεων σε PDF, συγκρίσεις Αίγυπτος / Dzogchen, Σκοτεινό Θέμα & Μινωικό Ταξίδι.',
    icon: UserPlus,
    branchSide: 'left',
  },
];

const STARTER_EXAMPLES: StarterExample[] = [
  {
    slug: 'sokratis',
    philosopherName: 'Σωκράτης',
    era: 'Κλασική Αθήνα',
    question:
      'Γιατί υποστηρίζεις ότι κανείς δεν πράττει το κακό εκούσια και πώς συνδέεται αυτό με τη γνώση;',
    hint: 'Μαιευτικός διάλογος βάσει των πρώιμων πλατωνικών διαλόγων (Πρωταγόρας, Γοργίας).',
  },
  {
    slug: 'irakleitos',
    philosopherName: 'Ηράκλειτος',
    era: 'Προσωκρατικοί · Έφεσος',
    question:
      'Τι εννοείς όταν λες ότι «πόλεμος πάντων μεν πατήρ εστι» και πώς συνδέεται με την αρμονία του Λόγου;',
    hint: 'Απάντηση θεμελιωμένη στα αυθεντικά αποσπάσματα Diels–Kranz (DK 22 B53, B51).',
  },
  {
    slug: 'epikouros',
    philosopherName: 'Επίκουρος',
    era: 'Ελληνιστική Εποχή · Κήπος',
    question:
      'Πώς μπορεί ένας άνθρωπος σήμερα να φτάσει στην αταραξία και να ξεπεράσει τον φόβο του μέλλοντος;',
    hint: 'Από την «Επιστολή προς Μενοικέα» και τις «Κύριες Δόξες» (Τετραφάρμακος).',
  },
  {
    slug: 'aristotelis',
    philosopherName: 'Αριστοτέλης',
    era: 'Κλασική Εποχή · Λύκειο',
    question:
      'Τι είναι η μεσότητα της αρετής στα Ηθικά Νικομάχεια και πώς καλλιεργείται μέσα από την έξη;',
    hint: 'Θεμελιωμένο στα Ηθικά Νικομάχεια (Βιβλίο Β΄) σε κριτική έκδοση OCT.',
  },
  {
    slug: 'epiktitos',
    philosopherName: 'Επίκτητος',
    era: 'Ρωμαϊκή Στοά',
    question:
      'Ποια πράγματα εξαρτώνται πραγματικά από εμάς (εφ’ ημίν) και πώς να αντιμετωπίζω όσα δεν ελέγχω;',
    hint: 'Από το «Εγχειρίδιον» §1 και τις «Διατριβές» όπως τις κατέγραψε ο Αρριανός.',
  },
  {
    slug: 'platon',
    philosopherName: 'Πλάτων',
    era: 'Κλασική Αθήνα · Ακαδημία',
    question:
      'Τι συμβολίζει η Αλληγορία του Σπηλαίου στην Πολιτεία για την παιδεία και την επιστροφή στην πόλη;',
    hint: 'Διάλογος βασισμένος στην «Πολιτεία» (Βιβλίο Ζ΄, 514a–520e).',
  },
  {
    slug: 'markos-avrilios',
    philosopherName: 'Μάρκος Αυρήλιος',
    era: 'Ρωμαϊκή Εποχή',
    question:
      'Πώς διατηρούσες το εσωτερικό σου φρούριο ακλόνητο ανάμεσα στα βάρη της διακυβέρνησης και της κρίσης;',
    hint: 'Από το έργο «Τὰ εἰς ἑαυτόν» (Βιβλία Δ΄ & Η΄).',
  },
  {
    slug: 'ypatia',
    philosopherName: 'Υπατία',
    era: 'Ύστερη Αρχαιότητα · Αλεξάνδρεια',
    question:
      'Πώς συνδέονται τα μαθηματικά και η αστρονομία με τη φιλοσοφική άνοδο της ψυχής;',
    hint: 'Μαρτυρίες Συνέσιου Κυρήνης και αρχαία αλεξανδρινή παράδοση.',
  },
];

function pickRandomIndex(exclude?: number): number {
  if (STARTER_EXAMPLES.length <= 1) return 0;
  let next = Math.floor(Math.random() * STARTER_EXAMPLES.length);
  while (next === exclude) {
    next = Math.floor(Math.random() * STARTER_EXAMPLES.length);
  }
  return next;
}

export function OnboardingModal({
  isOpen,
  onClose,
  onTryExample,
}: OnboardingModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const [exampleIdx, setExampleIdx] = useState<number>(() => pickRandomIndex());

  useFocusTrap(isOpen, dialogRef, onClose);

  useEffect(() => {
    if (isOpen) {
      setExampleIdx((prev) => pickRandomIndex(prev));
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const activeExample = STARTER_EXAMPLES[exampleIdx] ?? STARTER_EXAMPLES[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2B2A25]/65 dark:bg-[#1B1B18]/80 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-modal-title"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#9D9D8C] dark:border-[#6E6E60] bg-[#F4EFE2] dark:bg-[#25241F] text-[#2B2A25] dark:text-[#ECE6D4] shadow-2xl p-5 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#9D9D8C]/40 dark:border-[#6E6E60]/50 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#8A5A3B]/15 dark:bg-[#C59B6D]/15 text-[#8A5A3B] dark:text-[#C59B6D] flex items-center justify-center shrink-0">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-serif-slab font-semibold uppercase tracking-wider text-[#8A5A3B] dark:text-[#C59B6D]">
                Οδηγός Πλοήγησης · Mindmap
              </p>
              <h2
                id="onboarding-modal-title"
                className="font-display text-xl sm:text-2xl font-bold tracking-tight"
              >
                Ξεκίνα εδώ (Onboarding)
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Κλείσιμο οδηγού χρήσης"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-[#5C5C50] dark:text-[#B5B2A2] hover:bg-[#9D9D8C]/20 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Visual Mindmap Structure */}
        <div className="mt-6">
          {/* Root Mindmap Node */}
          <div className="flex flex-col items-center">
            <div className="px-5 py-3.5 rounded-xl border-2 border-[#8A5A3B] dark:border-[#C59B6D] bg-[#ECE6D4] dark:bg-[#1B1B18] text-center shadow-sm max-w-md w-full">
              <p className="text-[11px] font-serif-slab font-bold uppercase tracking-widest text-[#8A5A3B] dark:text-[#C59B6D]">
                Κεντρικός Χάρτης Σκέψης
              </p>
              <p className="mt-0.5 font-display text-lg font-extrabold text-[#2B2A25] dark:text-[#ECE6D4]">
                Ψηφιακή Αγορά — Διαδρομή Μελέτης
              </p>
            </div>
            {/* Central connector stem */}
            <div className="w-0.5 h-6 bg-[#8A5A3B]/50 dark:bg-[#C59B6D]/50" aria-hidden="true" />
          </div>

          {/* Ordered Mindmap Spine & Branch Nodes */}
          <div className="relative mx-auto max-w-3xl">
            {/* Desktop vertical central spine */}
            <div
              className="hidden md:block absolute left-1/2 top-0 bottom-0 w-0.5 -translate-x-1/2 bg-[#8A5A3B]/35 dark:bg-[#C59B6D]/35"
              aria-hidden="true"
            />
            {/* Mobile vertical left spine */}
            <div
              className="md:hidden absolute left-4 top-2 bottom-2 w-0.5 bg-[#8A5A3B]/35 dark:bg-[#C59B6D]/35"
              aria-hidden="true"
            />

            <div className="space-y-4 sm:space-y-5">
              {MINDMAP_STEPS.map((step) => {
                const Icon = step.icon;
                const isLeft = step.branchSide === 'left';

                return (
                  <div
                    key={step.number}
                    className={`relative flex items-center md:justify-between ${
                      isLeft ? 'md:flex-row' : 'md:flex-row-reverse'
                    }`}
                  >
                    {/* Branch card */}
                    <div
                      className={`ml-10 md:ml-0 md:w-[46%] rounded-xl border border-[#9D9D8C]/50 dark:border-[#6E6E60]/60 bg-[#ECE6D4]/90 dark:bg-[#1B1B18]/80 p-4 space-y-1.5 relative ${
                        isLeft ? 'md:mr-auto' : 'md:ml-auto'
                      }`}
                    >
                      {/* Horizontal branch connector line on desktop */}
                      <span
                        aria-hidden="true"
                        className={`hidden md:block absolute top-1/2 -translate-y-1/2 w-[8.8%] h-0.5 bg-[#8A5A3B]/45 dark:bg-[#C59B6D]/45 ${
                          isLeft ? '-right-[8.8%]' : '-left-[8.8%]'
                        }`}
                      />
                      {/* Horizontal branch connector line on mobile */}
                      <span
                        aria-hidden="true"
                        className="md:hidden absolute top-6 -left-6 w-6 h-0.5 bg-[#8A5A3B]/45 dark:bg-[#C59B6D]/45"
                      />

                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-serif-slab font-bold uppercase tracking-wider text-[#8A5A3B] dark:text-[#C59B6D]">
                          <Icon className="w-3.5 h-3.5 shrink-0" />
                          <span>Βήμα {step.number}</span>
                        </span>
                        <span className="text-[11px] text-[#5C5C50] dark:text-[#B5B2A2]">
                          {step.subtitle}
                        </span>
                      </div>

                      <h3 className="font-display text-base font-bold text-[#2B2A25] dark:text-[#ECE6D4]">
                        {step.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#5C5C50] dark:text-[#B5B2A2] leading-relaxed">
                        {step.description}
                      </p>
                    </div>

                    {/* Central Node Junction Dot (desktop) */}
                    <div
                      aria-hidden="true"
                      className="hidden md:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-7 h-7 rounded-full border-2 border-[#8A5A3B] dark:border-[#C59B6D] bg-[#F4EFE2] dark:bg-[#25241F] items-center justify-center text-[10px] font-serif-slab font-bold text-[#8A5A3B] dark:text-[#C59B6D]"
                    >
                      {step.number}
                    </div>

                    {/* Mobile Spine Dot */}
                    <div
                      aria-hidden="true"
                      className="md:hidden absolute left-1.5 top-4 w-5 h-5 rounded-full border-2 border-[#8A5A3B] dark:border-[#C59B6D] bg-[#F4EFE2] dark:bg-[#25241F] flex items-center justify-center text-[9px] font-serif-slab font-bold text-[#8A5A3B] dark:text-[#C59B6D]"
                    >
                      {Number(step.number)}
                    </div>

                    {/* Spacer for opposite branch column on desktop */}
                    <div className="hidden md:block md:w-[46%]" aria-hidden="true" />
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Random Starter Example Section */}
        <section className="mt-7 rounded-2xl border border-[#8A5A3B]/55 dark:border-[#C59B6D]/55 bg-[#ECE6D4] dark:bg-[#1B1B18] p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-serif-slab font-bold uppercase tracking-wider text-[#8A5A3B] dark:text-[#C59B6D]">
                Τυχαίο Παράδειγμα Εκκίνησης
              </p>
              <h3 className="font-display text-lg sm:text-xl font-bold text-[#2B2A25] dark:text-[#ECE6D4]">
                {activeExample.philosopherName}{' '}
                <span className="text-sm font-normal text-[#5C5C50] dark:text-[#B5B2A2]">
                  · {activeExample.era}
                </span>
              </h3>
            </div>

            <button
              type="button"
              onClick={() => setExampleIdx((prev) => pickRandomIndex(prev))}
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg border border-[#9D9D8C]/60 dark:border-[#6E6E60] bg-[#F4EFE2] dark:bg-[#25241F] hover:border-[#8A5A3B] dark:hover:border-[#C59B6D] text-xs font-semibold text-[#2B2A25] dark:text-[#ECE6D4] transition-colors cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5 text-[#8A5A3B] dark:text-[#C59B6D]" />
              <span>Άλλο τυχαίο παράδειγμα</span>
            </button>
          </div>

          <blockquote className="p-4 rounded-xl border border-[#9D9D8C]/40 dark:border-[#6E6E60]/45 bg-[#F4EFE2] dark:bg-[#25241F] text-sm sm:text-base italic font-serif-slab text-[#2B2A25] dark:text-[#ECE6D4] leading-relaxed">
            «{activeExample.question}»
          </blockquote>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs text-[#5C5C50] dark:text-[#B5B2A2]">
              {activeExample.hint}
            </p>
            <button
              type="button"
              onClick={() => {
                onClose();
                onTryExample(activeExample.slug, activeExample.question);
              }}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-[#8A5A3B] hover:bg-[#73492E] dark:bg-[#C59B6D] dark:hover:bg-[#D4AE82] text-[#F4EFE2] dark:text-[#1B1B18] text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <span>Δοκίμασε το παράδειγμα τώρα</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
