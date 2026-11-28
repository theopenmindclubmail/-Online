import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Compass,
  Eye,
  Lock,
  Maximize2,
  MessageSquare,
  Sparkles,
  X,
} from 'lucide-react';
import {useRef, useState} from 'react';
import {useFocusTrap} from '../hooks/useFocusTrap';
import {useAuth} from '../lib/auth';

interface MinoanJourneyViewProps {
  onNavigateHome: () => void;
  onNavigateSettings: () => void;
  onSelectPhilosopher: (slug: string, question?: string) => void;
}

interface MinoanChapter {
  id: string;
  indexLabel: string;
  era: string;
  site: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  aspectClass: string;
  figureCaption: string;
  narrative: string[];
  primarySourceQuote: string;
  primarySourceRef: string;
  discoveryPrompt: string;
  discoveryReveal: string;
  linkedPhilosopher: {
    slug: string;
    name: string;
    question: string;
  };
}

const MINOAN_CHAPTERS: MinoanChapter[] = [
  {
    id: 'knossos-palace',
    indexLabel: '01 · ΚΝΩΣΟΣ',
    era: 'περ. 1900 – 1450 π.Χ.',
    site: 'Ανάκτορο Κνωσού, Ηράκλειο Κρήτης',
    title: 'Τα Πολυώροφα Ανάκτορα χωρίς Τείχη',
    subtitle: 'Αρχιτεκτονική του φωτός, υδραυλική μηχανική και κεντρικές αυλές συνάθροισης',
    imageUrl: '/src/assets/images/minoan_knossos_palace_1795826716532.jpg',
    aspectClass: 'aspect-[16/9]',
    figureCaption: 'Fig. 1 — Η Δυτική Πτέρυγα και οι κόκκινοι κίονες της Κνωσού με μείωση προς τα κάτω.',
    narrative: [
      'Στο κέντρο της Κρήτης, οι Μινωίτες ανήγειραν ένα αρχιτεκτονικό συγκρότημα που δεν στηριζόταν σε κυκλώπεια οχυρωματικά τείχη. Αντί για φρούρια πολιορκίας, η Κνωσός οργανώθηκε γύρω από μια ευρύχωρη κεντρική αυλή, φωταγωγούς (lightwells), κλιμακοστάσια πολλαπλών επιπέδων και υπόγειο δίκτυο πήλινων αγωγών αποχέτευσης και ύδρευσης.',
      'Οι χαρακτηριστικοί ξύλινοι κίονες από κυπαρίσσι, βαμμένοι με κόκκινη ώχρα και μαύρο κιονόκρανο, στενεύουν προς τη βάση αντί προς την κορυφή — μια κατασκευαστική πρωτοτυπία που προσέδιδε οπτική ελαφρότητα στους ανώτερους ορόφους και αντοχή στους συχνούς σεισμούς του Αιγαίου.',
    ],
    primarySourceQuote:
      '«Διὸ καὶ τὴν Κρήτην εὐφυῶς πεφυκέναι δοκεῖ πρὸς τὴν τῆς Ἑλλάδος ἀρχήν· πάσῃ γὰρ ἐπίκειται τῇ θαλάσσῃ.»',
    primarySourceRef: 'Αριστοτέλης, Πολιτικά, Β 1271b 32–34',
    discoveryPrompt: 'Γιατί τα μινωικά ανάκτορα δεν διέθεταν αμυντικά τείχη;',
    discoveryReveal:
      'Η ναυτική υπεροχή στο Αιγαίο λειτουργούσε ως φυσική ασπίδα του νησιού, ενώ τα ανάκτορα λειτουργούσαν ταυτόχρονα ως διοικητικά, θρησκευτικά και αποθηκευτικά κέντρα αναδιανομής σιτηρών, ελαιολάδου και οίνου σε γιγάντιους πίθους.',
    linkedPhilosopher: {
      slug: 'aristotelis',
      name: 'Αριστοτέλης',
      question:
        'Πώς αξιολογείς στα Πολιτικά σου το κρητικό πολίτευμα και τη γεωγραφική θέση της Κρήτης κατά την παράδοση του Μίνωα;',
    },
  },
  {
    id: 'thalassocracy',
    indexLabel: '02 · ΘΑΛΑΣΣΟΚΡΑΤΙΑ',
    era: 'περ. 1700 – 1450 π.Χ.',
    site: 'Ακρωτήρι Θήρας & Κρητικοί Λιμένες',
    title: 'Οι Θαλάσσιοι Δρόμοι του Αιγαίου & της Μεσογείου',
    subtitle: 'Εμπόριο από τη Σικελία έως την Αίγυπτο των Φαραώ (Keftiu)',
    imageUrl: '/src/assets/images/minoan_thalassocracy_fleet_1795826717761.jpg',
    aspectClass: 'aspect-[16/9]',
    figureCaption: 'Fig. 2 — Μινωικά πλοία με κροκοβαφή πανιά και στέγαστρα καταστρώματος προς λιμένα της Κρήτης.',
    narrative: [
      'Χίλια χρόνια πριν από τον χρυσό αιώνα της Αθήνας, κρητικοί ναυτικοί έπλεαν από τις Κυκλάδες και το Ακρωτήρι της Θήρας έως την Αίγυπτο (όπου οι αιγυπτιακές τοιχογραφίες τούς απεικονίζουν ως «Keftiu» κομίζοντες πολύτιμα αγγεία), την Κύπρο και τη Συρία.',
      'Ο Θουκυδίδης και ο Πλάτων αναγνωρίζουν τον βασιλιά Μίνωα ως τον πρώτο που κατέστησε τη θάλασσα ασφαλή εμπορική αρτηρία, εκκαθαρίζοντας την πειρατεία και εδραιώνοντας ειρηνική επικοινωνία ανάμεσα στα νησιά.',
    ],
    primarySourceQuote:
      '«Μίνως γὰρ παλαίτατος ὧν ἀκοῇ ἴσμεν ναυτικὸν ἐκτήσατο καὶ τῆς νῦν Ἑλληνικῆς θαλάσσης ἐπὶ πλεῖστον ἐκράτησε.»',
    primarySourceRef: 'Θουκυδίδης, Ἱστορίαι, Α 4',
    discoveryPrompt: 'Τι αντάλλασσαν οι Μινωίτες με την Αίγυπτο και την Ανατολική Μεσόγειο;',
    discoveryReveal:
      'Εξήγαγαν αρωματικά έλαια, κρόκο, κρασί, λεπτουργημένα κεραμικά Καμαραϊκού ρυθμού και υφάσματα, εισάγοντας χαλκό από την Κύπρο, κασσίτερο, ελεφαντόδοντο, χρυσό και λάπις λάζουλι — θεμελιώνοντας τον πρώτο κοσμοπολίτικο πολιτισμό της Ευρώπης.',
    linkedPhilosopher: {
      slug: 'platon',
      name: 'Πλάτων',
      question:
        'Στους Νόμους σου συζητάς τη θαλάσσια δύναμη του Μίνωα και τις σχέσεις Κρήτης και Αθηνών. Πώς επηρεάζει η θάλασσα το ήθος μιας πόλης;',
    },
  },
  {
    id: 'dolphin-fresco',
    indexLabel: '03 · ΤΟΙΧΟΓΡΑΦΙΕΣ',
    era: 'περ. 1600 – 1450 π.Χ.',
    site: 'Μέγαρο της Βασίλισσας, Κνωσός',
    title: 'Η Αισθητική της Ζωντανής Φύσης (Buon Fresco)',
    subtitle: 'Ρυθμός, κίνηση και θαλάσσια αρμονία σε νωπό ασβεστοκονίαμα',
    imageUrl: '/src/assets/images/minoan_dolphin_fresco_1795826716363.jpg',
    aspectClass: 'aspect-[4/3]',
    figureCaption: 'Fig. 3 — Η τοιχογραφία των Δελφινιών: οργανική ροή νερού, ορυκτό μπλε της Κρήτης και ώχρα.',
    narrative: [
      'Σε αντίθεση με τη στατική, ιερατική μετωπικότητα άλλων ανατολικών ανακτόρων, η μινωική ζωγραφική ανακαλύπτει τη χαρά της κίνησης. Δελφίνια σκιρτούν ανάμεσα σε σπειροειδή κύματα, αχινοί φωλιάζουν σε θαλάσσια βράχια και κρίνοι λυγίζουν στον ανοιξιάτικο άνεμο.',
      'Οι Μινωίτες ζωγράφοι εφάρμοζαν φυσικές χρωστικές (αιγυπτιακό μπλε, κόκκινη ώχρα, κιμωλία και αιθάλη) επάνω σε νωπό ασβεστοκονίαμα (buon fresco), δεσμεύοντας το χρώμα χημικά με τον τοίχο — επιλογή που απαιτούσε γρήγορη, σίγουρη πινελιά πριν στεγνώσει ο σοβάς.',
    ],
    primarySourceQuote:
      '«Ἀρχὴ σοφίας θαυμάζειν — ἡ φύσις κρύπτεσθαι φιλεῖ καὶ διδάσκει διὰ τῆς ἁρμονίας.»',
    primarySourceRef: 'Πλάτων (Θεαίτητος 155d) & Ηράκλειτος (DK 22 B123)',
    discoveryPrompt: 'Πώς αποτυπώνεται η σχέση του ανθρώπου με τη φύση στις μινωικές τοιχογραφίες;',
    discoveryReveal:
      'Η φύση δεν παρουσιάζεται ως εχθρικό περιβάλλον προς υποταγή, αλλά ως έμψυχο σύνολο γεμάτο παλμό. Η σπείρα — σύμβολο του νερού, του χρόνου και της αναγέννησης — επαναλαμβάνεται διαρκώς από τα αγγεία έως τα κοσμήματα.',
    linkedPhilosopher: {
      slug: 'irakleitos',
      name: 'Ηράκλειτος',
      question:
        'Βλέποντας τη ροή της φύσης και τις θαλάσσιες σπείρες των Μινωιτών, πώς συνδέεται η διαρκής κίνηση με την κρυμμένη αρμονία του Λόγου;',
    },
  },
  {
    id: 'bull-leaping',
    indexLabel: '04 · ΤΕΛΕΤΟΥΡΓΙΕΣ',
    era: 'περ. 1500 – 1400 π.Χ.',
    site: 'Ανατολική Πτέρυγα Κνωσού & Αγία Τριάδα',
    title: 'Τα Ταυροκαθάψια & ο Ιερός Λάβρυς',
    subtitle: 'Θάρρος, εναέρια ακροβασία και η μυθική μνήμη του Λαβυρίνθου',
    imageUrl: '/src/assets/images/minoan_bull_leaping_1795826717917.jpg',
    aspectClass: 'aspect-[4/3]',
    figureCaption: 'Fig. 4 — Τοιχογραφία Ταυροκαθαψίων: άλτης υπερίπταται της ράχης του ταύρου πλαισιωμένος από βοηθούς.',
    narrative: [
      'Τα Ταυροκαθάψια δεν ήταν αιματηρή μάχη θανάτου, αλλά ιερό αγώνισμα τόλμης και ακροβατικής αρμονίας. Νέοι και νέες άρπαζαν τα κέρατα του εφορμούντος ταύρου, εκτινάσσονταν με ανάποδη τούμπα πάνω από τη ράχη του και προσγειώνονταν με χάρη πίσω του.',
      'Ο διπλός πέλεκυς (λάβρυς), τα «κέρατα καθοσιώσεως» στις στέγες των ιερών και οι πολύπλοκοι διάδρομοι του ανακτόρου γέννησαν αργότερα στους κλασικούς Έλληνες τον μύθο του Λαβυρίνθου, της Αριάδνης και του Θησέα — μια ποιητική ανάμνηση της εποχής που η Κρήτη κυριαρχούσε στο Αιγαίο.',
    ],
    primarySourceQuote:
      '«Ἀνδρεία ἐστὶν ἐπιστήμη δεινῶν καὶ μὴ δεινῶν, ἧς ἄνευ οὐδεμία τέχνη τελεία γίγνεται.»',
    primarySourceRef: 'Πλάτων, Λάχης 194e–195a',
    discoveryPrompt: 'Τι ρόλο είχαν οι γυναίκες στη μινωική κοινωνία και τελετουργία;',
    discoveryReveal:
      'Τα σωζόμενα τεκμήρια (τοιχογραφίες, σφραγιδόλιθοι, θρησκευτικές παραστάσεις) μαρτυρούν εξέχουσα δημόσια και ιερατική παρουσία των γυναικών: προΐστανται ιερών πομπών, τελετών προσφοράς και συμμετέχουν ισότιμα στα Ταυροκαθάψια.',
    linkedPhilosopher: {
      slug: 'sokratis',
      name: 'Σωκράτης',
      question:
        'Στον διάλογο «Λάχης» εξετάζεις τι είναι αληθινή ανδρεία. Πώς ξεχωρίζουμε το απερίσκεπτο ρίσκο από την έλλογη τόλμη;',
    },
  },
  {
    id: 'phaistos-script',
    indexLabel: '05 · ΓΡΑΦΗ & ΝΟΜΟΙ',
    era: 'περ. 1700 – 1400 π.Χ.',
    site: 'Ανάκτορο Φαιστού & Γόρτυνα',
    title: 'Ο Δίσκος της Φαιστού, η Γραφή & οι Πρώτοι Νόμοι',
    subtitle: 'Από τις σπειροειδείς σφραγίδες στη νομοθετική παράδοση του Μίνωα',
    imageUrl: '/src/assets/images/minoan_phaistos_disc_1795826718189.jpg',
    aspectClass: 'aspect-square',
    figureCaption: 'Fig. 5 — Ο πήλινος Δίσκος της Φαιστού με 241 εμπίεστα σύμβολα (45 διακριτοί τύποι σφραγίδων) σε σπειροειδή διάταξη.',
    narrative: [
      'Στα ερείπια της Φαιστού ανακαλύφθηκε το πιο αινιγματικό εύρημα του Αιγαίου: ένας ψημένος πήλινος δίσκος διαμέτρου 16 εκατοστών, τυπωμένος και στις δύο όψεις με 45 διαφορετικές κινητές σφραγίδες — το αρχαιότερο δείγμα «τυπογραφίας» στον κόσμο.',
      'Μαζί με τα κρητικά ιερογλυφικά, η Κρήτη ανέπτυξε τη συλλαβική Γραμμική Α (αποκλειστικά μινωική, ακόμη αδιάβαστη ως προς τη γλώσσα της) και κατόπιν τη Γραμμική Β, την αρχαιότερη καταγεγραμμένη μορφή της ελληνικής γλώσσας. Δεν είναι τυχαίο πως ο Πλάτων τοποθετεί την κορυφαία συζήτησή του περί Νόμων σε έναν περίπατο από την Κνωσό προς το σπήλαιο του Δία, τιμώντας τη νομοθετική φήμη του Μίνωα και του Ραδάμανθυ.',
    ],
    primarySourceQuote:
      '«Θεός, ὦ ξένε, θεός· ὅ γε παρ’ ἡμῖν Ζεύς, παρὰ δὲ Λακεδαιμονίοις Ἀπόλλων, ὥς φασιν οὗτοι — πότερον δι’ ἐννεαετηρίδος Μίνως ἐφοίτα παρὰ τὸν πατέρα νομοθετούμενος;»',
    primarySourceRef: 'Πλάτων, Νόμοι, Α 624a–b',
    discoveryPrompt: 'Ποια η διαφορά ανάμεσα στη Γραμμική Α και τη Γραμμική Β;',
    discoveryReveal:
      'Η Γραμμική Α (περ. 1800–1450 π.Χ.) κατέγραφε τη μη-ελληνική μινωική γλώσσα και παραμένει αδιάβαστη. Η Γραμμική Β (περ. 1450–1200 π.Χ.), που αποκρυπτογραφήθηκε το 1952 από τους Ventris και Chadwick, αποδείχθηκε αρχαϊκή ελληνική διάλεκτος των Μυκηναίων της Κνωσού.',
    linkedPhilosopher: {
      slug: 'platon',
      name: 'Πλάτων',
      question:
        'Γιατί ξεκινάς τους «Νόμους» σου με έναν διάλογο ανάμεσα σε έναν Αθηναίο, έναν Σπαρτιάτη και έναν Κρητικό καθ’ οδόν από την Κνωσό;',
    },
  },
];

export function MinoanJourneyView({
  onNavigateHome,
  onNavigateSettings,
  onSelectPhilosopher,
}: MinoanJourneyViewProps) {
  const {user} = useAuth();
  const [activeIndex, setActiveIndex] = useState(0);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const lightboxRef = useRef<HTMLDivElement>(null);

  useFocusTrap(lightboxOpen, lightboxRef, () => setLightboxOpen(false));

  if (!user) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14">
        <div className="rounded-2xl border border-[#8A5A3B]/50 dark:border-[#C59B6D]/50 bg-[#F4EFE2] dark:bg-[#25241F] p-8 text-center space-y-5">
          <div className="w-12 h-12 rounded-xl bg-[#8A5A3B]/15 text-[#8A5A3B] dark:text-[#C59B6D] flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#2B2A25] dark:text-[#ECE6D4]">
            Διαδραστικό Ταξίδι στον Μινωικό Πολιτισμό
          </h1>
          <p className="text-sm sm:text-base text-[#5C5C50] dark:text-[#B5B2A2] max-w-xl mx-auto leading-relaxed">
            Η εικονογραφημένη διαδραστική έκθεση για την Κνωσό, τη Θαλασσοκρατία, τις τοιχογραφίες και τον Δίσκο της Φαιστού διατίθεται αποκλειστικά στα μέλη της Ψηφιακής Αγοράς.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={onNavigateSettings}
              className="px-5 py-2.5 min-h-[44px] rounded-xl bg-[#8A5A3B] hover:bg-[#73492E] text-[#F4EFE2] text-sm font-semibold transition-colors cursor-pointer"
            >
              Δημιουργία προφίλ / Σύνδεση στις Ρυθμίσεις
            </button>
            <button
              type="button"
              onClick={onNavigateHome}
              className="px-4 py-2.5 min-h-[44px] rounded-xl border border-[#9D9D8C]/60 text-sm font-medium text-[#2B2A25] dark:text-[#ECE6D4] cursor-pointer"
            >
              Επιστροφή στο Αρχείο
            </button>
          </div>
        </div>
      </div>
    );
  }

  const chapter = MINOAN_CHAPTERS[activeIndex];
  const isRevealed = Boolean(revealedIds[chapter.id]);
  const progressPct = Math.round(((activeIndex + 1) / MINOAN_CHAPTERS.length) * 100);

  return (
    <article className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
      {/* Top Curatorial Header & Back Control */}
      <header className="border-b border-[#9D9D8C]/40 dark:border-[#6E6E60]/50 pb-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs font-serif-slab font-semibold tracking-wider uppercase text-[#8A5A3B] dark:text-[#C59B6D]">
            Έκδοση Μελών · Ψηφιακή Έκθεση Αιγαίου
          </p>
          <button
            type="button"
            onClick={onNavigateHome}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl border border-[#9D9D8C]/55 dark:border-[#6E6E60] text-xs sm:text-sm font-medium text-[#5C5C50] dark:text-[#B5B2A2] hover:text-[#2B2A25] dark:hover:text-[#ECE6D4] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Αρχείο Φιλοσόφων</span>
          </button>
        </div>

        <div className="max-w-3xl space-y-2">
          <h1 className="font-display font-extrabold text-[clamp(2rem,4.5vw,3.3rem)] leading-[1.06] tracking-tight text-balance text-[#2B2A25] dark:text-[#ECE6D4]">
            Ταξίδι στον Μινωικό Πολιτισμό
          </h1>
          <p className="font-serif-slab text-base sm:text-lg text-[#5C5C50] dark:text-[#B5B2A2] leading-relaxed">
            Πέντε σταθμοί από τα ανάκτορα της Κνωσού και τη ναυτική θαλασσοκρατία έως τις τοιχογραφίες, τα Ταυροκαθάψια και τον Δίσκο της Φαιστού — σε διάλογο με την αρχαία ελληνική φιλοσοφία.
          </p>
        </div>

        {/* Reading Depth Progress + Interactive Chapter Tabs */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between text-xs text-[#5C5C50] dark:text-[#B5B2A2] tabular-nums">
            <span>
              Σταθμός {activeIndex + 1} από {MINOAN_CHAPTERS.length}
            </span>
            <span>{progressPct}% της έκθεσης</span>
          </div>
          <div className="h-1 w-full rounded-full bg-[#9D9D8C]/30 dark:bg-[#6E6E60]/35 overflow-hidden">
            <div
              className="h-full bg-[#8A5A3B] dark:bg-[#C59B6D] transition-all duration-300"
              style={{width: `${progressPct}%`}}
            />
          </div>

          <div
            role="tablist"
            aria-label="Σταθμοί Μινωικού Πολιτισμού"
            className="flex flex-wrap gap-2 pt-1"
          >
            {MINOAN_CHAPTERS.map((item, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveIndex(idx)}
                  className={`px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#8A5A3B] dark:bg-[#C59B6D] text-[#F4EFE2] dark:text-[#1B1B18]'
                      : 'bg-[#F4EFE2] dark:bg-[#25241F] text-[#5C5C50] dark:text-[#B5B2A2] border border-[#9D9D8C]/45 dark:border-[#6E6E60]/50 hover:text-[#2B2A25] dark:hover:text-[#ECE6D4]'
                  }`}
                >
                  {item.indexLabel}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Museum Exhibition 2-Column Stage */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left/Top Stage: Visual Plate + Lightbox Trigger + Accession Metadata */}
        <div className="lg:col-span-6 space-y-4">
          <figure className="overflow-hidden rounded-2xl border border-[#9D9D8C]/50 dark:border-[#6E6E60]/55 bg-[#F4EFE2] dark:bg-[#25241F]">
            <div className={`relative ${chapter.aspectClass} max-h-[520px] w-full overflow-hidden bg-[#ECE6D4] dark:bg-[#1B1B18]`}>
              <img
                src={chapter.imageUrl}
                alt={chapter.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                aria-label="Μεγέθυνση έκθεματος"
                className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-lg bg-[#1B1B18]/80 hover:bg-[#1B1B18] text-[#ECE6D4] text-xs font-semibold transition-colors cursor-pointer"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Μεγέθυνση</span>
              </button>
            </div>
            <figcaption className="px-5 py-3.5 text-xs font-serif-slab italic text-[#5C5C50] dark:text-[#B5B2A2] border-t border-[#9D9D8C]/35 dark:border-[#6E6E60]/40 leading-relaxed">
              {chapter.figureCaption}
            </figcaption>
          </figure>

          {/* Clean Unboxed Accession Metadata */}
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4 px-5 rounded-2xl border border-[#9D9D8C]/40 dark:border-[#6E6E60]/50 bg-[#F4EFE2] dark:bg-[#25241F] text-xs">
            <div>
              <dt className="uppercase tracking-wider text-[#5C5C50] dark:text-[#B5B2A2]">Χρονολόγηση</dt>
              <dd className="mt-1 font-semibold text-sm text-[#2B2A25] dark:text-[#ECE6D4] tabular-nums">
                {chapter.era}
              </dd>
            </div>
            <div>
              <dt className="uppercase tracking-wider text-[#5C5C50] dark:text-[#B5B2A2]">Αρχαιολογική Θέση</dt>
              <dd className="mt-1 font-semibold text-sm text-[#2B2A25] dark:text-[#ECE6D4]">
                {chapter.site}
              </dd>
            </div>
          </dl>
        </div>

        {/* Right Stage: Curatorial Narrative, Primary Source, Discovery Interactive Card & Philosopher Link */}
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs text-[#5C5C50] dark:text-[#B5B2A2]">
              <span>{chapter.indexLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{chapter.era}</span>
            </div>
            <h2 className="font-display font-bold text-2xl sm:text-3xl leading-snug text-balance text-[#2B2A25] dark:text-[#ECE6D4]">
              {chapter.title}
            </h2>
            <p className="font-serif-slab text-sm sm:text-base font-medium text-[#8A5A3B] dark:text-[#C59B6D]">
              {chapter.subtitle}
            </p>
          </div>

          <div className="space-y-4 text-base sm:text-[17px] leading-[1.75] text-[#2B2A25] dark:text-[#ECE6D4]">
            {chapter.narrative.map((para, idx) => (
              <p
                key={idx}
                className={
                  idx === 0
                    ? 'first-letter:text-4xl first-letter:font-display first-letter:font-bold first-letter:float-left first-letter:mr-2.5 first-letter:mt-0.5 first-letter:text-[#8A5A3B] dark:first-letter:text-[#C59B6D]'
                    : ''
                }
              >
                {para}
              </p>
            ))}
          </div>

          {/* Primary Greek Literary / Philosophical Testimony */}
          <blockquote className="py-4 border-y border-[#9D9D8C]/45 dark:border-[#6E6E60]/55 space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#8A5A3B] dark:text-[#C59B6D]">
              <BookOpen className="w-3.5 h-3.5" />
              <span>Αρχαία Ελληνική Μαρτυρία</span>
            </div>
            <p className="font-serif-slab italic text-lg leading-relaxed text-[#2B2A25] dark:text-[#ECE6D4]">
              {chapter.primarySourceQuote}
            </p>
            <footer className="text-xs text-[#5C5C50] dark:text-[#B5B2A2]">
              — {chapter.primarySourceRef}
            </footer>
          </blockquote>

          {/* Interactive Archaeological Discovery Reveal */}
          <div className="rounded-2xl border border-[#8A5A3B]/45 dark:border-[#C59B6D]/50 bg-[#F4EFE2] dark:bg-[#25241F] p-5 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#8A5A3B] dark:text-[#C59B6D] flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5" />
                  <span>Αρχαιολογική Παρατήρηση</span>
                </p>
                <p className="font-display font-bold text-base sm:text-lg text-[#2B2A25] dark:text-[#ECE6D4]">
                  {chapter.discoveryPrompt}
                </p>
              </div>
            </div>

            {isRevealed ? (
              <p className="text-sm leading-relaxed text-[#2B2A25] dark:text-[#ECE6D4] pt-2 border-t border-[#9D9D8C]/35 dark:border-[#6E6E60]/40">
                {chapter.discoveryReveal}
              </p>
            ) : (
              <button
                type="button"
                onClick={() =>
                  setRevealedIds((prev) => ({...prev, [chapter.id]: true}))
                }
                className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-xl bg-[#ECE6D4] dark:bg-[#1B1B18] border border-[#8A5A3B]/50 dark:border-[#C59B6D]/55 hover:border-[#8A5A3B] dark:hover:border-[#C59B6D] text-xs font-semibold text-[#8A5A3B] dark:text-[#C59B6D] transition-colors cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Αποκάλυψη Ερμηνείας</span>
              </button>
            )}
          </div>

          {/* Connect to Philosopher AI Dialogue + Chapter Navigation */}
          <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <button
              type="button"
              onClick={() =>
                onSelectPhilosopher(
                  chapter.linkedPhilosopher.slug,
                  chapter.linkedPhilosopher.question,
                )
              }
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#8A5A3B] hover:bg-[#73492E] dark:bg-[#C59B6D] dark:hover:bg-[#D4AE82] text-[#F4EFE2] dark:text-[#1B1B18] text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            >
              <MessageSquare className="w-4 h-4 shrink-0" />
              <span>Ρώτησε τον {chapter.linkedPhilosopher.name}</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={activeIndex === 0}
                onClick={() => setActiveIndex((prev) => Math.max(0, prev - 1))}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[42px] rounded-xl border border-[#9D9D8C]/55 dark:border-[#6E6E60] text-xs sm:text-sm font-medium text-[#2B2A25] dark:text-[#ECE6D4] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Προηγούμενος</span>
              </button>
              <button
                type="button"
                disabled={activeIndex === MINOAN_CHAPTERS.length - 1}
                onClick={() =>
                  setActiveIndex((prev) =>
                    Math.min(MINOAN_CHAPTERS.length - 1, prev + 1),
                  )
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[42px] rounded-xl border border-[#8A5A3B]/60 dark:border-[#C59B6D]/60 text-xs sm:text-sm font-semibold text-[#8A5A3B] dark:text-[#C59B6D] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                <span>Επόμενος Σταθμός</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Lightbox Modal for Full Inspection */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1B1B18]/85 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={chapter.title}
          onClick={() => setLightboxOpen(false)}
        >
          <div
            ref={lightboxRef}
            tabIndex={-1}
            className="max-w-5xl w-full rounded-2xl border border-[#9D9D8C]/60 bg-[#F4EFE2] dark:bg-[#25241F] overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-[#9D9D8C]/40 dark:border-[#6E6E60]/50 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 min-w-0">
                <Sparkles className="w-4 h-4 text-[#8A5A3B] dark:text-[#C59B6D] shrink-0" />
                <p className="font-display font-bold text-base sm:text-lg text-[#2B2A25] dark:text-[#ECE6D4] truncate">
                  {chapter.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Κλείσιμο μεγέθυνσης"
                className="p-2 rounded-lg text-[#5C5C50] dark:text-[#B5B2A2] hover:bg-[#9D9D8C]/20 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-[#1B1B18] flex items-center justify-center max-h-[75vh] overflow-hidden">
              <img
                src={chapter.imageUrl}
                alt={chapter.title}
                referrerPolicy="no-referrer"
                className="max-h-[75vh] w-auto object-contain"
              />
            </div>
            <p className="px-5 py-3 text-xs font-serif-slab italic text-[#5C5C50] dark:text-[#B5B2A2]">
              {chapter.figureCaption} · {chapter.site}
            </p>
          </div>
        </div>
      )}
    </article>
  );
}
