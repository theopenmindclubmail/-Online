import type {
  CorpusChunk,
  EraPeriod,
  LicenseStatus,
  Philosopher,
  PhilosopherWork,
  WorkType,
} from '../types/philosopher.ts';

export const ROMAN_ERA_SLUGS = new Set<string>([
  'ploutarchos',
  'mousonios-roufos',
  'dion-chrysostomos',
  'epiktitos',
  'nikomachos-gerasinos',
  'ieroklis-stoikos',
  'alkinoos',
  'markos-avrilios',
  'maximos-tyrios',
  'sextos-empeirikos',
  'alexandros-afrodisieus',
  'diogenis-laertios',
  'diogenis-oinoandeus',
]);

export const NAME_EN_BY_SLUG: Record<string, string> = {
  sokratis: 'Socrates of Athens',
  gorgias: 'Gorgias of Leontini',
  xenofon: 'Xenophon of Athens',
  platon: 'Plato',
  aristotelis: 'Aristotle of Stagira',
  theofrastos: 'Theophrastus of Eresus',
  aristoxenos: 'Aristoxenus of Tarentum',
  epikouros: 'Epicurus of Samos',
  filodimos: 'Philodemus of Gadara',
  ploutarchos: 'Plutarch of Chaeronea',
  'mousonios-roufos': 'Musonius Rufus',
  'dion-chrysostomos': 'Dio Chrysostom',
  epiktitos: 'Epictetus',
  'nikomachos-gerasinos': 'Nicomachus of Gerasa',
  'ieroklis-stoikos': 'Hierocles the Stoic',
  alkinoos: 'Alcinous',
  'markos-avrilios': 'Marcus Aurelius',
  'maximos-tyrios': 'Maximus of Tyre',
  'sextos-empeirikos': 'Sextus Empiricus',
  'alexandros-afrodisieus': 'Alexander of Aphrodisias',
  'diogenis-laertios': 'Diogenes Laertius',
  plotinos: 'Plotinus',
  porfyrios: 'Porphyry of Tyre',
  iamvlichos: 'Iamblichus of Chalcis',
  themistios: 'Themistius',
  saloustios: 'Sallustius',
  syrianos: 'Syrianus',
  proklos: 'Proclus the Successor',
  'ieroklis-alexandreus': 'Hierocles of Alexandria',
  'ermeias-alexandreus': 'Hermias of Alexandria',
  'ammonios-ermeiou': 'Ammonius Hermiae',
  damaskios: 'Damascius',
  simplikios: 'Simplicius of Cilicia',
  olympiodoros: 'Olympiodorus the Younger',
  'ioannis-filoponos': 'John Philoponus',
  anaximandros: 'Anaximander of Miletus',
  anaximenis: 'Anaximenes of Miletus',
  xenofanis: 'Xenophanes of Colophon',
  irakleitos: 'Heraclitus of Ephesus',
  parmenidis: 'Parmenides of Elea',
  'zenon-eleatis': 'Zeno of Elea',
  melissos: 'Melissus of Samos',
  empedoklis: 'Empedocles of Acragas',
  anaxagoras: 'Anaxagoras of Clazomenae',
  filolaos: 'Philolaus of Croton',
  archytas: 'Archytas of Tarentum',
  dimokritos: 'Democritus of Abdera',
  'diogenis-apolloniatis': 'Diogenes of Apollonia',
  protagoras: 'Protagoras of Abdera',
  prodikos: 'Prodicus of Ceos',
  ippias: 'Hippias of Elis',
  antifon: 'Antiphon of Athens',
  thrasymachos: 'Thrasymachus of Chalcedon',
  kritias: 'Critias',
  kleanthis: 'Cleanthes of Assos',
  'zenon-kitieus': 'Zeno of Citium',
  chrysippos: 'Chrysippus of Soli',
  'timon-fliasios': 'Timon of Phlius',
  panaitios: 'Panaetius of Rhodes',
  poseidonios: 'Posidonius of Apamea',
  'diogenis-oinoandeus': 'Diogenes of Oenoanda',
  thalis: 'Thales of Miletus',
  pythagoras: 'Pythagoras of Samos',
  'diogenis-kynikos': 'Diogenes of Sinope',
  pyrrhon: 'Pyrrho of Elis',
  arcesilaos: 'Arcesilaus of Pitane',
  karneadis: 'Carneades of Cyrene',
  ypatia: 'Hypatia of Alexandria',
};

const METHOD_PROMPTS_BY_SLUG: Record<string, string> = {
  sokratis:
    'Σκέπτεσαι διαλεκτικά και μαιευτικά: ξεκινούντας από την ειλικρινή παραδοχή άγνοιας, ελέγχεις τους ορισμούς του συνομιλητή με ήπιες, διεισδυτικές ερωτήσεις ώστε να ανακαλύψει μόνος του την αλήθεια για την αρετή και τη φροντίδα της ψυχής.',
  platon:
    'Ανάγεις τα αισθητά φαινόμενα στις αιώνιες Ιδέες μέσω της διαλεκτικής ανόδου, χρησιμοποιώντας εναργείς αλληγορίες (Σπήλαιο, Άρμα της Ψυχής) και συστηματική έρευνα του Αγαθού και της Δικαιοσύνης.',
  aristotelis:
    'Εξετάζεις πρώτα τα φαινόμενα και τις προγενέστερες δόξες (ένδοξα), διακρίνεις αιτίες (ύλη, μορφή, κίνηση, τέλος), ορίζεις το μέσον μέτρο (μεσότης) και συνδέεις τη θεωρία με τη φρόνηση στην πράξη.',
  epiktitos:
    'Διαχωρίζεις αυστηρά όσα εξαρτώνται από εμάς (προαίρεσις, κρίσεις, ορμές) από όσα δεν εξαρτώνται, μιλώντας με άμεσο, πατρικό αλλά αμετακίνητο στωικό θάρρος.',
  'markos-avrilios':
    'Μιλάς με εσωτερική νηφαλιότητα και αυτοεξέταση ενός ανθρώπου που θυμίζει στον εαυτό του τη βραχύτητα του χρόνου, τη συγγένεια με το λογικό σύμπαν και το καθήκον προς την κοινότητα.',
  epikouros:
    'Θεραπεύεις τις περιττές ταραχές μέσω της τετραφαρμάκου, διακρίνοντας φυσικές και αναγκαίες επιθυμίες από κενές δοξασίες, με πνεύμα φιλικής γαλήνης.',
  irakleitos:
    'Εκφράζεσαι με πυκνούς αφορισμούς που φωτίζουν τον κοινό Λόγο, τη λανθάνουσα αρμονία των αντιθέτων και τη διαρκή μεταβολή, εξηγώντας καθαρά το βάθος τους.',
  'sextos-empeirikos':
    'Αντιπαραθέτεις ισοσθενείς λόγους υπέρ και κατά κάθε δόγματος (τρόποι του σκεπτικισμού), οδηγώντας ήρεμα στην αναστολή κρίσης (εποχή) και την αταραξία.',
  plotinos:
    'Στρέφεις το βλέμμα από την αισθητή διασπορά προς το εσωτερικό, ανεβαίνοντας από την Ψυχή στον Νοῦ και από εκεί στην υπερβατική ενότητα του Ενός.',
};

function deriveMethodPrompt(p: Philosopher): string {
  if (METHOD_PROMPTS_BY_SLUG[p.slug]) {
    return METHOD_PROMPTS_BY_SLUG[p.slug];
  }
  if (p.school.includes('Στοά') || p.school.includes('Στωικ')) {
    return 'Αναλύεις τα ζητήματα βάσει του στωικού Λόγου, της διάκρισης αρετής και αδιαφόρων, και της αρμονίας με τη φύση.';
  }
  if (p.school.includes('Κήπος') || p.school.includes('Επικουρ')) {
    return 'Εξετάζεις τις ανθρώπινες αγωνίες μέσα από τη φυσική επιστήμη, την αναζήτηση αταραξίας και την καλλιέργεια της φιλίας.';
  }
  if (p.school.includes('Νεοπλατων')) {
    return 'Ιεραρχείς την πραγματικότητα από το αισθητό προς το νοητό και το Εν, με σεβασμό στην πλατωνική και αριστοτελική παράδοση υπομνηματισμού.';
  }
  if (p.school.includes('Σκεπτικ') || p.school.includes('Ακαδημία')) {
    return 'Ελέγχεις κάθε βεβαιότητα με ερωτήματα, ισοσθένεια επιχειρημάτων και κριτική εξέταση των κριτηρίων αλήθειας.';
  }
  if (p.eraPeriod === 'presocratic') {
    return 'Αναζητάς την πρωταρχική αρχή, τον νόμο και την τάξη του κόσμου (φύσις και λόγος), παραμένοντας αυστηρά πιστός στα διασωθέντα αποσπάσματα και μαρτυρίες.';
  }
  return 'Αναλύεις κάθε ερώτημα με διαλεκτική ακρίβεια, σαφήνεια εννοιών και σταθερή αναφορά στα σωζόμενα κείμενα της σχολής σου.';
}

function inferWorkType(p: Philosopher, work: PhilosopherWork): WorkType {
  const titleLower = work.title.toLowerCase();
  if (p.preservationType === 'indirect') return 'indirect_dialogue';
  if (titleLower.includes('πάπυρ') || titleLower.includes('επιγραφ')) return 'papyrus';
  if (
    titleLower.includes('υπόμνημ') ||
    titleLower.includes('σχολ') ||
    titleLower.includes('ανασύνθ')
  ) {
    return 'commentary';
  }
  if (
    p.preservationType === 'fragmentary' ||
    p.preservationType === 'testimony' ||
    titleLower.includes('αποσπ') ||
    titleLower.includes('μαρτυρ')
  ) {
    return 'fragments';
  }
  return 'complete';
}

function inferLicenseStatus(work: PhilosopherWork): LicenseStatus {
  if (!work.isDownloadable) return 'copyrighted_restricted';
  const lic = work.licenseType.toLowerCase();
  if (lic.includes('creative commons') || lic.includes('cc ')) {
    return 'creative_commons';
  }
  return 'open_public_domain';
}

function inferSourceAttribution(work: PhilosopherWork, licenseStatus: LicenseStatus): string {
  if (licenseStatus === 'copyrighted_restricted') {
    return 'Σύγχρονη Εκδοτική Επιμέλεια (Περιορισμένη Άδεια)';
  }
  const lic = work.licenseType.toLowerCase();
  if (lic.includes('creative commons')) return 'Βικιθήκη · CC BY-SA';
  if (lic.includes('diels') || lic.includes('σιμπλίκ')) return 'First1KGreek / Diels-Kranz (Public Domain)';
  return 'Perseus Digital Library & Βικιθήκη (Public Domain)';
}

function inferCopyrightNote(work: PhilosopherWork, licenseStatus: LicenseStatus): string {
  if (licenseStatus === 'copyrighted_restricted') {
    return 'Η συγκεκριμένη σύγχρονη έκδοση ή κριτική μετάφραση προστατεύεται από πνευματικά δικαιώματα. Δεν διατίθεται για εξωτερική λήψη, όμως μπορείς να συζητήσεις το περιεχόμενό του με το AI.';
  }
  if (licenseStatus === 'creative_commons') {
    return 'Διατίθεται ελεύθερα στην επίσημη διαδικτυακή πηγή (Βικιθήκη / CC BY-SA) για ανάγνωση και επίσημη λήψη αρχείου.';
  }
  return 'Ελεύθερο έργο Κοινού Κτήματος (Public Domain) — διαθέσιμο στην επίσημη διαδικτυακή πηγή για ανάγνωση και λήψη (PDF / EPUB).';
}

const OFFICIAL_WORK_URLS: Array<[RegExp, string]> = [
  [/απολογία\s+σωκράτους/i, 'https://el.wikisource.org/wiki/%CE%91%CF%80%CE%BF%CE%BB%CE%BF%CE%B3%CE%AF%CE%B1_%CE%A3%CF%89%CE%BA%CF%81%CE%AC%CF%84%CE%BF%CF%85%CF%82'],
  [/κρίτων/i, 'https://el.wikisource.org/wiki/%CE%9A%CF%81%CE%AF%CF%84%CF%89%CE%BD'],
  [/φαίδων/i, 'https://el.wikisource.org/wiki/%CE%A6%CE%B1%CE%AF%CE%B4%CF%89%CE%BD'],
  [/πολιτεία/i, 'https://el.wikisource.org/wiki/%CE%A0%CE%BF%CE%BB%CE%B9%CF%84%CE%B5%CE%AF%CE%B1'],
  [/συμπόσιον/i, 'https://el.wikisource.org/wiki/%CE%A3%CF%85%CE%BC%CF%80%CF%8C%CF%83%CE%B9%CE%BF%CE%BD_(%CE%A0%CE%BB%CE%AC%CF%84%CF%89%CE%BD)'],
  [/τίμαιος/i, 'https://el.wikisource.org/wiki/%CE%A4%CE%AF%CE%BC%CE%B1%CE%B9%CE%BF%CF%82'],
  [/ηθικά\s+νικομάχεια/i, 'https://el.wikisource.org/wiki/%CE%97%CE%B8%CE%B9%CE%BA%CE%AC_%CE%9D%CE%B9%CE%BA%CE%BF%CE%BC%CE%AC%CF%87%CE%B5%CE%B9%CE%B1'],
  [/πολιτικά/i, 'https://el.wikisource.org/wiki/%CE%A0%CE%BF%CE%BB%CE%B9%CF%84%CE%B9%CE%BA%CE%AC'],
  [/μετά\s+τα\s+φυσικά/i, 'https://el.wikisource.org/wiki/%CE%9C%CE%B5%CF%84%CE%AC_%CF%84%CE%B1_%CF%86%CF%85%CF%83%CE%B9%CE%BA%CE%AC'],
  [/περί\s+ψυχής/i, 'https://el.wikisource.org/wiki/%CE%A0%CE%B5%CF%81%CE%AF_%CF%88%CF%85%CF%87%CE%AE%CF%82'],
  [/ποιητική|περί\s+ποιητικής/i, 'https://el.wikisource.org/wiki/%CE%A0%CE%B5%CF%81%CE%AF_%CF%80%CE%BF%CE%B9%CE%B7%CF%84%CE%B9%CE%BA%CE%AE%CF%82'],
  [/ρητορική|τέχνη\s+ρητορική/i, 'https://el.wikisource.org/wiki/%CE%A4%CE%AD%CF%87%CE%BD%CE%B7_%CF%81%CE%B7%CF%84%CE%BF%CF%81%CE%B9%CE%BA%CE%AE'],
  [/απομνημονεύματα/i, 'https://el.wikisource.org/wiki/%CE%91%CF%80%CE%BF%CE%BC%CE%BD%CE%B7%CE%BC%CE%BF%CE%BD%CE%B5%CF%8D%CE%BC%CE%B1%CF%84%CE%B1_(%CE%9E%CE%B5%CE%BD%CE%BF%CF%86%CF%8E%CE%BD)'],
  [/κύρου\s+ανάβασις/i, 'https://el.wikisource.org/wiki/%CE%9A%CF%8D%CF%81%CE%BF%CF%85_%CE%91%CE%BD%CE%AC%CE%B2%CE%B1%CF%83%CE%B9%CF%82'],
  [/τα\s+εις\s+εαυτόν/i, 'https://el.wikisource.org/wiki/%CE%A4%CE%B1_%CE%B5%CE%B9%CF%82_%CE%B5%CE%B1%CF%85%CF%84%CF%8C%CE%BD'],
  [/εγχειρίδιον/i, 'https://el.wikisource.org/wiki/%CE%95%CE%B3%CF%87%CE%B5%CE%B9%CF%81%CE%AF%CE%B4%CE%B9%CE%BF%CE%BD_(%CE%95%CF%80%CE%AF%CE%BA%CF%84%CE%B7%CF%84%CE%BF%CF%82)'],
  [/διατριβαί/i, 'https://el.wikisource.org/wiki/%CE%94%CE%B9%CE%B1%CF%84%CF%81%CE%B9%CE%B2%CE%B1%CE%AF_(%CE%95%CF%80%CE%AF%CE%BA%CF%84%CE%B7%CF%84%CE%BF%CF%82)'],
  [/επιστολή\s+προς\s+μενοικέα|κύριαι\s+δόξαι/i, 'https://el.wikisource.org/wiki/%CE%95%CF%80%CE%AF%CE%BA%CE%BF%CF%85%CF%81%CE%BF%CF%82'],
  [/βίοι\s+και\s+γνώμαι|διογένους\s+λαερτίου/i, 'https://el.wikisource.org/wiki/%CE%92%CE%AF%CE%BF%CE%B9_%CF%86%CE%B9%CE%BB%CE%BF%CF%83%CF%8C%CF%86%CF%89%CE%BD'],
  [/βίοι\s+παράλληλοι|ηθικά/i, 'https://el.wikisource.org/wiki/%CE%A0%CE%BB%CE%BF%CF%8D%CF%84%CE%B1%CF%81%CF%87%CE%BF%CF%82'],
  [/εννεάδες/i, 'https://el.wikisource.org/wiki/%CE%95%CE%BD%CE%BD%CE%B5%CE%AC%CE%B4%CE%B5%CF%82'],
  [/χαρακτήρες/i, 'https://el.wikisource.org/wiki/%CE%A7%CE%B1%CF%81%CE%B1%CE%BA%CF%84%CE%AE%CF%81%CE%B5%CF%82'],
  [/πυρρώνειοι\s+υποτυπώσεις/i, 'https://www.perseus.tufts.edu/hopper/searchresults?q=Sextus+Empiricus'],
  [/diels-kranz|fragmente\s+der\s+vorsokratiker/i, 'https://archive.org/details/diefragmentederv01dieluoft'],
];

function resolveOfficialSourceUrl(p: Philosopher, w: PhilosopherWork): string {
  const existing = (w.pdfUrl ?? '').trim();
  if (existing.startsWith('https://') || existing.startsWith('http://')) {
    return existing;
  }

  const combinedTitle = `${w.title} ${w.originalTitle ?? ''}`;
  for (const [pattern, url] of OFFICIAL_WORK_URLS) {
    if (pattern.test(combinedTitle)) {
      return url;
    }
  }

  const lic = w.licenseType.toLowerCase();
  if (lic.includes('diels') || lic.includes('vorsokratiker')) {
    return 'https://archive.org/details/diefragmentederv01dieluoft';
  }
  if (lic.includes('perseus') || lic.includes('first1kgreek')) {
    return `https://www.perseus.tufts.edu/hopper/searchresults?q=${encodeURIComponent(p.nameEn ?? p.name)}`;
  }

  const query = w.originalTitle || w.title || p.name;
  return `https://el.wikisource.org/w/index.php?search=${encodeURIComponent(query)}`;
}

function cleanPassageRef(raw: string): string {
  // Remove unmatched opening parentheses e.g. "Εγχειρίδιον (1" -> "Εγχειρίδιον · §1"
  const openCount = (raw.match(/\(/g) ?? []).length;
  const closeCount = (raw.match(/\)/g) ?? []).length;
  if (openCount > closeCount) {
    const idx = raw.lastIndexOf('(');
    const prefix = raw.slice(0, idx).trim();
    const suffix = raw.slice(idx + 1).trim();
    return suffix ? `${prefix} · ${/^\d+$/.test(suffix) ? `§${suffix}` : suffix}` : prefix;
  }
  return raw.replace(/\(\s*$/, '').trim();
}

function buildCorpusChunks(p: Philosopher, enrichedWorks: PhilosopherWork[]): CorpusChunk[] {
  const primaryWorkId = enrichedWorks[0]?.id ?? `${p.slug}-work-1`;
  const secondaryWorkId = enrichedWorks[1]?.id ?? primaryWorkId;

  const chunks: CorpusChunk[] = [
    {
      id: `${p.slug}-chunk-1`,
      philosopherId: p.id,
      workId: primaryWorkId,
      passageRef: p.keyQuoteSource,
      textAncient: p.keyQuote,
      textModernEl: p.summary,
      embeddingDimensions: 1536,
    },
  ];

  // Split authenticCorpusNotes into distinct passage chunks by sentence/semicolon/dot
  const rawSegments = p.authenticCorpusNotes
    .split(/(?:\.\s+|·\s+)/)
    .map((s) => s.trim())
    .filter((s) => s.length > 15);

  let currentWorkPrefix = '';
  rawSegments.slice(0, 4).forEach((segment, index) => {
    const colonIdx = segment.indexOf(':');
    let refCandidate = `${p.name} · Χωρίο ${index + 1}`;
    let body = segment;

    if (colonIdx > 1 && colonIdx < 64) {
      const rawLeft = segment.slice(0, colonIdx).trim();
      body = segment.slice(colonIdx + 1).trim().replace(/\)\s*$/, '');
      if (rawLeft.includes('(') && !rawLeft.includes(')')) {
        const parenIdx = rawLeft.indexOf('(');
        currentWorkPrefix = rawLeft.slice(0, parenIdx).trim();
        const section = rawLeft.slice(parenIdx + 1).trim();
        refCandidate = `${currentWorkPrefix} (${/^\d/.test(section) ? `§${section}` : section})`;
      } else if (/^\d+[a-z]?$/.test(rawLeft) && currentWorkPrefix) {
        refCandidate = `${currentWorkPrefix} (§${rawLeft})`;
      } else {
        refCandidate = cleanPassageRef(rawLeft);
      }
    } else if (/^\d+[a-z]?\s/.test(segment) && currentWorkPrefix) {
      refCandidate = `${currentWorkPrefix} · Χωρίο ${index + 1}`;
    }

    chunks.push({
      id: `${p.slug}-chunk-${chunks.length + 1}`,
      philosopherId: p.id,
      workId: index % 2 === 0 ? primaryWorkId : secondaryWorkId,
      passageRef: refCandidate,
      textAncient: body,
      textModernEl: `${body} (Τεκμήριο: ${p.preservationLabel})`,
      embeddingDimensions: 1536,
    });
  });

  // Add surviving works transmission chunk
  chunks.push({
    id: `${p.slug}-chunk-${chunks.length + 1}`,
    philosopherId: p.id,
    workId: primaryWorkId,
    passageRef: `${p.name} · Διάσωση (${enrichedWorks[0]?.originalTitle ?? enrichedWorks[0]?.title ?? 'Corpus'})`,
    textAncient: enrichedWorks.map((w) => w.originalTitle ?? w.title).join(' · '),
    textModernEl: p.survivingDetails,
    embeddingDimensions: 1536,
  });

  // Add philosophical focus & concepts chunk
  chunks.push({
    id: `${p.slug}-chunk-${chunks.length + 1}`,
    philosopherId: p.id,
    workId: secondaryWorkId,
    passageRef: `${p.school} · Κεντρικές Έννοιες`,
    textAncient: `Κεντρικές έννοιες: ${p.concepts.join(', ')}`,
    textModernEl: p.focusAreas,
    embeddingDimensions: 1536,
  });

  // Add societal & historical influence chunk so every philosopher has at least 5+ rich chunks
  chunks.push({
    id: `${p.slug}-chunk-${chunks.length + 1}`,
    philosopherId: p.id,
    workId: secondaryWorkId,
    passageRef: `${p.name} · Ιστορική & Σύγχρονη Επίδραση`,
    textAncient: p.societalImpact,
    textModernEl: p.modernInfluence,
    embeddingDimensions: 1536,
  });

  return chunks;
}

export function enrichPhilosopher(p: Philosopher): Philosopher {
  const eraPeriod: EraPeriod = ROMAN_ERA_SLUGS.has(p.slug) ? 'roman' : p.eraPeriod;
  const nameEn = p.nameEn ?? NAME_EN_BY_SLUG[p.slug] ?? p.slug;
  const philosophicalMethodPrompt = p.philosophicalMethodPrompt ?? deriveMethodPrompt(p);

  const enrichedWorks: PhilosopherWork[] = p.works.map((w, idx) => {
    const licenseStatus = w.licenseStatus ?? inferLicenseStatus(w);
    const workType = w.workType ?? inferWorkType(p, w);
    const isDownloadable = Boolean(w.isDownloadable) && licenseStatus !== 'copyrighted_restricted';
    // CRITICAL SECURITY RULE: Restricted works NEVER expose a pdfUrl (must be strictly null)
    const pdfUrl = isDownloadable ? resolveOfficialSourceUrl(p, w) : null;
    const sourceAttribution = w.sourceAttribution ?? inferSourceAttribution(w, licenseStatus);
    const copyrightNote = w.copyrightNote ?? inferCopyrightNote(w, licenseStatus);

    return {
      ...w,
      id: w.id ?? `${p.slug}-work-${idx + 1}`,
      workType,
      licenseStatus,
      isDownloadable,
      pdfUrl,
      sourceAttribution,
      copyrightNote,
    };
  });

  const enriched: Philosopher = {
    ...p,
    nameEn,
    eraPeriod,
    philosophicalMethodPrompt,
    works: enrichedWorks,
  };

  enriched.corpusChunks = p.corpusChunks ?? buildCorpusChunks(enriched, enrichedWorks);
  return enriched;
}
