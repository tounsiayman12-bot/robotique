import { Bot, Crown, Minus, Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Slot } from "@/lib/tournament";

interface Props {
  slot: Slot;
  name: string;
  score: number;
  flash: boolean;
  color: "blue" | "purple";
  isWinner: boolean;
  isLoser: boolean;
  matchOver: boolean;
  onBump: (slot: Slot, delta: number) => void;
}

export function MatchTeamPanel({
  slot,
  name,
  score,
  flash,
  color,
  isWinner,
  isLoser,
  matchOver,
  onBump,
}: Props) {
  const colorMap = {
    blue: {
      text: "text-neon-blue",
      glow: "text-glow-blue",
      border: "border-neon-blue/60",
      bg: "bg-neon-blue/20",
      hoverGlow: "hover:glow-blue",
    },
    purple: {
      text: "text-neon-purple",
      glow: "text-glow-purple",
      border: "border-neon-purple/60",
      bg: "bg-neon-purple/20",
      hoverGlow: "hover:glow-purple",
    },
  }[color];

  return (
    <div
      className={cn(
        "glass-panel relative flex flex-1 flex-col items-center justify-between overflow-hidden rounded-2xl border-2 p-8 transition-all",
        colorMap.border,
        colorMap.bg,
        flash && "animate-flash",
        isWinner && "border-neon-green glow-green animate-level-up",
        isLoser && "border-neon-red/70 opacity-80",
      )}
    >
      {isWinner && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-start justify-center pt-2">
          <div className="flex items-center gap-2 rounded-full border-2 border-neon-yellow bg-neon-yellow/15 px-5 py-1.5 text-neon-yellow text-glow-green animate-winner-in">
            <Crown className="h-5 w-5" />
            <span className="font-display text-sm font-black uppercase tracking-[0.3em]">
              Level Up · Winner
            </span>
            <Crown className="h-5 w-5" />
          </div>
        </div>
      )}
      {isLoser && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
          <X className="h-56 w-56 text-neon-red text-glow-red animate-cross-slam" strokeWidth={4} />
        </div>
      )}
      <div className="flex flex-col items-center gap-3">
        <div className={cn("flex items-center gap-2 text-xs uppercase tracking-[0.3em]", colorMap.text)}>
          <Bot className="h-4 w-4" /> Robot {slot}
        </div>
        <div
          className={cn(
            "font-display text-3xl font-bold tracking-wide text-center md:text-4xl",
            colorMap.text,
            colorMap.glow,
            isWinner && "text-neon-green text-glow-green",
          )}
        >
          {name}
        </div>
      </div>

      <div
        className={cn(
          "my-8 font-display text-[8rem] font-black leading-none tabular-nums md:text-[10rem]",
          colorMap.text,
          colorMap.glow,
          flash && "animate-score-pop",
          isWinner && "text-neon-green text-glow-green",
          isLoser && "text-neon-red/70",
        )}
      >
        {String(score).padStart(2, "0")}
      </div>

      <div className="flex gap-4">
        <button
          type="button"
          onClick={() => onBump(slot, -1)}
          disabled={matchOver}
          className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-neon-red/60 bg-white/90 text-neon-red transition-all hover:glow-red hover:scale-110 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <Minus className="h-6 w-6" />
        </button>
        <button
          type="button"
          onClick={() => onBump(slot, 1)}
          disabled={matchOver}
          className={cn(
            "flex h-14 w-14 items-center justify-center rounded-full border-2 bg-white/90 transition-all hover:scale-110 disabled:opacity-40 disabled:cursor-not-allowed",
            colorMap.border,
            colorMap.text,
            colorMap.hoverGlow,
          )}
        >
          <Plus className="h-6 w-6" />
        </button>
      </div>
    </div>
  );
}
