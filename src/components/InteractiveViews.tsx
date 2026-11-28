import {ArrowLeft} from 'lucide-react';
import {useLanguage} from '../lib/i18n';
import type {ExperienceType} from './ExperiencePopupModal';
import {GamesModule} from './experiences/GamesModule';
import {QuestionsModule} from './experiences/QuestionsModule';
import {QuizzesModule} from './experiences/QuizzesModule';
import {UnlockCityModule} from './experiences/UnlockCityModule';

interface InteractiveViewsProps {
  mode: ExperienceType;
  onNavigateHome: () => void;
  onSelectPhilosopher: (slug: string, question?: string) => void;
}

export function InteractiveViews({
  mode,
  onNavigateHome,
  onSelectPhilosopher,
}: InteractiveViewsProps) {
  const {t} = useLanguage();

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <button
        type="button"
        onClick={onNavigateHome}
        className="inline-flex items-center gap-2 text-sm font-medium text-[#5C5C50] dark:text-[#B5B2A2] hover:text-[#2B2A25] dark:hover:text-[#ECE6D4] min-h-[44px] cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        {t('Επιστροφή στο Αρχείο Φιλοσόφων', 'Back to Philosophers Archive')}
      </button>

      {mode === 'games' && (
        <GamesModule onSelectPhilosopher={onSelectPhilosopher} />
      )}
      {mode === 'questions' && (
        <QuestionsModule onSelectPhilosopher={onSelectPhilosopher} />
      )}
      {mode === 'quiz' && (
        <QuizzesModule onSelectPhilosopher={onSelectPhilosopher} />
      )}
      {mode === 'city' && (
        <UnlockCityModule onSelectPhilosopher={onSelectPhilosopher} />
      )}
    </section>
  );
}
