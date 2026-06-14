import { cn } from "@/lib/utils";

export type CountdownStep = "3" | "2" | "1" | "go";

const SCENES: Record<
  CountdownStep,
  { bg: string; text: string; label: string }
> = {
  "3": {
    bg: "bg-[oklch(0.62_0.22_230)] animate-countdown-bg",
    text: "text-white text-glow-blue",
    label: "3",
  },
  "2": {
    bg: "bg-[oklch(0.6_0.26_305)] animate-countdown-bg",
    text: "text-white text-glow-purple",
    label: "2",
  },
  "1": {
    bg: "bg-[oklch(0.62_0.28_25)] animate-countdown-bg",
    text: "text-white text-glow-red",
    label: "1",
  },
  go: {
    bg: "bg-[oklch(0.65_0.3_145)] animate-countdown-bg",
    text: "text-white text-glow-green",
    label: "GO!",
  },
};

interface Props {
  step: CountdownStep;
}

export function MatchCountdown({ step }: Props) {
  const scene = SCENES[step];

  return (
    <div
      className={cn(
        "fixed inset-0 z-50 flex flex-col items-center justify-center transition-colors duration-300",
        scene.bg,
      )}
      role="status"
      aria-live="assertive"
      aria-label={step === "go" ? "Go" : `Countdown ${scene.label}`}
    >
      <span
        key={step}
        className={cn(
          "font-display font-black uppercase tracking-wider animate-countdown-pop",
          step === "go" ? "text-[min(22vw,12rem)]" : "text-[min(40vw,22rem)]",
          scene.text,
        )}
      >
        {scene.label}
      </span>
    </div>
  );
}
