import {Menu, X} from 'lucide-react';
import {useState} from 'react';
import {useLanguage} from '../lib/i18n';
import type {ExperienceType} from './ExperiencePopupModal';

interface NavbarProps {
  currentView:
    | 'home'
    | 'profile'
    | 'terms'
    | 'settings'
    | 'minoan'
    | 'symposium'
    | 'healthyBody'
    | ExperienceType;
  onNavigateHome: () => void;
  onNavigateSettings: () => void;
  onNavigateHealthyBody: () => void;
  onOpenExperiencePopup: (exp: ExperienceType) => void;
  onOpenQuickPhilosopher: () => void;
  onOpenOnboarding: () => void;
}

export function Navbar({
  currentView,
  onNavigateHome,
  onNavigateSettings,
  onNavigateHealthyBody,
  onOpenExperiencePopup,
  onOpenQuickPhilosopher,
  onOpenOnboarding,
}: NavbarProps) {
  const {t} = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleExpClick = (exp: ExperienceType) => {
    setMobileOpen(false);
    onOpenExperiencePopup(exp);
  };

  return (
    <header className="sticky top-0 z-40 h-14 border-b border-[#9D9D8C]/40 dark:border-[#6E6E60]/45 bg-[#ECE6D4]/92 dark:bg-[#1B1B18]/92 backdrop-blur-md">
      <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-3 xl:gap-5">
        {/* Zone 1: Single-element Brand Logo Wordmark */}
        <a
          href="/"
          aria-label={t('Ψηφιακή Αγορά — Αρχική', 'Digital Agora — Home')}
          onClick={(e) => {
            e.preventDefault();
            setMobileOpen(false);
            onNavigateHome();
          }}
          className="inline-flex items-center shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8A5A3B] rounded-md"
        >
          <img
            src="/assets/logo-agora.png"
            alt={t('Ψηφιακή Αγορά', 'Digital Agora')}
            referrerPolicy="no-referrer"
            className="h-5 sm:h-6 w-auto max-w-[165px] sm:max-w-[190px] xl:max-w-[235px] object-contain dark:invert dark:brightness-95 select-none"
          />
        </a>

        {/* Zone 2: Concise single-line nav links (Desktop) */}
        <nav
          aria-label={t('Κύρια πλοήγηση', 'Main navigation')}
          className="hidden lg:flex items-center gap-2.5 xl:gap-4 text-[12px] xl:text-sm font-medium text-[#5C5C50] dark:text-[#B5B2A2]"
        >
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigateHome();
            }}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
              currentView === 'home' || currentView === 'profile'
                ? 'border-[#8A5A3B] dark:border-[#C59B6D] text-[#2B2A25] dark:text-[#ECE6D4]'
                : 'border-transparent hover:text-[#2B2A25] dark:hover:text-[#ECE6D4]'
            }`}
          >
            {t('Αρχείο Φιλοσόφων', 'Archive')}
          </a>
          <button
            type="button"
            onClick={() => handleExpClick('games')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              currentView === 'games'
                ? 'border-[#8A5A3B] dark:border-[#C59B6D] text-[#2B2A25] dark:text-[#ECE6D4]'
                : 'border-transparent hover:text-[#2B2A25] dark:hover:text-[#ECE6D4]'
            }`}
          >
            {t('Παιχνίδια', 'Games')}
          </button>
          <button
            type="button"
            onClick={() => handleExpClick('questions')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              currentView === 'questions'
                ? 'border-[#8A5A3B] dark:border-[#C59B6D] text-[#2B2A25] dark:text-[#ECE6D4]'
                : 'border-transparent hover:text-[#2B2A25] dark:hover:text-[#ECE6D4]'
            }`}
          >
            {t('Ερωτήσεις', 'Questions')}
          </button>
          <button
            type="button"
            onClick={() => handleExpClick('quiz')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              currentView === 'quiz'
                ? 'border-[#8A5A3B] dark:border-[#C59B6D] text-[#2B2A25] dark:text-[#ECE6D4]'
                : 'border-transparent hover:text-[#2B2A25] dark:hover:text-[#ECE6D4]'
            }`}
          >
            {t('Κουίζ', 'Quizzes')}
          </button>
          <button
            type="button"
            onClick={() => handleExpClick('city')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              currentView === 'city'
                ? 'border-[#8A5A3B] dark:border-[#C59B6D] text-[#2B2A25] dark:text-[#ECE6D4]'
                : 'border-transparent hover:text-[#2B2A25] dark:hover:text-[#ECE6D4]'
            }`}
          >
            Unlock the City
          </button>
          <a
            href="/nous-ygieis"
            onClick={(e) => {
              e.preventDefault();
              onNavigateHealthyBody();
            }}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
              currentView === 'healthyBody'
                ? 'border-[#8A5A3B] dark:border-[#C59B6D] text-[#2B2A25] dark:text-[#ECE6D4]'
                : 'border-transparent hover:text-[#2B2A25] dark:hover:text-[#ECE6D4]'
            }`}
          >
            {t('Νους & Σώμα', 'Mind & Body')}
          </a>
          <a
            href="/settings"
            onClick={(e) => {
              e.preventDefault();
              onNavigateSettings();
            }}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
              currentView === 'settings'
                ? 'border-[#8A5A3B] dark:border-[#C59B6D] text-[#2B2A25] dark:text-[#ECE6D4]'
                : 'border-transparent hover:text-[#2B2A25] dark:hover:text-[#ECE6D4]'
            }`}
          >
            {t('Ρυθμίσεις', 'Settings')}
          </a>
        </nav>

        {/* Zone 3: Onboarding + Primary Action + Mobile Drawer Trigger */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenOnboarding}
            className="hidden md:inline-flex items-center justify-center px-2.5 py-1.5 min-h-[34px] rounded-lg border border-[#9D9D8C]/50 dark:border-[#6E6E60]/55 text-[11px] font-medium text-[#5C5C50] dark:text-[#B5B2A2] hover:text-[#2B2A25] dark:hover:text-[#ECE6D4] hover:border-[#8A5A3B]/60 dark:hover:border-[#C59B6D]/60 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            Ξεκίνα εδώ (Onboarding)
          </button>

          <button
            type="button"
            onClick={onOpenQuickPhilosopher}
            className="hidden sm:inline-flex items-center justify-center px-3.5 xl:px-4 py-2 min-h-[38px] rounded-lg bg-[#8A5A3B] hover:bg-[#73492E] dark:bg-[#C59B6D] dark:hover:bg-[#D4AE82] text-[#F4EFE2] dark:text-[#1B1B18] text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            {t('Διάλογος με Σωκράτη', 'Chat with Socrates')}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={
              mobileOpen
                ? t('Κλείσιμο μενού', 'Close menu')
                : t('Άνοιγμα μενού', 'Open menu')
            }
            aria-expanded={mobileOpen}
            className="lg:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-[#2B2A25] dark:text-[#ECE6D4] hover:bg-[#9D9D8C]/20 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Clean Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-b border-[#9D9D8C]/50 dark:border-[#6E6E60]/60 bg-[#F4EFE2] dark:bg-[#25241F] shadow-lg">
          <nav
            aria-label={t('Κινητή πλοήγηση', 'Mobile navigation')}
            className="px-4 py-3 flex flex-col gap-1"
          >
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onNavigateHome();
              }}
              className="w-full text-left px-3 py-3 min-h-[44px] rounded-lg font-medium text-base text-[#2B2A25] dark:text-[#ECE6D4] hover:bg-[#ECE6D4] dark:hover:bg-[#1B1B18] transition-colors cursor-pointer"
            >
              {t('Αρχείο Φιλοσόφων', 'Philosophers Archive')}
            </button>
            <button
              type="button"
              onClick={() => handleExpClick('games')}
              className="w-full text-left px-3 py-3 min-h-[44px] rounded-lg font-medium text-base text-[#2B2A25] dark:text-[#ECE6D4] hover:bg-[#ECE6D4] dark:hover:bg-[#1B1B18] transition-colors cursor-pointer"
            >
              {t('Παιχνίδια', 'Games')}
            </button>
            <button
              type="button"
              onClick={() => handleExpClick('questions')}
              className="w-full text-left px-3 py-3 min-h-[44px] rounded-lg font-medium text-base text-[#2B2A25] dark:text-[#ECE6D4] hover:bg-[#ECE6D4] dark:hover:bg-[#1B1B18] transition-colors cursor-pointer"
            >
              {t('Ερωτήσεις', 'Questions')}
            </button>
            <button
              type="button"
              onClick={() => handleExpClick('quiz')}
              className="w-full text-left px-3 py-3 min-h-[44px] rounded-lg font-medium text-base text-[#2B2A25] dark:text-[#ECE6D4] hover:bg-[#ECE6D4] dark:hover:bg-[#1B1B18] transition-colors cursor-pointer"
            >
              {t('Κουίζ', 'Quizzes')}
            </button>
            <button
              type="button"
              onClick={() => handleExpClick('city')}
              className="w-full text-left px-3 py-3 min-h-[44px] rounded-lg font-medium text-base text-[#2B2A25] dark:text-[#ECE6D4] hover:bg-[#ECE6D4] dark:hover:bg-[#1B1B18] transition-colors cursor-pointer"
            >
              {t('Κυνήγι Θησαυρού – Unlock the City', 'Treasure Hunt – Unlock the City')}
            </button>
            <a
              href="/nous-ygieis"
              onClick={(e) => {
                e.preventDefault();
                setMobileOpen(false);
                onNavigateHealthyBody();
              }}
              className="w-full text-left px-3 py-3 min-h-[44px] rounded-lg font-medium text-base text-[#2B2A25] dark:text-[#ECE6D4] hover:bg-[#ECE6D4] dark:hover:bg-[#1B1B18] transition-colors flex items-center"
            >
              {t('Νους Υγιής Εν Σώματι Υγιή', 'Sound Mind in a Sound Body')}
            </a>
            <a
              href="/settings"
              onClick={(e) => {
                e.preventDefault();
                setMobileOpen(false);
                onNavigateSettings();
              }}
              className="w-full text-left px-3 py-3 min-h-[44px] rounded-lg font-medium text-base text-[#2B2A25] dark:text-[#ECE6D4] hover:bg-[#ECE6D4] dark:hover:bg-[#1B1B18] transition-colors flex items-center"
            >
              {t('Ρυθμίσεις', 'Settings')}
            </a>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenOnboarding();
              }}
              className="w-full text-left px-3 py-3 min-h-[44px] rounded-lg font-medium text-sm text-[#8A5A3B] dark:text-[#C59B6D] hover:bg-[#ECE6D4] dark:hover:bg-[#1B1B18] transition-colors cursor-pointer"
            >
              Ξεκίνα εδώ (Onboarding)
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
