"use client";

import { useEffect, useMemo, useState } from "react";
import { event } from "@/data/event";
import {
  blockColor,
  blockInk,
  dayWindow,
  itemIsNow,
  lanes,
  program,
  programDays,
  type LevelId,
  type ProgramDay,
  type ProgramItem,
  type ProgramTrack,
} from "@/data/program";

const ROW = 44;

const levels: { id: LevelId | "todos"; label: string; color: string; ink: string }[] = [
  { id: "todos", label: "Todos", color: "#f6f3ec", ink: "#1d1d1d" },
  { id: "rookie", label: "Rookie", color: "#b7f4ff", ink: "#1d1d1d" },
  { id: "medio", label: "Medio", color: "#3ecbff", ink: "#1d1d1d" },
  { id: "pro", label: "Pro · solo federados", color: "#147a99", ink: "#f6f3ec" },
];

function countdown(target: number, now: number) {
  const total = Math.max(0, Math.floor((target - now) / 1000));
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
  };
}

export function Parrilla({
  id = "programa",
  title = "La parrilla",
  intro = "Circuito, zona expo y escenario, a la vez.",
  emphasis,
  showLevels = false,
}: {
  id?: string;
  title?: string;
  intro?: string;
  emphasis?: ProgramTrack;
  showLevels?: boolean;
}) {
  const [day, setDay] = useState<ProgramDay>("sabado");
  const [hidden, setHidden] = useState<ProgramTrack[]>([]);
  const [level, setLevel] = useState<LevelId | "todos">("todos");
  const [list, setList] = useState(false);
  const [open, setOpen] = useState<ProgramItem | null>(null);
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  const bounds = dayWindow(day);
  const slots = Math.ceil((bounds.end - bounds.start) / 30);
  const visibleLanes = lanes.filter((lane) => !hidden.includes(lane.id));
  const dayItems = useMemo(
    () => program.filter((item) => item.day === day && !item.banner && !hidden.includes(item.track)),
    [day, hidden],
  );
  const banners = useMemo(() => program.filter((item) => item.day === day && item.banner), [day]);
  const live = dayItems.find((item) => itemIsNow(item));
  const count = now == null ? null : countdown(new Date(event.schedule.startISO).getTime(), now);
  const during = now != null && live != null;

  function dim(item: ProgramItem) {
    if (!showLevels || level === "todos" || !item.level) return false;
    return item.level !== level;
  }

  function toggle(track: ProgramTrack) {
    setHidden((current) => (current.includes(track) ? current.filter((item) => item !== track) : [...current, track]));
  }

  return (
    <section id={id} className="border-t border-line">
      <div className="mx-auto max-w-6xl px-5 py-14 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-5xl uppercase leading-none tracking-wide sm:text-6xl">{title}</h2>
            <p className="mt-3 max-w-2xl text-lg text-mist">{intro}</p>
          </div>
          <p className="text-base text-sand">
            {during ? "Ahora mismo, en el recinto." : count ? `${count.days} días para el sábado 28 a las 10:00.` : "Cuenta atrás hacia el sábado."}
          </p>
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          {programDays.map((item) => (
            <button key={item.id} type="button" onClick={() => { setDay(item.id); setOpen(null); }} className={`min-h-11 px-4 py-2 text-base ${day === item.id ? "bg-paper text-ink" : "border border-line"}`}>
              {item.label}
            </button>
          ))}
          <button type="button" onClick={() => setList((value) => !value)} className="min-h-11 border border-line px-4 py-2 text-base md:hidden">
            {list ? "Ver la parrilla" : "Ver como lista"}
          </button>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {lanes.map((lane) => {
            const on = !hidden.includes(lane.id);
            const strong = emphasis === lane.id;
            return (
              <button
                key={lane.id}
                type="button"
                onClick={() => toggle(lane.id)}
                className="min-h-11 px-3 py-2 text-sm font-semibold"
                style={{
                  background: on ? lane.color : "transparent",
                  color: on ? "#1d1d1d" : lane.color,
                  border: `2px solid ${strong ? "#f6f3ec" : lane.color}`,
                }}
              >
                {lane.label}
              </button>
            );
          })}
        </div>
        {showLevels ? (
          <div className="mt-3 flex flex-wrap gap-2">
            {levels.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLevel(item.id)}
                className="min-h-11 px-3 py-2 text-sm font-semibold"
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

        {list ? (
          <ol className="mt-6 space-y-2 md:hidden">
            {dayItems
              .slice()
              .sort((a, b) => rangeStart(a) - rangeStart(b))
              .map((item) => (
                <li key={item.id}>
                  <button type="button" onClick={() => setOpen(item)} className="flex w-full items-start gap-3 border border-white/10 p-3 text-left" style={{ opacity: dim(item) ? 0.4 : 1 }}>
                    <span className="mt-1 h-3 w-3 shrink-0" style={{ background: blockColor(item) }} />
                    <span>
                      <span className="text-sm text-sand">{item.start}–{item.end} · {programLabel(item.track)}</span>
                      <span className="mt-1 block text-lg font-medium">{item.title}</span>
                    </span>
                  </button>
                </li>
              ))}
          </ol>
        ) : (
          <div className="mt-6">
            <p className="mb-2 text-sm text-sand md:hidden">Desliza para ver las otras calles. Se ven dos a la vez.</p>
            <div className="flex">
              <div className="sticky left-0 z-10 w-14 shrink-0 bg-ink pr-1 md:w-16">
                {Array.from({ length: slots }, (_, index) => {
                  const minute = bounds.start + index * 30;
                  const label = `${String(Math.floor((minute % (24 * 60)) / 60)).padStart(2, "0")}:${String(minute % 60).padStart(2, "0")}`;
                  return (
                    <div key={label} className="border-t border-white/10 text-xs text-sand" style={{ height: ROW }}>
                      {label}
                    </div>
                  );
                })}
              </div>
              <div className="min-w-0 flex-1 overflow-x-auto md:overflow-visible">
                <div className="relative flex min-w-[200%] gap-2 md:min-w-0 md:grid md:grid-cols-4">
                  {visibleLanes.map((lane) => (
                    <div key={lane.id} className="relative min-w-[46%] flex-1 md:min-w-0" style={{ height: slots * ROW }}>
                      {Array.from({ length: slots }, (_, index) => (
                        <div key={index} className="border-t border-white/10" style={{ height: ROW }} />
                      ))}
                      <a href={laneHref(lane.id)} className="absolute left-1 top-1 z-10 px-2 py-0.5 text-xs font-semibold text-ink" style={{ background: lane.color }}>{lane.label}</a>
                      <div className="absolute inset-0">
                        {dayItems.filter((item) => item.track === lane.id).map((item) => {
                          const { start, end } = span(item);
                          const minutes = end - start;
                          const short = minutes <= 40;
                          const top = ((start - bounds.start) / 30) * ROW;
                          const height = Math.max(((end - start) / 30) * ROW - 4, short ? 36 : 52);
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => setOpen(item)}
                              className="absolute inset-x-1 px-2 py-1 text-left leading-tight"
                              style={{ top, height, background: blockColor(item), color: blockInk(item), opacity: dim(item) ? 0.35 : 1, outline: emphasis === lane.id ? "2px solid #f6f3ec" : undefined }}
                            >
                              {short ? (
                                <span className="block text-xs font-semibold">{item.start} {item.title}</span>
                              ) : (
                                <>
                                  <span className="block text-xs font-semibold">{mark(item)} {item.start}</span>
                                  <span className="block text-sm font-semibold">{item.title}</span>
                                </>
                              )}
                            </button>
                          );
                        })}
                        {during && now != null ? <NowLine day={day} windowStart={bounds.start} now={now} /> : null}
                      </div>
                    </div>
                  ))}
                  {banners.map((item) => {
                    const { start } = span(item);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setOpen(item)}
                        className="absolute inset-x-0 z-30 bg-paper px-3 text-left text-sm font-semibold text-ink"
                        style={{ top: ((start - bounds.start) / 30) * ROW, height: 32 }}
                      >
                        {item.start} {item.title}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {open ? (
          <div className="mt-4 border border-white/20 bg-ink-deep p-4" role="dialog" aria-label={open.title}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold" style={{ color: lanes.find((lane) => lane.id === open.track)?.color }}>{programLabel(open.track)} · {open.start}–{open.end}</p>
                <h3 className="mt-1 font-display text-4xl uppercase leading-none">{open.title}</h3>
                <p className="mt-2 text-base leading-relaxed text-mist">{open.detail}</p>
              </div>
              <button type="button" onClick={() => setOpen(null)} className="min-h-11 min-w-11 border border-line">Cerrar</button>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}

function laneHref(track: ProgramTrack) {
  if (track === "circuito") return "#plano-circuito";
  if (track === "jueces") return "#plano-expo";
  if (track === "escenario") return "#plano-escenario";
  return "#plano";
}

function mark(item: ProgramItem) {
  if (item.level === "rookie") return "1";
  if (item.level === "medio") return "2";
  if (item.level === "pro") return "3";
  if (item.track === "escenario") return "♪";
  if (item.track === "premios") return "★";
  return "●";
}

function programLabel(track: ProgramTrack) {
  return lanes.find((lane) => lane.id === track)?.label ?? track;
}

function span(item: ProgramItem) {
  const [sh, sm] = item.start.split(":").map(Number);
  const [eh, em] = item.end.split(":").map(Number);
  const start = sh * 60 + sm;
  let end = eh * 60 + em;
  if (end <= start) end += 24 * 60;
  return { start, end };
}

function rangeStart(item: ProgramItem) {
  return span(item).start;
}

function NowLine({ day, windowStart, now }: { day: ProgramDay; windowStart: number; now: number }) {
  const date = day === "sabado" ? "2027-08-28" : "2027-08-29";
  const start = new Date(`${date}T00:00:00+02:00`).getTime();
  const minutes = (now - start) / 60000;
  if (minutes < windowStart) return null;
  return <div className="pointer-events-none absolute inset-x-0 z-20 h-0.5 bg-paper" style={{ top: ((minutes - windowStart) / 30) * ROW }} />;
}
