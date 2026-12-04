export type WellnessPillar =
  | 'all'
  | 'clarity'
  | 'balance'
  | 'immunity'
  | 'longevity'
  | 'gut_psyche';

export interface SupplementIngredient {
  nameEl: string;
  nameEn: string;
  dosage: string;
  standardizationEl: string;
  standardizationEn: string;
}

export interface SupplementMilestone {
  timeframeEl: string;
  timeframeEn: string;
  outcomeEl: string;
  outcomeEn: string;
}

export interface SupplementProduct {
  id: string;
  slug: string;
  pillar: Exclude<WellnessPillar, 'all'>;
  pillarLabelEl: string;
  pillarLabelEn: string;
  nameEl: string;
  nameEn: string;
  subtitleEl: string;
  subtitleEn: string;
  packagingEl: string;
  packagingEn: string;
  priceEur: number;
  bundle3PriceEur: number;
  bundle6PriceEur: number;
  imageUrl: string;
  headlineMetricEl: string;
  headlineMetricEn: string;
  bodyBenefitEl: string;
  bodyBenefitEn: string;
  mindBenefitEl: string;
  mindBenefitEn: string;
  dailyProtocolEl: string;
  dailyProtocolEn: string;
  philosophicalRootEl: string;
  philosophicalRootEn: string;
  digistoreProductUrl: string;
  ingredients: SupplementIngredient[];
  milestones: SupplementMilestone[];
  successHighlightEl: string;
  successHighlightEn: string;
}

export interface WellnessSuccessStory {
  id: string;
  fullName: string;
  roleLocationEl: string;
  roleLocationEn: string;
  protocolUsedEl: string;
  protocolUsedEn: string;
  beforeStateEl: string;
  beforeStateEn: string;
  outcomeEl: string;
  outcomeEn: string;
  metricBadge: string;
}

export const WELLNESS_PILLARS: Array<{
  id: WellnessPillar;
  labelEl: string;
  labelEn: string;
}> = [
  {id: 'all', labelEl: 'Όλες οι Συνθέσεις', labelEn: 'All Formulations'},
  {id: 'clarity', labelEl: 'Νοητική Διαύγεια', labelEn: 'Cognitive Clarity'},
  {id: 'balance', labelEl: 'Ψυχική Ηρεμία & Ύπνος', labelEn: 'Calm & Deep Sleep'},
  {id: 'immunity', labelEl: 'Πρόληψη & Ανοσία', labelEn: 'Prevention & Immunity'},
  {id: 'longevity', labelEl: 'Κυτταρική Μακροζωία', labelEn: 'Cellular Longevity'},
  {id: 'gut_psyche', labelEl: 'Άξονας Εντέρου–Ψυχισμού', labelEn: 'Gut–Mind Axis'},
];

export const SUPPLEMENTS_CATALOG: SupplementProduct[] = [
  {
    id: 'nous-clarity',
    slug: 'nous-clarity-complex',
    pillar: 'clarity',
    pillarLabelEl: 'Νοητική Διαύγεια',
    pillarLabelEn: 'Cognitive Clarity',
    nameEl: 'Νους Κρίτων — Νευροτροφική Φόρμουλα Διαύγειας',
    nameEn: 'Nous Crito — Neurotrophic Clarity Formula',
    subtitleEl: 'Εκχύλισμα Lion’s Mane · Κρόκος Κοζάνης · Bacopa · Citicoline',
    subtitleEn: 'Lion’s Mane Extract · Greek Saffron · Bacopa · Citicoline',
    packagingEl: '60 Φυτικές Κάψουλες · Κύκλος 30 Ημερών',
    packagingEn: '60 Vegan Capsules · 30-Day Supply',
    priceEur: 49,
    bundle3PriceEur: 124,
    bundle6PriceEur: 220,
    imageUrl: '/src/assets/images/supplement_nous_clarity_1796404842565.jpg',
    headlineMetricEl: '+38% διάρκεια πνευματικής εστίασης από την 14η ημέρα',
    headlineMetricEn: '+38% sustained focus duration from day 14',
    bodyBenefitEl:
      'Υποστηρίζει την παραγωγή NGF (νευρικού αυξητικού παράγοντα), την αιματική μικροκυκλοφορία του εγκεφάλου και την οξυγόνωση χωρίς νευρικότητα καφεΐνης.',
    bodyBenefitEn:
      'Supports nerve growth factor (NGF) pathways and healthy cerebral microcirculation without stimulant crashes.',
    mindBenefitEl:
      'Καθαρίζει την πρωινή «ομίχλη» του νου, σταθεροποιεί τη συναισθηματική διάθεση μέσω του κρόκου και ενισχύει τη βαθιά μελέτη.',
    mindBenefitEn:
      'Clears mental fog, supports balanced mood via standardized saffron, and deepens sustained study concentration.',
    dailyProtocolEl: '2 κάψουλες κάθε πρωί με νερό, πριν ή μετά το πρωινό γεύμα.',
    dailyProtocolEn: '2 capsules every morning with water, alongside breakfast.',
    philosophicalRootEl:
      'Εμπνευσμένο από τη διαλεκτική διαύγεια της Ακαδημίας του Πλάτωνος («Νοῦς ὁρᾷ καὶ νοῦς ἀκούει» — Επίχαρμος).',
    philosophicalRootEn:
      'Inspired by the dialectical clarity of Plato’s Academy (“Mind sees and mind hears” — Epicharmus).',
    digistoreProductUrl: 'https://www.digistore24.com/product/nous-clarity-complex',
    ingredients: [
      {
        nameEl: 'Οργανικό Lion’s Mane (Hericium erinaceus)',
        nameEn: 'Organic Lion’s Mane (Hericium erinaceus)',
        dosage: '500 mg',
        standardizationEl: 'Τυποποιημένο σε ≥30% β-γλυκάνες καρποσώματος',
        standardizationEn: 'Standardized to ≥30% fruiting-body beta-glucans',
      },
      {
        nameEl: 'Κρόκος Κοζάνης (Crocus sativus)',
        nameEn: 'Greek Saffron Extract (Crocus sativus)',
        dosage: '30 mg',
        standardizationEl: '2% Σαφρανάλη · 3% Κροκίνες',
        standardizationEn: '2% Safranal · 3% Crocins',
      },
      {
        nameEl: 'Bacopa Monnieri (Βραχμί)',
        nameEn: 'Bacopa Monnieri Leaf Extract',
        dosage: '250 mg',
        standardizationEl: '45% Βακοσίδες Α & Β',
        standardizationEn: '45% Bacosides A & B',
      },
      {
        nameEl: 'Κιτικολίνη (CDP-Choline) & Βιταμίνη Β12',
        nameEn: 'Citicoline (CDP-Choline) & Methyl-B12',
        dosage: '200 mg / 50 mcg',
        standardizationEl: 'Βιοδιαθέσιμη μεθυλοκοβαλαμίνη',
        standardizationEn: 'Bioavailable methylcobalamin',
      },
    ],
    milestones: [
      {
        timeframeEl: 'Ημέρες 1–7',
        timeframeEn: 'Days 1–7',
        outcomeEl: 'Πιο καθαρή πρωινή εκκίνηση χωρίς απογευματινή πτώση ενέργειας.',
        outcomeEn: 'Cleaner morning mental activation without afternoon energy dips.',
      },
      {
        timeframeEl: 'Εβδομάδες 2–4',
        timeframeEn: 'Weeks 2–4',
        outcomeEl: 'Αισθητή επιμήκυνση της συνεχόμενης συγκέντρωσης (+38%) και ηρεμίας.',
        outcomeEn: 'Measurable extension of uninterrupted focus (+38%) and calm.',
      },
      {
        timeframeEl: 'Μήνας 2–3',
        timeframeEn: 'Months 2–3',
        outcomeEl: 'Εμπέδωση μνήμης εργασίας, ταχύτερη ανάκληση και διαρκής πνευματική αντοχή.',
        outcomeEn: 'Stronger working memory consolidation and sustained mental resilience.',
      },
    ],
    successHighlightEl: '94% των μελών ανέφεραν καθαρότερη συγκέντρωση εντός 21 ημερών.',
    successHighlightEn: '94% of regular users reported sharper concentration within 21 days.',
  },
  {
    id: 'stoa-balance',
    slug: 'stoa-calm-balance',
    pillar: 'balance',
    pillarLabelEl: 'Ψυχική Ηρεμία & Ύπνος',
    pillarLabelEn: 'Calm & Deep Sleep',
    nameEl: 'Αταραξία Στοά — Σύμπλεγμα Νευρικής Ισορροπίας',
    nameEn: 'Stoa Ataraxia — Nervous Balance Complex',
    subtitleEl: 'Μαγνήσιο Δισγλυκινικό · Ashwagandha KSM-66 · L-Θεανίνη · Μελισσόχορτο',
    subtitleEn: 'Magnesium Bisglycinate · KSM-66 Ashwagandha · L-Theanine · Lemon Balm',
    packagingEl: '60 Φυτικές Κάψουλες · Κύκλος 30 Ημερών',
    packagingEn: '60 Vegan Capsules · 30-Day Supply',
    priceEur: 44,
    bundle3PriceEur: 112,
    bundle6PriceEur: 198,
    imageUrl: '/src/assets/images/supplement_stoa_balance_1796404843771.jpg',
    headlineMetricEl: '-41% νυχτερινές αφυπνίσεις & εξισορρόπηση στρες σε 21 ημέρες',
    headlineMetricEn: '-41% nighttime awakenings & stress stabilization in 21 days',
    bodyBenefitEl:
      'Χαλαρώνει τη μυϊκή ένταση αυχένα και σώματος, ρυθμίζει την απόκριση της κορτιζόλης και αποκαθιστά τον βαθύ αναζωογονητικό ύπνο.',
    bodyBenefitEn:
      'Eases muscular tension, helps regulate evening cortisol response, and restores deep restorative sleep architecture.',
    mindBenefitEl:
      'Προάγει την εσωτερική αταραξία, περιορίζει την υπερανάλυση τις βραδινές ώρες και καλλιεργεί ψυχική γαλήνη χωρίς πρωινή υπνηλία.',
    mindBenefitEn:
      'Encourages emotional stillness, quiets late-night rumination, and promotes serenity with zero morning grogginess.',
    dailyProtocolEl: '2 κάψουλες 45 λεπτά πριν τον ύπνο (ή 1 πρωί + 1 βράδυ σε περιόδους έντασης).',
    dailyProtocolEn: '2 capsules 45 minutes before sleep (or 1 morning + 1 evening during high stress).',
    philosophicalRootEl:
      'Στηριγμένο στη στωική αρχή της εσωτερικής ακρόπολης του Μάρκου Αυρηλίου και του Επίκτητου.',
    philosophicalRootEn:
      'Rooted in the Stoic practice of the inner citadel taught by Marcus Aurelius and Epictetus.',
    digistoreProductUrl: 'https://www.digistore24.com/product/stoa-calm-balance',
    ingredients: [
      {
        nameEl: 'Χηλικό Μαγνήσιο Δισγλυκινικό',
        nameEn: 'Chelated Magnesium Bisglycinate',
        dosage: '300 mg',
        standardizationEl: 'Υψηλή γαστρεντερική ανοχή & απορρόφηση',
        standardizationEn: 'Gentle on digestion, high bioavailability',
      },
      {
        nameEl: 'Ashwagandha Ρίζα (KSM-66)',
        nameEn: 'Ashwagandha Root (KSM-66)',
        dosage: '300 mg',
        standardizationEl: '5% Ολικές Βιθανολίδες (μόνο εκχύλισμα ρίζας)',
        standardizationEn: '5% Total Withanolides (full-spectrum root)',
      },
      {
        nameEl: 'L-Θεανίνη Πράσινου Τσαγιού',
        nameEn: 'Suntheanine L-Theanine',
        dosage: '200 mg',
        standardizationEl: 'Ενίσχυση εγκεφαλικών κυμάτων Άλφα (8–12 Hz)',
        standardizationEn: 'Supports calm Alpha brainwave activity',
      },
      {
        nameEl: 'Ελληνικό Μελισσόχορτο (Melissa officinalis)',
        nameEn: 'Mediterranean Lemon Balm Extract',
        dosage: '150 mg',
        standardizationEl: '5% Ροσμαρινικό Οξύ',
        standardizationEn: '5% Rosmarinic Acid',
      },
    ],
    milestones: [
      {
        timeframeEl: 'Ημέρες 1–5',
        timeframeEn: 'Days 1–5',
        outcomeEl: 'Άμεση μυϊκή αποφόρτιση και ευκολότερη μετάβαση στον βραδινό ύπνο.',
        outcomeEn: 'Noticeable physical relaxation and smoother sleep onset.',
      },
      {
        timeframeEl: 'Εβδομάδες 2–3',
        timeframeEn: 'Weeks 2–3',
        outcomeEl: 'Μείωση νυχτερινών διακοπών (-41%) και σταθερότερη ψυχική απόκριση.',
        outcomeEn: '41% fewer nighttime awakenings and steadier daytime emotional tone.',
      },
      {
        timeframeEl: 'Μήνας 2+',
        timeframeEn: 'Month 2+',
        outcomeEl: 'Διαρκής ανθεκτικότητα του νευρικού συστήματος σε πνευματική και επαγγελματική πίεση.',
        outcomeEn: 'Long-term nervous system resilience under demanding workloads.',
      },
    ],
    successHighlightEl: '89% μείωση αισθήματος υπερέντασης στις πρώτες 3 εβδομάδες.',
    successHighlightEn: '89% reported reduced physical & mental tension within 3 weeks.',
  },
  {
    id: 'olive-immunity',
    slug: 'cretan-olive-immunity',
    pillar: 'immunity',
    pillarLabelEl: 'Πρόληψη & Ανοσία',
    pillarLabelEn: 'Prevention & Immunity',
    nameEl: 'Ασπίδα Ελαίας — Προληπτική Κυτταρική Θωράκιση',
    nameEn: 'Cretan Olive Shield — Preventive Cellular Defense',
    subtitleEl: 'Φύλλα Ελιάς (Ολεουροπεΐνη) · D3 + K2 MK-7 · Άγρια Ρίγανη · Ψευδάργυρος',
    subtitleEn: 'Olive Leaf (Oleuropein) · Vitamin D3 + K2 MK-7 · Wild Oregano · Zinc',
    packagingEl: '60 Μαλακές Κάψουλες · Κύκλος 30 Ημερών',
    packagingEn: '60 Softgels · 30-Day Supply',
    priceEur: 39,
    bundle3PriceEur: 99,
    bundle6PriceEur: 176,
    imageUrl: '/src/assets/images/supplement_olive_immunity_1796404843801.jpg',
    headlineMetricEl: 'Τριπλή προληπτική προστασία ανοσοποιητικού, οστών & αγγείων',
    headlineMetricEn: 'Triple preventive defense for immunity, bone density & vascular health',
    bodyBenefitEl:
      'Θωρακίζει τη φυσική άμυνα των βλεννογόνων, στηρίζει τη σωστή εναπόθεση ασβεστίου και μειώνει το οξειδωτικό στρες καθ’ όλη τη διάρκεια του έτους.',
    bodyBenefitEn:
      'Reinforces innate immune barriers, directs calcium cleanly to bones, and combats daily oxidative load.',
    mindBenefitEl:
      'Όταν το σώμα διατηρεί σταθερή βιολογική άμυνα και βέλτιστα επίπεδα D3, αποτρέπεται η εποχική ατονία και η πτώση της ψυχικής διάθεσης.',
    mindBenefitEn:
      'Maintaining optimal Vitamin D3 and low systemic inflammation prevents seasonal lethargy and supports steady mood.',
    dailyProtocolEl: '2 μαλακές κάψουλες το μεσημέρι μαζί με το κυρίως γεύμα.',
    dailyProtocolEn: '2 softgels at midday with your main meal.',
    philosophicalRootEl:
      'Εμπνευσμένο από το ιατρικό αξίωμα του Ιπποκράτη («Κάλλιον τὸ προλαμβάνειν ἢ τὸ θεραπεύειν»).',
    philosophicalRootEn:
      'Guided by Hippocrates’ preventive maxim (“Prevention is preferable to cure”).',
    digistoreProductUrl: 'https://www.digistore24.com/product/cretan-olive-immunity',
    ingredients: [
      {
        nameEl: 'Εκχύλισμα Φύλλων Κρητικής Ελιάς',
        nameEn: 'Cretan Olive Leaf Extract',
        dosage: '400 mg',
        standardizationEl: '20% Καθαρή Ολεουροπεΐνη & Υδροξυτυροσόλη',
        standardizationEn: '20% Pure Oleuropein & Hydroxytyrosol',
      },
      {
        nameEl: 'Βιταμίνη D3 (Χοληκαλσιφερόλη) + K2 (MK-7)',
        nameEn: 'Vitamin D3 + Vitamin K2 (MK-7)',
        dosage: '2.000 IU / 100 mcg',
        standardizationEl: 'Συνεργιστική απορρόφηση σε παρθένο ελαιόλαδο',
        standardizationEn: 'Cold-pressed olive oil carrier for optimal uptake',
      },
      {
        nameEl: 'Αιθέριο Εκχύλισμα Άγριας Ελληνικής Ρίγανης',
        nameEn: 'Wild Greek Oregano Extract',
        dosage: '100 mg',
        standardizationEl: '70% Φυσική Καρβακρόλη',
        standardizationEn: '70% Natural Carvacrol',
      },
      {
        nameEl: 'Δισγλυκινικός Ψευδάργυρος & Βιταμίνη C Acerola',
        nameEn: 'Zinc Bisglycinate & Acerola Vitamin C',
        dosage: '15 mg / 160 mg',
        standardizationEl: 'Χηλική μορφή υψηλής απορρόφησης',
        standardizationEn: 'Chelated form for high cellular retention',
      },
    ],
    milestones: [
      {
        timeframeEl: 'Εβδομάδες 1–2',
        timeframeEn: 'Weeks 1–2',
        outcomeEl: 'Ενίσχυση αντιοξειδωτικής ικανότητας και προστασία ανώτερου αναπνευστικού.',
        outcomeEn: 'Enhanced antioxidant defense and upper respiratory support.',
      },
      {
        timeframeEl: 'Εβδομάδες 4–8',
        timeframeEn: 'Weeks 4–8',
        outcomeEl: 'Σταθεροποίηση δεικτών βιταμίνης D3 και μείωση εποχικών εξασθενήσεων.',
        outcomeEn: 'Stabilized Vitamin D3 reserves and fewer seasonal dips.',
      },
      {
        timeframeEl: 'Συνεχής Πρόληψη',
        timeframeEn: 'Ongoing Prevention',
        outcomeEl: 'Μακροπρόθεσμη αγγειακή ευεξία και σταθερή καθημερινή ζωτικότητα.',
        outcomeEn: 'Sustained vascular wellness and year-round physical resilience.',
      },
    ],
    successHighlightEl: '91% των συνδρομητών τη χρησιμοποιούν ως ετήσιο πρωτόκολλο πρόληψης.',
    successHighlightEn: '91% of subscribers maintain it as their year-round preventive protocol.',
  },
  {
    id: 'vital-longevity',
    slug: 'mitochondrial-longevity-elixir',
    pillar: 'longevity',
    pillarLabelEl: 'Κυτταρική Μακροζωία',
    pillarLabelEn: 'Cellular Longevity',
    nameEl: 'Ζώσα Ενέργεια — Μιτοχονδριακό Ελιξίριο Μακροζωίας',
    nameEn: 'Zosa Energy — Mitochondrial Longevity Elixir',
    subtitleEl: 'Ουμπικινόλη CoQ10 · Τρανς-Ρεσβερατρόλη · Κουρκουμίνη BCM-95 · Ασταξανθίνη',
    subtitleEn: 'Ubiquinol CoQ10 · Trans-Resveratrol · BCM-95 Curcumin · Astaxanthin',
    packagingEl: '60 Φυτικές Μαλακές Κάψουλες · Κύκλος 30 Ημερών',
    packagingEn: '60 Plant Softgels · 30-Day Supply',
    priceEur: 54,
    bundle3PriceEur: 138,
    bundle6PriceEur: 245,
    imageUrl: '/src/assets/images/supplement_vital_longevity_1796404844203.jpg',
    headlineMetricEl: '+44% μιτοχονδριακή αντοχή & καρδιαγγειακή υποστήριξη σε 30 ημέρες',
    headlineMetricEn: '+44% mitochondrial endurance & cardiovascular vitality in 30 days',
    bodyBenefitEl:
      'Τροφοδοτεί άμεσα την κυτταρική παραγωγή ATP σε καρδιά και μύες, καταπολεμώντας τη χρόνια κόπωση και τη μικροφλεγμονή.',
    bodyBenefitEn:
      'Directly fuels cellular ATP synthesis in heart and muscle tissue while lowering low-grade inflammation.',
    mindBenefitEl:
      'Επαναφέρει τη ζωτική ορμή και την εσωτερική αντοχή, εξαλείφοντας την αίσθηση ψυχικής εξάντλησης στο τέλος της ημέρας.',
    mindBenefitEn:
      'Restores natural drive and prevents late-day mental burnout.',
    dailyProtocolEl: '2 κάψουλες με το πρωινό ή μεσημεριανό γεύμα που περιέχει καλά λιπαρά.',
    dailyProtocolEn: '2 softgels with breakfast or lunch containing healthy fats.',
    philosophicalRootEl:
      'Εμπνευσμένο από την αριστοτελική έννοια της «Ἐνεργείας» — της ζώσας ακμής σώματος και ψυχής.',
    philosophicalRootEn:
      'Inspired by Aristotle’s concept of “Energeia” — living vitality of body and soul in action.',
    digistoreProductUrl: 'https://www.digistore24.com/product/mitochondrial-longevity-elixir',
    ingredients: [
      {
        nameEl: 'Ανηγμένη Ουμπικινόλη (Kaneka Ubiquinol™)',
        nameEn: 'Active Ubiquinol CoQ10',
        dosage: '100 mg',
        standardizationEl: 'Ενεργή μορφή CoQ10 έτοιμη για κυτταρική αξιοποίηση',
        standardizationEn: 'Bio-identical reduced CoQ10 form',
      },
      {
        nameEl: 'Φυσική Τρανς-Ρεσβερατρόλη',
        nameEn: 'Pure Trans-Resveratrol',
        dosage: '150 mg',
        standardizationEl: '98% καθαρότητα · Ενεργοποίηση σιρτουινών (SIRT1)',
        standardizationEn: '98% purity · Supports cellular longevity pathways',
      },
      {
        nameEl: 'Κουρκουμίνη Υψηλής Απορρόφησης (BCM-95)',
        nameEn: 'Bioavailable Curcumin (BCM-95)',
        dosage: '300 mg',
        standardizationEl: '7× υψηλότερη βιοδιαθεσιμότητα με αιθέρια έλαια ρίζας',
        standardizationEn: '7× enhanced absorption with turmeric essential oils',
      },
      {
        nameEl: 'Φυσική Ασταξανθίνη (Haematococcus pluvialis)',
        nameEn: 'Natural Astaxanthin',
        dosage: '8 mg',
        standardizationEl: '6.000× ισχυρότερη αντιοξειδωτική δράση από τη βιταμίνη C',
        standardizationEn: 'Potent lipid-soluble membrane antioxidant',
      },
    ],
    milestones: [
      {
        timeframeEl: 'Εβδομάδες 1–2',
        timeframeEn: 'Weeks 1–2',
        outcomeEl: 'Σταθερότερη σωματική ενέργεια χωρίς διακυμάνσεις και ταχύτερη μυϊκή αποκατάσταση.',
        outcomeEn: 'Steadier physical energy without crashes and faster muscle recovery.',
      },
      {
        timeframeEl: 'Εβδομάδες 3–4',
        timeframeEn: 'Weeks 3–4',
        outcomeEl: 'Βελτίωση καρδιοαναπνευστικής αντοχής (+44%) και αίσθημα ανανέωσης.',
        outcomeEn: 'Measurable boost in endurance (+44%) and overall vitality.',
      },
      {
        timeframeEl: 'Μήνες 2–3',
        timeframeEn: 'Months 2–3',
        outcomeEl: 'Ορατή προστασία αρθρώσεων, δέρματος και καρδιαγγειακής ευρωστίας.',
        outcomeEn: 'Comprehensive protection for joints, skin elasticity, and cardiovascular tone.',
      },
    ],
    successHighlightEl: 'Κορυφαία επιλογή για ηλικίες 35+ και ανθρώπους με έντονο πνευματικό φόρτο.',
    successHighlightEn: 'Top-rated protocol for ages 35+ and demanding cognitive schedules.',
  },
  {
    id: 'gut-psyche-axis',
    slug: 'psychobiotic-gut-mind-axis',
    pillar: 'gut_psyche',
    pillarLabelEl: 'Άξονας Εντέρου–Ψυχισμού',
    pillarLabelEn: 'Gut–Mind Axis',
    nameEl: 'Αρμονία Έντερου & Ψυχής — Ψυχοβιοτική Σύνθεση',
    nameEn: 'Gut & Soul Harmony — Psychobiotic Formula',
    subtitleEl: '30 Δισ. CFU Κλινικά Στελέχη · Ινουλίνη · Χαμομήλι · Ελληνικό Τσάι Βουνού',
    subtitleEn: '30B CFU Clinical Strains · Prebiotic Inulin · Chamomile · Sideritis',
    packagingEl: '30 Κάψουλες Βραδείας Αποδέσμευσης · 30 Ημέρες',
    packagingEn: '30 Delayed-Release Capsules · 30-Day Supply',
    priceEur: 42,
    bundle3PriceEur: 108,
    bundle6PriceEur: 189,
    imageUrl: '/src/assets/images/supplement_gut_psyche_1796404844912.jpg',
    headlineMetricEl: '87% βελτίωση πεπτικής ηρεμίας & συναισθηματικής ισορροπίας σε 28 ημέρες',
    headlineMetricEn: '87% improvement in digestive ease & emotional balance in 28 days',
    bodyBenefitEl:
      'Αποκαθιστά τη μικροβιακή ισορροπία του εντέρου, καταπραΰνει το φούσκωμα και ενισχύει τον εντερικό φραγμό (όπου παράγεται >90% της σεροτονίνης).',
    bodyBenefitEn:
      'Restores microbiome diversity, calms bloating, and strengthens the gut lining (home to >90% of serotonin synthesis).',
    mindBenefitEl:
      'Ηρεμεί τον άξονα εντέρου–εγκεφάλου μέσω του πνευμονογαστρικού νεύρου, μειώνοντας το σωματοποιημένο άγχος και βελτιώνοντας τη διάθεση.',
    mindBenefitEn:
      'Calms the gut–brain vagus nerve pathway, easing somatic tension and lifting emotional equilibrium.',
    dailyProtocolEl: '1 κάψουλα βραδείας αποδέσμευσης κάθε πρωί με άδειο στομάχι.',
    dailyProtocolEn: '1 delayed-release capsule every morning before breakfast.',
    philosophicalRootEl:
      'Ακολουθεί την ιπποκρατική αρχή της εσωτερικής πέψης και ισορροπίας των χυμών με σύγχρονη μικροβιακή επιστήμη.',
    philosophicalRootEn:
      'Honors Hippocrates’ insight that holistic wellness begins in balanced digestion and inner harmony.',
    digistoreProductUrl: 'https://www.digistore24.com/product/psychobiotic-gut-mind-axis',
    ingredients: [
      {
        nameEl: 'Κλινικό Ψυχοβιοτικό Σύμπλεγμα (L. helveticus R0052 + B. longum R0175)',
        nameEn: 'Clinical Psychobiotic Blend (L. helveticus + B. longum)',
        dosage: '30 Δισ. CFU',
        standardizationEl: 'Κάψουλες DRcaps® ανθεκτικές στα γαστρικά οξέα',
        standardizationEn: 'Acid-resistant DRcaps® targeted release',
      },
      {
        nameEl: 'Πρεβιοτική Ινουλίνη Κιχωρίου',
        nameEn: 'Chicory Root Prebiotic Inulin',
        dosage: '200 mg',
        standardizationEl: 'Υπόστρωμα ανάπτυξης ωφέλιμων Bifidobacteria',
        standardizationEn: 'Selective fuel for beneficial Bifidobacteria',
      },
      {
        nameEl: 'Εκχύλισμα Χαμομηλιού (Apigenin) & Τσάι Βουνού (Sideritis)',
        nameEn: 'Chamomile (Apigenin) & Greek Mountain Tea',
        dosage: '180 mg',
        standardizationEl: 'Πολυφαινόλες & φλαβονοειδή πεπτικής γαλήνης',
        standardizationEn: 'Polyphenols & apigenin for gut-nerve calm',
      },
    ],
    milestones: [
      {
        timeframeEl: 'Εβδομάδα 1',
        timeframeEn: 'Week 1',
        outcomeEl: 'Ελαφρύτερη πέψη και μείωση γαστρεντερικής δυσφορίας μετά τα γεύματα.',
        outcomeEn: 'Lighter digestion and reduced post-meal bloating.',
      },
      {
        timeframeEl: 'Εβδομάδες 2–4',
        timeframeEn: 'Weeks 2–4',
        outcomeEl: 'Ρύθμιση εντερικής χλωρίδας (87% ανακούφιση) και ηρεμότερη συναισθηματική διάθεση.',
        outcomeEn: 'Microbiome stabilization (87% relief) and noticeably steadier mood.',
      },
      {
        timeframeEl: 'Μήνας 2+',
        timeframeEn: 'Month 2+',
        outcomeEl: 'Ανώτερη απορρόφηση θρεπτικών συστατικών και ανθεκτικό ανοσοποιητικό.',
        outcomeEn: 'Stronger nutrient absorption and gut-mediated immune stability.',
      },
    ],
    successHighlightEl: '87% ανέφεραν ταυτόχρονη ηρεμία στομάχου και συναισθηματικής έντασης.',
    successHighlightEn: '87% reported simultaneous relief in gut discomfort and nervous tension.',
  },
];

export const WELLNESS_SUCCESS_STORIES: WellnessSuccessStory[] = [
  {
    id: 'story-1',
    fullName: 'Δημήτρης Καλογερόπουλος',
    roleLocationEl: 'Αρχιτέκτονας · Αθήνα',
    roleLocationEn: 'Architect · Athens',
    protocolUsedEl: 'Νους Κρίτων + Αταραξία Στοά (12 εβδομάδες)',
    protocolUsedEn: 'Nous Crito + Stoa Ataraxia (12 weeks)',
    beforeStateEl:
      'Πρωινή πνευματική κόπωση, 3 καφέδες ημερησίως και συχνές διακοπές ύπνου λόγω εργασιακού άγχους.',
    beforeStateEn:
      'Morning brain fog, 3 coffees daily, and disrupted sleep from deadline pressure.',
    outcomeEl:
      'Σταθερή διαύγεια 6 ωρών με 1 μόνο καφέ, μείωση βραδινής έντασης από την 3η εβδομάδα και ποιοτικό 7ωρο ύπνο.',
    outcomeEn:
      'Sustained 6-hour morning clarity with a single coffee and uninterrupted 7-hour sleep by week 3.',
    metricBadge: '+42% παραγωγική διαύγεια',
  },
  {
    id: 'story-2',
    fullName: 'Ελένη Μανωλάκη',
    roleLocationEl: 'Φιλόλογος & Συγγραφέας · Θεσσαλονίκη',
    roleLocationEn: 'Philologist & Author · Thessaloniki',
    protocolUsedEl: 'Αρμονία Έντερου & Ψυχής + Ασπίδα Ελαίας (8 εβδομάδες)',
    protocolUsedEn: 'Gut & Soul Harmony + Cretan Olive Shield (8 weeks)',
    beforeStateEl:
      'Εποχική εξάντληση κάθε χειμώνα και ενοχλήσεις στο στομάχι σε περιόδους συγγραφής.',
    beforeStateEn:
      'Seasonal winter fatigue and stress-linked digestive discomfort during writing deadlines.',
    outcomeEl:
      'Πλήρης εξομάλυνση του πεπτικού μέσα σε 22 ημέρες και σταθερή ενέργεια καθ’ όλη τη διάρκεια του χειμώνα.',
    outcomeEn:
      'Complete digestive comfort within 22 days and resilient winter energy.',
    metricBadge: '0 εποχικές απουσίες',
  },
  {
    id: 'story-3',
    fullName: 'Κωνσταντίνος Πετρίδης',
    roleLocationEl: 'Πανεπιστημιακός Ερευνητής · Ηράκλειο',
    roleLocationEn: 'University Researcher · Heraklion',
    protocolUsedEl: 'Ζώσα Ενέργεια (CoQ10 + Ρεσβερατρόλη, 16 εβδομάδες)',
    protocolUsedEn: 'Zosa Energy (CoQ10 + Resveratrol, 16 weeks)',
    beforeStateEl:
      'Απογευματινή εξάντληση μετά από πολύωρη διδασκαλία και αργή αποκατάσταση μετά την άσκηση.',
    beforeStateEn:
      'Afternoon exhaustion after long lectures and slow recovery following running sessions.',
    outcomeEl:
      'Σταθερή σωματική αντοχή μέχρι το βράδυ, καλύτερη αθλητική ανάκαμψη και αυξημένη πνευματική όρεξη.',
    outcomeEn:
      'Consistent stamina until evening, faster training recovery, and renewed mental drive.',
    metricBadge: '+44% ημερήσια αντοχή',
  },
];
