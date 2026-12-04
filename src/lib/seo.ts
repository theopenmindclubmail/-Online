import type {Philosopher} from '../types/philosopher';
import type {AppLanguage} from './i18n';

function upsertMetaTag(
  attrName: 'name' | 'property',
  attrValue: string,
  content: string,
) {
  let el = document.querySelector<HTMLMetaElement>(
    `meta[${attrName}="${attrValue}"]`,
  );
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(url: string) {
  let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

function upsertJsonLd(payload: Record<string, unknown>) {
  let script = document.getElementById('agora-jsonld') as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement('script');
    script.id = 'agora-jsonld';
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(payload);
}

export function applyRouteSeoMetadata(options: {
  view:
    | 'home'
    | 'profile'
    | 'games'
    | 'questions'
    | 'quiz'
    | 'city'
    | 'terms'
    | 'settings'
    | 'minoan'
    | 'symposium'
    | 'healthyBody';
  philosopher?: Philosopher | null;
  lang: AppLanguage;
}) {
  const {view, philosopher, lang} = options;
  const origin = window.location.origin;
  const canonicalUrl = origin + window.location.pathname;
  const defaultImage = `${origin}/pwa-512x512.png`;

  if (view === 'profile' && philosopher) {
    const displayName =
      lang === 'en' && philosopher.nameEn ? philosopher.nameEn : philosopher.name;
    const title =
      lang === 'en'
        ? `${displayName} (${philosopher.school}) — Digital Agora`
        : `${philosopher.name} (${philosopher.school}) — Ψηφιακή Αγορά`;
    const description = `${philosopher.summary} «${philosopher.keyQuote}» (${philosopher.keyQuoteSource})`.slice(
      0,
      165,
    );
    const rawImg = philosopher.statueImageUrl || defaultImage;
    const ogImage = rawImg.startsWith('http') ? rawImg : `${origin}${rawImg}`;

    document.title = title;
    upsertMetaTag('name', 'description', description);
    upsertMetaTag('property', 'og:type', 'profile');
    upsertMetaTag('property', 'og:title', title);
    upsertMetaTag('property', 'og:description', description);
    upsertMetaTag('property', 'og:url', canonicalUrl);
    upsertMetaTag('property', 'og:image', ogImage);
    upsertMetaTag('name', 'twitter:title', title);
    upsertMetaTag('name', 'twitter:description', description);
    upsertMetaTag('name', 'twitter:image', ogImage);
    upsertCanonical(canonicalUrl);

    upsertJsonLd({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Person',
          name: philosopher.name,
          alternateName: philosopher.nameEn ?? philosopher.name,
          description: philosopher.summary,
          image: ogImage,
          url: canonicalUrl,
          affiliation: {
            '@type': 'Organization',
            name: philosopher.school,
          },
          knowsAbout: philosopher.concepts,
        },
        {
          '@type': 'ScholarlyArticle',
          headline: title,
          description: philosopher.summary,
          about: {
            '@type': 'Person',
            name: philosopher.name,
          },
          citation: philosopher.keyQuoteSource,
          inLanguage: lang,
          url: canonicalUrl,
        },
      ],
    });
    return;
  }

  const routeMeta: Record<
    Exclude<typeof view, 'profile'>,
    {titleEl: string; titleEn: string; descEl: string; descEn: string}
  > = {
    home: {
      titleEl: 'Ψηφιακή Αγορά — Όλη η Αρχαία Ελληνική Σοφία στο Χέρι σου',
      titleEn: 'Digital Agora — Ancient Greek Philosophers Archive & AI',
      descEl:
        'Διάδραση Αρχείου 68 Αρχαίων Στοχαστών με Τεχνητή Νοημοσύνη. Όλα τα σωζόμενα κείμενα σε ένα μέρος και ζωντανή συνομιλία βάσει αυθεντικών έργων.',
      descEn:
        'AI interaction with the archive of 68 Ancient Greek philosophers. Read surviving works, download open editions, and dialogue grounded in primary sources.',
    },
    games: {
      titleEl: 'Φιλοσοφικά Παιχνίδια — Ψηφιακή Αγορά',
      titleEn: 'Philosophical Games — Digital Agora',
      descEl:
        'Ο Σωκρατικός Έλεγχος, Ποιος το Είπε; και Η Ζυγαριά της Αρετής — διαδραστικές ασκήσεις αρχαίας ελληνικής φιλοσοφίας.',
      descEn:
        'Socratic Elenchus, Fragment Matcher, and Aristotelian Virtue Slider — interactive ancient philosophy games.',
    },
    questions: {
      titleEl: '20 Μεγάλες Ερωτήσεις — Ψηφιακή Αγορά',
      titleEn: '20 Big Life Questions — Digital Agora',
      descEl:
        'Συμπόσιο στοχαστών με συγκριτικές απαντήσεις αρχαίων Ελλήνων φιλοσόφων σε 20 υπαρξιακές και πολιτικές ερωτήσεις.',
      descEn:
        'Symposium comparative answers from Ancient Greek philosophers across 20 existential and civic questions.',
    },
    quiz: {
      titleEl: 'Κουίζ Σχολών & Σοφίας — Ψηφιακή Αγορά',
      titleEn: 'Philosophy School & Knowledge Quizzes — Digital Agora',
      descEl:
        'Ανακάλυψε σε ποια αρχαία φιλοσοφική σχολή ανήκεις και δοκίμασε τις γνώσεις σου σε 3 επίπεδα δυσκολίας.',
      descEn:
        'Discover which ancient Greek philosophical school matches your worldview and test your wisdom across 3 difficulty tiers.',
    },
    city: {
      titleEl: 'Unlock the City — Φιλοσοφικό Κυνήγι Θησαυρού',
      titleEn: 'Unlock the City — Philosophical Treasure Hunt',
      descEl:
        'Αστικό κυνήγι γρίφων σε Αθήνα, Θεσσαλονίκη και Play Anywhere με γεωεντοπισμό και διάλογο AI με τους φιλοσόφους.',
      descEn:
        'Urban philosophical riddle quests in Athens, Thessaloniki, and Play Anywhere with GPS check-in and AI philosopher clues.',
    },
    terms: {
      titleEl: 'Όροι & Προϋποθέσεις — Ψηφιακή Αγορά',
      titleEn: 'Terms & Conditions — Digital Agora',
      descEl:
        'Όρια ερωτήσεων εντός των σωζόμενων αρχείων, οριοθέτηση ερωτήσεων αποπροσανατολισμού, ασφάλεια και διαφύλαξη πνευματικών δικαιωμάτων.',
      descEn:
        'Archive-grounded question boundaries, automatic filtering of misdirection prompts, system security, and copyright licensing terms.',
    },
    settings: {
      titleEl: 'Ρυθμίσεις & Προφίλ Μέλους — Ψηφιακή Αγορά',
      titleEn: 'Settings & Member Profile — Digital Agora',
      descEl:
        'Ρυθμίσεις εμφάνισης, δημιουργία προφίλ μέλους, εξαγωγή PDF, διαπολιτισμικές συγκρίσεις (Αίγυπτος, Dzogchen) και εμπλουτισμένη έκδοση.',
      descEn:
        'Appearance settings, member profile creation, dialogue PDF export, cross-cultural comparisons, and enriched museum edition.',
    },
    minoan: {
      titleEl: 'Ταξίδι στον Μινωικό Πολιτισμό — Ψηφιακή Αγορά',
      titleEn: 'Journey through Minoan Civilization — Digital Agora',
      descEl:
        'Διαδραστική έκθεση μελών με εικόνες και κείμενα για την Κνωσό, τη Θαλασσοκρατία, τις τοιχογραφίες, τα Ταυροκαθάψια και τον Δίσκο της Φαιστού.',
      descEn:
        'Member-exclusive interactive visual exhibition on Knossos, Minoan Thalassocracy, frescoes, Bull-Leaping, and the Phaistos Disc.',
    },
    symposium: {
      titleEl: 'Ψηφιακό Συμπόσιο Φιλοσόφων — Ψηφιακή Αγορά',
      titleEn: 'Digital Symposium of Philosophers — Digital Agora',
      descEl:
        'Κάλεσε 3 έως 10 αρχαίους φιλοσόφους με mindmap επιλογή ή θεματικά πρότυπα σε ζωντανό πολυφωνικό διάλογο βάσει των αυθεντικών τους έργων.',
      descEn:
        'Convene 3 to 10 ancient Greek philosophers via mindmap selection or curated templates for a multi-voice AI dialogue grounded in authentic works.',
    },
    healthyBody: {
      titleEl: 'Νους Υγιής Εν Σώματι Υγιή — Φυσικά Συμπληρώματα · Ψηφιακή Αγορά',
      titleEn: 'Sound Mind in a Sound Body — Natural Supplements · Digital Agora',
      descEl:
        'Κατηγορία φυσικών συμπληρωμάτων διατροφής για πρόληψη σώματος, νοητική διαύγεια και ψυχική ισορροπία, με ασφαλείς πληρωμές μέσω Digistore24.com.',
      descEn:
        'Curated natural nutritional supplements for preventive body health, cognitive clarity, and emotional balance with secure Digistore24.com checkout.',
    },
  };

  const meta = routeMeta[view === 'profile' ? 'home' : view];
  const title = lang === 'en' ? meta.titleEn : meta.titleEl;
  const description = lang === 'en' ? meta.descEn : meta.descEl;

  document.title = title;
  upsertMetaTag('name', 'description', description);
  upsertMetaTag('property', 'og:type', 'website');
  upsertMetaTag('property', 'og:title', title);
  upsertMetaTag('property', 'og:description', description);
  upsertMetaTag('property', 'og:url', canonicalUrl);
  upsertMetaTag('property', 'og:image', defaultImage);
  upsertMetaTag('name', 'twitter:title', title);
  upsertMetaTag('name', 'twitter:description', description);
  upsertMetaTag('name', 'twitter:image', defaultImage);
  upsertCanonical(canonicalUrl);

  upsertJsonLd({
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: lang === 'en' ? 'Digital Agora' : 'Ψηφιακή Αγορά',
    applicationCategory: 'EducationalApplication',
    operatingSystem: 'All',
    inLanguage: ['el', 'en'],
    description,
    url: canonicalUrl,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'EUR',
    },
  });
}
