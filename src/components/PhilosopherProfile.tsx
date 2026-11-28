import {ArrowLeft, ArrowRight, FileText, Image as ImageIcon} from 'lucide-react';
import {getPhilosopherBySlug} from '../data/philosophers';
import {useAuth} from '../lib/auth';
import {useLanguage} from '../lib/i18n';
import type {Philosopher} from '../types/philosopher';
import {type ChatPromptRequest, PhilosopherChat} from './PhilosopherChat';
import {PhilosopherPortrait} from './PhilosopherPortrait';
import type {WisdomCardPayload} from './WisdomCardModal';

interface PhilosopherProfileProps {
  philosopher: Philosopher;
  promptRequest: ChatPromptRequest | null;
  onClearPromptRequest: () => void;
  onOpenCopyrightModal: (philosopher: Philosopher) => void;
  onCreateWisdomCard: (payload: WisdomCardPayload) => void;
  onSelectPhilosopher: (slug: string, question?: string) => void;
  onSelectConceptFilter: (concept: string) => void;
  onNavigateHome: () => void;
}

export function PhilosopherProfile({
  philosopher,
  promptRequest,
  onClearPromptRequest,
  onOpenCopyrightModal,
  onCreateWisdomCard,
  onSelectPhilosopher,
  onSelectConceptFilter,
  onNavigateHome,
}: PhilosopherProfileProps) {
  const {t} = useLanguage();
  const {user, enrichedEdition} = useAuth();
  const workCount = philosopher.works.length;
  const openDownloadCount = philosopher.works.filter((w) => w.isDownloadable && w.pdfUrl).length;
  const primaryPdfTitle =
    philosopher.preservationType === 'indirect'
      ? t(`Έμμεση Διάσωση (Πηγές · ${workCount})`, `Indirect Survival (Sources · ${workCount})`)
      : philosopher.preservationType === 'fragmentary'
        ? t(`Σωζόμενα Αποσπάσματα (Πηγές · ${workCount})`, `Surviving Fragments (Sources · ${workCount})`)
        : philosopher.preservationType === 'testimony'
          ? t(`Αρχαίες Μαρτυρίες (Πηγές · ${workCount})`, `Ancient Testimonies (Sources · ${workCount})`)
          : workCount === 1
            ? t('Σωζόμενο Έργο (Πηγή · 1)', 'Surviving Work (Source · 1)')
            : t(`Σωζόμενα Έργα (Πηγές · ${workCount})`, `Surviving Works (Sources · ${workCount})`);

  const relatedPhilosophers = philosopher.relatedSlugs
    .map((s) => getPhilosopherBySlug(s))
    .filter((p): p is Philosopher => Boolean(p));

  const enrichedPlate =
    philosopher.eraPeriod === 'presocratic'
      ? {
          src: '/src/assets/images/eleusis_presocratic_cosmos_1795825612038.jpg',
          caption: 'FIG. AR · ΠΡΟΣΩΚΡΑΤΙΚΗ ΚΟΣΜΟΛΟΓΙΑ — Ουράνια Σφαίρα & Γεωμετρία Λόγου',
        }
      : philosopher.eraPeriod === 'hellenistic' || philosopher.eraPeriod === 'roman'
        ? {
            src: '/src/assets/images/stoa_poikile_athens_1795825611960.jpg',
            caption: 'FIG. AR · ΠΟΙΚΙΛΗ ΣΤΟΑ — Η Κιονοστοιχία της Ηθικής & της Αταραξίας',
          }
        : philosopher.eraPeriod === 'late_antiquity'
          ? {
              src: '/src/assets/images/epidaurus_symposium_amphitheater_1795825612429.jpg',
              caption: 'FIG. AR · ΥΣΤΕΡΗ ΑΡΧΑΙΟΤΗΤΑ — Συνέχεια της Ελληνικής Παράδοσης',
            }
          : {
              src: '/src/assets/images/athens_academy_library_1795825611241.jpg',
              caption: 'FIG. AR · ΚΛΑΣΙΚΕΣ ΑΘΗΝΑΙ — Αρχείο Κυλίνδρων & Διαλεκτικής',
            };

  return (
    <article className="max-w-7xl mx-auto px-4 sm:px-6 pt-3 sm:pt-6 pb-12">
      {/* Top Action Row: Top-Left Official Works Card + Back Link */}
      <div className="flex items-center justify-between gap-3 mb-3 sm:mb-6">
        <button
          type="button"
          onClick={() => onOpenCopyrightModal(philosopher)}
          className="group inline-flex items-center gap-2.5 px-3.5 py-2 min-h-[44px] max-w-[78vw] sm:max-w-md rounded-xl border border-[#8A5A3B]/55 dark:border-[#C59B6D]/60 bg-[#F4EFE2] dark:bg-[#25241F] hover:border-[#8A5A3B] dark:hover:border-[#C59B6D] text-left transition-colors cursor-pointer"
        >
          <span className="w-8 h-8 rounded-lg bg-[#8A5A3B]/15 dark:bg-[#C59B6D]/15 text-[#8A5A3B] dark:text-[#C59B6D] flex items-center justify-center shrink-0">
            <FileText className="w-4 h-4" />
          </span>
          <span className="min-w-0">
            <span className="block text-xs sm:text-sm font-semibold text-[#2B2A25] dark:text-[#ECE6D4] truncate">
              {primaryPdfTitle}
            </span>
            <span className="hidden sm:block text-[11px] text-[#5C5C50] dark:text-[#B5B2A2]">
              {openDownloadCount}{' '}
              {openDownloadCount === 1
                ? t('επίσημη πηγή online', 'official source online')
                : t('επίσημες πηγές online', 'official sources online')}{' '}
              · {t('έλεγχος πνευματικών δικαιωμάτων', 'copyright status')}
            </span>
          </span>
        </button>

        <button
          type="button"
          onClick={onNavigateHome}
          className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-lg text-xs sm:text-sm font-medium text-[#5C5C50] dark:text-[#B5B2A2] hover:text-[#2B2A25] dark:hover:text-[#ECE6D4] transition-colors shrink-0 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="hidden sm:inline">{t('Αρχείο', 'Archive')}</span>
        </button>
      </div>

      {/* Main 2-Column Responsive Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
        {/* LEFT COLUMN: Profile Header + Below-the-Fold Essay Sections */}
        <div className="lg:col-span-7 space-y-6 sm:space-y-8">
          {/* MOBILE COMPACT HEADER (< 768px) — Designed to keep AI Chat above the fold! */}
          <div className="md:hidden space-y-4">
            <div className="flex items-center gap-4">
              <PhilosopherPortrait philosopher={philosopher} size="compact" />
              <div className="min-w-0">
                <h1 className="font-display font-extrabold text-[clamp(1.75rem,6vw,2.4rem)] leading-none tracking-tight text-[#2B2A25] dark:text-[#ECE6D4]">
                  {philosopher.name}
                </h1>
                <p className="mt-1.5 font-serif-slab text-sm font-medium text-[#8A5A3B] dark:text-[#C59B6D]">
                  {philosopher.era} · {philosopher.preservationLabel}
                </p>
                <p className="mt-0.5 text-xs text-[#5C5C50] dark:text-[#B5B2A2] truncate">
                  {philosopher.school}
                </p>
              </div>
            </div>

            {/* CRITICAL MOBILE SPEC: AI Chat Box IMMEDIATELY below compact header, BEFORE scroll down! */}
            <PhilosopherChat
              philosopher={philosopher}
              promptRequest={promptRequest}
              onClearPromptRequest={onClearPromptRequest}
              onCreateWisdomCard={onCreateWisdomCard}
              variant="mobile-inline"
            />

            <p className="text-xs italic text-[#5C5C50] dark:text-[#B5B2A2] pt-1">
              {philosopher.statueCaption}
            </p>
          </div>

          {/* TABLET / DESKTOP HEADER (>= 768px) */}
          <div className="hidden md:flex flex-col sm:flex-row gap-6 items-start pb-6 border-b border-[#9D9D8C]/40 dark:border-[#6E6E60]/50">
            <div className="w-52 shrink-0">
              <PhilosopherPortrait philosopher={philosopher} size="profile" />
              <p className="mt-2.5 text-xs italic text-[#5C5C50] dark:text-[#B5B2A2] leading-snug">
                {philosopher.statueCaption}
              </p>
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium tracking-wider text-[#5C5C50] dark:text-[#B5B2A2]">
                {philosopher.preservationLabel} · {philosopher.era}
                {philosopher.nameEn ? ` · ${philosopher.nameEn}` : ''}
              </p>
              <h1 className="mt-1.5 font-display font-extrabold text-[clamp(2.2rem,5vw,3.6rem)] leading-[1.05] tracking-tight text-balance text-[#2B2A25] dark:text-[#ECE6D4]">
                {philosopher.name}
              </h1>
              <p className="mt-2 font-serif-slab text-[clamp(1.15rem,2vw,1.5rem)] font-medium text-[#8A5A3B] dark:text-[#C59B6D]">
                {philosopher.school}
              </p>
              <p className="mt-4 text-base sm:text-[17px] leading-relaxed text-[#2B2A25] dark:text-[#ECE6D4]">
                {philosopher.summary}
              </p>

              {/* Tablet inline chat fallback (md to lg) */}
              <div className="mt-5 lg:hidden">
                <PhilosopherChat
                  philosopher={philosopher}
                  promptRequest={promptRequest}
                  onClearPromptRequest={onClearPromptRequest}
                  onCreateWisdomCard={onCreateWisdomCard}
                  variant="mobile-inline"
                />
              </div>
            </div>
          </div>

          {/* Mobile Summary Lead */}
          <p className="md:hidden text-base leading-relaxed text-[#2B2A25] dark:text-[#ECE6D4] pt-2 border-t border-[#9D9D8C]/35 dark:border-[#6E6E60]/45">
            {philosopher.summary}
          </p>

          {/* Emblematic Quote + Share Card Trigger */}
          <blockquote className="py-5 px-6 rounded-2xl border border-[#9D9D8C]/45 dark:border-[#6E6E60]/55 bg-[#F4EFE2] dark:bg-[#25241F]">
            <p className="font-serif-slab text-[clamp(1.2rem,2.2vw,1.6rem)] italic leading-relaxed text-[#2B2A25] dark:text-[#ECE6D4]">
              «{philosopher.keyQuote}»
            </p>
            <footer className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[#5C5C50] dark:text-[#B5B2A2]">
              <span>— {philosopher.keyQuoteSource}</span>
              <button
                type="button"
                onClick={() =>
                  onCreateWisdomCard({
                    philosopher,
                    quoteText: philosopher.keyQuote,
                    citation: philosopher.keyQuoteSource,
                  })
                }
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[34px] rounded-lg border border-[#8A5A3B]/45 dark:border-[#C59B6D]/50 text-[#8A5A3B] dark:text-[#C59B6D] hover:bg-[#8A5A3B]/10 font-semibold transition-colors cursor-pointer"
              >
                <ImageIcon className="w-3.5 h-3.5" />
                {t('Δημιουργία Κάρτας Σοφίας', 'Create Wisdom Card')}
              </button>
            </footer>
          </blockquote>

          {/* Below-the-Fold 6 Curatorial Sections */}
          <div className="space-y-6">
            <section className="p-6 rounded-2xl border border-[#9D9D8C]/40 dark:border-[#6E6E60]/50 bg-[#F4EFE2] dark:bg-[#25241F]">
              <h2 className="font-serif-slab text-[clamp(1.2rem,2.2vw,1.5rem)] font-semibold text-[#8A5A3B] dark:text-[#C59B6D]">
                {t('1. Τι διασώζεται', '1. What Survives')}
              </h2>
              <p className="mt-3 text-base sm:text-[17px] leading-[1.7] text-[#2B2A25] dark:text-[#ECE6D4]">
                {philosopher.survivingDetails}
              </p>
              <div className="mt-4 pt-4 border-t border-[#9D9D8C]/30 dark:border-[#6E6E60]/40 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-[#5C5C50] dark:text-[#B5B2A2] tabular-nums">
                  {philosopher.works.length}{' '}
                  {t(
                    'καταγεγραμμένες πηγές / εκδόσεις στο αρχείο',
                    'cataloged sources / editions in archive',
                  )}
                </span>
                <button
                  type="button"
                  onClick={() => onOpenCopyrightModal(philosopher)}
                  className="text-xs font-semibold text-[#8A5A3B] dark:text-[#C59B6D] underline underline-offset-4 cursor-pointer"
                >
                  {t('Προβολή Πηγών & Αδειών Χρήσης', 'View Sources & Licensing')}
                </button>
              </div>
            </section>

            {/* Member-Only Enriched Archival Illustration */}
            {user && enrichedEdition && (
              <figure className="overflow-hidden rounded-2xl border border-[#9D9D8C]/45 dark:border-[#6E6E60]/55 bg-[#F4EFE2] dark:bg-[#25241F]">
                <div className="aspect-[16/9] overflow-hidden bg-[#ECE6D4] dark:bg-[#1B1B18]">
                  <img
                    src={enrichedPlate.src}
                    alt={enrichedPlate.caption}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <figcaption className="px-5 py-3 text-xs font-medium tracking-wide text-[#5C5C50] dark:text-[#B5B2A2] border-t border-[#9D9D8C]/35 dark:border-[#6E6E60]/40">
                  {enrichedPlate.caption}
                </figcaption>
              </figure>
            )}

            <section className="p-6 rounded-2xl border border-[#9D9D8C]/40 dark:border-[#6E6E60]/50 bg-[#F4EFE2] dark:bg-[#25241F]">
              <h2 className="font-serif-slab text-[clamp(1.2rem,2.2vw,1.5rem)] font-semibold text-[#8A5A3B] dark:text-[#C59B6D]">
                {t('2. Με τι ασχολήθηκε', '2. Core Inquiries')}
              </h2>
              <p className="mt-3 text-base sm:text-[17px] leading-[1.7] text-[#2B2A25] dark:text-[#ECE6D4]">
                {philosopher.focusAreas}
              </p>
            </section>

            <section className="p-6 rounded-2xl border border-[#9D9D8C]/40 dark:border-[#6E6E60]/50 bg-[#F4EFE2] dark:bg-[#25241F]">
              <h2 className="font-serif-slab text-[clamp(1.2rem,2.2vw,1.5rem)] font-semibold text-[#8A5A3B] dark:text-[#C59B6D]">
                {t('3. Αποτελέσματα στην κοινωνία της εποχής του', '3. Impact on Ancient Society')}
              </h2>
              <p className="mt-3 text-base sm:text-[17px] leading-[1.7] text-[#2B2A25] dark:text-[#ECE6D4]">
                {philosopher.societalImpact}
              </p>
            </section>

            <section className="p-6 rounded-2xl border border-[#9D9D8C]/40 dark:border-[#6E6E60]/50 bg-[#F4EFE2] dark:bg-[#25241F]">
              <h2 className="font-serif-slab text-[clamp(1.2rem,2.2vw,1.5rem)] font-semibold text-[#8A5A3B] dark:text-[#C59B6D]">
                {t('4. Τρόπος επίδρασης έως σήμερα', '4. Enduring Legacy Today')}
              </h2>
              <p className="mt-3 text-base sm:text-[17px] leading-[1.7] text-[#2B2A25] dark:text-[#ECE6D4]">
                {philosopher.modernInfluence}
              </p>
            </section>

            {/* 5. Κεντρικές Έννοιες (Interactive Discovery Filters) */}
            <section className="p-6 rounded-2xl border border-[#9D9D8C]/40 dark:border-[#6E6E60]/50 bg-[#F4EFE2] dark:bg-[#25241F]">
              <h2 className="font-serif-slab text-[clamp(1.2rem,2.2vw,1.5rem)] font-semibold text-[#8A5A3B] dark:text-[#C59B6D]">
                {t('5. Κεντρικές Έννοιες', '5. Key Concepts')}
              </h2>
              <p className="mt-1.5 text-sm text-[#5C5C50] dark:text-[#B5B2A2]">
                {t(
                  'Επίλεξε μια έννοια για να ανακαλύψεις συγγενείς φιλοσόφους στο αρχείο:',
                  'Select a concept to explore related philosophers in the archive:',
                )}
              </p>
              <div className="mt-4 flex flex-wrap gap-2.5">
                {philosopher.concepts.map((concept) => (
                  <button
                    key={concept}
                    type="button"
                    onClick={() => onSelectConceptFilter(concept)}
                    className="px-4 py-2 min-h-[40px] rounded-lg border border-[#9D9D8C]/60 dark:border-[#6E6E60] bg-[#ECE6D4] dark:bg-[#1B1B18] hover:border-[#8A5A3B] dark:hover:border-[#C59B6D] text-sm font-medium text-[#2B2A25] dark:text-[#ECE6D4] transition-colors cursor-pointer"
                  >
                    {concept}
                  </button>
                ))}
              </div>
            </section>

            {/* 6. Διάλογοι & Συγγενείς Στοχαστές */}
            {relatedPhilosophers.length > 0 && (
              <section className="p-6 rounded-2xl border border-[#9D9D8C]/40 dark:border-[#6E6E60]/50 bg-[#F4EFE2] dark:bg-[#25241F]">
                <h2 className="font-serif-slab text-[clamp(1.2rem,2.2vw,1.5rem)] font-semibold text-[#8A5A3B] dark:text-[#C59B6D]">
                  {t('6. Διάλογοι & Συγγενείς Στοχαστές', '6. Related Thinkers')}
                </h2>
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  {relatedPhilosophers.map((rel) => (
                    <button
                      key={rel.slug}
                      type="button"
                      onClick={() => onSelectPhilosopher(rel.slug)}
                      className="group text-left p-4 rounded-xl border border-[#9D9D8C]/45 dark:border-[#6E6E60]/50 bg-[#ECE6D4]/70 dark:bg-[#1B1B18]/60 hover:border-[#8A5A3B] dark:hover:border-[#C59B6D] transition-colors cursor-pointer flex flex-col justify-between gap-2"
                    >
                      <div>
                        <p className="font-display font-bold text-lg text-[#2B2A25] dark:text-[#ECE6D4] group-hover:text-[#8A5A3B] dark:group-hover:text-[#C59B6D] transition-colors">
                          {rel.name}
                        </p>
                        <p className="text-xs text-[#5C5C50] dark:text-[#B5B2A2] mt-0.5">
                          {rel.era} · {rel.preservationLabel}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#8A5A3B] dark:text-[#C59B6D]">
                        {t('Άνοιγμα προφίλ', 'Open profile')}
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN (Desktop >= 1024px): Sticky Grounded AI Philosopher Chat */}
        <aside className="hidden lg:block lg:col-span-5">
          <PhilosopherChat
            philosopher={philosopher}
            promptRequest={promptRequest}
            onClearPromptRequest={onClearPromptRequest}
            onCreateWisdomCard={onCreateWisdomCard}
            variant="desktop-panel"
          />
        </aside>
      </div>
    </article>
  );
}
