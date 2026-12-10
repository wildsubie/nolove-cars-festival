"use client";

import { useEffect, useMemo, useState } from "react";
import { event, trophyTotal } from "@/data/event";

function split(target: number, now: number) {
  const total = Math.max(0, Math.floor((target - now) / 1000));
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}

export function Dashboard({
  registered,
  temperature,
  sky,
}: {
  registered: number;
  temperature: number | null;
  sky: string;
}) {
  const start = new Date(event.schedule.startISO).getTime();
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  const parts = now == null ? null : split(start, now);
  const next = useMemo(() => {
    const items = event.timeline.map((item) => ({ ...item, at: new Date(`${item.date}T${item.time}:00+02:00`).getTime() }));
    if (now == null) return { label: "Primero", item: items[0] };
    const upcoming = items.find((item) => item.at > now);
    if (!upcoming) return { label: "Ahora", item: items[items.length - 1] };
    const current = [...items].reverse().find((item) => item.at <= now);
    if (current && now - current.at < 1000 * 60 * 90) return { label: "Ahora", item: current };
    return { label: "Siguiente", item: upcoming };
  }, [now]);

  return (
    <section id="tablero" className="relative z-10 mx-auto -mt-16 max-w-6xl px-4 pb-6 sm:px-6">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <article className="glass sm:col-span-2">
          <p className="tile-kicker">Cuenta atrás · {event.schedule.longLabel}</p>
          <div className="mt-3 grid grid-cols-4 gap-2" aria-live="polite">
            {[
              ["Días", parts?.days],
              ["Horas", parts?.hours],
              ["Min", parts?.minutes],
              ["Seg", parts?.seconds],
            ].map(([label, value]) => (
              <div key={String(label)}>
                <p className="font-display text-5xl leading-none">{String(value ?? 0).padStart(2, "0")}</p>
                <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.16em] text-sand">{label}</p>
              </div>
            ))}
          </div>
        </article>
        <article className="glass">
          <p className="tile-kicker">Trofeos</p>
          <p className="mt-2 font-display text-6xl leading-none text-paper">{trophyTotal()}</p>
          <p className="mt-1 text-sm text-mist">Solo trofeo. Cero euros.</p>
          <a href="#premios" className="mt-3 inline-block text-sm text-sand">
            Ver el listado
          </a>
        </article>
        <article className="glass">
          <p className="tile-kicker">Candidaturas</p>
          <p className="mt-2 font-display text-6xl leading-none">{registered}</p>
          <p className="mt-1 text-sm text-mist">En revisión o dentro del paddock.</p>
        </article>
        <article className="glass sm:col-span-2">
          <p className="tile-kicker">{next.label} · {next.item?.day} · {next.item?.time}</p>
          <p className="mt-2 font-display text-4xl tracking-wide">{next.item?.title}</p>
          <p className="mt-1 text-sm text-mist">{next.item?.detail}</p>
        </article>
        <article className="glass">
          <p className="tile-kicker">Puerto</p>
          <p className="mt-2 font-display text-5xl leading-none">2.400 m</p>
          <p className="mt-2 text-sm text-paper">{temperature == null ? "Sin lectura de clima" : `${temperature.toFixed(0)} °C · ${sky}`}</p>
          <Meter />
        </article>
        <article className="glass">
          <p className="tile-kicker">Llegar</p>
          <ul className="mt-3 space-y-2 text-sm">
            {event.venue.access.map((route) => (
              <li key={route.id}>
                <a href="#llegar" className="text-paper hover:text-sand">
                  {route.title}
                </a>
              </li>
            ))}
          </ul>
        </article>
      </div>
    </section>
  );
}

function Meter() {
  return (
    <div className="db-bars mt-4 flex h-8 items-end gap-1" aria-hidden="true">
      {[8, 14, 22, 18, 28, 16, 24].map((height) => (
        <span key={height} className="w-1.5 bg-brand" style={{ height }} />
      ))}
    </div>
  );
}

export function ProgressNav() {
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const onScroll = () => {
      const height = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(height > 0 ? Math.min(1, window.scrollY / height) : 0);
      setVisible(window.scrollY > 420);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <div className={`fixed inset-x-0 top-[4.5rem] z-30 border-b border-white/10 bg-ink/90 backdrop-blur transition ${visible ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-full opacity-0"}`}>
      <div className="h-0.5 bg-white/10">
        <div className="h-full bg-brand" style={{ width: `${progress * 100}%` }} />
      </div>
      <nav className="mx-auto flex max-w-6xl gap-4 overflow-x-auto px-4 py-2 text-xs text-mist" aria-label="Progreso">
        {event.nav.map((item) => (
          <a key={item.href} href={item.href} className="shrink-0 hover:text-paper">
            {item.label}
          </a>
        ))}
      </nav>
    </div>
  );
}
