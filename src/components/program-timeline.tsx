"use client";

import { useEffect, useMemo, useState } from "react";
import { event } from "@/data/event";
import { blockColor, blockInk, program, programDays, programTrackLabel, type ProgramDay, type ProgramTrack } from "@/data/program";

const filters: { id: ProgramTrack | "todos"; label: string; color: string }[] = [
  { id: "todos", label: "Todo", color: "#f6f3ec" },
  { id: "escenario", label: "Escenario", color: "#ff9f1c" },
  { id: "jueces", label: "Expo", color: "#e23a78" },
  { id: "circuito", label: "Track Day", color: "#3ecbff" },
  { id: "premios", label: "Premios", color: "#e6c15a" },
];

function left(target: number, now: number) {
  const total = Math.max(0, Math.floor((target - now) / 1000));
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
  };
}

export function ProgramTimeline() {
  const [day, setDay] = useState<ProgramDay>("sabado");
  const [track, setTrack] = useState<ProgramTrack | "todos">("todos");
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 30000);
    return () => window.clearInterval(timer);
  }, []);
  const items = useMemo(
    () => program.filter((item) => item.day === day && (track === "todos" || item.track === track)),
    [day, track],
  );
  const count = now == null ? null : left(new Date(event.schedule.startISO).getTime(), now);

  return (
    <section id="programa" className="border-t border-line">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-6">
        <h2 className="font-display text-5xl uppercase leading-none tracking-wide sm:text-6xl">El horario</h2>
        <p className="mt-4 text-lg text-paper">
          {count ? `${count.days} días, ${count.hours} h y ${count.minutes} min para el sábado 28 a las 10:00.` : "Cuenta atrás hacia el sábado 28."}
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          {programDays.map((item) => (
            <button key={item.id} type="button" onClick={() => setDay(item.id)} className={`min-h-11 px-4 py-2 text-base ${day === item.id ? "bg-paper text-ink" : "border border-line"}`}>
              {item.label}
            </button>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {filters.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTrack(item.id)}
              className="min-h-11 px-3 py-2 text-sm font-medium"
              style={{
                background: track === item.id ? item.color : "transparent",
                color: track === item.id ? "#1d1d1d" : item.color,
                border: `1px solid ${item.color}`,
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
        <ol className="mt-8 grid gap-3 md:grid-cols-2">
          {items.map((item) => (
            <li key={item.id} className="border border-white/10 p-4" style={{ background: blockColor(item), color: blockInk(item) }}>
              <p className="font-mono text-sm">{programTrackLabel[item.track]} · {item.start}–{item.end}</p>
              <h3 className="mt-1 text-2xl font-semibold leading-tight">{item.title}</h3>
              <p className="mt-2 text-base leading-relaxed">{item.detail}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
