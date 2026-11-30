import {
  ArrowRight,
  GitBranch,
  Layers,
  MessageCircle,
  ShieldAlert,
  Sparkles,
  Users,
  Volume2,
  X,
} from 'lucide-react';
import {useRef} from 'react';
import {useFocusTrap} from '../hooks/useFocusTrap';

interface SymposiumExplainerModalProps {
  isOpen: boolean;
  isMember: boolean;
  onClose: () => void;
  onLaunchSymposium: () => void;
  onSignIn: () => void;
}

export function SymposiumExplainerModal({
  isOpen,
  isMember,
  onClose,
  onLaunchSymposium,
  onSignIn,
}: SymposiumExplainerModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);

  useFocusTrap(isOpen, dialogRef, onClose);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2B2A25]/65 dark:bg-[#1B1B18]/80 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="symposium-explainer-title"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#9D9D8C] dark:border-[#6E6E60] bg-[#F4EFE2] dark:bg-[#25241F] text-[#2B2A25] dark:text-[#ECE6D4] shadow-2xl p-6 sm:p-8 space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#9D9D8C]/40 dark:border-[#6E6E60]/50 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#8A5A3B]/15 dark:bg-[#C59B6D]/15 text-[#8A5A3B] dark:text-[#C59B6D] flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-serif-slab font-semibold uppercase tracking-wider text-[#8A5A3B] dark:text-[#C59B6D]">
                Προνόμια Μελών · Ψυχαγωγία &amp; Διαλεκτική
              </p>
              <h2
                id="symposium-explainer-title"
                className="font-display text-xl sm:text-2xl font-bold tracking-tight"
              >
                Ψηφιακό Συμπόσιο Φιλοσόφων — Πώς Λειτουργεί
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Κλείσιμο παραθύρου επεξήγησης Συμποσίου"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-[#5C5C50] dark:text-[#B5B2A2] hover:bg-[#9D9D8C]/20 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-sm sm:text-base text-[#2B2A25] dark:text-[#ECE6D4] leading-relaxed">
          Το <strong>Ψηφιακό Συμπόσιο</strong> μετατρέπει την ανάγνωση αρχαίων κειμένων σε
          ζωντανό πολυφωνικό διάλογο: καλείς από <strong>3 έως 10 στοχαστές</strong> στο ίδιο
          φιλοσοφικό τραπέζι, θέτεις το ερώτημα και παρακολουθείς κάθε φιλόσοφο να απαντά
          με τη δική του φωνή, βασισμένος <strong>αποκλειστικά στα αυθεντικά σωζόμενα έργα του</strong>.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 sm:p-5 rounded-xl border border-[#9D9D8C]/45 dark:border-[#6E6E60]/55 bg-[#ECE6D4]/85 dark:bg-[#1B1B18]/80 space-y-2">
            <div className="flex items-center gap-2 text-[#8A5A3B] dark:text-[#C59B6D] font-bold text-sm">
              <GitBranch className="w-4 h-4 shrink-0" />
              <span>1. Επιλογή σε Στυλ Mindmap &amp; Dropdown 68</span>
            </div>
            <p className="text-xs sm:text-sm text-[#5C5C50] dark:text-[#B5B2A2] leading-relaxed">
              Γύρω από το κεντρικό ερώτημα διακλαδώνονται οι έδρες του Συμποσίου. Μπορείς να
              επιλέξεις <strong>έναν-έναν χειροκίνητα</strong> οποιονδήποτε από τους{' '}
              <strong>68 φιλοσόφους</strong> μέσα από αναλυτική λίστα (dropdown), να
              προσθέτεις ή να αφαιρείς θέσεις (<strong>3, 6, 9 ή 10</strong>).
            </p>
          </div>

          <div className="p-4 sm:p-5 rounded-xl border border-[#9D9D8C]/45 dark:border-[#6E6E60]/55 bg-[#ECE6D4]/85 dark:bg-[#1B1B18]/80 space-y-2">
            <div className="flex items-center gap-2 text-[#8A5A3B] dark:text-[#C59B6D] font-bold text-sm">
              <Layers className="w-4 h-4 shrink-0" />
              <span>2. 12 Έτοιμα Πρότυπα Θεμάτων &amp; Κατηγοριών</span>
            </div>
            <p className="text-xs sm:text-sm text-[#5C5C50] dark:text-[#B5B2A2] leading-relaxed">
              Διάλεξε ανάμεσα σε έτοιμες προτάσεις (<em>Ηθική &amp; Ευδαιμονία</em>,{' '}
              <em>Φύση &amp; Κόσμος</em>, <em>Πόλις &amp; Ρητορική</em>,{' '}
              <em>Στοά &amp; Αταραξία</em>, <em>Γνώση &amp; Ψυχή</em>) για{' '}
              <strong>3, 6, 9 ή 10 φιλοσόφους</strong> με άμεση εφαρμογή στον Χάρτη Mindmap.
            </p>
          </div>

          <div className="md:col-span-2 p-4 sm:p-5 rounded-xl border border-[#8A5A3B]/45 dark:border-[#C59B6D]/50 bg-[#ECE6D4]/85 dark:bg-[#1B1B18]/80 space-y-2">
            <div className="flex items-center gap-2 text-[#8A5A3B] dark:text-[#C59B6D] font-bold text-sm">
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span>3. Θεατρική Σκηνή Συμποσίου με Εικονίδια &amp; Συννεφάκια Λόγου</span>
            </div>
            <p className="text-xs sm:text-sm text-[#5C5C50] dark:text-[#B5B2A2] leading-relaxed">
              Πέρα από το κλασικό πεδίο συνομιλίας, κάθε φιλόσοφος εμφανίζεται με το{' '}
              <strong>συμβολικό του μικρό εικονίδιο σχολής και πορτρέτο</strong>, ενώ δίπλα
              του ανοίγει <strong>συννεφάκι διαλόγου</strong> με την άποψή του, έντονη
              μορφοποίηση εννοιών, <em>πλάγια γραφή</em> για αρχαίους όρους και την ακριβή
              παραπομπή του έργου του.
            </p>
          </div>

          <div className="md:col-span-2 p-4 sm:p-5 rounded-xl border border-[#8A5A3B]/55 dark:border-[#C59B6D]/55 bg-[#8A5A3B]/10 dark:bg-[#C59B6D]/10 space-y-2">
            <div className="flex items-center gap-2 text-[#8A5A3B] dark:text-[#C59B6D] font-bold text-sm">
              <Volume2 className="w-4 h-4 shrink-0" />
              <span>4. Premium Ψηφιακή Φωνητική Συνομιλία (Επαγγελματικό TTS)</span>
            </div>
            <p className="text-xs sm:text-sm text-[#2B2A25] dark:text-[#ECE6D4] leading-relaxed">
              Ενεργοποίησε τη ζωντανή ηχητική απόδοση <strong>Text-to-Speech</strong> ώστε
              οι απαντήσεις των φιλοσόφων να ακούγονται με επαγγελματικές φυσικές φωνές, μία
              προς μία ή για όλο τον γύρο.
            </p>
            <p className="text-xs text-[#5C5C50] dark:text-[#B5B2A2] flex items-start gap-2 pt-1">
              <ShieldAlert className="w-4 h-4 text-[#8A5A3B] dark:text-[#C59B6D] shrink-0 mt-0.5" />
              <span>
                <strong>Περιορισμοί Χρήσης:</strong> Επιτρέπονται μόνο φυσιολογικές
                συζητήσεις και ανάπτυξη ελεύθερων επιχειρημάτων (όριο 500 χαρ./ερώτηση,
                15 ηχητικά/λεπτό). Κάθε περίεργο ή υπερμέγεθες κείμενο χωρίς νόημα με
                στόχο την επιβάρυνση περιορίζεται και απενεργοποιείται αυτόματα.
              </span>
            </p>
          </div>
        </div>

        <div className="pt-3 border-t border-[#9D9D8C]/40 dark:border-[#6E6E60]/50 flex flex-wrap items-center justify-between gap-3">
          {isMember ? (
            <button
              type="button"
              onClick={() => {
                onClose();
                onLaunchSymposium();
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-[#8A5A3B] hover:bg-[#73492E] dark:bg-[#C59B6D] dark:hover:bg-[#D4AE82] text-[#F4EFE2] dark:text-[#1B1B18] text-sm font-semibold transition-colors cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>Άνοιγμα Δημιουργού Συμποσίου</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                onClose();
                onSignIn();
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-[#8A5A3B] hover:bg-[#73492E] text-[#F4EFE2] text-sm font-semibold transition-colors cursor-pointer"
            >
              <span>Σύνδεση με Google για Κάλεσμα Συμποσίου</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 min-h-[44px] rounded-xl border border-[#9D9D8C]/60 dark:border-[#6E6E60] text-sm font-semibold text-[#2B2A25] dark:text-[#ECE6D4] hover:bg-[#ECE6D4] dark:hover:bg-[#1B1B18] transition-colors cursor-pointer"
          >
            Κλείσιμο
          </button>
        </div>
      </div>
    </div>
  );
}
