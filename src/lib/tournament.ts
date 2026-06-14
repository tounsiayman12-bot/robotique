export type Side = "L" | "R" | "C";
export type Slot = "A" | "B";

export interface Match {
  id: string;
  round: number; // 0=R16, 1=QF, 2=SF, 3=Final
  side: Side;
  teamA: string;
  teamB: string;
  scoreA: number;
  scoreB: number;
  winner: Slot | null;
  locked: boolean;
  nextMatchId: string | null;
  nextSlot: Slot | null;
}

const placeholderTeam = (n: number) => `Team ${n}`;

export function buildInitialBracket(): Match[] {
  const matches: Match[] = [];

  // R16 LEFT: L0..L3 -> feed QF L0,L1
  // R16 RIGHT: R0..R3 -> feed QF R0,R1
  // QF LEFT: QL0,QL1 -> SF L
  // QF RIGHT: QR0,QR1 -> SF R
  // SF: SL, SR -> Final
  // Final: F

  const defs: Array<Omit<Match, "scoreA" | "scoreB" | "winner" | "locked">> = [];

  // R16 Left (4 matches: L_R16_0..3)
  for (let i = 0; i < 4; i++) {
    defs.push({
      id: `L_R16_${i}`,
      round: 0,
      side: "L",
      teamA: placeholderTeam(i * 2 + 1),
      teamB: placeholderTeam(i * 2 + 2),
      nextMatchId: `L_QF_${Math.floor(i / 2)}`,
      nextSlot: i % 2 === 0 ? "A" : "B",
    });
  }
  // R16 Right (4 matches)
  for (let i = 0; i < 4; i++) {
    defs.push({
      id: `R_R16_${i}`,
      round: 0,
      side: "R",
      teamA: placeholderTeam(8 + i * 2 + 1),
      teamB: placeholderTeam(8 + i * 2 + 2),
      nextMatchId: `R_QF_${Math.floor(i / 2)}`,
      nextSlot: i % 2 === 0 ? "A" : "B",
    });
  }
  // QF Left
  for (let i = 0; i < 2; i++) {
    defs.push({
      id: `L_QF_${i}`,
      round: 1,
      side: "L",
      teamA: "",
      teamB: "",
      nextMatchId: `L_SF_0`,
      nextSlot: i === 0 ? "A" : "B",
    });
  }
  // QF Right
  for (let i = 0; i < 2; i++) {
    defs.push({
      id: `R_QF_${i}`,
      round: 1,
      side: "R",
      teamA: "",
      teamB: "",
      nextMatchId: `R_SF_0`,
      nextSlot: i === 0 ? "A" : "B",
    });
  }
  // SF Left
  defs.push({
    id: `L_SF_0`,
    round: 2,
    side: "L",
    teamA: "",
    teamB: "",
    nextMatchId: `FINAL`,
    nextSlot: "A",
  });
  // SF Right
  defs.push({
    id: `R_SF_0`,
    round: 2,
    side: "R",
    teamA: "",
    teamB: "",
    nextMatchId: `FINAL`,
    nextSlot: "B",
  });
  // Final
  defs.push({
    id: `FINAL`,
    round: 3,
    side: "C",
    teamA: "",
    teamB: "",
    nextMatchId: null,
    nextSlot: null,
  });

  for (const d of defs) {
    matches.push({ ...d, scoreA: 0, scoreB: 0, winner: null, locked: false });
  }
  return matches;
}

export const roundLabel = (r: number) =>
  ["Round of 16", "Quarterfinal", "Semifinal", "Grand Finale"][r];
