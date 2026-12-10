"use client";

import { useMemo, useState } from "react";
import { event, placeLabels, trophyTotal } from "@/data/event";

type Row = {
  group: "Tuning" | "Car audio" | "Track Day";
  family: string;
  id: string;
  name: string;
  detail: string;
  places: string[];
};

const rows: Row[] = [
  ...event.tuning.categories.filter((category) => category.places > 0).map((category) => ({
    group: "Tuning" as const,
    family: "Tuning",
    id: category.id,
    name: category.name,
    detail: category.description,
    places: placeLabels(category.places),
  })),
  ...event.track.categories.filter((category) => category.places > 0).map((category) => ({
    group: "Track Day" as const,
    family: "Track Day",
    id: category.id,
    name: category.name,
    detail: category.description,
    places: placeLabels(category.places),
  })),
  ...event.audio.modalities.flatMap((modality) =>
    modality.classes.filter((item) => item.places > 0).map((item) => ({
      group: "Car audio" as const,
      family: modality.name,
      id: item.id,
      name: `${modality.name} · ${item.name}`,
      detail: item.rule,
      places: placeLabels(item.places),
    })),
  ),
];

const filters = ["Todos", "Tuning", "Car audio", "Track Day"] as const;

export function Premios() {
  const [filter, setFilter] = useState<(typeof filters)[number]>("Todos");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return rows.filter((row) => {
      if (filter !== "Todos" && row.group !== filter) return false;
      if (!needle) return true;
      return `${row.name} ${row.family} ${row.detail}`.toLowerCase().includes(needle);
    });
  }, [filter, query]);
  const families = ["Tuning", "Car audio", "Track Day"] as const;

  return (
    <section id="premios" className="border-t border-line">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h2 className="font-display text-5xl uppercase leading-none tracking-wide sm:text-7xl">Premios</h2>
            <p className="mt-3 text-lg text-mist">{trophyTotal()} trofeos. Ninguno es dinero.</p>
          </div>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {[
            { name: "Best of Show", detail: "El trofeo de la edición. Lo elige el jurado." },
            { name: "Trofeo Evolon", detail: "El criterio de la casa. No se solicita." },
          ].map((item) => (
            <article key={item.name} className="border border-[#e6c15a] bg-[#e6c15a]/10 p-5">
              <svg viewBox="0 0 64 64" className="h-14 w-14" aria-hidden="true">
                <path d="M18 8h28v16a14 14 0 0 1-28 0V8z" fill="#e6c15a" />
                <path d="M18 14H8v6a10 10 0 0 0 10 10M46 14h10v6a10 10 0 0 1-10 10M32 38v8M22 54h20" stroke="#e6c15a" strokeWidth="3" fill="none" />
              </svg>
              <h3 className="mt-3 font-display text-4xl uppercase tracking-wide">{item.name}</h3>
              <p className="mt-2 text-base text-mist">{item.detail}</p>
            </article>
          ))}
        </div>
        <div className={`relative mt-8 ${showAll ? "" : "max-h-[900px] overflow-hidden"}`}>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex flex-wrap gap-2">
              {filters.map((item) => (
                <button key={item} type="button" onClick={() => setFilter(item)} className={`min-h-11 px-3 py-2 text-sm ${filter === item ? "bg-brand text-white" : "border border-line"}`}>
                  {item}
                </button>
              ))}
            </div>
            <input value={query} onChange={(input) => setQuery(input.target.value)} placeholder="Buscar categoría" aria-label="Buscar trofeo" className="min-h-11 w-full border border-line bg-ink px-3 py-2 text-base sm:ml-auto sm:w-72" />
          </div>
          <div className="mt-6 space-y-8">
            {families.map((family) => {
              const group = visible.filter((row) => row.group === family);
              if (group.length === 0) return null;
              const count = group.reduce((sum, row) => sum + row.places.length, 0);
              return (
                <div key={family}>
                  <h3 className="font-display text-3xl uppercase tracking-wide">{family} · {count}</h3>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {group.map((row) => (
                      <button key={row.id} type="button" onClick={() => setOpen(open === row.id ? null : row.id)} className="border border-line p-4 text-left" aria-expanded={open === row.id}>
                        <span className="text-sm text-sand">{row.family}</span>
                        <span className="mt-1 block text-xl font-medium">{row.name}</span>
                        <span className="mt-2 block text-sm text-mist">{row.places.length} {row.places.length === 1 ? "trofeo" : "trofeos"}</span>
                        {open === row.id ? <span className="mt-2 block text-base text-paper">{row.detail}</span> : null}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
          {showAll ? null : <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-ink to-transparent" />}
        </div>
        <button type="button" onClick={() => setShowAll((value) => !value)} className="mt-4 min-h-11 border border-line px-4 py-2 text-base">
          {showAll ? "Ver menos" : "Ver todas"}
        </button>
      </div>
    </section>
  );
}
