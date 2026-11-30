import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Code2,
  Compass,
  FileDown,
  Image as ImageIcon,
  Landmark,
  LogIn,
  LogOut,
  Moon,
  Sparkles,
  Sun,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {useState} from 'react';
import {useAuth} from '../lib/auth';
import {MasterPromptsModal} from './MasterPromptsModal';
import {SymposiumExplainerModal} from './SymposiumExplainerModal';

interface SettingsViewProps {
  onNavigateHome: () => void;
  onNavigateMinoanJourney: () => void;
  onNavigateSymposium: () => void;
}

export function SettingsView({
  onNavigateHome,
  onNavigateMinoanJourney,
  onNavigateSymposium,
}: SettingsViewProps) {
  const {
    user,
    authLoading,
    authError,
    themePreference,
    enrichedEdition,
    signInWithGoogle,
    logout,
    setThemePreference,
    setEnrichedEdition,
    clearAuthError,
  } = useAuth();

  const [signingIn, setSigningIn] = useState(false);
  const [showMasterPromptsModal, setShowMasterPromptsModal] = useState(false);
  const [showSymposiumExplainer, setShowSymposiumExplainer] = useState(false);

  const isMember = Boolean(user);
  const isDarkActive = isMember && themePreference === 'dark';

  const handleCreateAccount = async () => {
    setSigningIn(true);
    clearAuthError();
    try {
      await signInWithGoogle();
    } finally {
      setSigningIn(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      {/* Header & Back link */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#9D9D8C]/40 dark:border-[#6E6E60]/50 pb-6">
        <div>
          <p className="text-xs font-serif-slab font-semibold tracking-wider uppercase text-[#8A5A3B] dark:text-[#C59B6D]">
            Ψηφιακή Αγορά · Ρυθμίσεις & Προφίλ
          </p>
          <h1 className="mt-1 font-display font-extrabold text-3xl sm:text-4xl text-[#2B2A25] dark:text-[#ECE6D4]">
            Ρυθμίσεις Εφαρμογής
          </h1>
          <p className="mt-2 text-sm text-[#5C5C50] dark:text-[#B5B2A2]">
            Διαχείριση λογαριασμού μέλους, προτιμήσεων εμφάνισης και ειδικών εκθέσεων.
          </p>
        </div>

        <button
          type="button"
          onClick={onNavigateHome}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[42px] rounded-xl border border-[#9D9D8C]/55 dark:border-[#6E6E60] text-sm font-medium text-[#5C5C50] dark:text-[#B5B2A2] hover:text-[#2B2A25] dark:hover:text-[#ECE6D4] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Επιστροφή στο Αρχείο
        </button>
      </div>

      {/* Auth Error Notice */}
      {authError && (
        <div
          role="alert"
          className="p-4 rounded-xl border border-[#8A5A3B]/60 bg-[#8A5A3B]/10 text-sm text-[#2B2A25] dark:text-[#ECE6D4] flex items-start justify-between gap-3"
        >
          <span>{authError}</span>
          <button
            type="button"
            onClick={clearAuthError}
            aria-label="Κλείσιμο ειδοποίησης"
            className="p-1 rounded hover:bg-[#9D9D8C]/20 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Member Appearance Controls (Rendered ONLY after signing into an account) */}
      {isMember && (
        <section className="p-6 sm:p-7 rounded-2xl border border-[#9D9D8C]/45 dark:border-[#6E6E60]/55 bg-[#F4EFE2] dark:bg-[#25241F] space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Moon className="w-5 h-5 text-[#8A5A3B] dark:text-[#C59B6D]" />
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#2B2A25] dark:text-[#ECE6D4]">
                  Σκοτεινό Θέμα (Dark Theme)
                </h2>
              </div>
              <p className="text-sm text-[#5C5C50] dark:text-[#B5B2A2] leading-relaxed">
                Ενεργοποίησε τη νυχτερινή παλέτα σχιστόλιθου για ξεκούραστη μελέτη των αρχαίων κειμένων.
              </p>
            </div>

            <button
              type="button"
              disabled={authLoading}
              onClick={() => void setThemePreference(isDarkActive ? 'light' : 'dark')}
              aria-pressed={isDarkActive}
              aria-label={
                isDarkActive
                  ? 'Ενεργό Σκοτεινό Θέμα — Μετάβαση σε Φωτεινή Περγαμηνή'
                  : 'Μετάβαση σε Σκοτεινό Θέμα'
              }
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl border border-[#8A5A3B]/60 dark:border-[#C59B6D]/65 bg-[#ECE6D4] dark:bg-[#1B1B18] text-[#2B2A25] dark:text-[#ECE6D4] hover:border-[#8A5A3B] dark:hover:border-[#C59B6D] text-sm font-semibold transition-colors shrink-0 cursor-pointer"
            >
              {isDarkActive ? (
                <>
                  <Sun className="w-4 h-4 text-[#C59B6D]" />
                  <span>Φωτεινή Περγαμηνή</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-[#8A5A3B]" />
                  <span>Σκοτεινός Σχιστόλιθος</span>
                </>
              )}
            </button>
          </div>

          <div className="pt-5 border-t border-[#9D9D8C]/35 dark:border-[#6E6E60]/45 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <ImageIcon className="w-5 h-5 text-[#8A5A3B] dark:text-[#C59B6D]" />
                <h3 className="font-display text-lg font-bold text-[#2B2A25] dark:text-[#ECE6D4]">
                  Εμπλουτισμένη Εικαστική Έκδοση
                </h3>
              </div>
              <p className="text-sm text-[#5C5C50] dark:text-[#B5B2A2]">
                Εμφάνιση επιπλέον μουσειακών εικονογραφήσεων στην αρχική σελίδα, στα προφίλ φιλοσόφων και στις πολιτισμικές συγκρίσεις.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void setEnrichedEdition(!enrichedEdition)}
              aria-pressed={enrichedEdition}
              className={`px-4 py-2.5 min-h-[44px] rounded-xl text-sm font-semibold transition-colors shrink-0 cursor-pointer ${
                enrichedEdition
                  ? 'bg-[#8A5A3B] dark:bg-[#C59B6D] text-[#F4EFE2] dark:text-[#1B1B18]'
                  : 'border border-[#9D9D8C]/60 dark:border-[#6E6E60] bg-[#ECE6D4] dark:bg-[#1B1B18] text-[#2B2A25] dark:text-[#ECE6D4]'
              }`}
            >
              {enrichedEdition ? 'Ενεργή' : 'Ανενεργή'}
            </button>
          </div>
        </section>
      )}

      {/* Profile Creation & Member Privileges Section */}
      <section className="p-6 sm:p-7 rounded-2xl border border-[#9D9D8C]/45 dark:border-[#6E6E60]/55 bg-[#F4EFE2] dark:bg-[#25241F] space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-[#8A5A3B] dark:text-[#C59B6D]" />
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#2B2A25] dark:text-[#ECE6D4]">
                {isMember ? 'Ο Λογαριασμός σου' : 'Λογαριασμός & Προφίλ Μέλους'}
              </h2>
            </div>
            <p className="text-sm text-[#5C5C50] dark:text-[#B5B2A2]">
              {isMember
                ? 'Έχεις πλήρη πρόσβαση στις δυνατότητες μελών της Ψηφιακής Αγοράς.'
                : 'Η βασική περιήγηση και ο διάλογος παραμένουν δωρεάν και ελεύθερα για όλους.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {!isMember && (
              <button
                type="button"
                disabled={signingIn || authLoading}
                onClick={() => void handleCreateAccount()}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#8A5A3B] hover:bg-[#73492E] disabled:opacity-60 text-[#F4EFE2] text-sm font-semibold transition-colors cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>
                  {signingIn ? 'Σύνδεση σε εξέλιξη...' : 'Δημιουργία προφίλ'}
                </span>
              </button>
            )}

            {isMember && (
              <button
                type="button"
                onClick={() => void logout()}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl border border-[#9D9D8C]/60 dark:border-[#6E6E60] bg-[#ECE6D4] dark:bg-[#1B1B18] hover:border-[#8A5A3B] dark:hover:border-[#C59B6D] text-sm font-semibold text-[#2B2A25] dark:text-[#ECE6D4] transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Αποσύνδεση</span>
              </button>
            )}
          </div>
        </div>

        {/* Active Member Identity Card */}
        {isMember && user && (
          <div className="p-4 rounded-xl border border-[#8A5A3B]/45 dark:border-[#C59B6D]/50 bg-[#ECE6D4] dark:bg-[#1B1B18] flex items-center gap-4">
            {user.photoURL ? (
              <img
                src={user.photoURL}
                alt={user.displayName ?? 'Μέλος Ψηφιακής Αγοράς'}
                referrerPolicy="no-referrer"
                className="w-12 h-12 rounded-full object-cover border border-[#9D9D8C]/50 shrink-0"
              />
            ) : (
              <div className="w-12 h-12 rounded-full bg-[#8A5A3B]/20 text-[#8A5A3B] dark:text-[#C59B6D] flex items-center justify-center font-display font-bold text-lg shrink-0">
                {(user.displayName ?? user.email ?? 'Μ')[0].toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <p className="font-display text-lg font-bold text-[#2B2A25] dark:text-[#ECE6D4] truncate">
                {user.displayName || 'Μέλος της Ψηφιακής Αγοράς'}
              </p>
              {user.email && (
                <p className="text-xs text-[#5C5C50] dark:text-[#B5B2A2] truncate">{user.email}</p>
              )}
            </div>
          </div>
        )}

        {/* Explanatory Member Privileges Card */}
        <div className="rounded-2xl border border-[#8A5A3B]/50 dark:border-[#C59B6D]/50 bg-[#ECE6D4] dark:bg-[#1B1B18] p-5 sm:p-6 space-y-5">
          <div>
            <p className="text-xs font-serif-slab font-semibold uppercase tracking-wider text-[#8A5A3B] dark:text-[#C59B6D]">
              Τι ξεκλειδώνει ο Λογαριασμός Μέλους
            </p>
            <h3 className="mt-1 font-display text-xl sm:text-2xl font-bold text-[#2B2A25] dark:text-[#ECE6D4]">
              Προνόμια Μελών στην Ψηφιακή Αγορά
            </h3>
          </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl border border-[#9D9D8C]/45 dark:border-[#6E6E60]/50 bg-[#F4EFE2] dark:bg-[#25241F] space-y-1.5">
                <div className="flex items-center gap-2 text-[#8A5A3B] dark:text-[#C59B6D] font-semibold text-sm">
                  <FileDown className="w-4 h-4 shrink-0" />
                  <span>1. Λήψη Απαντήσεων Chat σε PDF</span>
                </div>
                <p className="text-xs sm:text-sm text-[#5C5C50] dark:text-[#B5B2A2] leading-relaxed">
                  Κάθε απάντηση του φιλοσόφου στο chat (μαζί με το ερώτημα, τις παραπομπές και τυχόν πολιτισμικές συγκρίσεις) εξάγεται σε καλαίσθητο αρχείο PDF.
                </p>
              </div>

              <div className="p-4 rounded-xl border border-[#9D9D8C]/45 dark:border-[#6E6E60]/50 bg-[#F4EFE2] dark:bg-[#25241F] space-y-1.5">
                <div className="flex items-center gap-2 text-[#8A5A3B] dark:text-[#C59B6D] font-semibold text-sm">
                  <Compass className="w-4 h-4 shrink-0" />
                  <span>2. Συγκρίσεις: Αίγυπτος & Διδασκαλία Dzogchen</span>
                </div>
                <p className="text-xs sm:text-sm text-[#5C5C50] dark:text-[#B5B2A2] leading-relaxed">
                  Κάτω από κάθε απάντηση στο chat εμφανίζονται ειδικά κουμπιά για να βλέπεις τι διδάσκει η Αρχαία Αίγυπτος (Μάατ) ή η παράδοση Dzogchen για το ίδιο ακριβώς θέμα — αποκλειστικά με λογαριασμό.
                </p>
              </div>

              <div className="p-4 rounded-xl border border-[#9D9D8C]/45 dark:border-[#6E6E60]/50 bg-[#F4EFE2] dark:bg-[#25241F] space-y-1.5">
                <div className="flex items-center gap-2 text-[#8A5A3B] dark:text-[#C59B6D] font-semibold text-sm">
                  <Moon className="w-4 h-4 shrink-0" />
                  <span>3. Σκοτεινό Θέμα (Dark Theme)</span>
                </div>
                <p className="text-xs sm:text-sm text-[#5C5C50] dark:text-[#B5B2A2] leading-relaxed">
                  Μετά τη σύνδεση σε λογαριασμό μέλους ξεκλειδώνει η εναλλαγή σε σκοτεινό θέμα μελέτης (σχιστόλιθος & ώχρα) εδώ στις Ρυθμίσεις.
                </p>
              </div>

              <div className="p-4 rounded-xl border border-[#9D9D8C]/45 dark:border-[#6E6E60]/50 bg-[#F4EFE2] dark:bg-[#25241F] space-y-1.5">
                <div className="flex items-center gap-2 text-[#8A5A3B] dark:text-[#C59B6D] font-semibold text-sm">
                  <ImageIcon className="w-4 h-4 shrink-0" />
                  <span>4. Εμπλουτισμένη Εικαστική Έκδοση</span>
                </div>
                <p className="text-xs sm:text-sm text-[#5C5C50] dark:text-[#B5B2A2] leading-relaxed">
                  Επιπλέον μουσειακές εικόνες και αρχαιολογικές απεικονίσεις στα προφίλ των φιλοσόφων, στην κεντρική σελίδα και στις συγκριτικές μελέτες.
                </p>
              </div>

              {/* 5. Interactive Minoan Civilization Journey */}
              <div className="md:col-span-2 p-4 sm:p-5 rounded-xl border border-[#8A5A3B]/45 dark:border-[#C59B6D]/50 bg-[#F4EFE2] dark:bg-[#25241F] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3.5 min-w-0">
                  <img
                    src="/src/assets/images/minoan_knossos_palace_1795826716532.jpg"
                    alt="Ανάκτορο της Κνωσού — Μινωικός Πολιτισμός"
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 rounded-lg object-cover border border-[#9D9D8C]/50 shrink-0 hidden sm:block"
                  />
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 text-[#8A5A3B] dark:text-[#C59B6D] font-semibold text-sm">
                      <Landmark className="w-4 h-4 shrink-0" />
                      <span>5. Διαδραστικό Ταξίδι στον Μινωικό Πολιτισμό</span>
                    </div>
                    <p className="text-xs sm:text-sm text-[#5C5C50] dark:text-[#B5B2A2] leading-relaxed">
                      Εικονογραφημένη διαδραστική έκθεση 5 σταθμών με πρωτογενή κείμενα, τοιχογραφίες, την Κνωσό, τη Θαλασσοκρατία, τα Ταυροκαθάψια και τον Δίσκο της Φαιστού — αποκλειστικά για μέλη.
                    </p>
                  </div>
                </div>

                {isMember && (
                  <button
                    type="button"
                    onClick={onNavigateMinoanJourney}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[42px] rounded-xl bg-[#8A5A3B] hover:bg-[#73492E] dark:bg-[#C59B6D] dark:hover:bg-[#D4AE82] text-[#F4EFE2] dark:text-[#1B1B18] text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                  >
                    <span>Έναρξη Ταξιδιού</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* 6. Open Source Master Prompts */}
              <div className="md:col-span-2 p-4 sm:p-5 rounded-xl border border-[#8A5A3B]/45 dark:border-[#C59B6D]/50 bg-[#F4EFE2] dark:bg-[#25241F] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1.5 min-w-0">
                  <div className="flex items-center gap-2 text-[#8A5A3B] dark:text-[#C59B6D] font-semibold text-sm">
                    <Code2 className="w-4 h-4 shrink-0" />
                    <span>6. Open Source Master Prompts (Full-Stack Αρχιτεκτονική)</span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#5C5C50] dark:text-[#B5B2A2] leading-relaxed">
                    Ψηφιακοί οδηγοί δημιουργίας αρχιτεκτονικής εφαρμογών — <em>Master System Prompts Full-Stack</em> με συμπυκνωμένη τεχνολογία έτοιμη προγραμματισμένη. Άνοιξε την αναλυτική επεξήγηση για να κατανοήσεις τι ακριβώς εκτελεί κάθε στρώμα, ώστε να μην μένει αναξιοποίητο.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setShowMasterPromptsModal(true)}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[42px] rounded-xl border border-[#8A5A3B] dark:border-[#C59B6D] text-[#8A5A3B] dark:text-[#C59B6D] hover:bg-[#8A5A3B]/10 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Αναλυτική Επεξήγηση</span>
                </button>
              </div>

              {/* 7. Digital Symposium of Philosophers */}
              <div className="md:col-span-2 p-4 sm:p-5 rounded-xl border border-[#8A5A3B]/45 dark:border-[#C59B6D]/50 bg-[#F4EFE2] dark:bg-[#25241F] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1.5 min-w-0">
                  <div className="flex items-center gap-2 text-[#8A5A3B] dark:text-[#C59B6D] font-semibold text-sm">
                    <Users className="w-4 h-4 shrink-0" />
                    <span>7. Ψηφιακό Συμπόσιο Φιλοσόφων (Mindmap, Συννεφάκια &amp; Premium Φωνητικό TTS)</span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#5C5C50] dark:text-[#B5B2A2] leading-relaxed">
                    Για ψυχαγωγία και διαλεκτική: κάλεσε 3, 6, 9 ή 10 φιλοσόφους της επιλογής σου (χειροκίνητα από mindmap με dropdown 68 στοχαστών ή 12 έτοιμα θεματικά πρότυπα) σε ειδική σκηνή με συμβολικά εικονίδια, συννεφάκια άποψης και προαιρετική ζωντανή φωνητική συνομιλία TTS με επαγγελματικές φωνές (υπό όρους δίκαιης χρήσης).
                  </p>
                </div>

                <div className="flex flex-wrap sm:flex-col items-stretch sm:items-end gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setShowSymposiumExplainer(true)}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[40px] rounded-xl border border-[#9D9D8C]/70 dark:border-[#6E6E60] text-[#2B2A25] dark:text-[#ECE6D4] hover:border-[#8A5A3B] text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5 text-[#8A5A3B] dark:text-[#C59B6D]" />
                    <span>Εκτενής Επεξήγηση</span>
                  </button>

                  {isMember && (
                    <button
                      type="button"
                      onClick={onNavigateSymposium}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[42px] rounded-xl bg-[#8A5A3B] hover:bg-[#73492E] dark:bg-[#C59B6D] dark:hover:bg-[#D4AE82] text-[#F4EFE2] dark:text-[#1B1B18] text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer"
                    >
                      <span>Δημιουργία Συμποσίου</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {!isMember && (
              <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[#9D9D8C]/35 dark:border-[#6E6E60]/45">
                <p className="text-xs text-[#5C5C50] dark:text-[#B5B2A2]">
                  Η δωρεάν έκδοση παραμένει πλήρως λειτουργική χωρίς λογαριασμό. Η σύνδεση γίνεται με ένα κλικ μέσω Google.
                </p>
                <button
                  type="button"
                  disabled={signingIn || authLoading}
                  onClick={() => void handleCreateAccount()}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[46px] rounded-xl bg-[#8A5A3B] hover:bg-[#73492E] disabled:opacity-60 text-[#F4EFE2] text-sm font-semibold transition-colors shrink-0 cursor-pointer"
                >
                  <LogIn className="w-4 h-4" />
                  <span>
                    {signingIn
                      ? 'Σύνδεση σε εξέλιξη...'
                      : 'Σύνδεση / Δημιουργία Λογαριασμού με Google'}
                  </span>
                </button>
              </div>
            )}
        </div>
      </section>

      <MasterPromptsModal
        isOpen={showMasterPromptsModal}
        isMember={isMember}
        onClose={() => setShowMasterPromptsModal(false)}
        onSignIn={() => void handleCreateAccount()}
      />

      <SymposiumExplainerModal
        isOpen={showSymposiumExplainer}
        isMember={isMember}
        onClose={() => setShowSymposiumExplainer(false)}
        onLaunchSymposium={onNavigateSymposium}
        onSignIn={() => void handleCreateAccount()}
      />
    </div>
  );
}
