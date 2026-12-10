"use client";

import { useEffect, useState } from "react";
import { event } from "@/data/event";

type Slot = { day: string; time: string; artist: string; role: string; at: number };

function slots(): Slot[] {
  return event.lineup.days.flatMap((day) => {
    const date = day.id === "sabado" ? "2027-08-28" : "2027-08-29";
    return day.slots.map((slot) => ({
      day: day.label,
      time: slot.time,
      artist: slot.artist,
      role: slot.role,
      at: new Date(`${date}T${slot.time}:00+02:00`).getTime(),
    }));
  });
}

export function StageNow() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);
  const list = slots();
  const current = now == null ? null : [...list].reverse().find((slot) => slot.at <= now && now - slot.at < 1000 * 60 * 150);
  const upcoming = now == null ? list[0] : list.find((slot) => slot.at > (current?.at ?? now)) ?? list[list.length - 1];
  return (
    <div className="mt-8 grid gap-3 sm:grid-cols-2">
      <article className="border border-brand bg-ink px-5 py-4">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-sand">Ahora</p>
        <p className="mt-2 font-display text-3xl tracking-wide">
          {current ? current.artist : "El escenario aún no ha abierto"}
        </p>
        <p className="mt-1 text-sm text-mist">
          {current ? `${current.day} · ${current.time} · ${current.role}` : "Apertura el sábado 28 a las 11:30"}
        </p>
      </article>
      <article className="border border-line bg-ink px-5 py-4">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-sand">Siguiente</p>
        <p className="mt-2 font-display text-3xl tracking-wide">{upcoming.artist}</p>
        <p className="mt-1 text-sm text-mist">
          {upcoming.day} · {upcoming.time} · {upcoming.role}
        </p>
      </article>
    </div>
  );
}
