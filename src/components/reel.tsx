"use client";

import { event } from "@/data/event";
import { useReducedMotion } from "@/components/use-motion";

export function ReelBackdrop({ poster = event.media.poster }: { poster?: string }) {
  const reduce = useReducedMotion();
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {reduce ? (
        <img src={poster} alt="" className="h-full w-full object-cover opacity-35" />
      ) : (
        <video className="reel-drift h-full w-full object-cover opacity-45" autoPlay muted loop playsInline poster={poster}>
          <source src={event.media.video} type="video/mp4" />
        </video>
      )}
      <div className="absolute inset-0 bg-gradient-to-b from-ink/82 via-ink/78 to-ink" />
    </div>
  );
}

export function BassPulse({ className = "" }: { className?: string }) {
  return (
    <div className={`bass ${className}`} aria-hidden="true">
      <span />
      <span />
      <span />
      <span />
      <span />
      <span />
      <span />
    </div>
  );
}
