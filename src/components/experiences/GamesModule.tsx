import {
  ArrowRight,
  CheckCircle2,
  Clock,
  MessageSquare,
  RotateCcw,
  Scale,
  ShieldAlert,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import {useEffect, useState} from 'react';
import {
  FRAGMENT_MATCH_QUESTIONS,
  SOCRATIC_DILEMMAS,
  VIRTUE_SLIDERS,
} from '../../data/experiencesExpanded';

type GameTab = 'elenchus' | 'fragments' | 'virtue';

interface GamesModuleProps {
  onSelectPhilosopher: (slug: string, question?: string) => void;
}

const FRAGMENT_SECONDS = 20;

export function GamesModule({onSelectPhilosopher}: GamesModuleProps) {
  const [activeTab, setActiveTab] = useState<GameTab>('elenchus');

  // --- Game 1: Ο Σωκρατικός Έλεγχος ---
  const [dilemmaIdx, setDilemmaIdx] = useState(0);
  const [roundIdx, setRoundIdx] = useState(0);
  const [pickedOptionIdx, setPickedOptionIdx] = useState<number | null>(null);
  const [consistentCount, setConsistentCount] = useState(0);
  const [contradictionCount, setContradictionCount] = useState(0);
  const [elenchusDone, setElenchusDone] = useState(false);

  const dilemma = SOCRATIC_DILEMMAS[dilemmaIdx];
  const currentRound = dilemma.rounds[roundIdx];
  const pickedOption =
    pickedOptionIdx !== null ? currentRound.options[pickedOptionIdx] : null;

  const resetElenchus = (newDilemmaIdx = dilemmaIdx) => {
    setDilemmaIdx(newDilemmaIdx);
    setRoundIdx(0);
    setPickedOptionIdx(null);
    setConsistentCount(0);
    setContradictionCount(0);
    setElenchusDone(false);
  };

  const handlePickElenchus = (optIdx: number) => {
    if (pickedOptionIdx !== null || elenchusDone) return;
    setPickedOptionIdx(optIdx);
    const chosen = currentRound.options[optIdx];
    if (chosen.isConsistent) {
      setConsistentCount((c) => c + 1);
    } else {
      setContradictionCount((c) => c + 1);
    }
  };

  const handleNextRound = () => {
    if (roundIdx + 1 >= dilemma.rounds.length) {
      setElenchusDone(true);
    } else {
      setRoundIdx((r) => r + 1);
      setPickedOptionIdx(null);
    }
  };

  // --- Game 2: Ποιος το Είπε; ---
  const [fragIdx, setFragIdx] = useState(0);
  const [fragChoice, setFragChoice] = useState<string | null>(null);
  const [fragScore, setFragScore] = useState(0);
  const [fragStreak, setFragStreak] = useState(0);
  const [fragTimedOut, setFragTimedOut] = useState(false);
  const [fragSecondsLeft, setFragSecondsLeft] = useState(FRAGMENT_SECONDS);
  const [fragFinished, setFragFinished] = useState(false);

  const currentFrag = FRAGMENT_MATCH_QUESTIONS[fragIdx];
  const fragResolved = fragChoice !== null || fragTimedOut;

  useEffect(() => {
    if (activeTab !== 'fragments' || fragResolved || fragFinished) return;
    const timer = window.setInterval(() => {
      setFragSecondsLeft((prev) => {
        if (prev <= 1) {
          setFragTimedOut(true);
          setFragStreak(0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeTab, fragResolved, fragFinished, fragIdx]);

  const handleAnswerFragment = (slug: string) => {
    if (fragResolved || fragFinished) return;
    setFragChoice(slug);
    if (slug === currentFrag.correctSlug) {
      setFragScore((s) => s + 1);
      setFragStreak((st) => st + 1);
    } else {
      setFragStreak(0);
    }
  };

  const handleNextFragment = () => {
    if (fragIdx + 1 >= FRAGMENT_MATCH_QUESTIONS.length) {
      setFragFinished(true);
    } else {
      setFragIdx((i) => i + 1);
      setFragChoice(null);
      setFragTimedOut(false);
      setFragSecondsLeft(FRAGMENT_SECONDS);
    }
  };

  const handleRestartFragments = () => {
    setFragIdx(0);
    setFragChoice(null);
    setFragScore(0);
    setFragStreak(0);
    setFragTimedOut(false);
    setFragSecondsLeft(FRAGMENT_SECONDS);
    setFragFinished(false);
  };

  // --- Game 3: Η Ζυγαριά της Αρετής ---
  const [virtueIdx, setVirtueIdx] = useState(0);
  const [sliderVal, setSliderVal] = useState(50);
  const [virtueChecked, setVirtueChecked] = useState(false);

  const currentVirtue = VIRTUE_SLIDERS[virtueIdx];
  const isInGoldenMean =
    sliderVal >= currentVirtue.targetMin && sliderVal <= currentVirtue.targetMax;

  const selectVirtueScenario = (idx: number) => {
    setVirtueIdx(idx);
    setSliderVal(50);
    setVirtueChecked(false);
  };

  const getVirtueEvaluation = () => {
    if (isInGoldenMean) {
      return {
        label: `Χρυσή Μεσότητα: ${currentVirtue.virtue}`,
        detail: currentVirtue.idealNote,
      };
    }
    if (sliderVal < currentVirtue.targetMin) {
      return {
        label: `Κλίση προς την Έλλειψη (${currentVirtue.deficiency})`,
        detail: `Στάθηκες στο ${sliderVal}%, υπερβολικά κοντά στην έλλειψη. Ο Αριστοτέλης τοποθετεί τη μεσότητα της ${currentVirtue.virtue}ς μεταξύ ${currentVirtue.targetMin}% και ${currentVirtue.targetMax}%.`,
      };
    }
    return {
      label: `Κλίση προς την Υπερβολή (${currentVirtue.excess})`,
      detail: `Στάθηκες στο ${sliderVal}%, υπερβολικά κοντά στην ακρότητα. Η έλλογη μεσότητα της ${currentVirtue.virtue}ς βρίσκεται μεταξύ ${currentVirtue.targetMin}% και ${currentVirtue.targetMax}%.`,
    };
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <p className="text-xs font-serif-slab font-semibold text-[#8A5A3B] dark:text-[#C59B6D]">
          Τρία Διαδραστικά Φιλοσοφικά Παιχνίδια
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#2B2A25] dark:text-[#ECE6D4]">
          Παίξε με τη Σοφία της Αρχαιότητας
        </h1>
      </div>

      {/* Mode Switcher */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button
          type="button"
          onClick={() => setActiveTab('elenchus')}
          className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
            activeTab === 'elenchus'
              ? 'border-[#8A5A3B] dark:border-[#C59B6D] bg-[#8A5A3B] dark:bg-[#C59B6D] text-[#F4EFE2] dark:text-[#1B1B18]'
              : 'border-[#9D9D8C]/50 dark:border-[#6E6E60]/55 bg-[#F4EFE2] dark:bg-[#25241F] text-[#2B2A25] dark:text-[#ECE6D4] hover:border-[#8A5A3B]'
          }`}
        >
          <p className="text-xs font-semibold opacity-85">Παιχνίδι 1 · Λογική & Παράδοξα</p>
          <p className="font-display text-lg font-bold mt-0.5">Ο Σωκρατικός Έλεγχος</p>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('fragments')}
          className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
            activeTab === 'fragments'
              ? 'border-[#8A5A3B] dark:border-[#C59B6D] bg-[#8A5A3B] dark:bg-[#C59B6D] text-[#F4EFE2] dark:text-[#1B1B18]'
              : 'border-[#9D9D8C]/50 dark:border-[#6E6E60]/55 bg-[#F4EFE2] dark:bg-[#25241F] text-[#2B2A25] dark:text-[#ECE6D4] hover:border-[#8A5A3B]'
          }`}
        >
          <p className="text-xs font-semibold opacity-85">Παιχνίδι 2 · Χρονόμετρο 20s</p>
          <p className="font-display text-lg font-bold mt-0.5">Ποιος το Είπε;</p>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('virtue')}
          className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
            activeTab === 'virtue'
              ? 'border-[#8A5A3B] dark:border-[#C59B6D] bg-[#8A5A3B] dark:bg-[#C59B6D] text-[#F4EFE2] dark:text-[#1B1B18]'
              : 'border-[#9D9D8C]/50 dark:border-[#6E6E60]/55 bg-[#F4EFE2] dark:bg-[#25241F] text-[#2B2A25] dark:text-[#ECE6D4] hover:border-[#8A5A3B]'
          }`}
        >
          <p className="text-xs font-semibold opacity-85">Παιχνίδι 3 · Αριστοτελική Ηθική</p>
          <p className="font-display text-lg font-bold mt-0.5">Η Ζυγαριά της Αρετής</p>
        </button>
      </div>

      {/* GAME 1: Ο ΣΩΚΡΑΤΙΚΟΣ ΕΛΕΓΧΟΣ */}
      {activeTab === 'elenchus' && (
        <div className="p-6 sm:p-8 rounded-2xl border border-[#9D9D8C]/55 dark:border-[#6E6E60]/60 bg-[#F4EFE2] dark:bg-[#25241F] space-y-6">
          <div className="flex flex-wrap gap-2">
            {SOCRATIC_DILEMMAS.map((d, idx) => (
              <button
                key={d.id}
                type="button"
                onClick={() => resetElenchus(idx)}
                className={`px-3.5 py-2 min-h-[40px] rounded-lg border text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                  dilemmaIdx === idx
                    ? 'border-[#8A5A3B] dark:border-[#C59B6D] bg-[#8A5A3B]/15 dark:bg-[#C59B6D]/20 text-[#2B2A25] dark:text-[#ECE6D4]'
                    : 'border-[#9D9D8C]/45 dark:border-[#6E6E60]/55 bg-[#ECE6D4]/70 dark:bg-[#1B1B18]/60 text-[#5C5C50] dark:text-[#B5B2A2] hover:border-[#8A5A3B]'
                }`}
              >
                {d.title}
              </button>
            ))}
          </div>

          <div className="p-4 sm:p-5 rounded-xl border border-[#9D9D8C]/40 dark:border-[#6E6E60]/50 bg-[#ECE6D4]/80 dark:bg-[#1B1B18]/75 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#8A5A3B] dark:text-[#C59B6D] font-semibold">
              <span>Υπόθεση προς Έλεγχο · {dilemma.sourceRef}</span>
              <span className="tabular-nums">
                Συνεπείς: {consistentCount} · Αντιφάσεις: {contradictionCount}
              </span>
            </div>
            <p className="text-sm sm:text-base leading-relaxed text-[#2B2A25] dark:text-[#ECE6D4]">
              {dilemma.premise}
            </p>
          </div>

          {!elenchusDone ? (
            <div className="space-y-5">
              <div className="flex items-center justify-between text-xs text-[#5C5C50] dark:text-[#B5B2A2] tabular-nums">
                <span className="font-semibold text-[#8A5A3B] dark:text-[#C59B6D]">
                  Γύρος {currentRound.round} από {dilemma.rounds.length}
                </span>
                <div className="flex items-center gap-1.5">
                  {dilemma.rounds.map((r, i) => (
                    <span
                      key={r.round}
                      className={`h-2 w-7 rounded-sm ${
                        i < roundIdx
                          ? 'bg-[#8A5A3B] dark:bg-[#C59B6D]'
                          : i === roundIdx
                            ? 'bg-[#2B2A25] dark:bg-[#ECE6D4]'
                            : 'bg-[#9D9D8C]/35 dark:bg-[#6E6E60]/40'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <p className="font-serif-slab text-lg sm:text-xl leading-relaxed text-[#2B2A25] dark:text-[#ECE6D4]">
                {currentRound.prompt}
              </p>

              <div className="space-y-3">
                {currentRound.options.map((opt, oIdx) => {
                  const isPicked = pickedOptionIdx === oIdx;
                  let borderCls =
                    'border-[#9D9D8C]/45 dark:border-[#6E6E60]/50 bg-[#ECE6D4]/70 dark:bg-[#1B1B18]/60 hover:border-[#8A5A3B]';
                  if (pickedOptionIdx !== null) {
                    if (isPicked && opt.isConsistent) {
                      borderCls =
                        'border-[#8A5A3B] dark:border-[#C59B6D] bg-[#8A5A3B]/12 dark:bg-[#C59B6D]/18';
                    } else if (isPicked && !opt.isConsistent) {
                      borderCls =
                        'border-[#5C5C50] dark:border-[#B5B2A2] bg-[#9D9D8C]/25 dark:bg-[#6E6E60]/25';
                    } else if (opt.isConsistent) {
                      borderCls =
                        'border-[#8A5A3B]/45 bg-[#ECE6D4] dark:bg-[#1B1B18] opacity-85';
                    } else {
                      borderCls =
                        'border-[#9D9D8C]/35 bg-[#ECE6D4]/40 dark:bg-[#1B1B18]/40 opacity-60';
                    }
                  }

                  return (
                    <button
                      key={opt.label}
                      type="button"
                      disabled={pickedOptionIdx !== null}
                      onClick={() => handlePickElenchus(oIdx)}
                      className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${borderCls}`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <span className="text-sm sm:text-base text-[#2B2A25] dark:text-[#ECE6D4] leading-relaxed">
                          {opt.label}
                        </span>
                        {isPicked && (
                          opt.isConsistent ? (
                            <CheckCircle2 className="w-5 h-5 text-[#8A5A3B] dark:text-[#C59B6D] shrink-0 mt-0.5" />
                          ) : (
                            <ShieldAlert className="w-5 h-5 text-[#5C5C50] dark:text-[#B5B2A2] shrink-0 mt-0.5" />
                          )
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {pickedOption && (
                <div className="p-5 rounded-xl border border-[#8A5A3B]/50 bg-[#ECE6D4] dark:bg-[#1B1B18] space-y-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#8A5A3B] dark:text-[#C59B6D]">
                    {pickedOption.isConsistent ? 'Λογική Συνέπεια' : 'Εντοπίστηκε Αντίφαση'}
                  </p>
                  <p className="text-base leading-relaxed text-[#2B2A25] dark:text-[#ECE6D4]">
                    {pickedOption.feedback}
                  </p>
                  <button
                    type="button"
                    onClick={handleNextRound}
                    className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg bg-[#8A5A3B] hover:bg-[#73492E] dark:bg-[#C59B6D] text-[#F4EFE2] dark:text-[#1B1B18] text-sm font-semibold cursor-pointer"
                  >
                    {roundIdx + 1 >= dilemma.rounds.length
                      ? 'Ολοκλήρωση Ελέγχου'
                      : 'Επόμενος Γύρος'}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="p-6 rounded-xl border border-[#8A5A3B]/55 bg-[#ECE6D4] dark:bg-[#1B1B18] space-y-4">
              <div className="flex items-center gap-2.5 text-[#8A5A3B] dark:text-[#C59B6D]">
                <Trophy className="w-6 h-6" />
                <h2 className="font-display text-2xl font-bold text-[#2B2A25] dark:text-[#ECE6D4]">
                  {contradictionCount === 0
                    ? 'Άθικτος Λόγος — Άντεξες και τους 4 Γύρους!'
                    : `Ολοκλήρωσες τον Έλεγχο (${consistentCount}/${dilemma.rounds.length} συνεπείς)`}
                </h2>
              </div>
              <p className="text-sm sm:text-base text-[#5C5C50] dark:text-[#B5B2A2] leading-relaxed">
                {contradictionCount === 0
                  ? 'Κράτησες αδιαίρετη φιλοσοφική συνέπεια απέναντι στις παγίδες του διαλόγου χωρίς να προδώσεις την αρχική σου θέση.'
                  : 'Ο Σωκρατικός Έλεγχος («έλεγχος») αποκαλύπτει πού συγκρούονται οι διαισθήσεις μας — ακριβώς εκεί ξεκινά η φιλοσοφική διαύγεια.'}
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="button"
                  onClick={() =>
                    onSelectPhilosopher(
                      dilemma.philosopherSlug,
                      `Θέλω να συζητήσουμε σε βάθος το παράδοξο «${dilemma.title}» (${dilemma.sourceRef}). Ποιο είναι το βαθύτερο νόημά του;`,
                    )
                  }
                  className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg bg-[#8A5A3B] dark:bg-[#C59B6D] text-[#F4EFE2] dark:text-[#1B1B18] text-sm font-semibold cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4" />
                  Συνέχισε τη διαμάχη με τον {dilemma.philosopherName}
                </button>
                <button
                  type="button"
                  onClick={() => resetElenchus(dilemmaIdx)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg border border-[#9D9D8C] dark:border-[#6E6E60] text-sm font-medium text-[#2B2A25] dark:text-[#ECE6D4] cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  Παίξε ξανά
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* GAME 2: ΠΟΙΟΣ ΤΟ ΕΙΠΕ; */}
      {activeTab === 'fragments' && (
        <div className="p-6 sm:p-8 rounded-2xl border border-[#9D9D8C]/55 dark:border-[#6E6E60]/60 bg-[#F4EFE2] dark:bg-[#25241F] space-y-6">
          {!fragFinished ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-semibold tabular-nums">
                <span className="text-[#5C5C50] dark:text-[#B5B2A2]">
                  Απόσπασμα {fragIdx + 1} / {FRAGMENT_MATCH_QUESTIONS.length}
                </span>
                <div className="flex items-center gap-4">
                  <span className="text-[#8A5A3B] dark:text-[#C59B6D]">
                    Σκορ: {fragScore} · Σερί: {fragStreak}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border ${
                      fragSecondsLeft <= 5 && !fragResolved
                        ? 'border-[#8A5A3B] bg-[#8A5A3B]/15 text-[#8A5A3B] dark:text-[#C59B6D]'
                        : 'border-[#9D9D8C]/45 text-[#2B2A25] dark:text-[#ECE6D4]'
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5" />
                    {fragSecondsLeft}s
                  </span>
                </div>
              </div>

              <div className="p-5 sm:p-6 rounded-xl border border-[#9D9D8C]/45 dark:border-[#6E6E60]/50 bg-[#ECE6D4] dark:bg-[#1B1B18]">
                <p className="font-serif-slab italic text-lg sm:text-2xl leading-relaxed text-[#2B2A25] dark:text-[#ECE6D4]">
                  {currentFrag.quote}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentFrag.options.map((opt) => {
                  const isCorrect = opt.slug === currentFrag.correctSlug;
                  const isPicked = opt.slug === fragChoice;
                  let cls =
                    'border-[#9D9D8C]/50 dark:border-[#6E6E60]/55 bg-[#ECE6D4]/75 dark:bg-[#1B1B18]/70 hover:border-[#8A5A3B]';
                  if (fragResolved) {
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
                      key={opt.slug}
                      type="button"
                      disabled={fragResolved}
                      onClick={() => handleAnswerFragment(opt.slug)}
                      className={`p-4 min-h-[52px] rounded-xl border text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${cls}`}
                    >
                      <span className="text-base text-[#2B2A25] dark:text-[#ECE6D4]">
                        {opt.name}
                      </span>
                      {fragResolved && isCorrect && (
                        <CheckCircle2 className="w-5 h-5 text-[#8A5A3B] dark:text-[#C59B6D] shrink-0" />
                      )}
                      {fragResolved && isPicked && !isCorrect && (
                        <XCircle className="w-5 h-5 text-[#5C5C50] dark:text-[#B5B2A2] shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {fragResolved && (
                <div className="p-5 rounded-xl border border-[#8A5A3B]/50 bg-[#ECE6D4] dark:bg-[#1B1B18] space-y-3">
                  <p className="text-xs font-semibold text-[#8A5A3B] dark:text-[#C59B6D]">
                    {fragTimedOut
                      ? 'Ο χρόνος έληξε!'
                      : fragChoice === currentFrag.correctSlug
                        ? 'Ορθό!'
                        : 'Λάθος επιλογή'}{' '}
                    · {currentFrag.citation}
                  </p>
                  <p className="text-sm sm:text-base text-[#2B2A25] dark:text-[#ECE6D4] leading-relaxed">
                    {currentFrag.context}
                  </p>
                  <div className="flex flex-wrap gap-3 pt-1">
                    <button
                      type="button"
                      onClick={handleNextFragment}
                      className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg bg-[#8A5A3B] dark:bg-[#C59B6D] text-[#F4EFE2] dark:text-[#1B1B18] text-sm font-semibold cursor-pointer"
                    >
                      {fragIdx + 1 >= FRAGMENT_MATCH_QUESTIONS.length
                        ? 'Δες το Τελικό Σκορ'
                        : 'Επόμενο Απόσπασμα'}
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onSelectPhilosopher(
                          currentFrag.correctSlug,
                          `Εξήγησέ μου το νόημα του αποσπάσματος: ${currentFrag.quote} (${currentFrag.citation})`,
                        )
                      }
                      className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg border border-[#9D9D8C] dark:border-[#6E6E60] text-sm font-medium text-[#2B2A25] dark:text-[#ECE6D4] cursor-pointer"
                    >
                      Άνοιγμα Προφίλ & Συζήτηση
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="p-6 rounded-xl border border-[#8A5A3B]/55 bg-[#ECE6D4] dark:bg-[#1B1B18] text-center space-y-4">
              <Sparkles className="w-8 h-8 mx-auto text-[#8A5A3B] dark:text-[#C59B6D]" />
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#2B2A25] dark:text-[#ECE6D4] tabular-nums">
                Τελικό Σκορ: {fragScore} / {FRAGMENT_MATCH_QUESTIONS.length}
              </h2>
              <p className="text-sm sm:text-base text-[#5C5C50] dark:text-[#B5B2A2] max-w-xl mx-auto">
                {fragScore >= 6
                  ? 'Εξαιρετική μνήμη αρχαίων πηγών — αναγνωρίζεις τη φωνή κάθε σχολής από μία και μόνο φράση!'
                  : 'Κάθε απόσπασμα είναι μια πύλη στο σύστημα ενός στοχαστή. Δοκίμασε ξανά για να κατακτήσεις και τα 8 χωρία.'}
              </p>
              <button
                type="button"
                onClick={handleRestartFragments}
                className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg bg-[#8A5A3B] dark:bg-[#C59B6D] text-[#F4EFE2] dark:text-[#1B1B18] text-sm font-semibold cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Νέος Γύρος
              </button>
            </div>
          )}
        </div>
      )}

      {/* GAME 3: Η ΖΥΓΑΡΙΑ ΤΗΣ ΑΡΕΤΗΣ */}
      {activeTab === 'virtue' && (
        <div className="p-6 sm:p-8 rounded-2xl border border-[#9D9D8C]/55 dark:border-[#6E6E60]/60 bg-[#F4EFE2] dark:bg-[#25241F] space-y-6">
          <div className="flex flex-wrap gap-2">
            {VIRTUE_SLIDERS.map((v, idx) => (
              <button
                key={v.id}
                type="button"
                onClick={() => selectVirtueScenario(idx)}
                className={`px-3.5 py-2 min-h-[40px] rounded-lg border text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                  virtueIdx === idx
                    ? 'border-[#8A5A3B] dark:border-[#C59B6D] bg-[#8A5A3B]/15 dark:bg-[#C59B6D]/20 text-[#2B2A25] dark:text-[#ECE6D4]'
                    : 'border-[#9D9D8C]/45 dark:border-[#6E6E60]/55 bg-[#ECE6D4]/70 dark:bg-[#1B1B18]/60 text-[#5C5C50] dark:text-[#B5B2A2] hover:border-[#8A5A3B]'
                }`}
              >
                {v.virtue}
              </button>
            ))}
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#8A5A3B] dark:text-[#C59B6D]">
              <Scale className="w-4 h-4" />
              <span>Αρετή προς Εύρεση Μεσότητας: {currentVirtue.virtue}</span>
            </div>
            <p className="font-serif-slab text-base sm:text-lg leading-relaxed text-[#2B2A25] dark:text-[#ECE6D4]">
              {currentVirtue.scenario}
            </p>
          </div>

          <div className="p-5 rounded-xl border border-[#9D9D8C]/45 dark:border-[#6E6E60]/50 bg-[#ECE6D4] dark:bg-[#1B1B18] space-y-4">
            <div className="flex items-center justify-between text-xs sm:text-sm font-semibold text-[#5C5C50] dark:text-[#B5B2A2]">
              <span>Έλλειψη: {currentVirtue.deficiency}</span>
              <span className="text-[#8A5A3B] dark:text-[#C59B6D] tabular-nums">
                Θέση: {sliderVal}%
              </span>
              <span>Υπερβολή: {currentVirtue.excess}</span>
            </div>

            <div className="relative pt-1 pb-2">
              {virtueChecked && (
                <div
                  aria-hidden="true"
                  className="h-2.5 rounded-sm bg-[#8A5A3B]/30 dark:bg-[#C59B6D]/35 border border-[#8A5A3B] dark:border-[#C59B6D] mb-2 relative"
                >
                  <div
                    className="absolute top-0 bottom-0 bg-[#8A5A3B] dark:bg-[#C59B6D]"
                    style={{
                      left: `${currentVirtue.targetMin}%`,
                      width: `${currentVirtue.targetMax - currentVirtue.targetMin}%`,
                    }}
                  />
                </div>
              )}
              <input
                type="range"
                min={0}
                max={100}
                value={sliderVal}
                aria-label={`Ζυγαριά αρετής για ${currentVirtue.virtue}`}
                onChange={(e) => {
                  setSliderVal(Number(e.target.value));
                  setVirtueChecked(false);
                }}
                className="w-full accent-[#8A5A3B] dark:accent-[#C59B6D] h-2 cursor-pointer"
              />
            </div>

            <button
              type="button"
              onClick={() => setVirtueChecked(true)}
              className="px-5 py-2.5 min-h-[44px] rounded-lg bg-[#8A5A3B] hover:bg-[#73492E] dark:bg-[#C59B6D] text-[#F4EFE2] dark:text-[#1B1B18] text-sm font-semibold cursor-pointer"
            >
              Έλεγχος Μεσότητας
            </button>
          </div>

          {virtueChecked && (
            <div className="p-5 rounded-xl border border-[#8A5A3B]/55 bg-[#ECE6D4] dark:bg-[#1B1B18] space-y-3">
              {(() => {
                const ev = getVirtueEvaluation();
                return (
                  <>
                    <p className="text-sm font-bold text-[#8A5A3B] dark:text-[#C59B6D]">
                      {ev.label}
                    </p>
                    <p className="text-sm sm:text-base leading-relaxed text-[#2B2A25] dark:text-[#ECE6D4]">
                      {ev.detail}
                    </p>
                    <p className="text-xs text-[#5C5C50] dark:text-[#B5B2A2]">
                      Πηγή: {currentVirtue.citation}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        onSelectPhilosopher(
                          'aristotelis',
                          `Στα Ηθικά Νικομάχεια, πώς βρίσκει ο άνθρωπος στην πράξη τη χρυσή μεσότητα της ${currentVirtue.virtue}ς ανάμεσα σε ${currentVirtue.deficiency} και ${currentVirtue.excess};`,
                        )
                      }
                      className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg bg-[#8A5A3B] dark:bg-[#C59B6D] text-[#F4EFE2] dark:text-[#1B1B18] text-sm font-semibold cursor-pointer"
                    >
                      <MessageSquare className="w-4 h-4" />
                      Συζήτησε τη Μεσότητα με τον Αριστοτέλη
                    </button>
                  </>
                );
              })()}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
