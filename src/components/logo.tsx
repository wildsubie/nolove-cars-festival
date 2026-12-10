import { event } from "@/data/event";
import { asset } from "@/lib/base";

export function Wordmark({
  size = "md",
  tone = "light",
  showLine = false,
  className = "",
}: {
  size?: "sm" | "md" | "lg" | "hero";
  tone?: "light" | "dark";
  showLine?: boolean;
  className?: string;
}) {
  const ink = tone === "dark" ? "text-ink" : "text-paper";
  const scale =
    size === "hero"
      ? "text-[clamp(4.8rem,17vw,11rem)]"
      : size === "lg"
        ? "text-7xl"
        : size === "sm"
          ? "text-[1.65rem]"
          : "text-5xl";
  return (
    <span className={`inline-flex flex-col font-display uppercase leading-[0.8] tracking-[0.03em] ${ink} ${scale} ${className}`}>
      <span className="whitespace-nowrap">
        {event.wordmark.split("").map((letter, index) =>
          letter.toUpperCase() === "O" ? (
            <span key={index} className="text-brand">
              {letter}
            </span>
          ) : (
            <span key={index}>{letter === " " ? "\u00A0" : letter}</span>
          ),
        )}
      </span>
      {showLine ? (
        <span
          className={`mt-[0.35em] font-mono text-[0.16em] font-medium tracking-[0.46em] ${tone === "dark" ? "text-neutral-500" : "text-sand"}`}
        >
          {event.descriptor}
        </span>
      ) : null}
    </span>
  );
}

export function EvolonLogo({
  variant = "white",
  className = "h-10 w-auto",
}: {
  variant?: "white" | "black";
  className?: string;
}) {
  const src = asset(variant === "white" ? "/brand/evolon-white.png" : "/brand/evolon-black.png");
  return <img src={src} alt="Evolon" width={1200} height={462} className={className} />;
}

export function OrganizerLockup({
  size = "md",
  tone = "dark",
}: {
  size?: "sm" | "md" | "lg";
  tone?: "dark" | "light";
}) {
  const height = size === "sm" ? "h-8" : size === "lg" ? "h-20" : "h-14";
  const light = tone === "light";
  return (
    <div>
      <p className={`font-mono text-[10px] uppercase tracking-[0.32em] ${light ? "text-neutral-500" : "text-sand"}`}>
        Organiza
      </p>
      <EvolonLogo variant={light ? "black" : "white"} className={`mt-2 w-auto ${height}`} />
    </div>
  );
}
