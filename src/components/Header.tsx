import { Cpu, Trophy, Zap } from "lucide-react";

export function Header() {
  return (
    <header className="relative overflow-hidden border-b border-white/40 glass-panel">
      <div className="absolute inset-0 tech-grid opacity-40" />
      <div className="absolute inset-0 bg-linear-to-r from-neon-blue/20 via-neon-purple/25 to-neon-yellow/20 bg-size-[200%_100%] animate-gradient-shift" />
      <div className="relative mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-4">
          <div className="relative flex h-12 w-12 items-center justify-center rounded-lg border-2 border-neon-blue/50 bg-white/70 glow-blue animate-pulse-glow">
            <Cpu className="h-6 w-6 text-neon-blue" />
          </div>
          <div>
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.3em] text-neon-purple text-glow-purple">
              <Zap className="h-3 w-3" /> Live System
            </div>
            <h1 className="font-display text-2xl font-bold tracking-wider md:text-3xl">
              Intelligent Inventor <span className="text-neon-blue text-glow-blue">2026</span>
            </h1>
          </div>
        </div>
        <div className="hidden items-center gap-3 rounded-lg border-2 border-neon-yellow/40 bg-white/70 px-4 py-2 shadow-md backdrop-blur-sm md:flex">
          <Trophy className="h-5 w-5 text-neon-yellow" />
          <div className="text-sm">
            <div className="text-xs uppercase tracking-widest text-muted-foreground">Format</div>
            <div className="font-display font-semibold">16 Teams · Single Elim</div>
          </div>
        </div>
      </div>
    </header>
  );
}
