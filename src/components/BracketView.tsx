import { Trophy } from "lucide-react";
import type { Match, Slot } from "@/lib/tournament";
import { MatchCard } from "./MatchCard";
import { roundLabel } from "@/lib/tournament";

interface Props {
  matches: Match[];
  onTeamChange: (matchId: string, slot: Slot, value: string) => void;
  onPlay: (matchId: string) => void;
  recentlyUpdated: Set<string>;
}

interface BracketColumnProps {
  label: string;
  items: Match[];
  gapClass: string;
  editable?: boolean;
  onTeamChange: (matchId: string, slot: Slot, value: string) => void;
  onPlay: (matchId: string) => void;
  recentlyUpdated: Set<string>;
}

function BracketColumn({
  label,
  items,
  gapClass,
  editable = false,
  onTeamChange,
  onPlay,
  recentlyUpdated,
}: BracketColumnProps) {
  return (
    <div className="flex flex-col items-center">
      <div className="mb-3 text-[10px] font-bold uppercase tracking-[0.25em] text-neon-blue/80 text-glow-blue">
        {label}
      </div>
      <div className={`flex flex-col justify-around ${gapClass} flex-1`}>
        {items.map((m) => (
          <MatchCard
            key={m.id}
            match={m}
            side={m.side}
            editable={editable}
            onTeamChange={(slot, v) => onTeamChange(m.id, slot, v)}
            onPlay={() => onPlay(m.id)}
            justUpdated={recentlyUpdated.has(m.id)}
          />
        ))}
      </div>
    </div>
  );
}

export function BracketView({ matches, onTeamChange, onPlay, recentlyUpdated }: Props) {
  const get = (id: string) => matches.find((m) => m.id === id)!;
  const byRoundSide = (round: number, side: "L" | "R") =>
    matches.filter((m) => m.round === round && m.side === side);

  const final = get("FINAL");
  const champion = final.locked
    ? final.winner === "A" ? final.teamA : final.teamB
    : null;

  return (
    <div className="mx-auto max-w-[1600px] px-4 py-8">
      {champion && (
        <div className="mb-8 flex animate-winner-in justify-center">
          <div className="flex items-center gap-4 rounded-xl border-2 border-neon-yellow/70 glass-panel px-8 py-4 glow-green animate-pulse-glow">
            <Trophy className="h-10 w-10 text-neon-yellow" />
            <div>
              <div className="text-xs uppercase tracking-[0.3em] text-neon-yellow">Champion</div>
              <div className="font-display text-3xl font-bold text-neon-green text-glow-green">
                {champion}
              </div>
            </div>
            <Trophy className="h-10 w-10 text-neon-yellow" />
          </div>
        </div>
      )}

      <div className="flex items-stretch justify-between gap-3 overflow-x-auto pb-4">
        <BracketColumn
          label="Round of 16"
          items={byRoundSide(0, "L")}
          gapClass="gap-3"
          editable
          onTeamChange={onTeamChange}
          onPlay={onPlay}
          recentlyUpdated={recentlyUpdated}
        />
        <BracketColumn
          label="Quarterfinal"
          items={byRoundSide(1, "L")}
          gapClass="gap-20"
          onTeamChange={onTeamChange}
          onPlay={onPlay}
          recentlyUpdated={recentlyUpdated}
        />
        <BracketColumn
          label="Semifinal"
          items={byRoundSide(2, "L")}
          gapClass="gap-3"
          onTeamChange={onTeamChange}
          onPlay={onPlay}
          recentlyUpdated={recentlyUpdated}
        />

        <div className="flex flex-col items-center justify-center">
          <div className="mb-3 text-[10px] font-bold uppercase tracking-[0.25em] text-neon-yellow text-glow-green">
            Grand Finale
          </div>
          <div className="relative">
            <div className="absolute -inset-3 rounded-xl border-2 border-neon-yellow/40 animate-pulse-glow" />
            <MatchCard
              match={final}
              side="C"
              editable={false}
              onTeamChange={(slot, v) => onTeamChange(final.id, slot, v)}
              onPlay={() => onPlay(final.id)}
              justUpdated={recentlyUpdated.has(final.id)}
            />
          </div>
        </div>

        <BracketColumn
          label="Semifinal"
          items={byRoundSide(2, "R")}
          gapClass="gap-3"
          onTeamChange={onTeamChange}
          onPlay={onPlay}
          recentlyUpdated={recentlyUpdated}
        />
        <BracketColumn
          label="Quarterfinal"
          items={byRoundSide(1, "R")}
          gapClass="gap-20"
          onTeamChange={onTeamChange}
          onPlay={onPlay}
          recentlyUpdated={recentlyUpdated}
        />
        <BracketColumn
          label="Round of 16"
          items={byRoundSide(0, "R")}
          gapClass="gap-3"
          editable
          onTeamChange={onTeamChange}
          onPlay={onPlay}
          recentlyUpdated={recentlyUpdated}
        />
      </div>

      <div className="mt-8 grid grid-cols-2 gap-4 text-xs text-muted-foreground md:grid-cols-4">
        {[0, 1, 2, 3].map((r) => {
          const ms = matches.filter((m) => m.round === r);
          const done = ms.filter((m) => m.locked).length;
          return (
            <div key={r} className="rounded-lg border-2 border-white/50 glass-panel p-3 transition-transform hover:scale-[1.02]">
              <div className="text-[10px] uppercase tracking-widest text-neon-blue">{roundLabel(r)}</div>
              <div className="mt-1 font-display text-lg font-bold text-foreground">
                {done} / {ms.length}
              </div>
              <div className="mt-2 h-1 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full bg-linear-to-r from-neon-blue to-neon-purple transition-all duration-500"
                  style={{ width: `${(done / ms.length) * 100}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
