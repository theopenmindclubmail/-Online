import {useEffect, useState} from 'react';
import {BackToTopButton} from './components/BackToTopButton';
import {CopyrightModal} from './components/CopyrightModal';
import {ExperiencePopupModal, type ExperienceType} from './components/ExperiencePopupModal';
import {Footer} from './components/Footer';
import {HealthyMindBodyView} from './components/HealthyMindBodyView';
import {HomeView} from './components/HomeView';
import {InteractiveViews} from './components/InteractiveViews';
import {MinoanJourneyView} from './components/MinoanJourneyView';
import {Navbar} from './components/Navbar';
import {OnboardingModal} from './components/OnboardingModal';
import type {ChatPromptRequest} from './components/PhilosopherChat';
import {PhilosopherProfile} from './components/PhilosopherProfile';
import {SettingsView} from './components/SettingsView';
import {SymposiumView} from './components/SymposiumView';
import {TermsView} from './components/TermsView';
import {WisdomCardModal, type WisdomCardPayload} from './components/WisdomCardModal';
import {PHILOSOPHERS, getPhilosopherBySlug} from './data/philosophers';
import {useOnlineStatus} from './hooks/useOnlineStatus';
import {useAuth} from './lib/auth';
import './lib/firebase';
import {useLanguage} from './lib/i18n';
import {applyRouteSeoMetadata} from './lib/seo';
import type {Philosopher} from './types/philosopher';

type RouteState =
  | {view: 'home'}
  | {view: 'profile'; slug: string}
  | {view: 'terms'}
  | {view: 'settings'}
  | {view: 'minoan'}
  | {view: 'symposium'}
  | {view: 'healthyBody'}
  | {view: ExperienceType};

const EXPERIENCE_PATHS: Record<ExperienceType, string> = {
  games: '/games',
  questions: '/questions',
  quiz: '/quizzes',
  city: '/unlock-the-city',
};

function parseRouteFromUrl(): RouteState {
  const path = window.location.pathname.replace(/\/$/, '') || '/';
  if (path === '/terms') return {view: 'terms'};
  if (path === '/settings') return {view: 'settings'};
  if (path === '/minoan-journey') return {view: 'minoan'};
  if (path === '/symposium') return {view: 'symposium'};
  if (path === '/nous-ygieis') return {view: 'healthyBody'};
  if (path === '/games') return {view: 'games'};
  if (path === '/questions') return {view: 'questions'};
  if (path === '/quizzes') return {view: 'quiz'};
  if (path === '/unlock-the-city') return {view: 'city'};
  if (path.startsWith('/philosopher/')) {
    const slug = decodeURIComponent(path.replace('/philosopher/', ''));
    if (getPhilosopherBySlug(slug)) {
      return {view: 'profile', slug};
    }
  }
  return {view: 'home'};
}

export default function App() {
  const {lang, t} = useLanguage();
  const {user, themePreference} = useAuth();
  const [route, setRoute] = useState<RouteState>(() => parseRouteFromUrl());
  const [activeConcept, setActiveConcept] = useState<string | null>(null);
  const [promptRequest, setPromptRequest] = useState<ChatPromptRequest | null>(null);
  const [copyrightModalPhilosopher, setCopyrightModalPhilosopher] = useState<Philosopher | null>(null);
  const [wisdomCardPayload, setWisdomCardPayload] = useState<WisdomCardPayload | null>(null);
  const [experiencePopup, setExperiencePopup] = useState<ExperienceType | null>(null);
  const [showOnboarding, setShowOnboarding] = useState(false);

  const isOnline = useOnlineStatus();
  const isDark = Boolean(user && themePreference === 'dark');

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      root.style.backgroundColor = '#1B1B18';
    } else {
      root.classList.remove('dark');
      root.style.backgroundColor = '#ECE6D4';
    }
    const themeMeta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', isDark ? '#1B1B18' : '#ECE6D4');
    }
  }, [isDark]);

  useEffect(() => {
    const handlePop = () => {
      setRoute(parseRouteFromUrl());
    };
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, []);

  const currentPhilosopher =
    route.view === 'profile' ? getPhilosopherBySlug(route.slug) ?? PHILOSOPHERS[0] : null;

  useEffect(() => {
    applyRouteSeoMetadata({
      view: route.view,
      philosopher: currentPhilosopher,
      lang,
    });
  }, [route.view, currentPhilosopher, lang]);

  const navigateHome = () => {
    window.history.pushState({}, '', '/');
    setRoute({view: 'home'});
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const navigateToTerms = () => {
    window.history.pushState({}, '', '/terms');
    setRoute({view: 'terms'});
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const navigateToSettings = () => {
    window.history.pushState({}, '', '/settings');
    setRoute({view: 'settings'});
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const navigateToMinoanJourney = () => {
    window.history.pushState({}, '', '/minoan-journey');
    setRoute({view: 'minoan'});
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const navigateToSymposium = () => {
    window.history.pushState({}, '', '/symposium');
    setRoute({view: 'symposium'});
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const navigateToHealthyBody = () => {
    window.history.pushState({}, '', '/nous-ygieis');
    setRoute({view: 'healthyBody'});
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const navigateToPhilosopher = (
    slug: string,
    question?: string,
    focusWorkTitle?: string,
  ) => {
    const target = getPhilosopherBySlug(slug);
    if (!target) return;
    window.history.pushState({}, '', `/philosopher/${encodeURIComponent(slug)}`);
    setPromptRequest(
      question
        ? {question, focusWorkTitle, nonce: Date.now()}
        : null,
    );
    setRoute({view: 'profile', slug});
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleDiscussWorkWithAI = (philosopher: Philosopher, workTitle: string) => {
    setCopyrightModalPhilosopher(null);
    const question =
      lang === 'en'
        ? `Tell me about the core ideas and arguments in "${workTitle}" based on your surviving ancient work.`
        : `Μίλησέ μου για τις βασικές ιδέες και τα επιχειρήματα στο έργο «${workTitle}» βάσει του σωζόμενου αρχαίου έργου σου.`;
    navigateToPhilosopher(philosopher.slug, question, workTitle);
  };

  const handleSelectConcept = (concept: string) => {
    setActiveConcept(concept);
    navigateHome();
  };

  const handleEnterExperience = (exp: ExperienceType) => {
    setExperiencePopup(null);
    window.history.pushState({}, '', EXPERIENCE_PATHS[exp]);
    setRoute({view: exp});
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#ECE6D4] dark:bg-[#1B1B18] text-[#2B2A25] dark:text-[#ECE6D4]">
      <Navbar
        currentView={route.view}
        onNavigateHome={navigateHome}
        onNavigateSettings={navigateToSettings}
        onNavigateHealthyBody={navigateToHealthyBody}
        onOpenExperiencePopup={(exp) => setExperiencePopup(exp)}
        onOpenQuickPhilosopher={() => navigateToPhilosopher('sokratis')}
        onOpenOnboarding={() => setShowOnboarding(true)}
      />

      {!isOnline && (
        <div
          role="status"
          className="bg-[#8A5A3B] text-[#F4EFE2] text-xs font-medium text-center py-1.5 px-4"
        >
          {t(
            'Λειτουργία εκτός σύνδεσης — Προβάλλονται αποθηκευμένα κείμενα και PDF του αρχείου.',
            'Offline mode — Showing cached texts and Public Domain PDFs from the archive.',
          )}
        </div>
      )}

      <main className="flex-1">
        {route.view === 'home' && (
          <HomeView
            activeConcept={activeConcept}
            onClearConcept={() => setActiveConcept(null)}
            onSelectPhilosopher={navigateToPhilosopher}
            onNavigateMinoanJourney={navigateToMinoanJourney}
            onNavigateHealthyBody={navigateToHealthyBody}
          />
        )}

        {route.view === 'profile' && currentPhilosopher && (
          <PhilosopherProfile
            philosopher={currentPhilosopher}
            promptRequest={promptRequest}
            onClearPromptRequest={() => setPromptRequest(null)}
            onOpenCopyrightModal={(p) => setCopyrightModalPhilosopher(p)}
            onCreateWisdomCard={(payload) => setWisdomCardPayload(payload)}
            onSelectPhilosopher={navigateToPhilosopher}
            onSelectConceptFilter={handleSelectConcept}
            onNavigateHome={navigateHome}
          />
        )}

        {(route.view === 'games' ||
          route.view === 'questions' ||
          route.view === 'quiz' ||
          route.view === 'city') && (
          <InteractiveViews
            mode={route.view}
            onNavigateHome={navigateHome}
            onSelectPhilosopher={navigateToPhilosopher}
          />
        )}

        {route.view === 'terms' && <TermsView onNavigateHome={navigateHome} />}

        {route.view === 'settings' && (
          <SettingsView
            onNavigateHome={navigateHome}
            onNavigateMinoanJourney={navigateToMinoanJourney}
            onNavigateSymposium={navigateToSymposium}
          />
        )}

        {route.view === 'minoan' && (
          <MinoanJourneyView
            onNavigateHome={navigateHome}
            onNavigateSettings={navigateToSettings}
            onSelectPhilosopher={navigateToPhilosopher}
          />
        )}

        {route.view === 'symposium' && (
          <SymposiumView
            onNavigateHome={navigateHome}
            onNavigateSettings={navigateToSettings}
            onSelectPhilosopher={navigateToPhilosopher}
          />
        )}

        {route.view === 'healthyBody' && (
          <HealthyMindBodyView
            onNavigateHome={navigateHome}
            onSelectPhilosopher={navigateToPhilosopher}
          />
        )}
      </main>

      <Footer
        onOpenCopyrightNotice={() =>
          setCopyrightModalPhilosopher(currentPhilosopher ?? PHILOSOPHERS[0])
        }
        onNavigateTerms={navigateToTerms}
      />

      <BackToTopButton />

      <CopyrightModal
        philosopher={copyrightModalPhilosopher}
        isOpen={Boolean(copyrightModalPhilosopher)}
        onClose={() => setCopyrightModalPhilosopher(null)}
        onDiscussWorkWithAI={handleDiscussWorkWithAI}
      />

      <WisdomCardModal
        payload={wisdomCardPayload}
        onClose={() => setWisdomCardPayload(null)}
      />

      <ExperiencePopupModal
        experience={experiencePopup}
        onClose={() => setExperiencePopup(null)}
        onEnterExperience={handleEnterExperience}
      />

      <OnboardingModal
        isOpen={showOnboarding}
        onClose={() => setShowOnboarding(false)}
        onTryExample={(slug, question) => navigateToPhilosopher(slug, question)}
      />
    </div>
  );
}
