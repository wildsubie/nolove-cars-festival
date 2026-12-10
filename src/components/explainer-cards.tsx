const steps = {
  publico: [
    { icon: "1", line: "Eliges la entrada, general o VIP." },
    { icon: "2", line: "El sábado a las 10:00 se abren las puertas." },
    { icon: "3", line: "Coches, música y la pista, hasta el domingo a las 15:00." },
  ],
  expo: [
    { icon: "1", line: "Mandas las fotos. Si entra, pagas 25 €." },
    { icon: "2", line: "El sábado de 08:00 a 09:00 colocas el coche." },
    { icon: "3", line: "Te quedas junto al coche cuando pasa el jurado." },
  ],
  track: [
    { icon: "1", line: "Dices si eres Rookie, Medio o Pro." },
    { icon: "2", line: "Briefing, y luego tu tanda, sin mezclar niveles." },
    { icon: "3", line: "El domingo, el podio, antes de las 15:00." },
  ],
} as const;

export function ExplainerSteps({
  id,
  kind,
  color,
  title,
}: {
  id?: string;
  kind: keyof typeof steps;
  color: string;
  title: string;
}) {
  return (
    <div id={id} className="mt-8">
      <h3 className="font-display text-3xl uppercase leading-none">{title}</h3>
      <ol className="mt-4 grid gap-3 sm:grid-cols-3">
        {steps[kind].map((step, index) => (
          <li key={step.line} className="explainer-step border p-4" style={{ borderColor: color, animationDelay: `${index * 180}ms` }}>
            <span className="flex h-10 w-10 items-center justify-center text-lg font-semibold text-ink" style={{ background: color }}>{step.icon}</span>
            <p className="mt-3 text-base leading-snug">{step.line}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function ExplainerHome() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-14 sm:px-6">
      <h2 className="font-display text-5xl uppercase leading-none tracking-wide">Así funciona</h2>
      <div className="mt-6 grid gap-8 lg:grid-cols-3">
        <ExplainerSteps kind="publico" color="#ff9f1c" title="Público" />
        <ExplainerSteps kind="expo" color="#e23a78" title="Tu coche" />
        <ExplainerSteps kind="track" color="#3ecbff" title="Track Day" />
      </div>
    </section>
  );
}
