import { event, trophyTotal } from "@/data/event";
import { asset } from "@/lib/base";
import { program } from "@/data/program";
import { FuelMapLoader } from "@/components/fuel-map-loader";
import { Reveal } from "@/components/reveal";

function Ticker({ items, reverse = false, className = "" }: { items: string[]; reverse?: boolean; className?: string }) {
  const loop = [...items, ...items];
  return (
    <div className={`overflow-hidden ${className}`}>
      <div className={`marquee-track flex w-max gap-8 py-3 ${reverse ? "reverse" : ""}`}>
        {loop.map((item, index) => (
          <span key={`${item}-${index}`} className="font-display text-2xl tracking-wide">
            {item}
            <span className="mx-8 opacity-40">•</span>
          </span>
        ))}
      </div>
    </div>
  );
}

export function Marquee() {
  return (
    <div>
      <Ticker
        className="border-y border-brand bg-brand text-white"
        items={["NO LOVE", "28-29 AGO", "CIRCUIT ANDORRA", "2.400 M", `${trophyTotal()} TROFEOS`, "SÁBADO 10:00"]}
      />
      <Ticker
        reverse
        className="border-b border-line bg-ink text-sand"
        items={[event.tagline.toUpperCase(), "+300 MÁQUINAS", "TRACK DAY", "CAR AUDIO", event.organizer.name.toUpperCase(), "SOLO TROFEOS"]}
      />
    </div>
  );
}

function Heading({
  index,
  kicker,
  title,
  children,
}: {
  index: string;
  kicker: string;
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="max-w-3xl border-l-2 border-brand pl-5">
      <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-sand">
        {index} — {kicker}
      </p>
      <h2 className="mt-2 font-display text-5xl uppercase leading-[0.9] tracking-wide text-paper sm:text-7xl">{title}</h2>
      {children ? <div className="mt-4 max-w-2xl text-base leading-relaxed text-mist sm:text-lg">{children}</div> : null}
    </div>
  );
}

export function About() {
  return (
    <section id="evento" className="mx-auto max-w-6xl px-5 py-20 sm:px-6 sm:py-28">
      <Reveal>
        <Heading index="00" kicker={event.about.kicker} title={event.about.title}>
          <p>{event.about.lead}</p>
          <p className="mt-3">{event.about.body}</p>
        </Heading>
      </Reveal>
      <div className="mt-12 grid gap-4 md:grid-cols-3">
        {event.about.pillars.map((pillar, index) => (
          <Reveal key={pillar.id} delay={index * 80}>
            <a href={pillar.href} className="group block h-full border border-line bg-panel p-6 transition hover:border-brand">
              <p className="font-mono text-xs text-sand">{pillar.index}</p>
              <h3 className="mt-4 font-display text-4xl tracking-wide">{pillar.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-mist">{pillar.text}</p>
              <span className="mt-6 inline-block text-sm text-paper group-hover:text-sand">Ver la sección</span>
            </a>
          </Reveal>
        ))}
      </div>
      <dl className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {event.practical.map((item) => (
          <div key={item.label} className="border-t border-line pt-3">
            <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-sand">{item.label}</dt>
            <dd className="mt-2 text-sm leading-relaxed text-mist">{item.text}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}


export function Lineup() {
  return (
    <section id="escenario" className="border-t border-line">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-6">
        <h2 className="font-display text-6xl uppercase leading-none tracking-wide sm:text-8xl">Escenario</h2>
        <p className="mt-3 text-lg text-mist">Música todo el sábado y todo el domingo.</p>
        <div className="mt-8 grid gap-10 lg:grid-cols-2">
          {(["sabado", "domingo"] as const).map((day) => (
            <article key={day}>
              <h3 className="font-display text-5xl uppercase tracking-wide">{day === "sabado" ? "Sábado 28" : "Domingo 29"}</h3>
              <ol className="mt-4">
                {program.filter((item) => item.day === day && item.track === "escenario").map((slot, index, list) => (
                  <li key={slot.id} className="border-t border-line py-3">
                    <time className="font-mono text-sm text-sand">{slot.start}</time>
                    <p className={`font-display uppercase leading-none tracking-wide ${index === list.length - 1 ? "text-6xl text-[#ff9f1c] sm:text-7xl" : "text-4xl sm:text-5xl"}`}>{slot.title}</p>
                  </li>
                ))}
              </ol>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Location() {
  return (
    <section id="llegar" className="border-t border-line bg-ink-deep">
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-6 sm:py-28">
        <Reveal>
          <Heading index="06" kicker="Recinto" title="Cómo llegar">
            {event.venue.note}
          </Heading>
        </Reveal>
        <div className="mt-10 max-w-xl">
          <div className="border border-line bg-ink p-6">
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-sand">{event.city}</p>
            <h3 className="mt-2 font-display text-5xl tracking-wide">{event.venue.name}</h3>
            <p className="mt-4 text-mist">
              {event.venue.postalCode} {event.venue.city}, {event.venue.country}
              <br />
              {event.venue.altitude} · junto al {event.venue.landmark}
            </p>
            <ul className="mt-6 space-y-2 text-sm">
              {event.schedule.doors.map((door) => (
                <li key={door.day} className="flex justify-between gap-4 border-t border-line pt-2">
                  <span>{door.day}</span>
                  <span className="font-mono text-sand">{door.hours}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {event.venue.access.map((item, index) => (
            <article key={item.id} className="border border-line p-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-sand">Ruta 0{index + 1}</p>
              <h3 className="mt-2 font-display text-4xl tracking-wide">{item.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-mist">{item.text}</p>
            </article>
          ))}
        </div>
        <article className="mt-4 border border-line p-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-sand">{event.venue.airports.title}</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {event.venue.airports.names.map((name) => (
              <li key={name} className="border border-line px-3 py-1 text-sm">
                {name}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm leading-relaxed text-mist">{event.venue.airports.text}</p>
        </article>
        <FuelMapLoader />
      </div>
    </section>
  );
}

export function Manifesto() {
  return (
    <section className="relative min-h-[70svh] overflow-hidden border-y border-line">
      <img src={asset(event.media.quote)} alt="" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/80 to-ink/35" />
      <div className="relative mx-auto flex min-h-[70svh] max-w-6xl flex-col justify-end px-5 py-16 sm:px-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-sand">Organiza {event.organizer.name}</p>
        <p className="mt-4 max-w-4xl font-display text-6xl uppercase leading-[0.85] tracking-wide text-paper sm:text-8xl">
          Respeto.
          <span className="mt-2 block">
            Mucho <span className="text-brand">show.</span>
          </span>
        </p>
      </div>
    </section>
  );
}


export function Gallery() {
  return (
    <section id="galeria" className="mx-auto max-w-6xl px-5 py-20 sm:px-6 sm:py-28">
      <Reveal>
        <Heading index="07" kicker={event.gallery.kicker} title={event.gallery.title}>
          {event.gallery.intro}
        </Heading>
      </Reveal>
      <p className="mt-8 border border-line px-4 py-5 text-center font-display text-3xl uppercase tracking-wide sm:text-4xl">300+ coches · 20 h de música · 108 trofeos</p>
      <div className="mt-8 grid grid-cols-2 gap-2 md:grid-cols-4">
        {event.gallery.items.slice(0, 8).map((item) => (
          <figure key={item.id} className="bg-panel">
            <img src={asset(item.image)} alt={item.caption} width={800} height={450} className="aspect-[16/9] w-full object-cover" />
            <figcaption className="px-3 py-3 text-base">{item.title}</figcaption>
          </figure>
        ))}
      </div>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {[
          { name: "Laia G.", text: "El año pasado me quedé el domingo entero. Inventado, como el resto de esta demo." },
          { name: "Marc P.", text: "Dejé el coche el viernes y el sábado ya estaba en su sitio. Texto de ficción." },
          { name: "Núria V.", text: "La tanda Rookie me dejó aprender el trazado sin agobio. También es ficción." },
        ].map((item) => (
          <blockquote key={item.name} className="border border-line p-4">
            <p className="text-lg leading-relaxed">“{item.text}”</p>
            <footer className="mt-3 text-base text-sand">{item.name} · edición anterior, ficticia</footer>
          </blockquote>
        ))}
      </div>
    </section>
  );
}

export function Sponsors() {
  return (
    <section id="patrocinadores" className="border-t border-line bg-ink-deep">
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-6 sm:py-28">
        <Reveal>
          <Heading index="08" kicker={event.sponsors.kicker} title={event.sponsors.title}>
            {event.sponsors.intro}
          </Heading>
        </Reveal>
        <ul className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {event.sponsors.items.map((sponsor) => (
            <li key={sponsor.name} className="border border-line bg-ink p-4">
              <p className="font-display text-3xl uppercase tracking-wide text-paper/80">{sponsor.name}</p>
              <p className="mt-2 text-sm text-sand">{sponsor.tier}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const faqGroups = [
  { label: "Público", color: "#ff9f1c", test: /entrada|menor|camping|metálico|premios/i },
  { label: "Expo", color: "#e23a78", test: /coche|jurado|viernes|audio y en tuning/i },
  { label: "Pista", color: "#3ecbff", test: /volumen|audio/i },
] as const;

export function Faq() {
  return (
    <section id="faq" className="mx-auto max-w-6xl px-5 py-16 sm:px-6">
      <h2 className="font-display text-5xl uppercase leading-none tracking-wide">Preguntas</h2>
      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        {faqGroups.map((group, groupIndex) => {
          const taken = new Set(
            faqGroups.slice(0, groupIndex).flatMap((previous) =>
              event.faq.filter((item) => previous.test.test(`${item.q} ${item.a}`)).map((item) => item.q),
            ),
          );
          const items = event.faq.filter((item) => !taken.has(item.q) && group.test.test(`${item.q} ${item.a}`));
          return (
            <div key={group.label}>
              <p className="text-base font-semibold" style={{ color: group.color }}>{group.label}</p>
              <div className="mt-3 divide-y divide-line border-y border-line">
                {items.map((item, index) => (
                  <details key={item.q} open={group.label === "Público" && index === 0} className="py-3">
                    <summary className="cursor-pointer text-base font-medium">{item.q}</summary>
                    <p className="mt-2 text-base leading-relaxed text-mist">{item.a}</p>
                  </details>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
