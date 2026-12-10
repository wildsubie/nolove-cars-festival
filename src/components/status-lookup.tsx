"use client";

import { useEffect, useState } from "react";
import { demoSamples } from "@/data/demo-samples";
import { event } from "@/data/event";
import { formatWhen } from "@/lib/format";
import { lookupStatus } from "@/lib/demo-store";

type Window = { day: string; start: string; end: string; title: string; detail: string };

type Result = {
  code: string;
  status: string;
  statusLabel: string;
  ownerName: string;
  car: string;
  category: string;
  audio: string | null;
  paymentUrl: string | null;
  paidAt: string | null;
  note: string | null;
  feeEur?: number;
  judging: { live: boolean; duringWindowLabel: string; windows: Window[] } | null;
};

export function StatusLookup() {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("code");
    if (fromUrl) setCode(fromUrl.toUpperCase());
  }, []);

  function onSubmit(formEvent: React.FormEvent) {
    formEvent.preventDefault();
    setPending(true);
    setError(null);
    const payload = lookupStatus(email, code);
    if ("error" in payload) {
      setResult(null);
      setError(payload.error ?? "No encontramos la candidatura.");
      setPending(false);
      return;
    }
    setResult(payload);
    setPending(false);
  }

  return (
    <div className="mx-auto max-w-3xl px-5 py-12 sm:px-6">
      <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-sand">{event.name}</p>
      <h1 className="mt-2 font-display text-6xl tracking-wide sm:text-7xl">Estado de la candidatura</h1>
      <p className="mt-4 text-mist">Usa el correo con el que la enviaste y el código VLJ-.</p>
      <form onSubmit={onSubmit} className="mt-8 grid gap-4 border border-line bg-panel p-5 sm:grid-cols-2">
        <label className="text-sm sm:col-span-2">
          Correo electrónico
          <input type="email" value={email} onChange={(input) => setEmail(input.target.value)} required className="mt-1 w-full border border-line bg-ink px-3 py-3 text-base" />
        </label>
        <label className="text-sm sm:col-span-2">
          Código
          <input value={code} onChange={(input) => setCode(input.target.value.toUpperCase())} required className="mt-1 w-full border border-line bg-ink px-3 py-3 font-mono text-base uppercase" />
        </label>
        <button type="submit" disabled={pending} className="bg-brand px-5 py-3 text-sm font-semibold text-white sm:col-span-2 disabled:opacity-60">
          {pending ? "Buscando…" : "Consultar"}
        </button>
      </form>
      {error ? <p className="mt-4 text-sm text-sand">{error}</p> : null}
      {result ? (
        <article className="mt-6 border border-brand p-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-sand">{result.statusLabel}</p>
          <h2 className="mt-2 font-display text-5xl tracking-wide">{result.code}</h2>
          <p className="mt-3 text-paper">{result.ownerName}</p>
          <p className="text-mist">{result.car}</p>
          <p className="mt-2 text-sm text-mist">
            {result.category}
            {result.audio ? ` · Audio: ${result.audio}` : ""}
          </p>
          {result.paidAt ? <p className="mt-3 text-sm">Cuota pagada el {formatWhen(result.paidAt)}.</p> : null}
          {result.note ? <p className="mt-3 text-sm text-mist">Nota: {result.note}</p> : null}
          {result.judging ? (
            <div className="mt-5 border border-line p-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-sand">Tu ventana de jurado</p>
              <ul className="mt-3 space-y-3">
                {result.judging.windows.map((item) => (
                  <li key={`${item.day}-${item.start}`}>
                    <p className="font-medium">
                      {item.day} · {item.start}–{item.end} · {item.title}
                    </p>
                    <p className="text-sm text-mist">{item.detail}</p>
                  </li>
                ))}
              </ul>
              <p className={`mt-4 inline-flex px-3 py-2 font-display text-2xl tracking-wide ${result.judging.live ? "bg-brand text-white" : "border border-brand text-paper"}`}>
                {result.judging.duringWindowLabel}
              </p>
              <p className="mt-2 text-sm text-mist">
                {result.judging.live
                  ? "Es tu franja. Megafonía y este aviso. Estate en el coche."
                  : "Durante tu franja, esta página muestra ese aviso. Ahora no es esa hora: el festival es el 28 y 29 de agosto de 2027. El aviso de la demo no significa que el jurado esté viniendo hoy."}
              </p>
            </div>
          ) : null}
          <ol className="mt-5 grid grid-cols-4 gap-2 text-sm">
            {["Recibida", "Revisada", "Seleccionada", "Pagada"].map((step, index) => {
              const current = result.status === "pagado" ? 3 : result.status === "seleccionado" ? 2 : result.status === "rechazado" ? 1 : 0;
              return (
                <li key={step} className={`border px-2 py-2 ${index <= current ? "border-brand text-paper" : "border-line text-mist"}`}>
                  {step}
                </li>
              );
            })}
          </ol>
          <p className="mt-2 text-sm text-mist">Solo demo.</p>
          {result.paymentUrl ? (
            <a href={result.paymentUrl} className="mt-5 inline-flex min-h-11 items-center bg-brand px-5 py-3 text-base font-semibold text-white">
              Pagar {result.feeEur ?? 25} €
            </a>
          ) : null}
          {result.status === "pendiente" ? <p className="mt-4 text-sm text-mist">Sigue en revisión. No hay nada que pagar todavía.</p> : null}
          {result.status === "pagado" ? <p className="mt-4 text-sm text-mist">La plaza de paddock está confirmada.</p> : null}
        </article>
      ) : null}
      <div className="mt-8 border border-line p-4">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-sand">Ejemplos para la demo</p>
        <ul className="mt-3 space-y-2">
          {demoSamples.map((sample) => (
            <li key={sample.code}>
              <button
                type="button"
                className="text-left text-sm text-mist hover:text-paper"
                onClick={() => {
                  setEmail(sample.email);
                  setCode(sample.code);
                  setResult(null);
                  setError(null);
                }}
              >
                <span className="text-paper">{sample.label}.</span> {sample.email} · {sample.code}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
