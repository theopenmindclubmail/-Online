import {ArrowRight, Search, X} from 'lucide-react';
import {useMemo, useState} from 'react';
import {PHILOSOPHERS, getPhilosopherOfTheDay} from '../data/philosophers';
import {useAuth} from '../lib/auth';
import {useLanguage} from '../lib/i18n';
import type {EraPeriod, PreservationType} from '../types/philosopher';
import {PhilosopherPortrait} from './PhilosopherPortrait';

interface HomeViewProps {
  activeConcept: string | null;
  onClearConcept: () => void;
  onSelectPhilosopher: (slug: string, question?: string) => void;
  onNavigateMinoanJourney: () => void;
  onNavigateHealthyBody: () => void;
}

const PRESERVATION_FILTERS: Array<{
  value: 'all' | PreservationType;
  labelEl: string;
  labelEn: string;
}> = [
  {value: 'all', labelEl: 'Όλοι', labelEn: 'All'},
  {
    value: 'indirect',
    labelEl: 'Έμμεση Διάσωση (Σωκράτης)',
    labelEn: 'Indirect Survival (Socrates)',
  },
  {value: 'full', labelEl: 'Ακέραιο / Εκτενές Έργο', labelEn: 'Complete / Extensive'},
  {value: 'fragmentary', labelEl: 'Αποσπασματικό Έργο', labelEn: 'Fragmentary'},
  {value: 'testimony', labelEl: 'Μόνο από Μαρτυρίες', labelEn: 'Testimonia Only'},
];

const ERA_FILTERS: Array<{
  value: 'all' | EraPeriod;
  labelEl: string;
  labelEn: string;
}> = [
  {value: 'all', labelEl: 'Όλες οι Εποχές', labelEn: 'All Eras'},
  {value: 'presocratic', labelEl: 'Προσωκρατική & Σοφιστές', labelEn: 'Presocratic & Sophists'},
  {value: 'classical', labelEl: 'Κλασική Εποχή', labelEn: 'Classical'},
  {value: 'hellenistic', labelEl: 'Ελληνιστική Εποχή', labelEn: 'Hellenistic'},
  {value: 'roman', labelEl: 'Ελληνορωμαϊκή Περίοδος', labelEn: 'Greco-Roman'},
  {value: 'late_antiquity', labelEl: 'Ύστερη Αρχαιότητα', labelEn: 'Late Antiquity'},
];

export function HomeView({
  activeConcept,
  onClearConcept,
  onSelectPhilosopher,
  onNavigateMinoanJourney,
  onNavigateHealthyBody,
}: HomeViewProps) {
  const {lang, t} = useLanguage();
  const {user, enrichedEdition} = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [preservationFilter, setPreservationFilter] = useState<'all' | PreservationType>('all');
  const [eraFilter, setEraFilter] = useState<'all' | EraPeriod>('all');

  const philosopherOfDay = useMemo(() => getPhilosopherOfTheDay(), []);

  const filteredPhilosophers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PHILOSOPHERS.filter((p) => {
      if (preservationFilter !== 'all' && p.preservationType !== preservationFilter) {
        return false;
      }
      if (eraFilter !== 'all' && p.eraPeriod !== eraFilter) {
        return false;
      }
      if (activeConcept && !p.concepts.some((c) => c.toLowerCase() === activeConcept.toLowerCase())) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        p.name,
        p.nameEn ?? '',
        p.school,
        p.era,
        p.summary,
        p.focusAreas,
        ...p.concepts,
        ...p.starterQuestions,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [searchQuery, preservationFilter, eraFilter, activeConcept]);

  return (
    <div className="pb-12">
      {/* Majestic, Serene Museum Hero */}
      <section className="relative overflow-hidden border-b border-[#9D9D8C]/40 dark:border-[#6E6E60]/45">
        <div className="absolute inset-0">
          <img
            src="/src/assets/images/agora_hero_stoa_1795720235812.jpg"
            alt={t(
              'Η Στοά του Αττάλου στην Αρχαία Αγορά των Αθηνών',
              'The Stoa of Attalos in the Ancient Agora of Athens',
            )}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center opacity-25 dark:opacity-18"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#ECE6D4]/85 via-[#ECE6D4]/75 to-[#ECE6D4] dark:from-[#1B1B18]/90 dark:via-[#1B1B18]/80 dark:to-[#1B1B18]" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <p className="text-xs sm:text-sm font-serif-slab font-medium tracking-wide text-[#8A5A3B] dark:text-[#C59B6D]">
                {t(
                  `Διάδραση Αρχείου ${PHILOSOPHERS.length} Αρχαίων Στοχαστών με Τεχνητή Νοημοσύνη`,
                  `AI Interaction with the Archive of ${PHILOSOPHERS.length} Ancient Thinkers`,
                )}
              </p>
              <h1 className="font-display font-extrabold text-[clamp(2.2rem,5vw,3.8rem)] leading-[1.06] tracking-tight text-balance text-[#2B2A25] dark:text-[#ECE6D4]">
                {t(
                  'Όλη η Αρχαία Ελληνική Σοφία στο Χέρι σου',
                  'All Ancient Greek Wisdom in Your Hand.',
                )}
              </h1>
              <div className="space-y-2 max-w-2xl">
                <p className="font-serif-slab text-[clamp(1.05rem,1.9vw,1.35rem)] text-[#5C5C50] dark:text-[#B5B2A2] leading-relaxed">
                  {t(
                    'Όλα τα σωζόμενα κείμενα σε ένα μέρος για κατέβασμα ελεύθερων εκδόσεων και ζωντανή συνομιλία μέσω τεχνητής νοημοσύνης με κάθε φιλόσοφο βάση του αυθεντικού του έργου.',
                    'All surviving texts in one place for downloading open editions and live AI dialogue with each philosopher grounded in their authentic work.',
                  )}
                </p>
                <p className="text-sm sm:text-base text-[#5C5C50] dark:text-[#B5B2A2] leading-relaxed">
                  {t(
                    'Και για ψυχαγωγία: επιλογή δημιουργίας και κάλεσμα ψηφιακού συμποσίου με προσωπική επιλογή φιλοσόφων, πάντα με βάση του αυθεντικού τους έργου.',
                    'And for recreation: create and convene a digital symposium with your personal selection of philosophers, always grounded in their authentic corpus.',
                  )}
                </p>
              </div>

              {/* Direct Search Bar */}
              <div className="pt-2 max-w-2xl">
                <label htmlFor="agora-search" className="sr-only">
                  {t(
                    'Αναζήτηση φιλοσόφου, σχολής ή ερώτησης',
                    'Search philosopher, school, or question',
                  )}
                </label>
                <div className="relative flex items-center">
                  <Search className="w-5 h-5 text-[#5C5C50] dark:text-[#B5B2A2] absolute left-4 pointer-events-none" />
                  <input
                    id="agora-search"
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t(
                      'Αναζήτηση κατά όνομα, σχολή, έννοια ή ερώτηση (π.χ. άγχος, δικαιοσύνη)...',
                      'Search by name, school, concept, or question (e.g. Socrates, Stoic, justice)...',
                    )}
                    className="w-full pl-12 pr-11 py-3.5 min-h-[52px] rounded-xl border border-[#9D9D8C]/70 dark:border-[#6E6E60] bg-[#F4EFE2] dark:bg-[#25241F] text-base text-[#2B2A25] dark:text-[#ECE6D4] placeholder:text-[#5C5C50]/80 dark:placeholder:text-[#B5B2A2]/75 focus:outline-none focus:ring-2 focus:ring-[#8A5A3B] dark:focus:ring-[#C59B6D]"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label={t('Καθαρισμός αναζήτησης', 'Clear search')}
                      className="absolute right-3 p-1.5 rounded-lg text-[#5C5C50] hover:text-[#2B2A25] dark:text-[#B5B2A2] dark:hover:text-[#ECE6D4] cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Φιλόσοφος της Ημέρας */}
            <div className="lg:col-span-5">
              <div className="p-5 sm:p-6 rounded-2xl border border-[#9D9D8C]/55 dark:border-[#6E6E60]/60 bg-[#F4EFE2] dark:bg-[#25241F]">
                <p className="text-xs font-serif-slab font-semibold text-[#8A5A3B] dark:text-[#C59B6D]">
                  {t('Φιλόσοφος της Ημέρας', 'Philosopher of the Day')}
                </p>
                <div className="mt-3 flex items-center gap-4">
                  <PhilosopherPortrait philosopher={philosopherOfDay} size="compact" />
                  <div className="min-w-0">
                    <h2 className="font-display text-2xl font-bold text-[#2B2A25] dark:text-[#ECE6D4] truncate">
                      {lang === 'en' && philosopherOfDay.nameEn
                        ? philosopherOfDay.nameEn
                        : philosopherOfDay.name}
                    </h2>
                    <p className="text-xs text-[#5C5C50] dark:text-[#B5B2A2] mt-0.5">
                      {philosopherOfDay.era} · {philosopherOfDay.school}
                    </p>
                  </div>
                </div>
                <p className="mt-4 font-serif-slab italic text-base text-[#2B2A25] dark:text-[#ECE6D4]">
                  «{philosopherOfDay.keyQuote}»
                </p>
                <p className="mt-1 text-xs text-[#5C5C50] dark:text-[#B5B2A2]">
                  {philosopherOfDay.keyQuoteSource}
                </p>
                <div className="mt-5 flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => onSelectPhilosopher(philosopherOfDay.slug)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#8A5A3B] hover:bg-[#73492E] dark:bg-[#C59B6D] dark:hover:bg-[#D4AE82] text-[#F4EFE2] dark:text-[#1B1B18] text-sm font-semibold transition-colors cursor-pointer"
                  >
                    {t('Συνομίλησε μαζί του', 'Dialogue with Him')}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Category Entry: Νους Υγιής Εν Σώματι Υγιή */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-8">
        <button
          type="button"
          onClick={onNavigateHealthyBody}
          className="w-full group text-left rounded-2xl border border-[#8A5A3B]/50 dark:border-[#C59B6D]/55 bg-[#F4EFE2] dark:bg-[#25241F] hover:border-[#8A5A3B] dark:hover:border-[#C59B6D] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch transition-colors cursor-pointer"
        >
          <div className="lg:col-span-5 aspect-[16/9] lg:aspect-auto bg-[#ECE6D4] dark:bg-[#1B1B18] overflow-hidden">
            <img
              src="/src/assets/images/wellness_hero_sanctuary_1796404842158.jpg"
              alt={t(
                'Νους Υγιής Εν Σώματι Υγιή — Φυσικά Συμπληρώματα Πρόληψης',
                'Sound Mind in a Sound Body — Natural Preventive Supplements',
              )}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
            />
          </div>
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs font-serif-slab font-semibold tracking-wide text-[#8A5A3B] dark:text-[#C59B6D]">
                {t(
                  'Νέα Κατηγορία · Πρόληψη Υγείας Σώματος & Ψυχισμού · Digistore24.com',
                  'New Category · Mind & Body Prevention · Digistore24.com',
                )}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#2B2A25] dark:text-[#ECE6D4] group-hover:text-[#8A5A3B] dark:group-hover:text-[#C59B6D] transition-colors">
                {t('Νους Υγιής Εν Σώματι Υγιή', 'A Sound Mind in a Sound Body')}
              </h2>
              <p className="text-sm sm:text-base text-[#5C5C50] dark:text-[#B5B2A2] leading-relaxed">
                {t(
                  'Είσοδος σε έναν εξειδικευμένο κόσμο πληροφόρησης φυσικών συμπληρωμάτων διατροφής για πρόληψη, διαύγεια νου, συναισθηματική ισορροπία και σωματική ευεξία — με μετρήσιμα αποτελέσματα, πρωτόκολλα επιτυχίας και ασφαλείς πληρωμές μέσω Digistore24.com.',
                  'Enter an informative world of standardized natural supplements for preventive health, cognitive clarity, and emotional balance — with measurable milestones and secure Digistore24.com checkout.',
                )}
              </p>
            </div>
            <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#8A5A3B] dark:text-[#C59B6D]">
              <span>
                {t(
                  'Είσοδος στην Κατηγορία Φυσικών Συμπληρωμάτων',
                  'Enter Natural Supplements Category',
                )}
              </span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
            </div>
          </div>
        </button>
      </section>

      {/* Catalog Filters & Visual Timeline Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 sm:pt-10 space-y-6">
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#2B2A25] dark:text-[#ECE6D4]">
                {t('Το Πλήρες Αρχείο των Φιλοσόφων', 'The Complete Archive of Philosophers')}
              </h2>
              <p className="text-sm text-[#5C5C50] dark:text-[#B5B2A2] mt-1">
                {t(
                  'Κατηγοριοποίηση βάσει τρόπου διάσωσης και ιστορικής περιόδου',
                  'Categorized by mode of textual survival and historical era',
                )}
              </p>
            </div>
            <p className="text-sm font-medium text-[#5C5C50] dark:text-[#B5B2A2] tabular-nums">
              {t(
                `Εμφάνιση ${filteredPhilosophers.length} από ${PHILOSOPHERS.length} στοχαστές`,
                `Showing ${filteredPhilosophers.length} of ${PHILOSOPHERS.length} thinkers`,
              )}
            </p>
          </div>

          {/* Preservation Filter Tabs */}
          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label={t('Φίλτρο τρόπου διάσωσης', 'Textual preservation filter')}
          >
            {PRESERVATION_FILTERS.map((f) => {
              const active = preservationFilter === f.value;
              return (
                <button
                  key={f.value}
                  type="button"
                  onClick={() => setPreservationFilter(f.value)}
                  className={`px-3.5 py-2 min-h-[40px] rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#8A5A3B] text-[#F4EFE2] dark:bg-[#C59B6D] dark:text-[#1B1B18]'
                      : 'bg-[#F4EFE2] dark:bg-[#25241F] text-[#5C5C50] dark:text-[#B5B2A2] border border-[#9D9D8C]/45 dark:border-[#6E6E60]/50 hover:text-[#2B2A25] dark:hover:text-[#ECE6D4]'
                  }`}
                >
                  {lang === 'en' ? f.labelEn : f.labelEl}
                </button>
              );
            })}
          </div>

          {/* Era Filter Tabs */}
          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label={t('Φίλτρο ιστορικής εποχής', 'Historical era filter')}
          >
            {ERA_FILTERS.map((f) => {
              const active = eraFilter === f.value;
              return (
                <button
                  key={f.value}
                  type="button"
                  onClick={() => setEraFilter(f.value)}
                  className={`px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#2B2A25] text-[#ECE6D4] dark:bg-[#ECE6D4] dark:text-[#1B1B18]'
                      : 'text-[#5C5C50] dark:text-[#B5B2A2] border border-[#9D9D8C]/35 dark:border-[#6E6E60]/45 hover:border-[#8A5A3B] dark:hover:border-[#C59B6D]'
                  }`}
                >
                  {lang === 'en' ? f.labelEn : f.labelEl}
                </button>
              );
            })}
          </div>

          {activeConcept && (
            <div className="flex items-center gap-3 pt-1">
              <span className="text-sm text-[#5C5C50] dark:text-[#B5B2A2]">
                {t('Ενεργή έννοια:', 'Active concept:')}{' '}
                <strong className="text-[#8A5A3B] dark:text-[#C59B6D]">{activeConcept}</strong>
              </span>
              <button
                type="button"
                onClick={onClearConcept}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-[#9D9D8C]/50 text-xs font-medium text-[#2B2A25] dark:text-[#ECE6D4] hover:bg-[#9D9D8C]/20 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                {t('Καθαρισμός', 'Clear')}
              </button>
            </div>
          )}
        </div>

        {/* Empty State */}
        {filteredPhilosophers.length === 0 ? (
          <div className="p-10 rounded-2xl border border-[#9D9D8C]/45 dark:border-[#6E6E60]/50 bg-[#F4EFE2] dark:bg-[#25241F] text-center space-y-3">
            <p className="font-serif-slab text-lg text-[#2B2A25] dark:text-[#ECE6D4]">
              {t(
                'Δεν βρέθηκαν φιλόσοφοι με αυτά τα κριτήρια.',
                'No philosophers matched these criteria.',
              )}
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setPreservationFilter('all');
                setEraFilter('all');
                onClearConcept();
              }}
              className="px-4 py-2 rounded-lg bg-[#8A5A3B] text-[#F4EFE2] text-sm font-medium cursor-pointer"
            >
              {t('Επαναφορά όλων των φίλτρων', 'Reset all filters')}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredPhilosophers.map((p) => (
              <button
                key={p.slug}
                type="button"
                onClick={() => onSelectPhilosopher(p.slug)}
                className="group text-left rounded-2xl border border-[#9D9D8C]/45 dark:border-[#6E6E60]/50 bg-[#F4EFE2] dark:bg-[#25241F] hover:border-[#8A5A3B] dark:hover:border-[#C59B6D] p-4 transition-colors flex flex-col justify-between cursor-pointer"
              >
                <div>
                  <PhilosopherPortrait philosopher={p} size="card" />

                  <div className="mt-4 space-y-1.5">
                    <p className="text-xs text-[#5C5C50] dark:text-[#B5B2A2] truncate">
                      {p.era} · {p.preservationLabel}
                    </p>
                    <h3 className="font-display text-xl font-bold leading-snug text-[#2B2A25] dark:text-[#ECE6D4] group-hover:text-[#8A5A3B] dark:group-hover:text-[#C59B6D] transition-colors">
                      {lang === 'en' && p.nameEn ? `${p.nameEn} (${p.name})` : p.name}
                    </h3>
                    <p className="font-serif-slab text-xs font-medium text-[#8A5A3B] dark:text-[#C59B6D] truncate">
                      {p.school}
                    </p>
                    <p className="pt-1.5 text-sm leading-relaxed text-[#5C5C50] dark:text-[#B5B2A2] line-clamp-3">
                      {p.summary}
                    </p>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-[#9D9D8C]/30 dark:border-[#6E6E60]/35 flex items-center justify-between text-xs font-semibold text-[#8A5A3B] dark:text-[#C59B6D]">
                  <span>{t('Προφίλ & Διάλογος AI', 'Profile & AI Dialogue')}</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Member-Only Enriched Museum Visual Collection + Minoan Civilization Exhibition */}
      {user && enrichedEdition && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 space-y-6">
          <div className="border-t border-[#9D9D8C]/40 dark:border-[#6E6E60]/50 pt-8 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <p className="text-xs font-serif-slab font-semibold tracking-wider uppercase text-[#8A5A3B] dark:text-[#C59B6D]">
                Έκδοση Μελών · Εικαστικό Αρχείο
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#2B2A25] dark:text-[#ECE6D4]">
                Εμπλουτισμένη Εικαστική Συλλογή της Αγοράς
              </h2>
            </div>
            <p className="text-xs text-[#5C5C50] dark:text-[#B5B2A2]">
              Επιλεγμένες μουσειακές απεικονίσεις χώρων & διαπολιτισμικών παραδόσεων
            </p>
          </div>

          <button
            type="button"
            onClick={onNavigateMinoanJourney}
            className="w-full group text-left rounded-2xl border border-[#8A5A3B]/50 dark:border-[#C59B6D]/55 bg-[#F4EFE2] dark:bg-[#25241F] hover:border-[#8A5A3B] dark:hover:border-[#C59B6D] overflow-hidden grid grid-cols-1 md:grid-cols-12 items-stretch transition-colors cursor-pointer"
          >
            <div className="md:col-span-5 aspect-[16/9] md:aspect-auto bg-[#ECE6D4] dark:bg-[#1B1B18] overflow-hidden">
              <img
                src="/src/assets/images/minoan_knossos_palace_1795826716532.jpg"
                alt="Ανάκτορο της Κνωσού — Διαδραστικό Ταξίδι στον Μινωικό Πολιτισμό"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
              />
            </div>
            <div className="md:col-span-7 p-6 sm:p-7 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <p className="text-xs font-serif-slab font-semibold tracking-wider uppercase text-[#8A5A3B] dark:text-[#C59B6D]">
                  Αποκλειστική Έκθεση Μελών · 5 Σταθμοί
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#2B2A25] dark:text-[#ECE6D4] group-hover:text-[#8A5A3B] dark:group-hover:text-[#C59B6D] transition-colors">
                  Διαδραστικό Ταξίδι στον Μινωικό Πολιτισμό
                </h3>
                <p className="text-sm text-[#5C5C50] dark:text-[#B5B2A2] leading-relaxed">
                  Εξερεύνησε τα ανάκτορα της Κνωσού, τη μινωική θαλασσοκρατία, τις τοιχογραφίες των δελφινιών, τα Ταυροκαθάψια και τον Δίσκο της Φαιστού με εικόνες και κείμενα.
                </p>
              </div>
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#8A5A3B] dark:text-[#C59B6D]">
                <span>Άνοιγμα Διαδραστικού Ταξιδιού</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
              </div>
            </div>
          </button>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              {
                img: '/src/assets/images/athens_academy_library_1795825611241.jpg',
                fig: 'FIG. I · ΑΚΑΔΗΜΙΑ ΠΛΑΤΩΝΟΣ',
                title: 'Η Ακαδημία των Αθηνών & οι Κύλινδροι',
                slug: 'platon',
              },
              {
                img: '/src/assets/images/stoa_poikile_athens_1795825611960.jpg',
                fig: 'FIG. II · ΠΟΙΚΙΛΗ ΣΤΟΑ',
                title: 'Η Στοά του Ζήνωνος & του Μάρκου Αυρηλίου',
                slug: 'markos-avrilios',
              },
              {
                img: '/src/assets/images/eleusis_presocratic_cosmos_1795825612038.jpg',
                fig: 'FIG. III · ΚΟΣΜΟΛΟΓΙΑ & ΛΟΓΟΣ',
                title: 'Προσωκρατική Γεωμετρία & Στοιχεία',
                slug: 'irakleitos',
              },
              {
                img: '/src/assets/images/epidaurus_symposium_amphitheater_1795825612429.jpg',
                fig: 'FIG. IV · ΔΗΜΟΣΙΟΣ ΔΙΑΛΟΓΟΣ',
                title: 'Πόλις, Θέατρο & Αγορά των Ιδεών',
                slug: 'sokratis',
              },
              {
                img: '/src/assets/images/egypt_maat_sanctuary_1795825610325.jpg',
                fig: 'FIG. V · ΑΡΧΑΙΑ ΑΙΓΥΠΤΟΣ',
                title: 'Μάατ: Η Κοσμική Αρμονία & Δικαιοσύνη',
                slug: 'platon',
              },
              {
                img: '/src/assets/images/dzogchen_tibetan_sanctuary_1795825610906.jpg',
                fig: 'FIG. VI · ΠΑΡΑΔΟΣΗ DZOGCHEN',
                title: 'Rigpa & Πρωτογενής Διαύγεια του Νου',
                slug: 'plotinos',
              },
            ].map((item) => (
              <button
                key={item.fig}
                type="button"
                onClick={() => onSelectPhilosopher(item.slug)}
                className="group text-left rounded-2xl border border-[#9D9D8C]/45 dark:border-[#6E6E60]/55 bg-[#F4EFE2] dark:bg-[#25241F] hover:border-[#8A5A3B] dark:hover:border-[#C59B6D] overflow-hidden transition-colors cursor-pointer"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#ECE6D4] dark:bg-[#1B1B18]">
                  <img
                    src={item.img}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                </div>
                <div className="p-4 space-y-1">
                  <p className="text-[11px] font-semibold tracking-wider text-[#8A5A3B] dark:text-[#C59B6D]">
                    {item.fig}
                  </p>
                  <p className="font-display text-lg font-bold text-[#2B2A25] dark:text-[#ECE6D4] group-hover:text-[#8A5A3B] dark:group-hover:text-[#C59B6D] transition-colors">
                    {item.title}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
