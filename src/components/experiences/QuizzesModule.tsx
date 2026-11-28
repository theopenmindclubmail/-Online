import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  MessageSquare,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import {useMemo, useState} from 'react';
import {
  KNOWLEDGE_QUIZ_ITEMS,
  KNOWLEDGE_TIERS,
  SCHOOL_PROFILES,
  SCHOOL_QUIZ_8,
  type KnowledgeTier,
  type SchoolTag,
} from '../../data/experiencesExpanded';

type QuizTab = 'school' | 'knowledge';

interface QuizzesModuleProps {
  onSelectPhilosopher: (slug: string, question?: string) => void;
}

const ALL_SCHOOL_TAGS: SchoolTag[] = [
  'stoic',
  'epicurean',
  'platonic',
  'aristotelian',
  'skeptic',
];

export function QuizzesModule({onSelectPhilosopher}: QuizzesModuleProps) {
  const [activeTab, setActiveTab] = useState<QuizTab>('school');

  // --- Quiz 1: Σε ποια Αρχαία Σχολή Ανήκεις; (8 questions) ---
  const [schoolStep, setSchoolStep] = useState(0);
  const [schoolAnswers, setSchoolAnswers] = useState<Record<string, SchoolTag>>({});
  const [schoolDone, setSchoolDone] = useState(false);

  const currentSchoolQ = SCHOOL_QUIZ_8[schoolStep];
  const answeredSchoolCount = Object.keys(schoolAnswers).length;

  const schoolBreakdown = useMemo(() => {
    const counts: Record<SchoolTag, number> = {
      stoic: 0,
      epicurean: 0,
      platonic: 0,
      aristotelian: 0,
      skeptic: 0,
    };
    Object.values(schoolAnswers).forEach((tag) => {
      counts[tag] += 1;
    });
    const total = Math.max(1, Object.values(schoolAnswers).length);
    return ALL_SCHOOL_TAGS.map((tag) => ({
      tag,
      count: counts[tag],
      percent: Math.round((counts[tag] / total) * 100),
      profile: SCHOOL_PROFILES[tag],
    })).sort((a, b) => b.percent - a.percent || b.count - a.count);
  }, [schoolAnswers]);

  const winningSchool = schoolBreakdown[0];

  const handleSelectSchoolOption = (tag: SchoolTag) => {
    const updated = {...schoolAnswers, [currentSchoolQ.id]: tag};
    setSchoolAnswers(updated);
    if (schoolStep + 1 < SCHOOL_QUIZ_8.length) {
      setSchoolStep((s) => s + 1);
    } else {
      setSchoolDone(true);
    }
  };

  const resetSchoolQuiz = () => {
    setSchoolAnswers({});
    setSchoolStep(0);
    setSchoolDone(false);
  };

  // --- Quiz 2: Τεστ Γνώσης Αρχαίας Σοφίας (3 tiers) ---
  const [activeTier, setActiveTier] = useState<KnowledgeTier>('agora_student');
  const [knowledgeIdx, setKnowledgeIdx] = useState(0);
  const [pickedKnowledgeOpt, setPickedKnowledgeOpt] = useState<number | null>(null);
  const [knowledgeScore, setKnowledgeScore] = useState(0);
  const [knowledgeFinished, setKnowledgeFinished] = useState(false);

  const tierItems = useMemo(
    () => KNOWLEDGE_QUIZ_ITEMS.filter((item) => item.tier === activeTier),
    [activeTier],
  );
  const currentKnowledgeQ = tierItems[knowledgeIdx];

  const switchTier = (tier: KnowledgeTier) => {
    setActiveTier(tier);
    setKnowledgeIdx(0);
    setPickedKnowledgeOpt(null);
    setKnowledgeScore(0);
    setKnowledgeFinished(false);
  };

  const handlePickKnowledge = (optIdx: number) => {
    if (pickedKnowledgeOpt !== null || knowledgeFinished) return;
    setPickedKnowledgeOpt(optIdx);
    if (optIdx === currentKnowledgeQ.correctIdx) {
      setKnowledgeScore((s) => s + 1);
    }
  };

  const handleNextKnowledge = () => {
    if (knowledgeIdx + 1 >= tierItems.length) {
      setKnowledgeFinished(true);
    } else {
      setKnowledgeIdx((i) => i + 1);
      setPickedKnowledgeOpt(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <p className="text-xs font-serif-slab font-semibold text-[#8A5A3B] dark:text-[#C59B6D]">
          Κουίζ Αυτογνωσίας & Φιλοσοφικής Γνώσης
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#2B2A25] dark:text-[#ECE6D4]">
          Ποιος Φιλόσοφος Κρύβεται Μέσα σου;
        </h1>
      </div>

      {/* Mode Switcher */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => setActiveTab('school')}
          className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
            activeTab === 'school'
              ? 'border-[#8A5A3B] dark:border-[#C59B6D] bg-[#8A5A3B] dark:bg-[#C59B6D] text-[#F4EFE2] dark:text-[#1B1B18]'
              : 'border-[#9D9D8C]/50 dark:border-[#6E6E60]/55 bg-[#F4EFE2] dark:bg-[#25241F] text-[#2B2A25] dark:text-[#ECE6D4] hover:border-[#8A5A3B]'
          }`}
        >
          <p className="text-xs font-semibold opacity-85">Κουίζ 1 · 8 Καθημερινά Σενάρια</p>
          <p className="font-display text-lg font-bold mt-0.5">
            Σε ποια Αρχαία Σχολή Ανήκεις;
          </p>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('knowledge')}
          className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
            activeTab === 'knowledge'
              ? 'border-[#8A5A3B] dark:border-[#C59B6D] bg-[#8A5A3B] dark:bg-[#C59B6D] text-[#F4EFE2] dark:text-[#1B1B18]'
              : 'border-[#9D9D8C]/50 dark:border-[#6E6E60]/55 bg-[#F4EFE2] dark:bg-[#25241F] text-[#2B2A25] dark:text-[#ECE6D4] hover:border-[#8A5A3B]'
          }`}
        >
          <p className="text-xs font-semibold opacity-85">Κουίζ 2 · 3 Επίπεδα Δυσκολίας</p>
          <p className="font-display text-lg font-bold mt-0.5">
            Τεστ Γνώσης Αρχαίας Σοφίας
          </p>
        </button>
      </div>

      {/* QUIZ 1: SCHOOL AFFINITY (8 SCENARIOS) */}
      {activeTab === 'school' && (
        <div className="p-6 sm:p-8 rounded-2xl border border-[#9D9D8C]/55 dark:border-[#6E6E60]/60 bg-[#F4EFE2] dark:bg-[#25241F] space-y-6">
          {!schoolDone ? (
            <>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-[#5C5C50] dark:text-[#B5B2A2] tabular-nums">
                  <span className="text-[#8A5A3B] dark:text-[#C59B6D]">
                    Ερώτηση {schoolStep + 1} από {SCHOOL_QUIZ_8.length}
                  </span>
                  <span>Απαντημένες: {answeredSchoolCount} / {SCHOOL_QUIZ_8.length}</span>
                </div>
                <div className="h-2 rounded-sm bg-[#9D9D8C]/30 dark:bg-[#6E6E60]/40 overflow-hidden">
                  <div
                    className="h-full bg-[#8A5A3B] dark:bg-[#C59B6D] transition-all"
                    style={{width: `${((schoolStep + 1) / SCHOOL_QUIZ_8.length) * 100}%`}}
                  />
                </div>
              </div>

              <p className="font-serif-slab text-lg sm:text-xl font-medium text-[#2B2A25] dark:text-[#ECE6D4] leading-relaxed">
                {currentSchoolQ.prompt}
              </p>

              <div className="space-y-2.5">
                {currentSchoolQ.options.map((opt) => {
                  const isPicked = schoolAnswers[currentSchoolQ.id] === opt.schoolTag;
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => handleSelectSchoolOption(opt.schoolTag)}
                      className={`w-full text-left p-4 rounded-xl border text-sm sm:text-base transition-colors cursor-pointer ${
                        isPicked
                          ? 'border-[#8A5A3B] dark:border-[#C59B6D] bg-[#8A5A3B]/15 dark:bg-[#C59B6D]/18 font-medium text-[#2B2A25] dark:text-[#ECE6D4]'
                          : 'border-[#9D9D8C]/45 dark:border-[#6E6E60]/50 bg-[#ECE6D4]/75 dark:bg-[#1B1B18]/65 hover:border-[#8A5A3B] text-[#2B2A25] dark:text-[#ECE6D4]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  disabled={schoolStep === 0}
                  onClick={() => setSchoolStep((s) => Math.max(0, s - 1))}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg border border-[#9D9D8C]/55 disabled:opacity-40 text-xs sm:text-sm font-medium text-[#5C5C50] dark:text-[#B5B2A2] cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Προηγούμενη
                </button>
                {answeredSchoolCount === SCHOOL_QUIZ_8.length && (
                  <button
                    type="button"
                    onClick={() => setSchoolDone(true)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg bg-[#8A5A3B] dark:bg-[#C59B6D] text-[#F4EFE2] dark:text-[#1B1B18] text-sm font-semibold cursor-pointer"
                  >
                    Δες το Προφίλ σου
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </>
          ) : (
            <div className="space-y-6">
              <div className="space-y-2 border-b border-[#9D9D8C]/35 dark:border-[#6E6E60]/45 pb-5">
                <p className="text-xs font-semibold text-[#8A5A3B] dark:text-[#C59B6D]">
                  Το Φιλοσοφικό σου Προφίλ
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#2B2A25] dark:text-[#ECE6D4]">
                  {winningSchool.profile.label}
                </h2>
                <p className="text-sm sm:text-base leading-relaxed text-[#5C5C50] dark:text-[#B5B2A2]">
                  {winningSchool.profile.description}
                </p>
              </div>

              {/* Percentage Breakdown across all 5 schools */}
              <div className="space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#5C5C50] dark:text-[#B5B2A2]">
                  Αναλυτική Κατανομή Σχολών
                </p>
                {schoolBreakdown.map((row) => (
                  <div key={row.tag} className="space-y-1">
                    <div className="flex items-center justify-between text-xs sm:text-sm font-medium tabular-nums text-[#2B2A25] dark:text-[#ECE6D4]">
                      <span>{row.profile.shortName}</span>
                      <span className="font-semibold text-[#8A5A3B] dark:text-[#C59B6D]">
                        {row.percent}%
                      </span>
                    </div>
                    <div className="h-2.5 rounded-sm bg-[#ECE6D4] dark:bg-[#1B1B18] border border-[#9D9D8C]/35 overflow-hidden">
                      <div
                        className="h-full bg-[#8A5A3B] dark:bg-[#C59B6D]"
                        style={{width: `${row.percent}%`}}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* 3 Recommended Philosophers */}
              <div className="space-y-3 pt-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#5C5C50] dark:text-[#B5B2A2]">
                  3 Προτεινόμενοι Φιλόσοφοι για Διάλογο
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {winningSchool.profile.philosophers.map((p) => (
                    <button
                      key={p.slug}
                      type="button"
                      onClick={() =>
                        onSelectPhilosopher(
                          p.slug,
                          `Το κουίζ έδειξε ότι ταιριάζω περισσότερο με τη σχολή σου (${winningSchool.profile.shortName}). Ποιο είναι το πρώτο πρακτικό βήμα της φιλοσοφίας σου για τη ζωή μου;`,
                        )
                      }
                      className="p-4 rounded-xl border border-[#9D9D8C]/50 dark:border-[#6E6E60]/55 bg-[#ECE6D4] dark:bg-[#1B1B18] hover:border-[#8A5A3B] dark:hover:border-[#C59B6D] text-left flex flex-col justify-between gap-2 transition-colors cursor-pointer"
                    >
                      <span className="font-display text-lg font-bold text-[#2B2A25] dark:text-[#ECE6D4]">
                        {p.name}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8A5A3B] dark:text-[#C59B6D]">
                        <MessageSquare className="w-3.5 h-3.5" />
                        Άνοιξε Διάλογο
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={resetSchoolQuiz}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg border border-[#9D9D8C] dark:border-[#6E6E60] text-sm font-medium text-[#2B2A25] dark:text-[#ECE6D4] cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Επανάληψη Κουίζ Σχολής
              </button>
            </div>
          )}
        </div>
      )}

      {/* QUIZ 2: KNOWLEDGE TEST (3 DIFFICULTY TIERS) */}
      {activeTab === 'knowledge' && (
        <div className="p-6 sm:p-8 rounded-2xl border border-[#9D9D8C]/55 dark:border-[#6E6E60]/60 bg-[#F4EFE2] dark:bg-[#25241F] space-y-6">
          {/* Tier Selector */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {KNOWLEDGE_TIERS.map((tier) => (
              <button
                key={tier.id}
                type="button"
                onClick={() => switchTier(tier.id)}
                className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                  activeTier === tier.id
                    ? 'border-[#8A5A3B] dark:border-[#C59B6D] bg-[#8A5A3B]/15 dark:bg-[#C59B6D]/20 text-[#2B2A25] dark:text-[#ECE6D4]'
                    : 'border-[#9D9D8C]/45 dark:border-[#6E6E60]/50 bg-[#ECE6D4]/70 dark:bg-[#1B1B18]/65 text-[#5C5C50] dark:text-[#B5B2A2] hover:border-[#8A5A3B]'
                }`}
              >
                <p className="font-display text-base font-bold text-[#2B2A25] dark:text-[#ECE6D4]">
                  {tier.label}
                </p>
                <p className="text-[11px] mt-0.5">{tier.subtitle}</p>
              </button>
            ))}
          </div>

          {!knowledgeFinished ? (
            <div className="space-y-5">
              <div className="flex items-center justify-between text-xs font-semibold text-[#5C5C50] dark:text-[#B5B2A2] tabular-nums">
                <span className="text-[#8A5A3B] dark:text-[#C59B6D]">
                  Ερώτηση {knowledgeIdx + 1} / {tierItems.length}
                </span>
                <span>Σωστές απαντήσεις: {knowledgeScore}</span>
              </div>

              <p className="font-serif-slab text-lg sm:text-xl leading-relaxed text-[#2B2A25] dark:text-[#ECE6D4]">
                {currentKnowledgeQ.question}
              </p>

              <div className="space-y-2.5">
                {currentKnowledgeQ.options.map((opt, idx) => {
                  const isCorrect = idx === currentKnowledgeQ.correctIdx;
                  const isPicked = idx === pickedKnowledgeOpt;
                  let cls =
                    'border-[#9D9D8C]/45 dark:border-[#6E6E60]/55 bg-[#ECE6D4]/75 dark:bg-[#1B1B18]/65 hover:border-[#8A5A3B]';
                  if (pickedKnowledgeOpt !== null) {
                    if (isCorrect) {
                      cls =
                        'border-[#8A5A3B] dark:border-[#C59B6D] bg-[#8A5A3B]/15 dark:bg-[#C59B6D]/20 font-semibold';
                    } else if (isPicked) {
                      cls =
                        'border-[#5C5C50] bg-[#9D9D8C]/25 dark:bg-[#6E6E60]/25 opacity-80';
                    } else {
                      cls = 'border-[#9D9D8C]/35 opacity-55';
                    }
                  }
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={pickedKnowledgeOpt !== null}
                      onClick={() => handlePickKnowledge(idx)}
                      className={`w-full text-left p-4 rounded-xl border flex items-center justify-between gap-3 transition-colors cursor-pointer ${cls}`}
                    >
                      <span className="text-sm sm:text-base text-[#2B2A25] dark:text-[#ECE6D4]">
                        {opt}
                      </span>
                      {pickedKnowledgeOpt !== null && isCorrect && (
                        <CheckCircle2 className="w-5 h-5 text-[#8A5A3B] dark:text-[#C59B6D] shrink-0" />
                      )}
                      {pickedKnowledgeOpt !== null && isPicked && !isCorrect && (
                        <XCircle className="w-5 h-5 text-[#5C5C50] dark:text-[#B5B2A2] shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {pickedKnowledgeOpt !== null && (
                <div className="p-5 rounded-xl border border-[#8A5A3B]/50 bg-[#ECE6D4] dark:bg-[#1B1B18] space-y-3">
                  <p className="text-xs font-semibold text-[#8A5A3B] dark:text-[#C59B6D]">
                    {pickedKnowledgeOpt === currentKnowledgeQ.correctIdx ? 'Άριστα!' : 'Επεξήγηση'} ·{' '}
                    {currentKnowledgeQ.citation}
                  </p>
                  <p className="text-sm sm:text-base text-[#2B2A25] dark:text-[#ECE6D4] leading-relaxed">
                    {currentKnowledgeQ.explanation}
                  </p>
                  <div className="flex flex-wrap gap-3 pt-1">
                    <button
                      type="button"
                      onClick={handleNextKnowledge}
                      className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg bg-[#8A5A3B] dark:bg-[#C59B6D] text-[#F4EFE2] dark:text-[#1B1B18] text-sm font-semibold cursor-pointer"
                    >
                      {knowledgeIdx + 1 >= tierItems.length
                        ? 'Ολοκλήρωση Επιπέδου'
                        : 'Επόμενη Ερώτηση'}
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectPhilosopher(currentKnowledgeQ.relatedSlug)}
                      className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg border border-[#9D9D8C] dark:border-[#6E6E60] text-sm font-medium text-[#2B2A25] dark:text-[#ECE6D4] cursor-pointer"
                    >
                      <Compass className="w-4 h-4" />
                      Άνοιγμα Προφίλ Φιλοσόφου
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="p-6 rounded-xl border border-[#8A5A3B]/55 bg-[#ECE6D4] dark:bg-[#1B1B18] text-center space-y-4">
              <Award className="w-8 h-8 mx-auto text-[#8A5A3B] dark:text-[#C59B6D]" />
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#2B2A25] dark:text-[#ECE6D4] tabular-nums">
                Βαθμολογία: {knowledgeScore} / {tierItems.length}
              </h2>
              <p className="text-sm sm:text-base text-[#5C5C50] dark:text-[#B5B2A2] max-w-xl mx-auto">
                Επίπεδο: {KNOWLEDGE_TIERS.find((t) => t.id === activeTier)?.label}. Δοκίμασε το επόμενο επίπεδο δυσκολίας ή επισκέψου το αρχείο των φιλοσόφων.
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => switchTier(activeTier)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg bg-[#8A5A3B] dark:bg-[#C59B6D] text-[#F4EFE2] dark:text-[#1B1B18] text-sm font-semibold cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  Επανάληψη Επιπέδου
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
