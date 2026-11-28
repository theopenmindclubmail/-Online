import {
  ArrowLeft,
  CheckCircle2,
  Compass,
  HelpCircle,
  Lock,
  MapPin,
  MessageSquare,
  Navigation,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import {useEffect, useRef, useState} from 'react';
import {CITY_QUEST_ROUTES} from '../../data/experiencesExpanded';
import {PHILOSOPHERS, getPhilosopherBySlug} from '../../data/philosophers';
import {useFocusTrap} from '../../hooks/useFocusTrap';
import {PhilosopherChat, type ChatPromptRequest} from '../PhilosopherChat';

interface UnlockCityModuleProps {
  onSelectPhilosopher: (slug: string, question?: string) => void;
}

function normalizeGreek(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[«»".,;!?:()]/g, '');
}

function haversineMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371000;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return Math.round(2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

export function UnlockCityModule({onSelectPhilosopher}: UnlockCityModuleProps) {
  const [activeRouteId, setActiveRouteId] = useState(CITY_QUEST_ROUTES[0].id);
  const [unlockedStep, setUnlockedStep] = useState(1);
  const [riddleAnswer, setRiddleAnswer] = useState('');
  const [riddleFeedback, setRiddleFeedback] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);

  // GPS Check-in state
  const [gpsStatus, setGpsStatus] = useState<{
    loading: boolean;
    message: string | null;
    verified: boolean;
  }>({loading: false, message: null, verified: false});

  // Embedded AI Clue Drawer state (keeps quest progress intact!)
  const [chatDrawerOpen, setChatDrawerOpen] = useState(false);
  const [drawerPromptRequest, setDrawerPromptRequest] =
    useState<ChatPromptRequest | null>(null);
  const drawerRef = useRef<HTMLDivElement>(null);

  useFocusTrap(chatDrawerOpen, drawerRef, () => setChatDrawerOpen(false));

  const route =
    CITY_QUEST_ROUTES.find((r) => r.id === activeRouteId) ?? CITY_QUEST_ROUTES[0];
  const currentStage =
    route.stages.find((s) => s.step === unlockedStep) ??
    route.stages[route.stages.length - 1];
  const isRouteCompleted = unlockedStep > route.stages.length;
  const stagePhilosopher =
    getPhilosopherBySlug(currentStage.philosopherSlug) ?? PHILOSOPHERS[0];

  useEffect(() => {
    setGpsStatus({loading: false, message: null, verified: false});
    setShowHint(false);
  }, [activeRouteId, unlockedStep]);

  const handleSelectRoute = (routeId: string) => {
    setActiveRouteId(routeId);
    setUnlockedStep(1);
    setRiddleAnswer('');
    setRiddleFeedback(null);
    setChatDrawerOpen(false);
  };

  const handleSolveRiddle = () => {
    const normalized = normalizeGreek(riddleAnswer);
    if (!normalized) return;

    const isMatch = currentStage.acceptedKeywords.some((kw) =>
      normalized.includes(normalizeGreek(kw)),
    );

    if (isMatch) {
      setRiddleFeedback(currentStage.unlockMessage);
      setRiddleAnswer('');
      setUnlockedStep((prev) => prev + 1);
      setChatDrawerOpen(false);
    } else {
      setRiddleFeedback(
        'Η λέξη-κλειδί δεν ταίριαξε ακόμη. Άνοιξε το AI Chat με τον φιλόσοφο ή δες την υπόδειξη.',
      );
    }
  };

  const handleGpsCheckIn = () => {
    if (!('geolocation' in navigator)) {
      setGpsStatus({
        loading: false,
        verified: false,
        message:
          'Ο browser δεν υποστηρίζει γεωεντοπισμό — λύσε τον γρίφο χειροκίνητα παρακάτω.',
      });
      return;
    }

    setGpsStatus({loading: true, message: null, verified: false});
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const dist = haversineMeters(
          pos.coords.latitude,
          pos.coords.longitude,
          currentStage.lat,
          currentStage.lng,
        );
        if (dist <= 350) {
          setGpsStatus({
            loading: false,
            verified: true,
            message: `Επιβεβαιωμένη άφιξη (${dist} μ. από το μνημείο)! Μπορείς να ξεκλειδώσεις τον γρίφο.`,
          });
        } else {
          const km = (dist / 1000).toFixed(1);
          setGpsStatus({
            loading: false,
            verified: false,
            message: `Απέχεις ${dist < 1000 ? `${dist} μ.` : `${km} χλμ.`} από το σημείο. Μπορείς να παίξεις κανονικά από απόσταση λύνοντας τον γρίφο!`,
          });
        }
      },
      () => {
        setGpsStatus({
          loading: false,
          verified: false,
          message:
            'Δεν δόθηκε πρόσβαση στην τοποθεσία. Συνέχισε κανονικά με τη λύση του γρίφου!',
        });
      },
      {enableHighAccuracy: true, timeout: 7000},
    );
  };

  const handleOpenEmbeddedAi = () => {
    setChatDrawerOpen(true);
    setDrawerPromptRequest({
      question: currentStage.aiPromptHint,
      nonce: Date.now(),
    });
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <p className="text-xs font-serif-slab font-semibold text-[#8A5A3B] dark:text-[#C59B6D]">
          Αστική Αποστολή Γρίφων & Γεωεντοπισμού · Εμπνευσμένο από Pithia Games
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#2B2A25] dark:text-[#ECE6D4]">
          Κυνήγι Θησαυρού — Unlock the City
        </h1>
      </div>

      {/* Route Selector */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {CITY_QUEST_ROUTES.map((r) => {
          const isActive = r.id === route.id;
          return (
            <button
              key={r.id}
              type="button"
              onClick={() => handleSelectRoute(r.id)}
              className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[#8A5A3B] text-[#F4EFE2] border-[#8A5A3B] dark:bg-[#C59B6D] dark:text-[#1B1B18]'
                  : 'bg-[#F4EFE2] dark:bg-[#25241F] border-[#9D9D8C]/50 dark:border-[#6E6E60]/55 text-[#2B2A25] dark:text-[#ECE6D4] hover:border-[#8A5A3B]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs font-semibold opacity-85">
                <span>{r.city}</span>
                <span>{r.duration}</span>
              </div>
              <p className="font-display text-base sm:text-lg font-bold mt-1 leading-snug">
                {r.title}
              </p>
            </button>
          );
        })}
      </div>

      {/* Main Quest Workspace */}
      <div className="p-5 sm:p-8 rounded-2xl border border-[#9D9D8C]/55 dark:border-[#6E6E60]/60 bg-[#F4EFE2] dark:bg-[#25241F] space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <p className="text-xs font-semibold text-[#8A5A3B] dark:text-[#C59B6D]">
              {route.city} · {route.duration} · Επίπεδο: {route.difficulty}
            </p>
            <p className="text-sm sm:text-base text-[#2B2A25] dark:text-[#ECE6D4] leading-relaxed">
              {route.description}
            </p>
          </div>

          <span className="px-3 py-1.5 rounded-lg border border-[#9D9D8C]/45 dark:border-[#6E6E60]/55 bg-[#ECE6D4] dark:bg-[#1B1B18] text-xs font-semibold tabular-nums text-[#2B2A25] dark:text-[#ECE6D4]">
            Πρόοδος: {Math.min(unlockedStep - 1, route.stages.length)} / {route.stages.length}
          </span>
        </div>

        {/* Stylized SVG Route Map */}
        <div className="p-4 sm:p-5 rounded-xl border border-[#9D9D8C]/45 dark:border-[#6E6E60]/50 bg-[#ECE6D4] dark:bg-[#1B1B18] space-y-3">
          <div className="flex items-center justify-between text-xs text-[#5C5C50] dark:text-[#B5B2A2]">
            <span className="font-semibold text-[#8A5A3B] dark:text-[#C59B6D] inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" />
              Χάρτης Σταθμών Διαδρομής
            </span>
            <span>{currentStage.coordinatesLabel}</span>
          </div>

          <svg
            viewBox="0 0 680 120"
            role="img"
            aria-label={`Χάρτης διαδρομής ${route.title}`}
            className="w-full h-auto"
          >
            {/* Route curve */}
            <path
              d="M 55 62 Q 190 22, 260 62 T 465 62 T 625 62"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeDasharray="6 6"
              className="text-[#9D9D8C] dark:text-[#6E6E60]"
            />

            {route.stages.map((st, idx) => {
              const count = route.stages.length;
              const x = count === 3 ? 90 + idx * 250 : 65 + idx * 183;
              const y = idx % 2 === 0 ? 60 : 50;
              const isDone = unlockedStep > st.step;
              const isCurr = unlockedStep === st.step;

              return (
                <g key={st.step}>
                  <circle
                    cx={x}
                    cy={y}
                    r={isCurr ? 17 : 14}
                    className={
                      isDone
                        ? 'fill-[#8A5A3B] dark:fill-[#C59B6D]'
                        : isCurr
                          ? 'fill-[#2B2A25] dark:fill-[#ECE6D4]'
                          : 'fill-[#F4EFE2] dark:fill-[#25241F] stroke-[#9D9D8C] dark:stroke-[#6E6E60]'
                    }
                    strokeWidth="2"
                  />
                  <text
                    x={x}
                    y={y + 4}
                    textAnchor="middle"
                    className={`text-[11px] font-bold ${
                      isDone || isCurr
                        ? 'fill-[#F4EFE2] dark:fill-[#1B1B18]'
                        : 'fill-[#5C5C50] dark:fill-[#B5B2A2]'
                    }`}
                  >
                    {isDone ? '✓' : st.step}
                  </text>
                  <text
                    x={x}
                    y={y + 34}
                    textAnchor="middle"
                    className="text-[10px] font-semibold fill-[#2B2A25] dark:fill-[#ECE6D4]"
                  >
                    {st.landmark.split('·')[0].trim().slice(0, 22)}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Stage Progress Cards */}
        <div
          className={`grid grid-cols-1 gap-3 ${
            route.stages.length === 4 ? 'sm:grid-cols-2 lg:grid-cols-4' : 'sm:grid-cols-3'
          }`}
        >
          {route.stages.map((st) => {
            const done = unlockedStep > st.step;
            const current = unlockedStep === st.step;
            return (
              <div
                key={st.step}
                className={`p-3.5 rounded-xl border text-xs ${
                  done
                    ? 'border-[#8A5A3B] bg-[#8A5A3B]/10 text-[#2B2A25] dark:text-[#ECE6D4]'
                    : current
                      ? 'border-[#2B2A25] dark:border-[#ECE6D4] bg-[#ECE6D4] dark:bg-[#1B1B18] font-semibold'
                      : 'border-[#9D9D8C]/40 text-[#5C5C50] dark:text-[#B5B2A2] opacity-70'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  {done ? (
                    <CheckCircle2 className="w-4 h-4 text-[#8A5A3B] dark:text-[#C59B6D]" />
                  ) : current ? (
                    <Compass className="w-4 h-4 text-[#8A5A3B] dark:text-[#C59B6D]" />
                  ) : (
                    <Lock className="w-3.5 h-3.5" />
                  )}
                  <span>Στάση {st.step}</span>
                </div>
                <p className="mt-1 line-clamp-2">{st.landmark}</p>
              </div>
            );
          })}
        </div>

        {/* Active Station Card or Victory Card */}
        {!isRouteCompleted ? (
          <div className="p-5 sm:p-6 rounded-xl border border-[#9D9D8C]/50 dark:border-[#6E6E60]/55 bg-[#ECE6D4] dark:bg-[#1B1B18] space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#8A5A3B] dark:text-[#C59B6D]">
                  Στάση {currentStage.step} · {currentStage.landmark}
                </p>
                <p className="text-[11px] text-[#5C5C50] dark:text-[#B5B2A2] mt-0.5">
                  {currentStage.coordinatesLabel}
                </p>
              </div>

              {!route.isPlayAnywhere && (
                <button
                  type="button"
                  onClick={handleGpsCheckIn}
                  disabled={gpsStatus.loading}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg border border-[#8A5A3B]/55 dark:border-[#C59B6D]/60 bg-[#F4EFE2] dark:bg-[#25241F] hover:border-[#8A5A3B] text-xs font-semibold text-[#2B2A25] dark:text-[#ECE6D4] cursor-pointer"
                >
                  <Navigation className="w-3.5 h-3.5 text-[#8A5A3B] dark:text-[#C59B6D]" />
                  {gpsStatus.loading ? 'Έλεγχος GPS...' : 'Επιβεβαίωση Θέσης GPS'}
                </button>
              )}
            </div>

            {gpsStatus.message && (
              <div
                className={`p-3 rounded-lg border text-xs sm:text-sm ${
                  gpsStatus.verified
                    ? 'border-[#8A5A3B] bg-[#8A5A3B]/12 text-[#2B2A25] dark:text-[#ECE6D4]'
                    : 'border-[#9D9D8C]/50 bg-[#F4EFE2] dark:bg-[#25241F] text-[#5C5C50] dark:text-[#B5B2A2]'
                }`}
              >
                {gpsStatus.message}
              </div>
            )}

            <p className="font-serif-slab text-base sm:text-lg leading-relaxed text-[#2B2A25] dark:text-[#ECE6D4]">
              {currentStage.riddle}
            </p>

            {/* Primary AI Clue Integration */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleOpenEmbeddedAi}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg border border-[#8A5A3B] dark:border-[#C59B6D] bg-[#8A5A3B]/12 dark:bg-[#C59B6D]/18 hover:bg-[#8A5A3B]/20 text-xs sm:text-sm font-semibold text-[#8A5A3B] dark:text-[#C59B6D] cursor-pointer"
              >
                <MessageSquare className="w-4 h-4" />
                Άνοιξε AI Chat με τον {currentStage.philosopherName} για το Κλειδί
              </button>

              <button
                type="button"
                onClick={() => setShowHint((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[44px] rounded-lg border border-[#9D9D8C]/55 text-xs font-medium text-[#5C5C50] dark:text-[#B5B2A2] cursor-pointer"
              >
                <HelpCircle className="w-4 h-4" />
                {showHint ? 'Απόκρυψη Υπόδειξης' : 'Εμφάνιση Υπόδειξης'}
              </button>
            </div>

            {showHint && (
              <p className="text-xs sm:text-sm font-medium text-[#8A5A3B] dark:text-[#C59B6D] bg-[#F4EFE2] dark:bg-[#25241F] px-4 py-2.5 rounded-lg border border-[#9D9D8C]/40">
                Υπόδειξη: {currentStage.hint}
              </p>
            )}

            {/* Keyword Entry Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSolveRiddle();
              }}
              className="flex flex-col sm:flex-row gap-2.5"
            >
              <input
                type="text"
                value={riddleAnswer}
                onChange={(e) => setRiddleAnswer(e.target.value)}
                placeholder="Γράψε τη λέξη-κλειδί που ανακάλυψες..."
                className="flex-1 px-4 py-2.5 min-h-[44px] rounded-xl border border-[#9D9D8C] dark:border-[#6E6E60] bg-[#F4EFE2] dark:bg-[#25241F] text-base text-[#2B2A25] dark:text-[#ECE6D4]"
              />
              <button
                type="submit"
                className="px-5 py-2.5 min-h-[44px] rounded-xl bg-[#8A5A3B] hover:bg-[#73492E] dark:bg-[#C59B6D] text-[#F4EFE2] dark:text-[#1B1B18] font-semibold text-sm cursor-pointer"
              >
                Ξεκλείδωσε Στάση
              </button>
            </form>
          </div>
        ) : (
          <div className="p-6 rounded-xl border border-[#8A5A3B] bg-[#8A5A3B]/10 text-center space-y-4">
            <Sparkles className="w-8 h-8 mx-auto text-[#8A5A3B] dark:text-[#C59B6D]" />
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#2B2A25] dark:text-[#ECE6D4]">
              Ολοκλήρωσες τη Διαδρομή!
            </h3>
            <p className="text-sm sm:text-base text-[#5C5C50] dark:text-[#B5B2A2] max-w-xl mx-auto">
              Όλα τα μνημεία της αποστολής «{route.title}» ξεκλειδώθηκαν. Δοκίμασε την επόμενη πόλη ή εμβάθυνε στο πλήρες αρχείο.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setUnlockedStep(1);
                  setRiddleFeedback(null);
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg bg-[#8A5A3B] dark:bg-[#C59B6D] text-[#F4EFE2] dark:text-[#1B1B18] text-sm font-semibold cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Επανεκκίνηση Διαδρομής
              </button>
              <button
                type="button"
                onClick={() => onSelectPhilosopher(currentStage.philosopherSlug)}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg border border-[#9D9D8C] dark:border-[#6E6E60] text-sm font-medium text-[#2B2A25] dark:text-[#ECE6D4] cursor-pointer"
              >
                Προφίλ {currentStage.philosopherName}
              </button>
            </div>
          </div>
        )}

        {riddleFeedback && (
          <p className="text-sm font-semibold text-[#8A5A3B] dark:text-[#C59B6D]">
            {riddleFeedback}
          </p>
        )}
      </div>

      {/* Embedded AI Clue Drawer (Preserves quest state without leaving route) */}
      {chatDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-end bg-[#2B2A25]/60 dark:bg-[#1B1B18]/80 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={`AI Διάλογος Αποστολής με ${stagePhilosopher.name}`}
          onClick={() => setChatDrawerOpen(false)}
        >
          <div
            ref={drawerRef}
            tabIndex={-1}
            className="w-full max-w-xl h-full bg-[#ECE6D4] dark:bg-[#1B1B18] border-l border-[#9D9D8C] dark:border-[#6E6E60] p-4 sm:p-5 flex flex-col gap-3 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#9D9D8C]/40 dark:border-[#6E6E60]/45">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8A5A3B] dark:text-[#C59B6D]">
                  Αποστολή: {currentStage.landmark}
                </p>
                <p className="text-xs text-[#5C5C50] dark:text-[#B5B2A2]">
                  Βρες τη λέξη-κλειδί από την απάντηση του {stagePhilosopher.name}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setChatDrawerOpen(false)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-lg border border-[#9D9D8C] dark:border-[#6E6E60] text-xs font-semibold text-[#2B2A25] dark:text-[#ECE6D4] cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Επιστροφή στον Γρίφο
                <X className="w-3.5 h-3.5 ml-1" />
              </button>
            </div>

            <div className="flex-1 min-h-0 flex flex-col [&>div]:h-full [&>div]:lg:h-full [&>div]:lg:static">
              <PhilosopherChat
                philosopher={stagePhilosopher}
                promptRequest={drawerPromptRequest}
                onClearPromptRequest={() => setDrawerPromptRequest(null)}
                variant="desktop-panel"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
