import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  HeartHandshake,
  Leaf,
  Lock,
  ShieldCheck,
  Sprout,
  X,
} from 'lucide-react';
import {useMemo, useRef, useState} from 'react';
import {
  SUPPLEMENTS_CATALOG,
  WELLNESS_PILLARS,
  WELLNESS_SUCCESS_STORIES,
  type SupplementProduct,
  type WellnessPillar,
} from '../data/supplements';
import {useFocusTrap} from '../hooks/useFocusTrap';
import {useLanguage} from '../lib/i18n';

interface HealthyMindBodyViewProps {
  onNavigateHome: () => void;
  onSelectPhilosopher: (slug: string, question?: string) => void;
}

type BundleOption = '1m' | '3m' | '6m';

interface GoalGuideItem {
  id: Exclude<WellnessPillar, 'all'>;
  goalEl: string;
  goalEn: string;
  timingEl: string;
  timingEn: string;
  philosopherSlug: string;
  philosopherNameEl: string;
  philosopherNameEn: string;
  philosopherQuestionEl: string;
  philosopherQuestionEn: string;
  productId: string;
}

const GOAL_GUIDE_OPTIONS: GoalGuideItem[] = [
  {
    id: 'clarity',
    goalEl: 'Διαύγεια, Μνήμη & Πνευματική Αντοχή',
    goalEn: 'Clarity, Memory & Mental Stamina',
    timingEl: 'Πρωί · 2 κάψουλες με το πρωινό',
    timingEn: 'Morning · 2 capsules with breakfast',
    philosopherSlug: 'platon',
    philosopherNameEl: 'Πλάτων',
    philosopherNameEn: 'Plato',
    philosopherQuestionEl:
      'Πώς συνδέεται η διαύγεια του νου με τη σωματική φροντίδα στον Χαρμίδη και την Πολιτεία σου;',
    philosopherQuestionEn:
      'How is clarity of mind connected with care of the body in your Charmides and Republic?',
    productId: 'nous-clarity',
  },
  {
    id: 'balance',
    goalEl: 'Ψυχική Γαλήνη, Άγχος & Βαθύς Ύπνος',
    goalEn: 'Calmness, Stress Relief & Deep Sleep',
    timingEl: 'Βράδυ · 2 κάψουλες 45’ πριν τον ύπνο',
    timingEn: 'Evening · 2 capsules 45 min before bed',
    philosopherSlug: 'markos-avrilios',
    philosopherNameEl: 'Μάρκος Αυρήλιος',
    philosopherNameEn: 'Marcus Aurelius',
    philosopherQuestionEl:
      'Πώς η εσωτερική αταραξία και η φυσική ηρεμία προστατεύουν το ηγεμονικόν από την καθημερινή πίεση;',
    philosopherQuestionEn:
      'How do inner tranquility and physical rest protect the ruling center from daily strain?',
    productId: 'stoa-balance',
  },
  {
    id: 'immunity',
    goalEl: 'Πρόληψη, Ανοσοποιητικό & Οστική Αντοχή',
    goalEn: 'Prevention, Immunity & Bone Strength',
    timingEl: 'Μεσημέρι · 2 μαλακές κάψουλες με γεύμα',
    timingEn: 'Midday · 2 softgels with main meal',
    philosopherSlug: 'theofrastos',
    philosopherNameEl: 'Θεόφραστος',
    philosopherNameEn: 'Theophrastus',
    philosopherQuestionEl:
      'Πώς η παρατήρηση της φύσης και των φυτών ενισχύει την ανθρώπινη πρόληψη και τη σωματική αντοχή;',
    philosopherQuestionEn:
      'How does careful observation of nature and botanicals strengthen human prevention and bodily resilience?',
    productId: 'olive-immunity',
  },
  {
    id: 'longevity',
    goalEl: 'Κυτταρική Ενέργεια, Καρδιά & Μακροζωία',
    goalEn: 'Cellular Energy, Heart & Longevity',
    timingEl: 'Πρωί / Μεσημέρι · 2 κάψουλες με γεύμα',
    timingEn: 'Morning / Midday · 2 softgels with meal',
    philosopherSlug: 'aristotelis',
    philosopherNameEl: 'Αριστοτέλης',
    philosopherNameEn: 'Aristotle',
    philosopherQuestionEl:
      'Τι ρόλο παίζει η σωματική ευεξία και το μέτρο στην ακμή της ανθρώπινης ενέργειας (ευδαιμονία);',
    philosopherQuestionEn:
      'What role do bodily vitality and moderation play in flourishing human energy (eudaimonia)?',
    productId: 'vital-longevity',
  },
  {
    id: 'gut_psyche',
    goalEl: 'Πεπτική Ηρεμία & Συναισθηματική Ισορροπία',
    goalEn: 'Digestive Ease & Emotional Equilibrium',
    timingEl: 'Πρωί · 1 κάψουλα με άδειο στομάχι',
    timingEn: 'Morning · 1 capsule before breakfast',
    philosopherSlug: 'epikouros',
    philosopherNameEl: 'Επίκουρος',
    philosopherNameEn: 'Epicurus',
    philosopherQuestionEl:
      'Πώς η απλή, φυσική φροντίδα της σωματικής υγείας (ἀπονία) γεννά την ψυχική αταραξία;',
    philosopherQuestionEn:
      'How does simple, natural care of bodily health (aponia) cultivate tranquility of soul?',
    productId: 'gut-psyche-axis',
  },
];

function getBundleDetails(
  product: SupplementProduct,
  bundle: BundleOption,
): {price: number; bottles: number; labelEl: string; labelEn: string; savingsEl: string; savingsEn: string} {
  if (bundle === '3m') {
    const full = product.priceEur * 3;
    return {
      price: product.bundle3PriceEur,
      bottles: 3,
      labelEl: 'Πακέτο 3 Μηνών (3 φιαλίδια)',
      labelEn: '3-Month Protocol (3 bottles)',
      savingsEl: `Κέρδος ${full - product.bundle3PriceEur}€ (-15%)`,
      savingsEn: `Save €${full - product.bundle3PriceEur} (-15%)`,
    };
  }
  if (bundle === '6m') {
    const full = product.priceEur * 6;
    return {
      price: product.bundle6PriceEur,
      bottles: 6,
      labelEl: 'Ετήσια Πρόληψη 6 Μηνών (6 φιαλίδια)',
      labelEn: '6-Month Prevention (6 bottles)',
      savingsEl: `Κέρδος ${full - product.bundle6PriceEur}€ (-25%)`,
      savingsEn: `Save €${full - product.bundle6PriceEur} (-25%)`,
    };
  }
  return {
    price: product.priceEur,
    bottles: 1,
    labelEl: 'Δοκιμαστικός Μήνας (1 φιαλίδιο)',
    labelEn: '1-Month Supply (1 bottle)',
    savingsEl: 'Κανονική τιμή',
    savingsEn: 'Standard pack',
  };
}

function buildDigistoreCheckoutUrl(
  product: SupplementProduct,
  bundle: BundleOption,
): string {
  const separator = product.digistoreProductUrl.includes('?') ? '&' : '?';
  return `${product.digistoreProductUrl}${separator}plan=${bundle}&currency=EUR`;
}

export function HealthyMindBodyView({
  onNavigateHome,
  onSelectPhilosopher,
}: HealthyMindBodyViewProps) {
  const {lang, t} = useLanguage();
  const [activePillar, setActivePillar] = useState<WellnessPillar>('all');
  const [selectedGoal, setSelectedGoal] =
    useState<Exclude<WellnessPillar, 'all'>>('clarity');
  const [activeProduct, setActiveProduct] = useState<SupplementProduct | null>(null);
  const [checkoutProduct, setCheckoutProduct] = useState<SupplementProduct | null>(null);
  const [selectedBundle, setSelectedBundle] = useState<BundleOption>('3m');
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const detailModalRef = useRef<HTMLDivElement>(null);
  const checkoutModalRef = useRef<HTMLDivElement>(null);

  useFocusTrap(Boolean(activeProduct), detailModalRef, () => setActiveProduct(null));
  useFocusTrap(Boolean(checkoutProduct), checkoutModalRef, () => setCheckoutProduct(null));

  const filteredProducts = useMemo(() => {
    if (activePillar === 'all') return SUPPLEMENTS_CATALOG;
    return SUPPLEMENTS_CATALOG.filter((p) => p.pillar === activePillar);
  }, [activePillar]);

  const activeGoalGuide = useMemo(
    () => GOAL_GUIDE_OPTIONS.find((g) => g.id === selectedGoal) ?? GOAL_GUIDE_OPTIONS[0],
    [selectedGoal],
  );

  const recommendedProduct = useMemo(
    () =>
      SUPPLEMENTS_CATALOG.find((p) => p.id === activeGoalGuide.productId) ??
      SUPPLEMENTS_CATALOG[0],
    [activeGoalGuide],
  );

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({behavior: 'smooth', block: 'start'});
  };

  const openCheckoutBridge = (product: SupplementProduct, defaultBundle: BundleOption = '3m') => {
    setActiveProduct(null);
    setSelectedBundle(defaultBundle);
    setCheckoutProduct(product);
  };

  return (
    <div className="pb-14">
      {/* 1. Split Sanctuary Hero (Aligned with 1440px viewport & warm museum travertine palette) */}
      <section className="border-b border-[#9D9D8C]/40 dark:border-[#6E6E60]/45 bg-[#ECE6D4] dark:bg-[#1B1B18]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 lg:py-14 space-y-8">
          <div className="flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={onNavigateHome}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#5C5C50] dark:text-[#B5B2A2] hover:text-[#2B2A25] dark:hover:text-[#ECE6D4] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{t('Επιστροφή στο Αρχείο Φιλοσόφων', 'Back to Philosophers Archive')}</span>
            </button>

            <span className="text-xs font-serif-slab font-medium text-[#8A5A3B] dark:text-[#C59B6D]">
              {t('Ασφαλής Πληρωμή: Digistore24.com', 'Secure Checkout: Digistore24.com')}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
              <p className="text-xs sm:text-sm font-serif-slab font-semibold tracking-wide text-[#8A5A3B] dark:text-[#C59B6D]">
                {t(
                  'Πρόληψη Σώματος & Ψυχική Ισορροπία · Κόσμος Φυσικών Συμπληρωμάτων',
                  'Preventive Health & Mental Balance · Natural Supplements Collection',
                )}
              </p>

              <h1 className="font-display font-extrabold text-[clamp(2.25rem,4.5vw,3.75rem)] leading-[1.06] tracking-tight text-balance text-[#2B2A25] dark:text-[#ECE6D4]">
                {t('Νους Υγιής Εν Σώματι Υγιή', 'A Sound Mind in a Sound Body')}
              </h1>

              <p className="font-serif-slab text-base sm:text-lg text-[#5C5C50] dark:text-[#B5B2A2] leading-relaxed">
                {t(
                  'Όπως δίδαξαν ο Ιπποκράτης και ο Πλάτων στον «Χαρμίδη», η διαύγεια του πνεύματος και η γαλήνη του ψυχισμού προϋποθέτουν ένα προληπτικά θωρακισμένο σώμα. Εξερεύνησε εξειδικευμένα, τυποποιημένα φυσικά συμπληρώματα διατροφής με τεκμηριωμένα βήματα δράσης και απτά αποτελέσματα.',
                  'As Hippocrates and Plato taught in the Charmides, clarity of intellect and emotional stillness rely on preventive nourishment of the body. Explore standardized botanical supplements with measurable milestones.',
                )}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => scrollToSection('supplements-catalog')}
                  className="inline-flex items-center gap-2 px-5 py-3 min-h-[46px] rounded-xl bg-[#8A5A3B] hover:bg-[#73492E] dark:bg-[#C59B6D] dark:hover:bg-[#D4AE82] text-[#F4EFE2] dark:text-[#1B1B18] text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer"
                >
                  <span>{t('Δες τα Φυσικά Συμπληρώματα', 'Explore Natural Formulas')}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => scrollToSection('wellness-goal-compass')}
                  className="inline-flex items-center gap-2 px-4 py-3 min-h-[46px] rounded-xl border border-[#8A5A3B]/60 dark:border-[#C59B6D]/60 text-sm font-semibold text-[#8A5A3B] dark:text-[#C59B6D] hover:bg-[#8A5A3B]/10 whitespace-nowrap transition-colors cursor-pointer"
                >
                  <Sprout className="w-4 h-4" />
                  <span>{t('Πυξίδα Στόχου Υγείας', 'Wellness Goal Guide')}</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[260px] lg:min-h-[380px] rounded-2xl overflow-hidden border border-[#9D9D8C]/50 dark:border-[#6E6E60]/55 bg-[#F4EFE2] dark:bg-[#25241F]">
                {!brokenImages.hero ? (
                  <img
                    src="/src/assets/images/wellness_hero_sanctuary_1796404842158.jpg"
                    alt={t(
                      'Μεσογειακό εργαστήριο φυσικών εκχυλισμάτων, φύλλα ελιάς, κρόκος και χαμομήλι',
                      'Mediterranean natural apothecary with olive branches, saffron, and chamomile',
                    )}
                    referrerPolicy="no-referrer"
                    onError={() => setBrokenImages((prev) => ({...prev, hero: true}))}
                    className="w-full h-full object-cover object-center"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#F4EFE2] to-[#ECE6D4] dark:from-[#25241F] dark:to-[#1B1B18]">
                    <Leaf className="w-10 h-10 text-[#8A5A3B] dark:text-[#C59B6D]" />
                    <p className="mt-3 font-display text-xl font-bold">
                      Νους Υγιής Εν Σώματι Υγιή
                    </p>
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 bg-gradient-to-t from-[#1B1B18]/85 via-[#1B1B18]/45 to-transparent text-[#ECE6D4]">
                  <p className="text-xs font-serif-slab">
                    {t(
                      'Πρόληψη · Βιοδιαθέσιμα Τυποποιημένα Εκχυλίσματα · Πληρωμές μέσω Digistore24.com',
                      'Prevention · Standardized Botanical Extracts · Powered by Digistore24.com',
                    )}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 2. Full-Width 4-Column Measurable Outcomes Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
            {[
              {
                value: '94%',
                labelEl: 'Αναφερόμενη βελτίωση πρωινής διαύγειας σε 4 εβδομάδες',
                labelEn: 'Reported clearer morning focus within 4 weeks',
              },
              {
                value: '89%',
                labelEl: 'Μείωση σωματικής έντασης & νυχτερινής ανησυχίας σε 21 ημέρες',
                labelEn: 'Reduced physical tension & restless nights in 21 days',
              },
              {
                value: '100%',
                labelEl: 'Τυποποιημένα φυσικά εκχυλίσματα χωρίς συνθετικά έκδοχα',
                labelEn: 'Standardized natural extracts without synthetic fillers',
              },
              {
                value: '60 Ημ.',
                labelEl: 'Εγγύηση επιστροφής χρημάτων μέσω Digistore24.com',
                labelEn: 'Money-back satisfaction guarantee via Digistore24.com',
              },
            ].map((kpi) => (
              <div
                key={kpi.value}
                className="p-4 sm:p-5 rounded-2xl border border-[#9D9D8C]/45 dark:border-[#6E6E60]/50 bg-[#F4EFE2] dark:bg-[#25241F] space-y-1"
              >
                <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#8A5A3B] dark:text-[#C59B6D] tabular-nums">
                  {kpi.value}
                </p>
                <p className="text-xs sm:text-sm text-[#5C5C50] dark:text-[#B5B2A2] leading-snug">
                  {lang === 'en' ? kpi.labelEn : kpi.labelEl}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Interactive Holistic Goal Compass */}
      <section
        id="wellness-goal-compass"
        className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 sm:pt-12 scroll-mt-20"
      >
        <div className="rounded-2xl border border-[#9D9D8C]/50 dark:border-[#6E6E60]/55 bg-[#F4EFE2] dark:bg-[#25241F] p-5 sm:p-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
            <div className="space-y-1">
              <p className="text-xs font-serif-slab font-semibold text-[#8A5A3B] dark:text-[#C59B6D]">
                {t('Εξατομικευμένος Προσανατολισμός', 'Personalized Orientation')}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#2B2A25] dark:text-[#ECE6D4]">
                {t(
                  'Πυξίδα Πρόληψης: Τι χρειάζεται σήμερα το σώμα και ο νους σου;',
                  'Prevention Compass: What do your mind and body need most today?',
                )}
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#5C5C50] dark:text-[#B5B2A2]">
              {t(
                'Επίλεξε προτεραιότητα για να δεις τη συνιστώμενη φυσική φόρμουλα.',
                'Select a priority to reveal the recommended natural protocol.',
              )}
            </p>
          </div>

          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label={t('Επιλογή στόχου υγείας', 'Select wellness goal')}
          >
            {GOAL_GUIDE_OPTIONS.map((item) => {
              const active = selectedGoal === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSelectedGoal(item.id);
                    setActivePillar(item.id);
                  }}
                  className={`px-3.5 py-2 min-h-[40px] rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#8A5A3B] text-[#F4EFE2] dark:bg-[#C59B6D] dark:text-[#1B1B18]'
                      : 'bg-[#ECE6D4] dark:bg-[#1B1B18] text-[#5C5C50] dark:text-[#B5B2A2] border border-[#9D9D8C]/45 dark:border-[#6E6E60]/50 hover:text-[#2B2A25] dark:hover:text-[#ECE6D4]'
                  }`}
                >
                  {lang === 'en' ? item.goalEn : item.goalEl}
                </button>
              );
            })}
          </div>

          <div className="pt-4 border-t border-[#9D9D8C]/35 dark:border-[#6E6E60]/45 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-8 space-y-2.5">
              <p className="text-xs text-[#5C5C50] dark:text-[#B5B2A2]">
                {lang === 'en' ? activeGoalGuide.timingEn : activeGoalGuide.timingEl}
                <span aria-hidden="true"> · </span>
                <span className="text-[#8A5A3B] dark:text-[#C59B6D] font-semibold">
                  {lang === 'en'
                    ? recommendedProduct.headlineMetricEn
                    : recommendedProduct.headlineMetricEl}
                </span>
              </p>

              <h3 className="font-display text-xl sm:text-2xl font-bold text-[#2B2A25] dark:text-[#ECE6D4]">
                {lang === 'en' ? recommendedProduct.nameEn : recommendedProduct.nameEl}
              </h3>

              <p className="text-sm text-[#5C5C50] dark:text-[#B5B2A2] leading-relaxed">
                {lang === 'en'
                  ? recommendedProduct.bodyBenefitEn
                  : recommendedProduct.bodyBenefitEl}{' '}
                {lang === 'en'
                  ? recommendedProduct.mindBenefitEn
                  : recommendedProduct.mindBenefitEl}
              </p>

              <div className="pt-1 flex flex-wrap items-center gap-4 text-xs">
                <button
                  type="button"
                  onClick={() =>
                    onSelectPhilosopher(
                      activeGoalGuide.philosopherSlug,
                      lang === 'en'
                        ? activeGoalGuide.philosopherQuestionEn
                        : activeGoalGuide.philosopherQuestionEl,
                    )
                  }
                  className="font-semibold text-[#8A5A3B] dark:text-[#C59B6D] underline underline-offset-4 hover:text-[#2B2A25] dark:hover:text-[#ECE6D4] cursor-pointer"
                >
                  {t(
                    `Συζήτησε την αρχή με τον ${activeGoalGuide.philosopherNameEl} →`,
                    `Discuss this principle with ${activeGoalGuide.philosopherNameEn} →`,
                  )}
                </button>
              </div>
            </div>

            <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-2.5 lg:items-end">
              <button
                type="button"
                onClick={() => {
                  setSelectedBundle('3m');
                  setActiveProduct(recommendedProduct);
                }}
                className="px-4 py-2.5 min-h-[42px] rounded-xl border border-[#8A5A3B]/60 dark:border-[#C59B6D]/60 text-xs sm:text-sm font-semibold text-[#2B2A25] dark:text-[#ECE6D4] hover:border-[#8A5A3B] transition-colors whitespace-nowrap cursor-pointer"
              >
                {t('Ανάλυση Συστατικών & Μελετών', 'Ingredients & Clinical Timeline')}
              </button>

              <button
                type="button"
                onClick={() => openCheckoutBridge(recommendedProduct, '3m')}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-[#8A5A3B] hover:bg-[#73492E] dark:bg-[#C59B6D] dark:hover:bg-[#D4AE82] text-[#F4EFE2] dark:text-[#1B1B18] text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer"
              >
                <span>
                  {t(
                    `Παραγγελία (${recommendedProduct.priceEur}€) · Digistore24`,
                    `Order (€${recommendedProduct.priceEur}) · Digistore24`,
                  )}
                </span>
                <ExternalLink className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Curated Natural Supplements Catalog */}
      <section
        id="supplements-catalog"
        className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 space-y-6 scroll-mt-20"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#2B2A25] dark:text-[#ECE6D4]">
              {t(
                'Φυσικά Συμπληρώματα Πρόληψης & Ευεξίας',
                'Natural Supplements for Preventive Health',
              )}
            </h2>
            <p className="text-sm text-[#5C5C50] dark:text-[#B5B2A2] mt-1">
              {t(
                'Αναλυτική σύνθεση, χρονοδιάγραμμα αποτελεσμάτων και ασφαλής παραγγελία μέσω Digistore24.com',
                'Full botanical dosages, result milestones, and secure fulfillment via Digistore24.com',
              )}
            </p>
          </div>
          <p className="text-sm font-medium text-[#5C5C50] dark:text-[#B5B2A2] tabular-nums">
            {t(
              `Εμφάνιση ${filteredProducts.length} από ${SUPPLEMENTS_CATALOG.length} συνθέσεις`,
              `Showing ${filteredProducts.length} of ${SUPPLEMENTS_CATALOG.length} formulas`,
            )}
          </p>
        </div>

        {/* Category Filter Tabs */}
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label={t('Φίλτρο κατηγορίας συμπληρωμάτων', 'Supplement category filter')}
        >
          {WELLNESS_PILLARS.map((pillar) => {
            const active = activePillar === pillar.id;
            return (
              <button
                key={pillar.id}
                type="button"
                onClick={() => setActivePillar(pillar.id)}
                className={`px-3.5 py-2 min-h-[40px] rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#2B2A25] text-[#ECE6D4] dark:bg-[#ECE6D4] dark:text-[#1B1B18]'
                    : 'bg-[#F4EFE2] dark:bg-[#25241F] text-[#5C5C50] dark:text-[#B5B2A2] border border-[#9D9D8C]/45 dark:border-[#6E6E60]/50 hover:text-[#2B2A25] dark:hover:text-[#ECE6D4]'
                }`}
              >
                {lang === 'en' ? pillar.labelEn : pillar.labelEl}
              </button>
            );
          })}
        </div>

        {/* 3-Column Uniform Product Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product) => {
            const imgBroken = Boolean(brokenImages[product.id]);
            return (
              <article
                key={product.id}
                className="group rounded-2xl border border-[#9D9D8C]/50 dark:border-[#6E6E60]/55 bg-[#F4EFE2] dark:bg-[#25241F] overflow-hidden flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div>
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#ECE6D4] dark:bg-[#1B1B18] border-b border-[#9D9D8C]/35 dark:border-[#6E6E60]/40">
                    {!imgBroken ? (
                      <img
                        src={product.imageUrl}
                        alt={lang === 'en' ? product.nameEn : product.nameEl}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setBrokenImages((prev) => ({...prev, [product.id]: true}))
                        }
                        className="w-full h-full object-cover object-center group-hover:scale-[1.02] transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#ECE6D4] to-[#F4EFE2] dark:from-[#1B1B18] dark:to-[#25241F]">
                        <Leaf className="w-9 h-9 text-[#8A5A3B] dark:text-[#C59B6D]" />
                        <p className="mt-2 font-display text-base font-bold text-[#2B2A25] dark:text-[#ECE6D4]">
                          {lang === 'en' ? product.nameEn : product.nameEl}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="p-5 sm:p-6 space-y-3">
                    <p className="text-xs text-[#5C5C50] dark:text-[#B5B2A2]">
                      <span>{lang === 'en' ? product.pillarLabelEn : product.pillarLabelEl}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{lang === 'en' ? product.packagingEn : product.packagingEl}</span>
                    </p>

                    <h3 className="font-display text-xl font-bold leading-snug text-[#2B2A25] dark:text-[#ECE6D4]">
                      {lang === 'en' ? product.nameEn : product.nameEl}
                    </h3>

                    <p className="font-serif-slab text-xs font-medium text-[#8A5A3B] dark:text-[#C59B6D]">
                      {lang === 'en' ? product.subtitleEn : product.subtitleEl}
                    </p>

                    <p className="text-sm text-[#5C5C50] dark:text-[#B5B2A2] leading-relaxed">
                      {lang === 'en' ? product.bodyBenefitEn : product.bodyBenefitEl}
                    </p>

                    <p className="pt-2 border-t border-[#9D9D8C]/30 dark:border-[#6E6E60]/35 text-xs font-semibold text-[#2B2A25] dark:text-[#ECE6D4] tabular-nums">
                      {lang === 'en' ? product.headlineMetricEn : product.headlineMetricEl}
                    </p>
                  </div>
                </div>

                <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-2 space-y-3">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xs text-[#5C5C50] dark:text-[#B5B2A2]">
                      {t('Τιμή Μηνιαίας Συσκευασίας', 'Monthly Supply Price')}
                    </span>
                    <span className="font-display text-2xl font-extrabold text-[#2B2A25] dark:text-[#ECE6D4] tabular-nums">
                      {product.priceEur},00 €
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedBundle('3m');
                        setActiveProduct(product);
                      }}
                      className="px-3.5 py-2.5 min-h-[42px] rounded-xl border border-[#8A5A3B]/60 dark:border-[#C59B6D]/60 text-xs font-semibold text-[#8A5A3B] dark:text-[#C59B6D] hover:bg-[#8A5A3B]/10 whitespace-nowrap transition-colors cursor-pointer"
                    >
                      {t('Αναλυτικά & Μελέτες', 'Full Formula & Results')}
                    </button>

                    <button
                      type="button"
                      onClick={() => openCheckoutBridge(product, '1m')}
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 min-h-[42px] rounded-xl bg-[#8A5A3B] hover:bg-[#73492E] dark:bg-[#C59B6D] dark:hover:bg-[#D4AE82] text-[#F4EFE2] dark:text-[#1B1B18] text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer"
                    >
                      <span>{t('Αγορά · Digistore24', 'Buy · Digistore24')}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 5. Verified Member Outcomes & Success Cases */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 space-y-6">
        <div className="border-t border-[#9D9D8C]/40 dark:border-[#6E6E60]/50 pt-8">
          <p className="text-xs font-serif-slab font-semibold tracking-wider uppercase text-[#8A5A3B] dark:text-[#C59B6D]">
            {t('Τεκμηριωμένη Επιτυχία & Αξιολογήσεις', 'Verified Outcomes & Member Experience')}
          </p>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#2B2A25] dark:text-[#ECE6D4]">
            {t(
              'Συγκεκριμένα Αποτελέσματα σε Πραγματική Καθημερινότητα',
              'Measurable Outcomes in Everyday Life',
            )}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {WELLNESS_SUCCESS_STORIES.map((story) => (
            <article
              key={story.id}
              className="p-5 sm:p-6 rounded-2xl border border-[#9D9D8C]/45 dark:border-[#6E6E60]/55 bg-[#F4EFE2] dark:bg-[#25241F] flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[#8A5A3B] dark:text-[#C59B6D] tabular-nums">
                    {story.metricBadge}
                  </span>
                  <span className="text-[#5C5C50] dark:text-[#B5B2A2]">
                    {lang === 'en' ? story.roleLocationEn : story.roleLocationEl}
                  </span>
                </div>

                <h3 className="font-display text-lg font-bold text-[#2B2A25] dark:text-[#ECE6D4]">
                  {story.fullName}
                </h3>

                <p className="text-xs font-serif-slab font-medium text-[#8A5A3B] dark:text-[#C59B6D]">
                  {lang === 'en' ? story.protocolUsedEn : story.protocolUsedEl}
                </p>

                <div className="space-y-2 text-xs sm:text-sm text-[#5C5C50] dark:text-[#B5B2A2] leading-relaxed">
                  <p>
                    <strong className="text-[#2B2A25] dark:text-[#ECE6D4]">
                      {t('Πριν:', 'Before:')}
                    </strong>{' '}
                    {lang === 'en' ? story.beforeStateEn : story.beforeStateEl}
                  </p>
                  <p>
                    <strong className="text-[#2B2A25] dark:text-[#ECE6D4]">
                      {t('Μετά:', 'Outcome:')}
                    </strong>{' '}
                    {lang === 'en' ? story.outcomeEn : story.outcomeEl}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 6. Digistore24.com Payment Infrastructure & Holistic Prevention Notice */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-12">
        <div className="rounded-2xl border border-[#8A5A3B]/50 dark:border-[#C59B6D]/55 bg-[#F4EFE2] dark:bg-[#25241F] p-6 sm:p-8 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-3xl">
              <div className="flex items-center gap-2 text-[#8A5A3B] dark:text-[#C59B6D] text-xs font-serif-slab font-bold uppercase tracking-wider">
                <ShieldCheck className="w-4 h-4" />
                <span>
                  {t(
                    'Πληρωμές & Διασφάλιση Αγορών μέσω Digistore24.com',
                    'Payments & Buyer Protection via Digistore24.com',
                  )}
                </span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#2B2A25] dark:text-[#ECE6D4]">
                {t(
                  'Ασφαλείς Ευρωπαϊκές Πληρωμές & Εγγύηση 60 Ημερών',
                  'Certified European Checkout & 60-Day Guarantee',
                )}
              </h2>
              <p className="text-sm text-[#5C5C50] dark:text-[#B5B2A2] leading-relaxed">
                {t(
                  'Όλες οι παραγγελίες και οι πληρωμές της κατηγορίας «Νους Υγιής Εν Σώματι Υγιή» διεκπεραιώνονται αποκλειστικά μέσω της γερμανικής/ευρωπαϊκής πλατφόρμας Digistore24.com (πιστοποίηση PCI-DSS, κρυπτογράφηση SSL 256-bit, αυτόματο τιμολόγιο/απόδειξη ΦΠΑ και εγγύηση επιστροφής χρημάτων 60 ημερών).',
                  'All orders and payments in the Sound Mind in a Sound Body collection are processed securely through Digistore24.com with PCI-DSS compliance, 256-bit SSL encryption, instant VAT invoicing, and a 60-day guarantee.',
                )}
              </p>
            </div>

            <a
              href="https://www.digistore24.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[46px] rounded-xl border border-[#8A5A3B] dark:border-[#C59B6D] text-[#8A5A3B] dark:text-[#C59B6D] hover:bg-[#8A5A3B] hover:text-[#F4EFE2] dark:hover:bg-[#C59B6D] dark:hover:text-[#1B1B18] text-sm font-semibold whitespace-nowrap shrink-0 transition-colors"
            >
              <Lock className="w-4 h-4" />
              <span>Digistore24.com</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-[#9D9D8C]/35 dark:border-[#6E6E60]/45 text-xs sm:text-sm text-[#5C5C50] dark:text-[#B5B2A2]">
            <div className="flex items-start gap-2.5">
              <CreditCard className="w-4 h-4 text-[#8A5A3B] dark:text-[#C59B6D] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#2B2A25] dark:text-[#ECE6D4]">
                  {t('Τρόποι Πληρωμής Digistore24', 'Accepted Payment Methods')}
                </p>
                <p className="mt-0.5">
                  Visa, Mastercard, PayPal, Apple Pay, Google Pay, SEPA Bank Transfer &amp; Klarna.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Award className="w-4 h-4 text-[#8A5A3B] dark:text-[#C59B6D] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#2B2A25] dark:text-[#ECE6D4]">
                  {t('Εγγύηση Ικανοποίησης 60 Ημερών', '60-Day Money-Back Policy')}
                </p>
                <p className="mt-0.5">
                  {t(
                    'Άμεση υποστήριξη επιστροφής μέσω της διαχείρισης παραγγελιών της Digistore24.',
                    'Streamlined refund protection directly through Digistore24 order support.',
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <HeartHandshake className="w-4 h-4 text-[#8A5A3B] dark:text-[#C59B6D] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-[#2B2A25] dark:text-[#ECE6D4]">
                  {t('Υπεύθυνη Ενημέρωση Πρόληψης', 'Preventive Nutrition Notice')}
                </p>
                <p className="mt-0.5">
                  {t(
                    'Τα φυσικά συμπληρώματα στηρίζουν τη διατροφική πρόληψη και δεν υποκαθιστούν ιατρική αγωγή ή ισορροπημένη διατροφή.',
                    'Natural supplements support preventive nutrition and do not replace medical advice or a balanced diet.',
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Product Detail Modal (PDP) */}
      {activeProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2B2A25]/65 dark:bg-[#1B1B18]/85 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pdp-modal-title"
          onClick={() => setActiveProduct(null)}
        >
          <div
            ref={detailModalRef}
            tabIndex={-1}
            className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#9D9D8C] dark:border-[#6E6E60] bg-[#F4EFE2] dark:bg-[#25241F] text-[#2B2A25] dark:text-[#ECE6D4] shadow-2xl p-5 sm:p-8 space-y-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#9D9D8C]/35 dark:border-[#6E6E60]/45 pb-4">
              <div>
                <p className="text-xs font-serif-slab font-semibold text-[#8A5A3B] dark:text-[#C59B6D]">
                  {lang === 'en' ? activeProduct.pillarLabelEn : activeProduct.pillarLabelEl}
                  <span aria-hidden="true"> · </span>
                  {lang === 'en' ? activeProduct.packagingEn : activeProduct.packagingEl}
                </p>
                <h2
                  id="pdp-modal-title"
                  className="mt-1 font-display text-2xl sm:text-3xl font-bold"
                >
                  {lang === 'en' ? activeProduct.nameEn : activeProduct.nameEl}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setActiveProduct(null)}
                aria-label={t('Κλείσιμο λεπτομερειών', 'Close details')}
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-[#5C5C50] dark:text-[#B5B2A2] hover:bg-[#9D9D8C]/20 cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5 space-y-4">
                <div className="aspect-[4/3] rounded-xl overflow-hidden border border-[#9D9D8C]/45 dark:border-[#6E6E60]/50 bg-[#ECE6D4] dark:bg-[#1B1B18]">
                  <img
                    src={activeProduct.imageUrl}
                    alt={lang === 'en' ? activeProduct.nameEn : activeProduct.nameEl}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="p-4 rounded-xl border border-[#9D9D8C]/45 dark:border-[#6E6E60]/50 bg-[#ECE6D4] dark:bg-[#1B1B18] space-y-2 text-xs sm:text-sm">
                  <p className="font-semibold text-[#8A5A3B] dark:text-[#C59B6D]">
                    {t('Καθημερινό Πρωτόκολλο Λήψης', 'Daily Intake Protocol')}
                  </p>
                  <p className="text-[#2B2A25] dark:text-[#ECE6D4]">
                    {lang === 'en'
                      ? activeProduct.dailyProtocolEn
                      : activeProduct.dailyProtocolEl}
                  </p>
                  <p className="text-xs italic font-serif-slab text-[#5C5C50] dark:text-[#B5B2A2] pt-1 border-t border-[#9D9D8C]/30 dark:border-[#6E6E60]/35">
                    {lang === 'en'
                      ? activeProduct.philosophicalRootEn
                      : activeProduct.philosophicalRootEl}
                  </p>
                </div>
              </div>

              <div className="lg:col-span-7 space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="p-4 rounded-xl border border-[#9D9D8C]/40 dark:border-[#6E6E60]/45 bg-[#ECE6D4] dark:bg-[#1B1B18] space-y-1">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#8A5A3B] dark:text-[#C59B6D]">
                      {t('Σωματικό Όφελος & Πρόληψη', 'Bodily Prevention')}
                    </p>
                    <p className="text-xs sm:text-sm text-[#5C5C50] dark:text-[#B5B2A2] leading-relaxed">
                      {lang === 'en'
                        ? activeProduct.bodyBenefitEn
                        : activeProduct.bodyBenefitEl}
                    </p>
                  </div>

                  <div className="p-4 rounded-xl border border-[#9D9D8C]/40 dark:border-[#6E6E60]/45 bg-[#ECE6D4] dark:bg-[#1B1B18] space-y-1">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#8A5A3B] dark:text-[#C59B6D]">
                      {t('Πνευματικό & Ψυχικό Όφελος', 'Mind & Psyche Harmony')}
                    </p>
                    <p className="text-xs sm:text-sm text-[#5C5C50] dark:text-[#B5B2A2] leading-relaxed">
                      {lang === 'en'
                        ? activeProduct.mindBenefitEn
                        : activeProduct.mindBenefitEl}
                    </p>
                  </div>
                </div>

                {/* Active Ingredients Table */}
                <div className="space-y-2">
                  <h3 className="font-display text-base font-bold">
                    {t('Ενεργά Φυσικά Συστατικά ανά Ημερήσια Δόση', 'Active Botanical Dosages per Serving')}
                  </h3>
                  <div className="divide-y divide-[#9D9D8C]/35 dark:divide-[#6E6E60]/40 rounded-xl border border-[#9D9D8C]/45 dark:border-[#6E6E60]/50 bg-[#ECE6D4] dark:bg-[#1B1B18]">
                    {activeProduct.ingredients.map((ing) => (
                      <div
                        key={ing.nameEn}
                        className="p-3 flex items-start justify-between gap-4 text-xs sm:text-sm"
                      >
                        <div>
                          <p className="font-semibold text-[#2B2A25] dark:text-[#ECE6D4]">
                            {lang === 'en' ? ing.nameEn : ing.nameEl}
                          </p>
                          <p className="text-xs text-[#5C5C50] dark:text-[#B5B2A2]">
                            {lang === 'en' ? ing.standardizationEn : ing.standardizationEl}
                          </p>
                        </div>
                        <span className="font-mono font-bold text-[#8A5A3B] dark:text-[#C59B6D] tabular-nums whitespace-nowrap shrink-0">
                          {ing.dosage}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Expected Results Timeline */}
                <div className="space-y-2">
                  <h3 className="font-display text-base font-bold">
                    {t('Χρονοδιάγραμμα Συγκεκριμένων Αποτελεσμάτων', 'Expected Milestone Timeline')}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {activeProduct.milestones.map((m) => (
                      <div
                        key={m.timeframeEn}
                        className="p-3 rounded-xl border border-[#9D9D8C]/40 dark:border-[#6E6E60]/45 bg-[#ECE6D4] dark:bg-[#1B1B18] space-y-1"
                      >
                        <p className="text-xs font-bold text-[#8A5A3B] dark:text-[#C59B6D] tabular-nums">
                          {lang === 'en' ? m.timeframeEn : m.timeframeEl}
                        </p>
                        <p className="text-xs text-[#5C5C50] dark:text-[#B5B2A2] leading-relaxed">
                          {lang === 'en' ? m.outcomeEn : m.outcomeEl}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Contiguous Digistore24 Purchase Module */}
                <div className="p-4 sm:p-5 rounded-xl border border-[#8A5A3B]/60 dark:border-[#C59B6D]/60 bg-[#ECE6D4] dark:bg-[#1B1B18] space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#8A5A3B] dark:text-[#C59B6D]">
                      {t('Επιλογή Πρωτοκόλλου & Αγορά μέσω Digistore24.com', 'Choose Protocol & Buy via Digistore24.com')}
                    </span>
                    <span className="font-display text-2xl font-extrabold tabular-nums">
                      {getBundleDetails(activeProduct, selectedBundle).price},00 €
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {(['1m', '3m', '6m'] as BundleOption[]).map((b) => {
                      const info = getBundleDetails(activeProduct, b);
                      const isSel = selectedBundle === b;
                      return (
                        <button
                          key={b}
                          type="button"
                          onClick={() => setSelectedBundle(b)}
                          className={`p-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                            isSel
                              ? 'border-[#8A5A3B] bg-[#8A5A3B]/15 dark:border-[#C59B6D] dark:bg-[#C59B6D]/15'
                              : 'border-[#9D9D8C]/45 dark:border-[#6E6E60]/55 hover:border-[#8A5A3B]'
                          }`}
                        >
                          <p className="text-xs font-bold tabular-nums">
                            {info.bottles} {info.bottles === 1 ? t('Μήνας', 'Month') : t('Μήνες', 'Months')}
                          </p>
                          <p className="text-[11px] text-[#8A5A3B] dark:text-[#C59B6D] tabular-nums">
                            {info.price}€ · {lang === 'en' ? info.savingsEn : info.savingsEl}
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  <a
                    href={buildDigistoreCheckoutUrl(activeProduct, selectedBundle)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[46px] rounded-xl bg-[#8A5A3B] hover:bg-[#73492E] dark:bg-[#C59B6D] dark:hover:bg-[#D4AE82] text-[#F4EFE2] dark:text-[#1B1B18] text-sm font-bold transition-colors"
                  >
                    <Lock className="w-4 h-4" />
                    <span>
                      {t(
                        'Συνέχεια στην Ασφαλή Πληρωμή (Digistore24.com)',
                        'Proceed to Secure Checkout (Digistore24.com)',
                      )}
                    </span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Digistore24 Checkout Summary Modal */}
      {checkoutProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2B2A25]/65 dark:bg-[#1B1B18]/85 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="digistore-checkout-title"
          onClick={() => setCheckoutProduct(null)}
        >
          <div
            ref={checkoutModalRef}
            tabIndex={-1}
            className="w-full max-w-lg rounded-2xl border border-[#9D9D8C] dark:border-[#6E6E60] bg-[#F4EFE2] dark:bg-[#25241F] text-[#2B2A25] dark:text-[#ECE6D4] shadow-2xl p-6 sm:p-7 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-serif-slab font-bold uppercase tracking-wider text-[#8A5A3B] dark:text-[#C59B6D]">
                  Digistore24.com · Ευρωπαϊκό Ταμείο Πληρωμών
                </p>
                <h2 id="digistore-checkout-title" className="mt-1 font-display text-2xl font-bold">
                  {lang === 'en' ? checkoutProduct.nameEn : checkoutProduct.nameEl}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCheckoutProduct(null)}
                aria-label={t('Κλείσιμο ταμείου', 'Close checkout')}
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-[#5C5C50] dark:text-[#B5B2A2] hover:bg-[#9D9D8C]/20 cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-[#5C5C50] dark:text-[#B5B2A2]">
                {t('Επίλεξε διάρκεια πρωτοκόλλου:', 'Select protocol duration:')}
              </p>
              {(['1m', '3m', '6m'] as BundleOption[]).map((b) => {
                const info = getBundleDetails(checkoutProduct, b);
                const active = selectedBundle === b;
                return (
                  <button
                    key={b}
                    type="button"
                    onClick={() => setSelectedBundle(b)}
                    className={`w-full p-3.5 rounded-xl border flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-[#8A5A3B] bg-[#ECE6D4] dark:border-[#C59B6D] dark:bg-[#1B1B18]'
                        : 'border-[#9D9D8C]/45 dark:border-[#6E6E60]/55 hover:border-[#8A5A3B]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 ${
                          active
                            ? 'text-[#8A5A3B] dark:text-[#C59B6D]'
                            : 'text-[#9D9D8C] dark:text-[#6E6E60]'
                        }`}
                      />
                      <div>
                        <p className="text-sm font-bold">
                          {lang === 'en' ? info.labelEn : info.labelEl}
                        </p>
                        <p className="text-xs text-[#8A5A3B] dark:text-[#C59B6D]">
                          {lang === 'en' ? info.savingsEn : info.savingsEl}
                        </p>
                      </div>
                    </div>
                    <span className="font-display text-lg font-extrabold tabular-nums">
                      {info.price},00 €
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="p-3.5 rounded-xl border border-[#9D9D8C]/40 dark:border-[#6E6E60]/45 bg-[#ECE6D4] dark:bg-[#1B1B18] text-xs text-[#5C5C50] dark:text-[#B5B2A2] space-y-1.5">
              <p className="font-semibold text-[#2B2A25] dark:text-[#ECE6D4]">
                {t(
                  'Διαθέσιμοι τρόποι πληρωμής στο Digistore24.com:',
                  'Payment methods on Digistore24.com:',
                )}
              </p>
              <p>Visa · Mastercard · PayPal · Apple Pay · Google Pay · SEPA · Klarna</p>
              <p>
                {t(
                  'Περιλαμβάνει 60 ημέρες εγγύηση επιστροφής & άμεση ηλεκτρονική απόδειξη.',
                  'Includes 60-day money-back guarantee & instant electronic receipt.',
                )}
              </p>
            </div>

            <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setCheckoutProduct(null)}
                className="px-4 py-2.5 min-h-[44px] rounded-xl border border-[#9D9D8C]/60 dark:border-[#6E6E60] text-sm font-medium text-[#5C5C50] dark:text-[#B5B2A2] cursor-pointer"
              >
                {t('Ακύρωση', 'Cancel')}
              </button>

              <a
                href={buildDigistoreCheckoutUrl(checkoutProduct, selectedBundle)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-[#8A5A3B] hover:bg-[#73492E] dark:bg-[#C59B6D] dark:hover:bg-[#D4AE82] text-[#F4EFE2] dark:text-[#1B1B18] text-sm font-bold transition-colors"
              >
                <Lock className="w-4 h-4" />
                <span>
                  {t(
                    `Πληρωμή (${getBundleDetails(checkoutProduct, selectedBundle).price}€) στο Digistore24`,
                    `Checkout (€${getBundleDetails(checkoutProduct, selectedBundle).price}) on Digistore24`,
                  )}
                </span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
