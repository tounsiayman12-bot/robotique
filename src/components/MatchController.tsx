import { startTransition, useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, Pause, Play, Plus, Minus, RotateCcw, Save, Zap, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Match, Slot } from "@/lib/tournament";
import { MatchCountdown, type CountdownStep } from "@/components/MatchCountdown";
import { MatchTeamPanel } from "@/components/MatchTeamPanel";

interface Props {
  match: Match;
  onBack: () => void;
  onSave: (scoreA: number, scoreB: number) => void;
}

const INITIAL_SECONDS = 150; // 2:30

const COUNTDOWN_MS: Record<CountdownStep, number> = {
  "3": 1000,
  "2": 1000,
  "1": 1000,
  go: 900,
};

const COUNTDOWN_BEEP: Record<CountdownStep, number> = {
  "3": 440,
  "2": 520,
  "1": 620,
  go: 880,
};

const NEXT_COUNTDOWN: Record<CountdownStep, CountdownStep | null> = {
  "3": "2",
  "2": "1",
  "1": "go",
  go: null,
};

function beep(freq: number) {
  try {
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "square";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.2);
    void ctx.close();
  } catch {
    /* ignore audio errors */
  }
}

export function MatchController({ match, onBack, onSave }: Props) {
  const [scoreA, setScoreA] = useState(match.scoreA);
  const [scoreB, setScoreB] = useState(match.scoreB);
  const [seconds, setSeconds] = useState(INITIAL_SECONDS);
  const [running, setRunning] = useState(false);
  const [countdownStep, setCountdownStep] = useState<CountdownStep | null>(null);
  const [flashA, setFlashA] = useState(false);
  const [flashB, setFlashB] = useState(false);
  const countdownDoneRef = useRef(false);

  useEffect(() => {
    if (!running) return;

    const id = window.setInterval(() => {
      setSeconds((s) => {
        if (s <= 1) {
          setRunning(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);

    return () => window.clearInterval(id);
  }, [running]);

  useEffect(() => {
    if (!countdownStep) return;

    beep(COUNTDOWN_BEEP[countdownStep]);
    const id = window.setTimeout(() => {
      const next = NEXT_COUNTDOWN[countdownStep];
      if (next === null) {
        if (countdownDoneRef.current) return;
        countdownDoneRef.current = true;
        startTransition(() => {
          setCountdownStep(null);
          setRunning(true);
        });
      } else {
        setCountdownStep(next);
      }
    }, COUNTDOWN_MS[countdownStep]);

    return () => window.clearTimeout(id);
  }, [countdownStep]);

  const bump = useCallback((slot: Slot, delta: number) => {
    if (slot === "A") {
      setScoreA((s) => Math.max(0, s + delta));
      if (delta > 0) {
        setFlashA(true);
        beep(660);
        window.setTimeout(() => setFlashA(false), 500);
      }
    } else {
      setScoreB((s) => Math.max(0, s + delta));
      if (delta > 0) {
        setFlashB(true);
        beep(880);
        window.setTimeout(() => setFlashB(false), 500);
      }
    }
  }, []);

  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");
  const timerCritical = seconds <= 10 && seconds > 0;
  const matchOver = seconds === 0;
  const canSave = scoreA !== scoreB;
  const winnerSlot: Slot | null = matchOver && scoreA !== scoreB ? (scoreA > scoreB ? "A" : "B") : null;
  const inCountdown = countdownStep !== null;

  const handleStart = () => {
    if (matchOver || running || inCountdown) return;
    countdownDoneRef.current = false;
    setCountdownStep("3");
  };

  const handleReset = () => {
    countdownDoneRef.current = false;
    setCountdownStep(null);
    setRunning(false);
    setSeconds(INITIAL_SECONDS);
  };

  const handleSave = () => {
    if (!canSave) return;
    setRunning(false);
    setCountdownStep(null);
    onSave(scoreA, scoreB);
  };

  return (
    <>
      {countdownStep && <MatchCountdown step={countdownStep} />}
      <div
        className={cn(
          "mx-auto max-w-7xl px-4 py-6 animate-winner-in",
          inCountdown && "pointer-events-none",
        )}
      >
        <button
          type="button"
          onClick={onBack}
          className="mb-4 flex items-center gap-2 rounded-lg border-2 border-white/50 glass-panel px-4 py-2 text-sm font-semibold uppercase tracking-widest text-muted-foreground transition-all hover:border-neon-blue/60 hover:text-neon-blue"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Bracket
        </button>

        <div className="mb-6 flex flex-col items-center gap-2 rounded-xl border-2 border-neon-purple/40 glass-panel py-4 shadow-lg">
          <div className="text-xs uppercase tracking-[0.3em] text-neon-purple text-glow-purple">
            {match.id.replace(/_/g, " ")} · Live Arena
          </div>
          <div
            className={cn(
              "font-display text-7xl font-black tabular-nums md:text-8xl",
              timerCritical
                ? "text-neon-red text-glow-red animate-pulse"
                : matchOver
                  ? "text-neon-yellow"
                  : "text-foreground text-glow-blue",
            )}
          >
            {mm}:{ss}
          </div>
          <div className="mt-2 flex gap-3">
            <button
              type="button"
              onClick={() => (running ? setRunning(false) : handleStart())}
              disabled={matchOver || inCountdown}
              className={cn(
                "flex items-center gap-2 rounded-lg border-2 px-5 py-2 font-display font-bold uppercase tracking-widest transition-all",
                running
                  ? "border-neon-yellow/60 text-neon-yellow hover:glow-green"
                  : "border-neon-green/60 text-neon-green hover:glow-green",
                (matchOver || inCountdown) && "opacity-40 cursor-not-allowed",
              )}
            >
              {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {running ? "Pause" : "Start"}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="flex items-center gap-2 rounded-lg border-2 border-border px-5 py-2 font-display font-bold uppercase tracking-widest text-muted-foreground transition-all hover:border-neon-blue/60 hover:text-neon-blue"
            >
              <RotateCcw className="h-4 w-4" /> Reset
            </button>
          </div>
        </div>

        <div className="flex flex-col items-stretch gap-4 md:flex-row">
          <MatchTeamPanel
            slot="A"
            name={match.teamA}
            score={scoreA}
            flash={flashA}
            color="blue"
            isWinner={winnerSlot === "A"}
            isLoser={winnerSlot === "B"}
            matchOver={matchOver}
            onBump={bump}
          />
          <div className="flex items-center justify-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-neon-yellow/70 bg-white/80 font-display text-2xl font-black text-neon-yellow shadow-lg backdrop-blur-sm">
              {matchOver ? <Trophy className="h-8 w-8" /> : "VS"}
            </div>
          </div>
          <MatchTeamPanel
            slot="B"
            name={match.teamB}
            score={scoreB}
            flash={flashB}
            color="purple"
            isWinner={winnerSlot === "B"}
            isLoser={winnerSlot === "A"}
            matchOver={matchOver}
            onBump={bump}
          />
        </div>

        <div className="mt-8 flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={handleSave}
            disabled={!canSave}
            className={cn(
              "group relative flex items-center gap-3 rounded-xl border-2 px-10 py-4 font-display text-lg font-black uppercase tracking-[0.2em] transition-all",
              canSave
                ? "border-neon-green bg-neon-green/25 text-neon-green glow-green hover:scale-105"
                : "border-white/40 bg-white/40 text-muted-foreground/50 cursor-not-allowed",
            )}
          >
            <Save className="h-5 w-5" />
            Enregistrer le Résultat
            {canSave && <Zap className="h-5 w-5 animate-pulse" />}
          </button>
          {scoreA === scoreB && (
            <p className="text-xs uppercase tracking-widest text-neon-red text-glow-red">
              ⚠ Égalité interdite — ajustez les scores pour désigner un gagnant
            </p>
          )}
        </div>
      </div>
    </>
  );
}
