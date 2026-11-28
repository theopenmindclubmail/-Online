import {BookOpen, MessageSquare, Users} from 'lucide-react';
import {useMemo, useState} from 'react';
import {
  CURATED_QUESTIONS,
  QUESTION_CATEGORIES,
  type QuestionCategory,
} from '../../data/experiencesExpanded';

interface QuestionsModuleProps {
  onSelectPhilosopher: (slug: string, question?: string) => void;
}

export function QuestionsModule({onSelectPhilosopher}: QuestionsModuleProps) {
  const [selectedCategory, setSelectedCategory] = useState<'all' | QuestionCategory>('all');
  const [selectedQuestionId, setSelectedQuestionId] = useState<string>(CURATED_QUESTIONS[0].id);

  const visibleQuestions = useMemo(() => {
    if (selectedCategory === 'all') return CURATED_QUESTIONS;
    return CURATED_QUESTIONS.filter((q) => q.category === selectedCategory);
  }, [selectedCategory]);

  const activeQuestion =
    visibleQuestions.find((q) => q.id === selectedQuestionId) ??
    visibleQuestions[0] ??
    CURATED_QUESTIONS[0];

  const handleCategoryChange = (cat: 'all' | QuestionCategory) => {
    setSelectedCategory(cat);
    const nextList =
      cat === 'all'
        ? CURATED_QUESTIONS
        : CURATED_QUESTIONS.filter((q) => q.category === cat);
    if (nextList.length > 0 && !nextList.some((q) => q.id === selectedQuestionId)) {
      setSelectedQuestionId(nextList[0].id);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <p className="text-xs font-serif-slab font-semibold text-[#8A5A3B] dark:text-[#C59B6D]">
          20 Επιμελημένες Υπαρξιακές & Πολιτικές Ερωτήσεις · 5 Θεματικές
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#2B2A25] dark:text-[#ECE6D4]">
          Μεγάλες Ερωτήσεις, Αληθινές Απαντήσεις
        </h1>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {QUESTION_CATEGORIES.map((cat) => {
          const isActive = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleCategoryChange(cat.id)}
              className={`px-3.5 py-2 min-h-[40px] rounded-lg border text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                isActive
                  ? 'border-[#8A5A3B] dark:border-[#C59B6D] bg-[#8A5A3B] dark:bg-[#C59B6D] text-[#F4EFE2] dark:text-[#1B1B18]'
                  : 'border-[#9D9D8C]/50 dark:border-[#6E6E60]/55 bg-[#F4EFE2] dark:bg-[#25241F] text-[#2B2A25] dark:text-[#ECE6D4] hover:border-[#8A5A3B]'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Split Archive + Symposium Comparative Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Question List */}
        <div className="lg:col-span-5 space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
          {visibleQuestions.map((item, idx) => {
            const isSelected = item.id === activeQuestion.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedQuestionId(item.id)}
                className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-[#8A5A3B] dark:border-[#C59B6D] bg-[#F4EFE2] dark:bg-[#25241F] shadow-sm'
                    : 'border-[#9D9D8C]/40 dark:border-[#6E6E60]/45 bg-[#F4EFE2]/65 dark:bg-[#25241F]/65 hover:border-[#8A5A3B]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[#8A5A3B] dark:text-[#C59B6D]">
                  <span>{item.categoryLabel}</span>
                  <span className="tabular-nums text-[#5C5C50] dark:text-[#B5B2A2]">
                    #{idx + 1}
                  </span>
                </div>
                <p className="mt-1 font-serif-slab text-sm sm:text-base font-semibold text-[#2B2A25] dark:text-[#ECE6D4] leading-snug">
                  {item.question}
                </p>
              </button>
            );
          })}
        </div>

        {/* Symposium Comparative Panel */}
        <div className="lg:col-span-7 p-6 sm:p-7 rounded-2xl border border-[#9D9D8C]/55 dark:border-[#6E6E60]/60 bg-[#F4EFE2] dark:bg-[#25241F] space-y-5 lg:sticky lg:top-20">
          <div className="space-y-2 border-b border-[#9D9D8C]/35 dark:border-[#6E6E60]/45 pb-4">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8A5A3B] dark:text-[#C59B6D]">
              <Users className="w-4 h-4" />
              <span>Συμπόσιο Στοχαστών · {activeQuestion.categoryLabel}</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#2B2A25] dark:text-[#ECE6D4] leading-tight">
              {activeQuestion.question}
            </h2>
            <p className="text-sm text-[#5C5C50] dark:text-[#B5B2A2]">
              {activeQuestion.subtitle}
            </p>
          </div>

          <div className="space-y-4">
            {activeQuestion.perspectives.map((persp) => (
              <div
                key={persp.philosopherSlug}
                className="p-4 sm:p-5 rounded-xl border border-[#9D9D8C]/45 dark:border-[#6E6E60]/50 bg-[#ECE6D4]/80 dark:bg-[#1B1B18]/75 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-display text-lg font-bold text-[#2B2A25] dark:text-[#ECE6D4]">
                      {persp.philosopherName}
                    </p>
                    <p className="text-xs font-medium text-[#8A5A3B] dark:text-[#C59B6D]">
                      {persp.school}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#5C5C50] dark:text-[#B5B2A2]">
                    <BookOpen className="w-3.5 h-3.5" />
                    {persp.citation}
                  </span>
                </div>

                <p className="text-sm sm:text-base leading-relaxed text-[#2B2A25] dark:text-[#ECE6D4]">
                  {persp.answer}
                </p>

                <button
                  type="button"
                  onClick={() =>
                    onSelectPhilosopher(persp.philosopherSlug, activeQuestion.question)
                  }
                  className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-lg bg-[#8A5A3B] hover:bg-[#73492E] dark:bg-[#C59B6D] dark:hover:bg-[#D4AE82] text-[#F4EFE2] dark:text-[#1B1B18] text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  Μπες στον Διάλογο με τον {persp.philosopherName}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
