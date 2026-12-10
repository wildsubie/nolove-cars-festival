import { event } from "@/data/event";

export function Timeline() {
  return (
    <section id="dia" className="border-y border-line bg-ink-deep py-16">
      <div className="mx-auto flex max-w-6xl items-end justify-between gap-6 px-5 sm:px-6">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-sand">28 y 29 de agosto</p>
          <h2 className="mt-2 font-display text-5xl uppercase leading-none tracking-wide sm:text-7xl">Los dos días</h2>
        </div>
        <a href="#programa" className="border border-paper px-4 py-2 text-sm">Ver el programa hora a hora</a>
      </div>
      {["Sábado 28", "Domingo 29"].map((day) => (
        <div key={day} className="mt-8">
          <h3 className="px-5 font-display text-3xl tracking-wide sm:px-6">{day}</h3>
          <div className="timeline mt-3 flex gap-3 overflow-x-auto px-5 pb-4 sm:px-6">
            {event.timeline
              .filter((item) => item.day === day)
              .slice()
              .sort((a, b) => a.time.localeCompare(b.time))
              .map((item) => (
                <article key={`${item.day}-${item.time}`} className="glass w-64 shrink-0">
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-sand">{item.time}</p>
                  <h3 className="mt-3 font-display text-4xl tracking-wide">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-mist">{item.detail}</p>
                </article>
              ))}
          </div>
        </div>
      ))}
    </section>
  );
}
