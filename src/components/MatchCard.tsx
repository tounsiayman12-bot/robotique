import { Play, Lock, Swords, X, Crown } from "lucide-react";
import type { Match, Slot } from "@/lib/tournament";
import { cn } from "@/lib/utils";

interface Props {
  match: Match;
  side: "L" | "R" | "C";
  editable: boolean;
  onTeamChange: (slot: Slot, value: string) => void;
  onPlay: () => void;
  justUpdated?: boolean;
}

interface RowProps {
  slot: Slot;
  match: Match;
  editable: boolean;
  onTeamChange: (slot: Slot, value: string) => void;
  justUpdated?: boolean;
}

function TeamRow({ slot, match, editable, onTeamChange, justUpdated }: RowProps) {
  const name = slot === "A" ? match.teamA : match.teamB;
  const score = slot === "A" ? match.scoreA : match.scoreB;
  const isWinner = match.winner === slot;
  const isLoser = match.locked && match.winner && match.winner !== slot;
  const accentClass = slot === "A"
    ? "border-neon-blue/50 bg-neon-blue/15"
    : "border-neon-purple/50 bg-neon-purple/15";

  return (
    <div
      className={cn(
        "relative flex items-center justify-between gap-2 rounded-md border px-2.5 py-1.5 transition-all",
        isWinner && "border-neon-green/70 bg-neon-green/15 text-glow-green animate-winner-in",
        isLoser && "border-neon-red/50 bg-neon-red/10 opacity-70",
        !match.locked && accentClass,
        justUpdated && !match.locked && "animate-winner-in",
      )}
    >
      {isWinner && <Crown className="absolute -left-2 -top-2 h-4 w-4 text-neon-yellow text-glow-blue" />}
      {isLoser && <X className="absolute -left-2 -top-2 h-4 w-4 text-neon-red text-glow-red" strokeWidth={3} />}
      {editable && !match.locked ? (
        <input
          value={name}
          onChange={(e) => onTeamChange(slot, e.target.value)}
          placeholder={`Team ${slot}`}
          className="w-full bg-transparent text-sm font-semibold tracking-wide outline-none placeholder:text-muted-foreground/50"
        />
      ) : (
        <span className={cn(
          "truncate text-sm font-semibold tracking-wide",
          !name && "text-muted-foreground/40 italic",
          isLoser && "line-through decoration-neon-red/80",
        )}>
          {name || "— TBD —"}
        </span>
      )}
      {match.locked && (
        <span className={cn(
          "font-display text-base font-bold tabular-nums",
          isWinner ? "text-neon-green text-glow-green" : "text-neon-red/80",
        )}>
          {score}
        </span>
      )}
    </div>
  );
}

export function MatchCard({ match, editable, onTeamChange, onPlay, justUpdated }: Props) {
  const ready = match.teamA.trim() !== "" && match.teamB.trim() !== "";
  const playable = ready && !match.locked;

  return (
    <div
      className={cn(
        "group relative w-52 rounded-lg border-2 p-2 glass-panel transition-all",
        match.locked
          ? "border-neon-green/60 glow-green"
          : ready
            ? "border-neon-blue/40 hover:border-neon-purple/60 hover:glow-blue"
            : "border-dashed border-neon-purple/30 bg-white/60",
      )}
    >
      <div className="mb-1.5 flex items-center justify-between px-1 text-[10px] uppercase tracking-widest text-muted-foreground">
        <span>{match.id.replace(/_/g, " ")}</span>
        {match.locked ? (
          <span className="flex items-center gap-1 text-neon-green">
            <Lock className="h-2.5 w-2.5" /> Final
          </span>
        ) : ready ? (
          <span className="text-neon-blue">Ready</span>
        ) : (
          <span>Waiting</span>
        )}
      </div>
      <div className="space-y-1">
        <TeamRow slot="A" match={match} editable={editable} onTeamChange={onTeamChange} justUpdated={justUpdated} />
        <div className="flex items-center justify-center">
          <button
            onClick={onPlay}
            disabled={!playable}
            className={cn(
              "flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest transition-all",
              playable
                ? "border-neon-purple/60 bg-neon-purple/10 text-neon-purple hover:bg-neon-purple/25 hover:glow-purple"
                : "border-border/40 text-muted-foreground/50",
            )}
          >
            {match.locked ? <Swords className="h-3 w-3" /> : <Play className="h-3 w-3" />}
            {match.locked ? "Done" : "VS"}
          </button>
        </div>
        <TeamRow slot="B" match={match} editable={editable} onTeamChange={onTeamChange} justUpdated={justUpdated} />
      </div>
    </div>
  );
}
