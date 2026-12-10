"use client";

import { useMemo, useRef, useState } from "react";
import {
  blockColor,
  blockInk,
  programDays,
  programFor,
  type AudienceId,
  type LevelId,
  type ProgramDay,
} from "@/data/program";

const levels: { id: LevelId | "todos"; label: string; color: string; ink: string }[] = [
  { id: "todos", label: "Todos", color: "#f6f3ec", ink: "#1d1d1d" },
  { id: "rookie", label: "Rookie", color: "#b7f4ff", ink: "#1d1d1d" },
  { id: "medio", label: "Medio", color: "#3ecbff", ink: "#1d1d1d" },
  { id: "pro", label: "Pro · solo federados", color: "#147a99", ink: "#f6f3ec" },
];

export function PathRail({
  audience,
  id,
  title,
  intro,
}: {
  audience: AudienceId;
  id: string;
  title: string;
  intro: string;
}) {
  const [day, setDay] = useState<ProgramDay>("sabado");
  const [level, setLevel] = useState<LevelId | "todos">("todos");
  const scroller = useRef<HTMLOListElement>(null);
  const items = useMemo(() => {
    return programFor(audience).filter((item) => {
      if (item.day !== day) return false;
      if (audience !== "track" || level === "todos" || !item.level) return true;
      return item.level === level;
    });
  }, [audience, day, level]);

  function move(direction: number) {
    scroller.current?.scrollBy({ left: direction * 280, behavior: "smooth" });
  }

  return (
    <div id={id} className="mt-12">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h3 className="font-display text-4xl uppercase leading-none tracking-wide">{title}</h3>
          <p className="mt-2 max-w-2xl text-base leading-relaxed text-mist">{intro}</p>
        </div>
        <div className="hidden gap-2 md:flex">
          <button type="button" onClick={() => move(-1)} className="h-11 w-11 border border-line text-lg" aria-label="Anterior">‹</button>
          <button type="button" onClick={() => move(1)} className="h-11 w-11 border border-line text-lg" aria-label="Siguiente">›</button>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        {programDays.map((item) => (
          <button key={item.id} type="button" onClick={() => setDay(item.id)} className={`min-h-11 px-4 py-2 text-sm ${day === item.id ? "bg-paper text-ink" : "border border-line text-paper"}`}>
            {item.label}
          </button>
        ))}
      </div>
      {audience === "track" ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {levels.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLevel(item.id)}
              className="min-h-11 px-3 py-2 text-sm font-medium"
              style={{
                background: level === item.id ? item.color : "transparent",
                color: level === item.id ? item.ink : item.color,
                border: `1px solid ${item.color}`,
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      ) : null}
      <div className="relative mt-6">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 hidden w-10 bg-gradient-to-r from-ink to-transparent md:block" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 hidden w-10 bg-gradient-to-l from-ink to-transparent md:block" />
        <ol ref={scroller} className="rail flex flex-col gap-3 md:flex-row md:snap-x md:gap-0 md:overflow-x-auto md:pb-4">
          {items.map((item) => (
            <li key={item.id} className="rail-stop md:w-64 md:shrink-0 md:snap-start">
              <article className="h-full border border-white/10 p-4 md:mr-3" style={{ background: blockColor(item), color: blockInk(item) }}>
                <p className="font-mono text-sm font-medium">{item.start}–{item.end}</p>
                <h4 className="mt-2 text-xl font-semibold leading-tight">{item.title}</h4>
                <p className="mt-2 text-sm leading-relaxed">{item.detail}</p>
              </article>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
