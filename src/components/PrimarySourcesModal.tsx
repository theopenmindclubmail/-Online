import {BookMarked, Library, ScrollText, X} from 'lucide-react';
import {useRef} from 'react';
import {useFocusTrap} from '../hooks/useFocusTrap';

interface PrimarySourcesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface SourceCorpusEntry {
  code: string;
  title: string;
  origin: string;
  description: string;
  examples: string;
}

const PRIMARY_CORPORA: SourceCorpusEntry[] = [
  {
    code: 'DK',
    title: 'Diels–Kranz (Die Fragmente der Vorsokratiker)',
    origin: 'Hermann Diels & Walther Kranz · Βερολίνο, Weidmann (1903 · οριστική 6η έκδ. 1951)',
    description:
      'Η διεθνής πρότυπη κριτική συλλογή για όλους τους Προσωκρατικούς φιλοσόφους και τους Σοφιστές. Ταξινομεί αυστηρά τις αρχαίες βιογραφικές και δοξογραφικές μαρτυρίες (κατηγορία Α — Testimonia) χωριστά από τα αυθεντικά, κατά λέξη διασωθέντα αποσπάσματα (κατηγορία Β — Fragmenta).',
    examples: 'Θαλής, Αναξίμανδρος, Ηράκλειτος, Παρμενίδης, Εμπεδοκλής, Δημόκριτος, Πρωταγόρας.',
  },
  {
    code: 'SVF',
    title: 'SVF (Stoicorum Veterum Fragmenta)',
    origin: 'Hans von Arnim · Λειψία, εκδ. B.G. Teubner (1903–1905, 4 τόμοι)',
    description:
      'Το θεμελιώδες φιλολογικό σώμα της Πρώιμης Στοάς. Επειδή κανένα πρωτότυπο βιβλίο των πρώτων Στωικών δεν επιβίωσε ακέραιο στη χειρόγραφη παράδοση, ο Arnim αποδελτίωσε εκατοντάδες αρχαίους συγγραφείς (Πλούταρχο, Διογένη Λαέρτιο, Σέξτο Εμπειρικό, Γαληνό, Στοβαίο) για να ανασυγκροτήσει τη διδασκαλία τους.',
    examples: 'Ζήνων ο Κιτιεύς, Κλεάνθης ο Άσσιος, Χρύσιππος ο Σολεύς.',
  },
  {
    code: 'CAG',
    title: 'CAG (Commentaria in Aristotelem Graeca)',
    origin: 'Πρωσική Ακαδημία Επιστημών · Βερολίνο, εκδ. Georg Reimer (1882–1909, 23 τόμοι)',
    description:
      'Η μνημειώδης εκδοτική σειρά της Ακαδημίας του Βερολίνου (υπό τη διεύθυνση του Hermann Diels) που περιέχει τα αρχαία ελληνικά υπομνήματα και σχόλια στα έργα του Αριστοτέλη. Χάρη σε αυτούς τους σχολιαστές —και ιδίως στον Σιμπλίκιο— διασώθηκαν αυτούσια πολύτιμα αποσπάσματα του Παρμενίδη, του Αναξαγόρα και του Εμπεδοκλή.',
    examples: 'Αλέξανδρος Αφροδισιεύς, Πορφύριος, Θέμιστιος, Αμμώνιος, Σιμπλίκιος, Ιωάννης Φιλόπονος.',
  },
  {
    code: 'OCT',
    title: 'OCT (Oxford Classical Texts — Bibliotheca Oxoniensis)',
    origin: 'Oxford University Press · Οξφόρδη (1900–σήμερα)',
    description:
      'Η εγκυρότερη σύγχρονη σειρά κριτικών εκδόσεων αρχαίων ελληνικών και λατινικών κειμένων, βασισμένη στη συγκριτική αντιβολή των αρχαιότερων βυζαντινών και αναγεννησιακών χειρογράφων με πλήρες κριτικό υπόμνημα (apparatus criticus). Αποτελεί τη βάση αναφοράς των ακαδημαϊκών παραπομπών παγκοσμίως.',
    examples: 'Πλάτων (J. Burnet / E.A. Duke), Αριστοτέλης (I. Bywater, W.D. Ross, W. Jaeger), Επίκτητος, Μάρκος Αυρήλιος, Πλωτίνος.',
  },
  {
    code: 'Πάπυροι',
    title: 'Πάπυροι (Ερκουλάνουμ, Οξυρύγχου, Στρασβούργου, Βερολίνου & Δερβενίου)',
    origin:
      'Βίλα των Παπύρων (Νάπολη/Officina dei Papiri Ercolanesi) · Οξύρρυγχος (Αίγυπτος/Οξφόρδη) · Στρασβούργο (BNU) · Βερολίνο (P.Berol.) · Μακεδονία (Μουσείο Θεσσαλονίκης)',
    description:
      'Αυθεντικά αρχαία χειρόγραφα σε πάπυρο που διασώθηκαν από τη στάχτη του Βεζούβιου, την αιγυπτιακή άμμο ή ταφικές πυρές, αποκαλύπτοντας κείμενα που είχαν χαθεί εντελώς από τη μεσαιωνική παράδοση.',
    examples:
      'Επίκουρος («Περί Φύσεως») & Φιλόδημος στο Ερκουλάνουμ, Αντιφών («Περί Αληθείας») στην Οξύρρυγχο, Εμπεδοκλής στον Πάπυρο Στρασβούργου, Ιεροκλής στον Πάπυρο Βερολίνου 9780 και ο Πάπυρος του Δερβενίου.',
  },
];

export function PrimarySourcesModal({isOpen, onClose}: PrimarySourcesModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);

  useFocusTrap(isOpen, dialogRef, onClose);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2B2A25]/60 dark:bg-[#1B1B18]/80 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="primary-sources-title"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="w-full max-w-3xl max-h-[88vh] overflow-y-auto rounded-2xl border border-[#9D9D8C] dark:border-[#6E6E60] bg-[#F4EFE2] dark:bg-[#25241F] text-[#2B2A25] dark:text-[#ECE6D4] shadow-2xl p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#9D9D8C]/40 dark:border-[#6E6E60]/50 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#8A5A3B]/15 dark:bg-[#C59B6D]/15 text-[#8A5A3B] dark:text-[#C59B6D] flex items-center justify-center shrink-0">
              <Library className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-serif-slab font-semibold uppercase tracking-wider text-[#8A5A3B] dark:text-[#C59B6D]">
                Φιλολογική Θεμελίωση · AI Chats
              </p>
              <h2
                id="primary-sources-title"
                className="font-display text-xl sm:text-2xl font-bold tracking-tight"
              >
                Πρωτογενείς Πηγές της Αρχαίας Ελληνικής Γραμματείας
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Κλείσιμο παραθύρου πηγών"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-[#5C5C50] dark:text-[#B5B2A2] hover:bg-[#9D9D8C]/20 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="mt-4 text-sm text-[#5C5C50] dark:text-[#B5B2A2] leading-relaxed">
          Κάθε διάλογος στην Ψηφιακή Αγορά αντλεί αποκλειστικά από τις αναγνωρισμένες διεθνείς κριτικές εκδόσεις της κλασικής φιλολογίας και τις αυθεντικές παπυρολογικές μαρτυρίες. Παρακάτω εξηγείται τι είναι η καθεμία και από πού προέρχεται:
        </p>

        <div className="mt-5 space-y-3.5">
          {PRIMARY_CORPORA.map((source) => (
            <article
              key={source.code}
              className="rounded-xl border border-[#9D9D8C]/45 dark:border-[#6E6E60]/55 bg-[#ECE6D4]/85 dark:bg-[#1B1B18]/75 p-4 sm:p-5 space-y-2"
            >
              <div className="flex flex-wrap items-baseline gap-2.5">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-[#8A5A3B]/15 dark:bg-[#C59B6D]/20 text-[#8A5A3B] dark:text-[#C59B6D] font-serif-slab text-xs font-bold">
                  <ScrollText className="w-3.5 h-3.5" />
                  {source.code}
                </span>
                <h3 className="font-display text-base sm:text-lg font-bold text-[#2B2A25] dark:text-[#ECE6D4]">
                  {source.title}
                </h3>
              </div>

              <p className="text-xs font-medium text-[#8A5A3B] dark:text-[#C59B6D]">
                Προέλευση &amp; Έκδοση: {source.origin}
              </p>

              <p className="text-sm leading-relaxed text-[#2B2A25] dark:text-[#ECE6D4]">
                {source.description}
              </p>

              <p className="text-xs text-[#5C5C50] dark:text-[#B5B2A2] flex items-start gap-1.5 pt-1 border-t border-[#9D9D8C]/30 dark:border-[#6E6E60]/35">
                <BookMarked className="w-3.5 h-3.5 mt-0.5 text-[#8A5A3B] dark:text-[#C59B6D] shrink-0" />
                <span>
                  <strong className="font-semibold text-[#2B2A25] dark:text-[#ECE6D4]">
                    Ενδεικτικοί Φιλόσοφοι:
                  </strong>{' '}
                  {source.examples}
                </span>
              </p>
            </article>
          ))}
        </div>

        <div className="mt-6 pt-4 border-t border-[#9D9D8C]/40 dark:border-[#6E6E60]/50 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 min-h-[44px] rounded-xl bg-[#8A5A3B] hover:bg-[#73492E] dark:bg-[#C59B6D] dark:hover:bg-[#D4AE82] text-[#F4EFE2] dark:text-[#1B1B18] text-sm font-semibold transition-colors cursor-pointer"
          >
            Κλείσιμο
          </button>
        </div>
      </div>
    </div>
  );
}
