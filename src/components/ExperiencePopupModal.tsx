import {Compass, Gamepad2, HelpCircle, MapPin, Sparkles, X} from 'lucide-react';
import {useRef} from 'react';
import {useFocusTrap} from '../hooks/useFocusTrap';
import {useLanguage} from '../lib/i18n';

export type ExperienceType = 'games' | 'questions' | 'quiz' | 'city';

interface ExperiencePopupModalProps {
  experience: ExperienceType | null;
  onClose: () => void;
  onEnterExperience: (exp: ExperienceType) => void;
}

const EXPERIENCE_COPY: Record<
  ExperienceType,
  {
    titleEl: string;
    titleEn: string;
    bodyEl: string;
    bodyEn: string;
    ctaEl: string;
    ctaEn: string;
    icon: typeof Gamepad2;
  }
> = {
  games: {
    titleEl: 'Παίξε με τη Σοφία της Αρχαιότητας',
    titleEn: 'Play with Ancient Wisdom',
    bodyEl:
      'Η φιλοσοφία γεννήθηκε μέσα από τον διάλογο και την πνευματική άσκηση. Εδώ δοκιμάζεις τις δυνάμεις σου σε διαδραστικά παιχνίδια λογικής, σωκρατικών παραδόξων, αντιστοίχισης αποσπασμάτων και αριστοτελικής μεσότητας.',
    bodyEn:
      'Philosophy was born through dialogue and mental exercise. Test your reasoning in Socratic paradoxes, timed fragment matching, and the Aristotelian Virtue Mean slider.',
    ctaEl: 'Εξερεύνηση Παιχνιδιών',
    ctaEn: 'Explore Games',
    icon: Gamepad2,
  },
  questions: {
    titleEl: 'Μεγάλες Ερωτήσεις, Αληθινές Απαντήσεις',
    titleEn: 'Big Questions, Authentic Answers',
    bodyEl:
      'Δεν ξέρεις από πού να ξεκινήσεις; Διάλεξε ανάμεσα σε 20 υπαρξιακές, ηθικές ή πολιτικές ερωτήσεις και δες ταυτόχρονα πώς απαντούν διαφορετικοί φιλόσοφοι μέσα από τα αυθεντικά τους κείμενα, ή άνοιξε κατευθείαν διάλογο μαζί τους.',
    bodyEn:
      'Choose from 20 existential, ethical, or civic questions across 5 themes and compare authentic answers side by side before entering AI dialogue.',
    ctaEl: 'Δες τις Ερωτήσεις',
    ctaEn: 'View Questions',
    icon: HelpCircle,
  },
  quiz: {
    titleEl: 'Ποιος Φιλόσοφος Κρύβεται Μέσα σου;',
    titleEn: 'Which Philosopher Lives Within You?',
    bodyEl:
      'Ανακάλυψε σε ποια αρχαία ελληνική σχολή ανήκει ο τρόπος που σκέφτεσαι με ποσοστιαία ανάλυση, ή μέτρησε τις γνώσεις σου σε τρία επίπεδα δυσκολίας.',
    bodyEn:
      'Discover your ancient Greek philosophical school affinity with a full percentage breakdown, or test your knowledge across three scholarship tiers.',
    ctaEl: 'Ξεκίνα ένα Κουίζ',
    ctaEn: 'Start a Quiz',
    icon: Sparkles,
  },
  city: {
    titleEl: 'Κυνήγι Θησαυρού — Unlock the City',
    titleEn: 'Philosophical Treasure Hunt — Unlock the City',
    bodyEl:
      'Βγάλε τη φιλοσοφία έξω από την οθόνη! Ακολούθησε γρίφους σε Αθήνα, Θεσσαλονίκη ή Play Anywhere, επιβεβαίωσε τη θέση σου με GPS αν βρίσκεσαι εκεί, και συνομίλησε με τον σωστό φιλόσοφο στο AI για να ξεκλειδώσεις το επόμενο μνημείο.',
    bodyEn:
      'Take philosophy to the streets! Follow monument riddles in Athens, Thessaloniki, or Play Anywhere, verify GPS proximity optionally, and consult each philosopher via AI Chat to unlock the next station.',
    ctaEl: 'Ανακάλυψε τις Διαδρομές',
    ctaEn: 'Discover Routes',
    icon: MapPin,
  },
};

export function ExperiencePopupModal({
  experience,
  onClose,
  onEnterExperience,
}: ExperiencePopupModalProps) {
  const {lang, t} = useLanguage();
  const dialogRef = useRef<HTMLDivElement>(null);

  useFocusTrap(Boolean(experience), dialogRef, onClose);

  if (!experience) return null;
  const content = EXPERIENCE_COPY[experience];
  const Icon = content.icon;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2B2A25]/60 dark:bg-[#1B1B18]/80 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="exp-modal-title"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="w-full max-w-lg rounded-2xl border border-[#9D9D8C] dark:border-[#6E6E60] bg-[#F4EFE2] dark:bg-[#25241F] text-[#2B2A25] dark:text-[#ECE6D4] shadow-xl p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#8A5A3B]/15 dark:bg-[#C59B6D]/15 text-[#8A5A3B] dark:text-[#C59B6D] flex items-center justify-center shrink-0">
            <Icon className="w-6 h-6" />
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('Κλείσιμο παραθύρου', 'Close modal')}
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-[#5C5C50] dark:text-[#B5B2A2] hover:bg-[#9D9D8C]/20 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <h2
          id="exp-modal-title"
          className="mt-4 font-display text-2xl sm:text-3xl font-bold tracking-tight text-balance text-[#2B2A25] dark:text-[#ECE6D4]"
        >
          {lang === 'en' ? content.titleEn : content.titleEl}
        </h2>

        <p className="mt-3 text-base leading-relaxed text-[#5C5C50] dark:text-[#B5B2A2]">
          {lang === 'en' ? content.bodyEn : content.bodyEl}
        </p>

        <div className="mt-6 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-3 pt-4 border-t border-[#9D9D8C]/35 dark:border-[#6E6E60]/45">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 min-h-[44px] rounded-lg border border-[#9D9D8C]/60 dark:border-[#6E6E60] text-[#5C5C50] dark:text-[#B5B2A2] hover:text-[#2B2A25] dark:hover:text-[#ECE6D4] text-sm font-medium transition-colors cursor-pointer"
          >
            {t('Πίσω στο Αρχείο', 'Back to Archive')}
          </button>
          <button
            type="button"
            onClick={() => onEnterExperience(experience)}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg bg-[#8A5A3B] hover:bg-[#73492E] dark:bg-[#C59B6D] dark:hover:bg-[#D4AE82] text-[#F4EFE2] dark:text-[#1B1B18] text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
          >
            <Compass className="w-4 h-4" />
            {lang === 'en' ? content.ctaEn : content.ctaEl}
          </button>
        </div>
      </div>
    </div>
  );
}
