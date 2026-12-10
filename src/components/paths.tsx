import { Parrilla } from "@/components/parrilla";
import { ExplainerSteps } from "@/components/explainer-cards";
import { PlanThumb } from "@/components/venue-map-loader";
import { event, spotsLeft } from "@/data/event";
import { formatEur } from "@/lib/format";
import { asset } from "@/lib/base";

const themes = {
  publico: { accent: "#ff9f1c", image: "/media/clean/01.webp" },
  expo: { accent: "#e23a78", image: "/media/clean/05.webp" },
  track: { accent: "#3ecbff", image: "/media/clean/01.webp" },
} as const;

function Banner({ image, accent, kicker, title, text }: { image: string; accent: string; kicker: string; title: string; text: string }) {
  return (
    <div className="relative min-h-[280px] overflow-hidden">
      <img src={asset(image)} alt="" width={800} height={450} className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/80 to-ink/25" />
      <div className="relative mx-auto flex min-h-[280px] max-w-6xl flex-col justify-end px-5 py-10 sm:px-6">
        <p className="text-sm font-semibold" style={{ color: accent }}>{kicker}</p>
        <h2 className="mt-2 max-w-3xl font-display text-5xl uppercase leading-none tracking-wide sm:text-7xl">{title}</h2>
        <p className="mt-4 max-w-xl text-lg leading-relaxed text-paper">{text}</p>
      </div>
    </div>
  );
}

function Reasons({ title, points, accent }: { title: string; points: string[]; accent: string }) {
  return (
    <div>
      <h3 className="font-display text-4xl uppercase leading-none tracking-wide">{title}</h3>
      <ul className="mt-5 grid gap-3">
        {points.map((point) => (
          <li key={point} className="border-l-4 bg-ink-deep px-4 py-4 text-lg leading-snug" style={{ borderColor: accent }}>{point}</li>
        ))}
      </ul>
    </div>
  );
}

function Step({ n, title, text, accent }: { n: string; title: string; text: string; accent: string }) {
  return (
    <li className="flex gap-4">
      <span className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center text-lg font-semibold text-ink" style={{ background: accent }}>{n}</span>
      <div>
        <p className="text-lg font-medium">{title}</p>
        <p className="mt-1 text-base leading-relaxed text-mist">{text}</p>
      </div>
    </li>
  );
}

export function Audience() {
  const saturday = spotsLeft("sabado");
  const sunday = spotsLeft("domingo");
  return (
    <>
      <section id="publico" className="border-t border-line">
        <Banner image={themes.publico.image} accent={themes.publico.accent} kicker="Público" title="Ven a verlo" text="Eliges entrada, llegas y te quedas. El sábado 28 y el domingo 29." />
        <div className="mx-auto max-w-6xl px-5 py-12 sm:px-6">
          <div className="grid items-start gap-10 lg:grid-cols-2">
            <Reasons accent={themes.publico.accent} title="Por qué tienes que estar" points={["El paddock abierto, sin plaza de expositor.", "El escenario, con el cartel del día.", "Las batallas SPL y el show de luces.", "La exhibición de pista y el trofeo de iluminación, a las 22:45."]} />
            <div>
              <ol className="space-y-6">
                <Step n="1" accent={themes.publico.accent} title="Eliges tu entrada" text="General o VIP. Las dos valen los dos días." />
                <Step n="2" accent={themes.publico.accent} title="Llegas a Pas de la Casa" text="Hay sitio para el coche de público." />
                <Step n="3" accent={themes.publico.accent} title="Miras y te quedas" text="Coches, audio y música." />
              </ol>
              <p className="mt-8 font-display text-6xl leading-none" style={{ color: themes.publico.accent }}>{formatEur(10)}</p>
              <p className="mt-2 text-lg text-mist">Entrada general. La VIP son {formatEur(100)}, con zona reservada.</p>
              <a href="#entradas" className="mt-6 inline-flex min-h-11 items-center px-6 py-3 text-base font-semibold text-ink" style={{ background: themes.publico.accent }}>Comprar entrada</a>
            </div>
          </div>
          <Parrilla id="horario-publico" emphasis="escenario" title="La parrilla" intro="El escenario en naranja, y al lado lo que pasa en pista y en la zona expo. El sábado el trofeo de iluminación es a las 22:45." />
          <ExplainerSteps id="video-publico" kind="publico" color={themes.publico.accent} title="En tres pasos" />
          <PlanThumb zone="escenario" label="Dónde te sientas" />
        </div>
      </section>

      <section id="exposicion" className="border-t border-line">
        <Banner image={themes.expo.image} accent={themes.expo.accent} kicker="Exposición" title="Así de fácil es presentar tu coche" text="Nos mandas las fotos. Si entra, pagas. El sábado de 08:00 a 09:00 lo colocas. El viernes, si quieres, puedes adelantarte." />
        <div className="mx-auto max-w-6xl px-5 py-12 sm:px-6">
          <div className="grid items-start gap-10 lg:grid-cols-2">
            <Reasons accent={themes.expo.accent} title="Por qué tienes que estar" points={["Dos días con la gente al lado.", "El jurado viene a tu zona y te avisa.", "25 € si entras: tú, tu copiloto y el pack.", "Trofeo, no un sobre."]} />
            <div>
              <ol className="space-y-6">
                <Step n="1" accent={themes.expo.accent} title="Nos mandas las fotos" text="Frontal, lateral o trasera, e interior o motor." />
                <Step n="2" accent={themes.expo.accent} title="Te decimos si entras" text="Si no entra, no te cobramos." />
                <Step n="3" accent={themes.expo.accent} title="Pagas la plaza" text={`${formatEur(event.exhibitor.feeEur)} con el welcome pack. La camiseta son ${formatEur(event.merch.tshirtEur)} más.`} />
                <Step n="4" accent={themes.expo.accent} title="Lo colocas el sábado" text="De 08:00 a 09:00. El viernes 27 desde las 16:00 es opcional." />
              </ol>
              <p className="mt-8 font-display text-6xl leading-none" style={{ color: themes.expo.accent }}>{formatEur(25)}</p>
              <p className="mt-2 text-lg text-mist">Solo si te seleccionamos.</p>
              <a href="#inscripcion" className="mt-6 inline-flex min-h-11 items-center px-6 py-3 text-base font-semibold text-white" style={{ background: themes.expo.accent }}>Presentar mi coche</a>
            </div>
          </div>
          <Parrilla id="horario-expo" emphasis="jueces" title="Cuándo pasa el jurado" intro="Quédate junto al coche durante tu franja. La calle magenta es la tuya. Te llamamos por megafonía y, en la web, con «Jueces en camino»." />
          <ExplainerSteps id="video-expo" kind="expo" color={themes.expo.accent} title="En tres pasos" />
          <PlanThumb zone="expo" label="Tu zona en el plano" />
          <details className="mt-8 border-t border-line py-4">
            <summary className="cursor-pointer text-lg font-medium">Normas de la plaza</summary>
            <p className="mt-4 max-w-3xl text-base leading-relaxed text-mist">{event.exhibitor.rules}</p>
          </details>
        </div>
      </section>

      <section id="track" className="border-t border-line">
        <Banner image="/media/clean/01.webp" accent={themes.track.accent} kicker="Track Day" title="Sales a pista con tu nivel" text="Rookie, Medio o Pro. Cada grupo rueda solo." />
        <div className="mx-auto max-w-6xl px-5 py-12 sm:px-6">
          <div className="grid items-start gap-10 lg:grid-cols-2">
            <Reasons accent={themes.track.accent} title="Por qué tienes que estar" points={["El circuito entre Pas de la Casa y Grau Roig.", "Tu nivel, tu tanda. No se mezclan.", "Crono el sábado y la vuelta final el domingo.", "Podio con trofeo."]} />
            <div>
              <ol className="space-y-6">
                <Step n="1" accent={themes.track.accent} title="Dices cómo ruedas" text="Rookie, Medio o Pro. Pro solo si estás federado." />
                <Step n="2" accent={themes.track.accent} title="Briefing y revisión" text="Sin briefing no se sale." />
                <Step n="3" accent={themes.track.accent} title="Ruedas tu tanda" text="Bloques de 35 minutos." />
                <Step n="4" accent={themes.track.accent} title="El domingo, el podio" text="Mejor vuelta, mejor piloto y quien más mejora." />
              </ol>
              <p className="mt-8 font-display text-5xl leading-none" style={{ color: themes.track.accent }}>100 € + seguro</p>
              <p className="mt-2 font-display text-3xl leading-none text-paper">190 € + seguro</p>
              <p className="mt-3 text-base text-mist">Seguro (40 €, importe demo). Un día: 100 + 40 = 140 €. Dos días: 190 + 40 = 230 €.</p>
              <div className="mt-4 space-y-2 text-sm">
                <p>Sábado · {saturday} de {event.track.spotsPerDay}</p>
                <div className="h-2 bg-white/10"><div className="h-full" style={{ width: `${(saturday / event.track.spotsPerDay) * 100}%`, background: themes.track.accent }} /></div>
                <p>Domingo · {sunday} de {event.track.spotsPerDay}</p>
                <div className="h-2 bg-white/10"><div className="h-full" style={{ width: `${(sunday / event.track.spotsPerDay) * 100}%`, background: themes.track.accent }} /></div>
              </div>
              <a href="#track-inscripcion" className="mt-6 inline-flex min-h-11 items-center px-6 py-3 text-base font-semibold text-ink" style={{ background: themes.track.accent }}>Apuntarme al Track Day</a>
            </div>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {event.track.facts.map((fact) => (
              <div key={fact.label} className="border border-[#3ecbff]/50 px-3 py-3">
                <p className="text-sm text-[#3ecbff]">{fact.label}</p>
                <p className="font-display text-3xl leading-none">{fact.value}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 text-lg text-paper">A 2.400 m, el circuito permanente más alto del mundo.</p>
          <p className="mt-2 text-base text-mist">{event.track.facilities.join(" · ")}. {event.track.parking}</p>
          <Parrilla id="horario-track" emphasis="circuito" showLevels title="Tus tandas" intro="Elige tu nivel y se marcan tus bloques. El briefing, la comida y el podio siguen a la vista, junto al resto del festival." />
          <ExplainerSteps id="video-track" kind="track" color={themes.track.accent} title="En tres pasos" />
          <PlanThumb zone="circuito" label="El circuito en el plano" />
          <details className="mt-8 border-t border-line py-4">
            <summary className="cursor-pointer text-lg font-medium">Normas de pista</summary>
            <ul className="mt-4 max-w-3xl space-y-2 text-base leading-relaxed text-mist">
              {event.track.rules.map((rule) => <li key={rule}>{rule}</li>)}
            </ul>
          </details>
        </div>
      </section>
    </>
  );
}

export function TeamNote() {
  return (
    <section id="equipo" className="border-t border-line">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-16 sm:px-6 lg:grid-cols-[0.8fr_1.2fr]">
        <h2 className="font-display text-5xl uppercase leading-none tracking-wide">Por qué lo hacemos</h2>
        <div className="space-y-4 text-lg leading-relaxed text-mist">
          <p>Somos Evolon. Hacemos este festival porque nos gusta ver los coches de cerca y que la gente se encuentre sin prisas.</p>
          <p>Si vienes de público, te queremos cómodo. Si traes el coche, te decimos con claridad si entra. Si sales a pista, primero va la seguridad.</p>
          <p>Si tienes una duda, escríbenos. Hay una persona al otro lado.</p>
        </div>
      </div>
    </section>
  );
}
