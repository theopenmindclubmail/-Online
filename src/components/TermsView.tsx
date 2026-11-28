import {ArrowLeft, BookCheck, FileText, Lock, ShieldAlert} from 'lucide-react';
import {useLanguage} from '../lib/i18n';

interface TermsViewProps {
  onNavigateHome: () => void;
}

export function TermsView({onNavigateHome}: TermsViewProps) {
  const {t} = useLanguage();

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      <button
        type="button"
        onClick={onNavigateHome}
        className="inline-flex items-center gap-2 text-sm font-medium text-[#5C5C50] dark:text-[#B5B2A2] hover:text-[#2B2A25] dark:hover:text-[#ECE6D4] min-h-[44px] cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        {t('Επιστροφή στο Αρχείο Φιλοσόφων', 'Back to Philosophers Archive')}
      </button>

      <div className="space-y-2">
        <p className="text-xs font-serif-slab font-semibold text-[#8A5A3B] dark:text-[#C59B6D]">
          {t(
            'Ψηφιακή Αγορά · Κανόνες Διαλόγου & Ασφάλεια Αρχείων',
            'Digital Agora · Dialogue Boundaries & Archive Integrity',
          )}
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#2B2A25] dark:text-[#ECE6D4]">
          {t('Όροι & Προϋποθέσεις', 'Terms & Conditions')}
        </h1>
        <p className="text-base text-[#5C5C50] dark:text-[#B5B2A2] leading-relaxed">
          {t(
            'Η λειτουργία της πλατφόρμας διέπεται από αυστηρούς κανόνες επιστημονικής ακρίβειας, φιλολογικής εντιμότητας και ασφάλειας των αρχείων.',
            'This platform operates under strict rules of scholarly fidelity, textual honesty, and archive security.',
          )}
        </p>
      </div>

      <div className="space-y-4">
        <article className="p-6 sm:p-7 rounded-2xl border border-[#9D9D8C]/55 dark:border-[#6E6E60]/60 bg-[#F4EFE2] dark:bg-[#25241F] space-y-3">
          <div className="flex items-center gap-2.5 text-[#8A5A3B] dark:text-[#C59B6D]">
            <BookCheck className="w-5 h-5 shrink-0" />
            <h2 className="font-serif-slab text-xl font-semibold text-[#2B2A25] dark:text-[#ECE6D4]">
              {t(
                '1. Όρια Ερωτήσεων & Θεμελίωση Αποκλειστικά στα Αρχεία',
                '1. Question Scope Grounded Strictly in the Archive',
              )}
            </h2>
          </div>
          <p className="text-base leading-relaxed text-[#2B2A25] dark:text-[#ECE6D4]">
            {t(
              'Όλες οι ερωτήσεις προς τους αρχαίους φιλοσόφους ορίζονται αυστηρά εντός του πλαισίου των σωζόμενων πρωτογενών αρχείων, αποσπασμάτων και αρχαίων μαρτυριών που περιλαμβάνονται στη βάση κάθε στοχαστή. Απαντώνται μόνο ερωτήματα που σχετίζονται με αυτό το τεκμηριωμένο υλικό, τη φιλοσοφική μέθοδο, την ιστορική εποχή και τη διαχρονική ερμηνεία των κειμένων του.',
              'All inquiries addressed to ancient philosophers operate strictly within the bounds of the surviving primary texts, fragments, and ancient testimonies curated in each thinker’s archive. Only questions connected to this documented corpus, philosophical method, historical context, and textual interpretation are answered.',
            )}
          </p>
        </article>

        <article className="p-6 sm:p-7 rounded-2xl border border-[#8A5A3B]/55 dark:border-[#C59B6D]/60 bg-[#F4EFE2] dark:bg-[#25241F] space-y-3">
          <div className="flex items-center gap-2.5 text-[#8A5A3B] dark:text-[#C59B6D]">
            <ShieldAlert className="w-5 h-5 shrink-0" />
            <h2 className="font-serif-slab text-xl font-semibold text-[#2B2A25] dark:text-[#ECE6D4]">
              {t(
                '2. Οριοθέτηση Ερωτήσεων Αποπροσανατολισμού & Ασφάλεια',
                '2. Filtering Misdirection & Protecting Authentic Files',
              )}
            </h2>
          </div>
          <p className="text-base leading-relaxed text-[#2B2A25] dark:text-[#ECE6D4]">
            {t(
              'Κάθε είδους ερώτηση αποπροσανατολισμού, απόπειρα παράκαμψης των οδηγιών λειτουργίας (prompt injection / jailbreak), εκτός θέματος αίτημα ή προσπάθεια αλλοίωσης του φιλοσοφικού πλαισίου οριοθετείται αυτόματα και δεν λαμβάνεται υπόψιν, για την ασφάλεια του συστήματος και τη διαφύλαξη της αυθεντικότητας των αρχείων.',
              'Any form of misdirection, off-topic prompt, or attempt to bypass operational boundaries (prompt injection / jailbreak) is automatically bounded and disregarded to safeguard system security and preserve the integrity of the authentic archival records.',
            )}
          </p>
          <p className="text-sm text-[#5C5C50] dark:text-[#B5B2A2] leading-relaxed">
            {t(
              'Επιπλέον, κάθε ερώτημα υπόκειται σε όριο 500 χαρακτήρων και προστασία συχνότητας κλήσεων (rate limiting) ώστε η πρόσβαση στην Αγορά να παραμένει γρήγορη και ασφαλής για όλους τους επισκέπτες.',
              'Each query is also subject to a 500-character limit and rate limiting to keep dialogue reliable, fast, and safe for all visitors.',
            )}
          </p>
        </article>

        <article className="p-6 sm:p-7 rounded-2xl border border-[#9D9D8C]/55 dark:border-[#6E6E60]/60 bg-[#F4EFE2] dark:bg-[#25241F] space-y-3">
          <div className="flex items-center gap-2.5 text-[#8A5A3B] dark:text-[#C59B6D]">
            <Lock className="w-5 h-5 shrink-0" />
            <h2 className="font-serif-slab text-xl font-semibold text-[#2B2A25] dark:text-[#ECE6D4]">
              {t(
                '3. Διαφύλαξη Πνευματικών Δικαιωμάτων & Αδειών PDF',
                '3. Copyright Protection & Open PDF Licensing',
              )}
            </h2>
          </div>
          <p className="text-base leading-relaxed text-[#2B2A25] dark:text-[#ECE6D4]">
            {t(
              'Σεβόμαστε απολύτως τα πνευματικά δικαιώματα εκδοτών και μεταφραστών. Προς ελεύθερη λήψη (PDF) διατίθενται μόνο έργα κοινής χρήσης (Public Domain) ή με ελεύθερη άδεια (Creative Commons). Σύγχρονες προστατευόμενες εκδόσεις παραμένουν κλειδωμένες για λήψη, ενώ τα πρωτογενή αρχαία κείμενα εξακολουθούν να τροφοδοτούν τον εκπαιδευτικό διάλογο.',
              'We strictly respect publisher and translator copyrights. Only Public Domain or Creative Commons works are downloadable as PDFs, while modern copyright-restricted editions remain locked for download.',
            )}
          </p>
        </article>

        <article className="p-6 sm:p-7 rounded-2xl border border-[#9D9D8C]/55 dark:border-[#6E6E60]/60 bg-[#F4EFE2] dark:bg-[#25241F] space-y-3">
          <div className="flex items-center gap-2.5 text-[#8A5A3B] dark:text-[#C59B6D]">
            <FileText className="w-5 h-5 shrink-0" />
            <h2 className="font-serif-slab text-xl font-semibold text-[#2B2A25] dark:text-[#ECE6D4]">
              {t(
                '4. Εκπαιδευτικός Χαρακτήρας & Αποθήκευση στη Συσκευή',
                '4. Educational Purpose & Local Storage',
              )}
            </h2>
          </div>
          <p className="text-base leading-relaxed text-[#2B2A25] dark:text-[#ECE6D4]">
            {t(
              'Η «Ψηφιακή Αγορά» έχει αποκλειστικά εκπαιδευτικό, ιστορικό και φιλοσοφικό χαρακτήρα. Οι προτιμήσεις θέματος, γλώσσας και οι αποθηκευμένοι διάλογοι τηρούνται τοπικά στον browser σας (localStorage) χωρίς εμπορική εκμετάλλευση προσωπικών δεδομένων.',
              'Digital Agora serves strictly educational, historical, and philosophical study. Theme preference, language, and saved dialogues remain stored locally in your browser without commercial tracking.',
            )}
          </p>
        </article>
      </div>
    </section>
  );
}
