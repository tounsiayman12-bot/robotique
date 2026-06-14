import { useState, useCallback } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/Header";
import { BracketView } from "@/components/BracketView";
import { MatchController } from "@/components/MatchController";
import { buildInitialBracket, type Match, type Slot } from "@/lib/tournament";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Intelligent Inventor 2026 · Tournament Control" },
      { name: "description", content: "Live tournament bracket & match controller for Intelligent Inventor 2026." },
    ],
  }),
  component: Index,
});

function Index() {
  const [matches, setMatches] = useState<Match[]>(() => buildInitialBracket());
  const [activeMatchId, setActiveMatchId] = useState<string | null>(null);
  const [recentlyUpdated, setRecentlyUpdated] = useState<Set<string>>(new Set());

  const updateTeam = useCallback((matchId: string, slot: Slot, value: string) => {
    setMatches((prev) =>
      prev.map((m) =>
        m.id === matchId
          ? { ...m, [slot === "A" ? "teamA" : "teamB"]: value }
          : m,
      ),
    );
  }, []);

  const saveResult = useCallback((matchId: string, scoreA: number, scoreB: number) => {
    setMatches((prev) => {
      const m = prev.find((x) => x.id === matchId);
      if (!m) return prev;
      const winner: Slot = scoreA > scoreB ? "A" : "B";
      const winnerName = winner === "A" ? m.teamA : m.teamB;
      const updated = prev.map((x) =>
        x.id === matchId
          ? { ...x, scoreA, scoreB, winner, locked: true }
          : x,
      );
      if (m.nextMatchId && m.nextSlot) {
        const idx = updated.findIndex((x) => x.id === m.nextMatchId);
        if (idx !== -1) {
          updated[idx] = {
            ...updated[idx],
            [m.nextSlot === "A" ? "teamA" : "teamB"]: winnerName,
          };
        }
      }
      return updated;
    });
    const toFlash = new Set<string>([matchId]);
    const m = matches.find((x) => x.id === matchId);
    if (m?.nextMatchId) toFlash.add(m.nextMatchId);
    setRecentlyUpdated(toFlash);
    setTimeout(() => setRecentlyUpdated(new Set()), 1500);
    setActiveMatchId(null);
  }, [matches]);

  const activeMatch = matches.find((m) => m.id === activeMatchId);

  return (
    <div className="min-h-screen">
      <Header />
      {activeMatch ? (
        <MatchController
          key={activeMatch.id}
          match={activeMatch}
          onBack={() => setActiveMatchId(null)}
          onSave={(a, b) => saveResult(activeMatch.id, a, b)}
        />
      ) : (
        <BracketView
          matches={matches}
          onTeamChange={updateTeam}
          onPlay={(id) => setActiveMatchId(id)}
          recentlyUpdated={recentlyUpdated}
        />
      )}
    </div>
  );
}
