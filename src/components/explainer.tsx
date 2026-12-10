"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { event, spotsLeft } from "@/data/event";
import { formatEur } from "@/lib/format";
import { useReducedMotion } from "@/components/use-motion";
import { BassPulse } from "@/components/reel";

type Scene = {
  id: string;
  duration: number;
  kicker: string;
  caption: string;
  visual: "niveles" | "briefing" | "pista" | "crono" | "podio" | "plazas" | "fotos" | "jurado" | "pago" | "viernes" | "pasa" | "llamada" | "entrega";
};

const trackStory: Scene[] = [
  {
    id: "niveles",
    duration: 7,
    kicker: "01 · Inscripción",
    caption: "Eliges Rookie, Medio o Pro. Pro solo si estás federado: nombre de la federación y número de licencia.",
    visual: "niveles",
  },
  {
    id: "briefing",
    duration: 6,
    kicker: "02 · Antes de salir",
    caption: "Verificación técnica y briefing obligatorio. Sin briefing no hay tanda, aunque hayas pagado.",
    visual: "briefing",
  },
  {
    id: "pista",
    duration: 9,
    kicker: "03 · Tandas",
    caption: "Los grupos no se mezclan. Rookie, Medio y Pro se turnan a 2.400 m, en el circuito permanente más alto del mundo.",
    visual: "pista",
  },
  {
    id: "crono",
    duration: 7,
    kicker: "04 · Crono",
    caption: "El tiempo sale en directo. Street, Sport y Open se separan al cerrar el domingo.",
    visual: "crono",
  },
  {
    id: "podio",
    duration: 6,
    kicker: "05 · Podio",
    caption: "El domingo, en el podio del circuito: mejor vuelta, mejor piloto y mejor progresión. Solo trofeo.",
    visual: "podio",
  },
  {
    id: "plazas",
    duration: 6,
    kicker: "06 · Precio y plazas",
    caption: `1 día ${formatEur(event.track.oneDayEur)} o 2 días ${formatEur(event.track.twoDaysEur)}, más el seguro de ${formatEur(event.track.insuranceEur)}. El seguro es un importe de demo.`,
    visual: "plazas",
  },
];

const expoStory: Scene[] = [
  {
    id: "fotos",
    duration: 6,
    kicker: "01 · Candidatura",
    caption: "Envías el coche con fotos: frontal, trasera o lateral, e interior o motor. Mínimo tres. Todavía no se cobra.",
    visual: "fotos",
  },
  {
    id: "jurado",
    duration: 5,
    kicker: "02 · Selección",
    caption: "Evolon mira las fotos. Si el coche entra, el estado pasa a seleccionado. Si no, no hay enlace de pago.",
    visual: "jurado",
  },
  {
    id: "pago",
    duration: 6,
    kicker: "03 · Cuota",
    caption: `${formatEur(event.exhibitor.feeEur)}: piloto, copiloto y welcome pack. La camiseta, si la quieres, suma ${formatEur(event.merch.tshirtEur)}.`,
    visual: "pago",
  },
  {
    id: "viernes",
    duration: 6,
    kicker: "04 · Llegada",
    caption: "El viernes 27 desde las 16:00 dejas el coche y lo colocas en la plaza. El público entra el sábado.",
    visual: "viernes",
  },
  {
    id: "pasa",
    duration: 6,
    kicker: "05 · El jurado pasa",
    caption: "No hay un escenario de jurado. Pasan por tu zona, en la franja de tu categoría, y tú estás en el coche.",
    visual: "pasa",
  },
  {
    id: "llamada",
    duration: 6,
    kicker: "06 · Te llaman",
    caption: "Megafonía y, en la demo, la página de estado: «Jueces en camino». Pueden pedirte el escape, el audio o las luces.",
    visual: "llamada",
  },
  {
    id: "entrega",
    duration: 5,
    kicker: "07 · Trofeos",
    caption: "La iluminación se entrega el sábado por la noche. El resto, el domingo. Best of Show cierra en el escenario.",
    visual: "entrega",
  },
];

function totalOf(scenes: Scene[]) {
  return scenes.reduce((sum, scene) => sum + scene.duration, 0);
}

export function Explainer({ story, id }: { story: "track" | "expo"; id: string }) {
  const scenes = story === "track" ? trackStory : expoStory;
  const total = useMemo(() => totalOf(scenes), [scenes]);
  const reduce = useReducedMotion();
  const root = useRef<HTMLElement>(null);
  const [elapsed, setElapsed] = useState(0);
  const [playing, setPlaying] = useState(false);
  const elapsedRef = useRef(0);

  useEffect(() => {
    const node = root.current;
    if (!node || reduce) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting && elapsedRef.current < total) setPlaying(true);
      },
      { threshold: 0.45 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [reduce, total]);

  useEffect(() => {
    if (!playing || reduce) return;
    let frame = 0;
    let last = performance.now();
    let acc = 0;
    const tick = (now: number) => {
      const delta = Math.min(0.05, (now - last) / 1000);
      last = now;
      elapsedRef.current = Math.min(total, elapsedRef.current + delta);
      acc += delta;
      if (acc > 0.08) {
        acc = 0;
        setElapsed(elapsedRef.current);
      }
      if (elapsedRef.current >= total) {
        setElapsed(total);
        setPlaying(false);
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, reduce, total]);

  let cursor = elapsed;
  let index = 0;
  for (let i = 0; i < scenes.length; i++) {
    if (cursor <= scenes[i].duration || i === scenes.length - 1) {
      index = i;
      break;
    }
    cursor -= scenes[i].duration;
  }
  const scene = scenes[index];
  const sceneProgress = Math.min(1, cursor / scene.duration);
  const done = elapsed >= total && !playing;

  function goTo(nextIndex: number) {
    const start = scenes.slice(0, nextIndex).reduce((sum, item) => sum + item.duration, 0);
    elapsedRef.current = start + 0.05;
    setElapsed(elapsedRef.current);
    setPlaying(!reduce);
  }

  function replay() {
    elapsedRef.current = 0;
    setElapsed(0);
    setPlaying(!reduce);
  }

  return (
    <article ref={root} id={id} className="mt-8 overflow-hidden border border-line bg-ink glow-brand" data-explainer={story} data-scene={scene.id}>
      <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-sand">
          {story === "track" ? "Cómo funciona el Track Day" : "Cómo funciona la Expo"} · {total}s
        </p>
        <button type="button" onClick={done || !playing ? replay : () => setPlaying(false)} className="border border-paper/40 px-3 py-1 text-xs uppercase tracking-wide">
          {done ? "Repetir" : playing ? "Pausa" : "Play"}
        </button>
      </div>
      <div className="relative aspect-video overflow-hidden bg-ink-deep">
        <SceneVisual kind={scene.visual} progress={reduce ? 1 : sceneProgress} />
        <p className="absolute left-4 top-4 font-mono text-[10px] uppercase tracking-[0.2em] text-sand">{scene.kicker}</p>
      </div>
      <div className="h-1 bg-white/10">
        <div className="h-full bg-brand" style={{ width: `${Math.min(100, (elapsed / total) * 100)}%` }} />
      </div>
      <p className="px-4 py-4 text-sm leading-relaxed text-paper">{scene.caption}</p>
      <div className="flex gap-2 overflow-x-auto px-4 pb-4">
        {scenes.map((item, itemIndex) => (
          <button
            key={item.id}
            type="button"
            onClick={() => goTo(itemIndex)}
            className={`shrink-0 border px-2 py-1 font-mono text-[10px] uppercase tracking-wide ${itemIndex === index ? "border-brand text-paper" : "border-line text-mist"}`}
          >
            {itemIndex + 1}
          </button>
        ))}
      </div>
      {reduce ? <p className="px-4 pb-4 text-xs text-mist">Movimiento reducido: las escenas no se reproducen solas. Pulsa un número para leerlas.</p> : null}
    </article>
  );
}

export function ExplainerTease() {
  return (
    <div className="mt-8 grid gap-3 md:grid-cols-2">
      <a href="#video-track" className="group relative overflow-hidden border border-line">
        <img src="/media/still-offroad.jpg" alt="" className="h-44 w-full object-cover opacity-70 transition duration-500 group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-sand">41 s · se reproduce solo</p>
          <p className="font-display text-3xl tracking-wide">Cómo funciona el Track Day</p>
        </div>
      </a>
      <a href="#video-expo" className="group relative overflow-hidden border border-line">
        <img src={event.media.poster} alt="" className="h-44 w-full object-cover opacity-70 transition duration-500 group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-sand">40 s · se reproduce solo</p>
          <p className="font-display text-3xl tracking-wide">Cómo funciona la Expo</p>
        </div>
      </a>
    </div>
  );
}

function SceneVisual({ kind, progress }: { kind: Scene["visual"]; progress: number }) {
  if (kind === "niveles") return <Niveles progress={progress} />;
  if (kind === "briefing") return <Checks progress={progress} items={["Casco homologado", "Neumáticos", "Briefing firmado", "Pegatina de nivel"]} />;
  if (kind === "pista") return <TrackLap />;
  if (kind === "crono") return <Crono progress={progress} />;
  if (kind === "podio") return <Podium progress={progress} />;
  if (kind === "plazas") return <Plazas />;
  if (kind === "fotos") return <Fotos progress={progress} />;
  if (kind === "jurado") return <Checks progress={progress} items={["Fotos suficientes", "Coche que rueda", "Plaza libre", "Seleccionado"]} />;
  if (kind === "pago") return <Pago />;
  if (kind === "viernes") return <VideoWash kicker="Viernes 27 · 16:00" title="Deja el coche" />;
  if (kind === "pasa") return <JudgesWalk progress={progress} />;
  if (kind === "llamada") return <Callout />;
  return <Podium progress={progress} />;
}

function Niveles({ progress }: { progress: number }) {
  const levels = ["Rookie", "Medio", "Pro federado"];
  const active = Math.min(2, Math.floor(progress * 3));
  return (
    <div className="flex h-full items-end gap-3 px-6 pb-10">
      {levels.map((level, index) => (
        <div key={level} className={`flex-1 border px-3 py-4 ${index <= active ? "border-brand bg-brand/20 glow-brand" : "border-line"}`}>
          <p className="font-display text-3xl tracking-wide">{level}</p>
          <p className="mt-1 text-xs text-mist">{index === 2 ? "Licencia" : "Se elige al inscribir"}</p>
        </div>
      ))}
    </div>
  );
}

function Checks({ progress, items }: { progress: number; items: string[] }) {
  const shown = Math.max(1, Math.ceil(progress * items.length));
  return (
    <ul className="flex h-full flex-col justify-center gap-3 px-8">
      {items.slice(0, shown).map((item) => (
        <li key={item} className="flex items-center gap-3 text-lg">
          <span className="inline-block h-3 w-3 bg-brand glow-brand" />
          {item}
        </li>
      ))}
    </ul>
  );
}

function TrackLap() {
  return (
    <div className="relative h-full">
      <img src="/media/still-offroad.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-25" />
      <svg viewBox="0 0 640 360" className="absolute inset-0 h-full w-full">
        <path
          d="M90 250 C 90 120 180 70 280 90 C 390 112 360 210 450 200 C 540 190 560 110 520 80 C 470 40 560 40 580 90 C 600 140 540 250 430 270 C 300 294 200 300 90 250 Z"
          fill="none"
          stroke="#3a3a3a"
          strokeWidth="18"
        />
        <path
          d="M90 250 C 90 120 180 70 280 90 C 390 112 360 210 450 200 C 540 190 560 110 520 80 C 470 40 560 40 580 90 C 600 140 540 250 430 270 C 300 294 200 300 90 250 Z"
          fill="none"
          stroke="#821812"
          strokeWidth="3"
          className="track-glow"
        />
        <circle r="7" fill="#f6f3ec">
          <animateMotion
            dur="3.8s"
            repeatCount="indefinite"
            path="M90 250 C 90 120 180 70 280 90 C 390 112 360 210 450 200 C 540 190 560 110 520 80 C 470 40 560 40 580 90 C 600 140 540 250 430 270 C 300 294 200 300 90 250 Z"
          />
        </circle>
      </svg>
      <p className="absolute bottom-4 left-4 text-sm uppercase tracking-[0.18em] text-sand">Circuit Andorra · 2.400 m</p>
    </div>
  );
}

function Crono({ progress }: { progress: number }) {
  const hundredths = Math.floor(progress * 86);
  return (
    <div className="flex h-full flex-col items-center justify-center">
      <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-sand">Vuelta en curso · Street</p>
      <p className="font-display text-8xl leading-none tracking-wide">1:42.{String(hundredths).padStart(2, "0")}</p>
      <p className="mt-3 text-sm text-mist">Mejor de hoy 1:39.20</p>
    </div>
  );
}

function Podium({ progress }: { progress: number }) {
  const heights = [46, 70, 38];
  return (
    <div className="flex h-full items-end justify-center gap-4 px-10 pb-8">
      {["2º", "1º", "3º"].map((place, index) => (
        <div key={place} className="flex w-24 flex-col items-center">
          <p className="mb-2 font-display text-3xl">{place}</p>
          <div className="w-full bg-brand" style={{ height: `${heights[index] * Math.max(0.2, progress)}px` }} />
        </div>
      ))}
    </div>
  );
}

function Plazas() {
  return (
    <div className="grid h-full content-center gap-3 px-8 sm:grid-cols-3">
      <Stat kicker="1 día" value={formatEur(event.track.oneDayEur)} note="+ seguro" />
      <Stat kicker="2 días" value={formatEur(event.track.twoDaysEur)} note="+ el mismo seguro" />
      <Stat kicker="Sábado" value={`${spotsLeft("sabado")}`} note={`de ${event.track.spotsPerDay} plazas`} />
    </div>
  );
}

function Stat({ kicker, value, note }: { kicker: string; value: string; note: string }) {
  return (
    <div className="border border-line px-3 py-4">
      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-sand">{kicker}</p>
      <p className="font-display text-5xl leading-none">{value}</p>
      <p className="mt-1 text-xs text-mist">{note}</p>
    </div>
  );
}

function Fotos({ progress }: { progress: number }) {
  const shots = ["/media/still-300.jpg", "/media/still-show.jpg", "/media/still-night.jpg"];
  const shown = Math.max(1, Math.ceil(progress * 3));
  return (
    <div className="grid h-full grid-cols-3 gap-3 p-6">
      {shots.slice(0, shown).map((src) => (
        <img key={src} src={src} alt="" className="h-full w-full object-cover" />
      ))}
    </div>
  );
}

function Pago() {
  return (
    <div className="flex h-full flex-col justify-center px-8">
      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-sand">Enlace de pago · solo si hay selección</p>
      <p className="mt-2 font-display text-7xl leading-none">{formatEur(event.exhibitor.feeEur)}</p>
      <p className="mt-3 max-w-md text-sm text-mist">Piloto + copiloto + welcome pack. Camiseta opcional {formatEur(event.merch.tshirtEur)}.</p>
    </div>
  );
}

function VideoWash({ kicker, title }: { kicker: string; title: string }) {
  const reduce = useReducedMotion();
  return (
    <div className="relative h-full">
      {reduce ? (
        <img src={event.media.poster} alt="" className="h-full w-full object-cover" />
      ) : (
        <video className="h-full w-full object-cover" autoPlay muted loop playsInline poster={event.media.poster}>
          <source src={event.media.video} type="video/mp4" />
        </video>
      )}
      <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/55 to-transparent" />
      <div className="absolute bottom-6 left-6">
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-sand">{kicker}</p>
        <p className="font-display text-5xl tracking-wide">{title}</p>
      </div>
    </div>
  );
}

function JudgesWalk({ progress }: { progress: number }) {
  return (
    <div className="relative h-full overflow-hidden">
      <img src="/media/still-respeto.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-40" />
      <div className="absolute bottom-8 left-0 h-2 w-full bg-white/10">
        <div className="h-full bg-brand" style={{ width: `${Math.round(progress * 100)}%` }} />
      </div>
      <p className="absolute left-6 top-16 max-w-xs font-display text-4xl leading-none tracking-wide">El jurado cruza tu calle</p>
    </div>
  );
}

function Callout() {
  return (
    <div className="relative flex h-full items-center gap-6 px-8">
      <BassPulse />
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-sand">Megafonía · estado</p>
        <p className="mt-2 font-display text-5xl leading-none tracking-wide text-paper">Jueces en camino</p>
        <p className="mt-3 max-w-sm text-sm text-mist">Escape, car audio o luces. Una demo corta, en el sitio.</p>
      </div>
    </div>
  );
}
