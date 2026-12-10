"use client";

import { useEffect, useState } from "react";
import { event, spotsLeft, trophyTotal } from "@/data/event";
import { CountUp } from "@/components/count-up";
import { BassPulse } from "@/components/reel";
import { ExplainerTease } from "@/components/explainer";

function split(target: number, now: number) {
  const total = Math.max(0, Math.floor((target - now) / 1000));
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
  };
}

export function Fomo() {
  const start = new Date(event.schedule.startISO).getTime();
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  const parts = now == null ? null : split(start, now);
  const saturday = spotsLeft("sabado");
  const sunday = spotsLeft("domingo");

  return (
    <section id="por-que" className="relative overflow-hidden border-y border-line">
      <img src="/media/still-night.jpg" alt="" className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-25" />
      <div className="absolute inset-0 bg-ink/80" />
      <div className="relative mx-auto max-w-6xl px-5 py-16 sm:px-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-sand">Por qué no te lo puedes perder</p>
        <h2 className="mt-2 max-w-3xl font-display text-5xl uppercase leading-[0.9] tracking-wide sm:text-7xl">
          Dos días en el puerto. Trofeos, no dinero.
        </h2>
        <p className="mt-4 max-w-2xl text-mist">
          Las cifras de abajo salen del programa de esta demo. La cuenta atrás apunta al sábado 28 de agosto de 2027 a las 11:00. Las plazas de pista son las que quedan en la configuración, no un contador inventado.
        </p>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <article className="glass glow-brand">
            <p className="tile-kicker">Hasta el sábado</p>
            <p className="mt-2 font-display text-5xl leading-none">
              {parts ? parts.days : "—"}
              <span className="ml-2 text-2xl text-sand">días</span>
            </p>
            <p className="mt-2 text-sm text-mist">{parts ? `${parts.hours} h ${parts.minutes} min` : "Calculando"}</p>
          </article>
          <article className="glass">
            <p className="tile-kicker">Trofeos</p>
            <p className="mt-2 font-display text-6xl leading-none">
              <CountUp value={trophyTotal()} />
            </p>
            <p className="mt-2 text-sm text-mist">Ninguno es en metálico.</p>
          </article>
          <article className="glass">
            <p className="tile-kicker">Pista · sábado</p>
            <p className="mt-2 font-display text-6xl leading-none">
              <CountUp value={saturday} />
            </p>
            <p className="mt-2 text-sm text-mist">de {event.track.spotsPerDay}. Domingo quedan {sunday}.</p>
          </article>
          <article className="glass">
            <p className="tile-kicker">Car audio</p>
            <BassPulse className="mt-4" />
            <p className="mt-3 text-sm text-mist">SPL el sábado al anochecer. SQ el domingo por la mañana.</p>
          </article>
        </div>
        <ExplainerTease />
      </div>
    </section>
  );
}
