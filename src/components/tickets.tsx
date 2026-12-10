"use client";

import { useState } from "react";
import { event } from "@/data/event";
import { formatEur } from "@/lib/format";
import { createTicketOrder } from "@/lib/demo-store";

type Fields = Record<string, string>;

export function Tickets({ mode }: { mode: "stripe" | "demo" }) {
  const featured = event.tickets.tiers.find((tier) => tier.featured) ?? event.tickets.tiers[0];
  const [tierId, setTierId] = useState<string>(featured.id);
  const [quantity, setQuantity] = useState(1);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Fields>({});
  const [pending, setPending] = useState(false);
  const tier = event.tickets.tiers.find((item) => item.id === tierId) ?? featured;
  const total = tier.priceEur * quantity;

  function onSubmit(formEvent: React.FormEvent) {
    formEvent.preventDefault();
    setPending(true);
    setError(null);
    setFields({});
    const payload = createTicketOrder({ tierId, quantity, name, email });
    if (!payload.url) {
      setError(payload.error ?? "No se ha podido abrir el pago.");
      setFields(payload.fields ?? {});
      setPending(false);
      return;
    }
    window.location.href = payload.url;
  }

  return (
    <section id="entradas" className="border-t border-line">
      <form onSubmit={onSubmit} className="mx-auto max-w-6xl px-5 py-16 pb-28 sm:px-6">
        <h2 className="font-display text-5xl uppercase leading-none tracking-wide sm:text-7xl">Entradas</h2>
        <p className="mt-3 max-w-2xl text-lg text-mist">La entrada es para ver el festival. Exponer el coche va aparte.</p>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {event.tickets.tiers.map((item) => {
            const selected = item.id === tierId;
            return (
              <label key={item.id} className={`cursor-pointer border p-5 ${selected ? "border-brand" : "border-line"}`}>
                <span className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2">
                    <input type="radio" name="tier" checked={selected} onChange={() => setTierId(item.id)} className="h-5 w-5 accent-[#821812]" />
                    <span className="font-display text-3xl uppercase tracking-wide">{item.name}</span>
                  </span>
                  <span className="font-display text-4xl">{formatEur(item.priceEur)}</span>
                </span>
                <span className="mt-3 block text-base text-mist">{item.description}</span>
                <ul className="mt-3 space-y-1 text-base">
                  {item.perks.map((perk) => (
                    <li key={perk}>· {perk}</li>
                  ))}
                </ul>
              </label>
            );
          })}
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <label className="text-base">
            Nombre
            <input value={name} onChange={(input) => setName(input.target.value)} autoComplete="name" required className="mt-1 min-h-11 w-full border border-line bg-ink px-3 py-3" />
          </label>
          <label className="text-base">
            Correo electrónico
            <input type="email" value={email} onChange={(input) => setEmail(input.target.value)} autoComplete="email" required className="mt-1 min-h-11 w-full border border-line bg-ink px-3 py-3" />
          </label>
        </div>
        {fields.name ? <p className="mt-2 text-base text-sand">{fields.name}</p> : null}
        {fields.email ? <p className="mt-2 text-base text-sand">{fields.email}</p> : null}
        <div className="mt-6 flex items-center justify-between gap-4 border border-line p-4 md:static md:border-0 md:p-0">
          <div className="flex items-center gap-3">
            <span className="text-base">Cantidad</span>
            <button type="button" className="h-11 w-11 border border-line text-xl" onClick={() => setQuantity((value) => Math.max(1, value - 1))} aria-label="Menos entradas">−</button>
            <span className="w-6 text-center text-lg">{quantity}</span>
            <button type="button" className="h-11 w-11 border border-line text-xl" onClick={() => setQuantity((value) => Math.min(event.tickets.maxQuantity, value + 1))} aria-label="Más entradas">+</button>
          </div>
          <p className="font-display text-4xl">{formatEur(total)}</p>
        </div>
        {error ? <p className="mt-3 text-base text-sand" role="alert">{error}</p> : null}
        <button type="submit" disabled={pending} className="mt-4 min-h-14 w-full bg-brand px-4 py-3 text-base font-semibold text-white md:w-auto md:px-8">
          {pending ? "Abriendo…" : "Continuar"}
        </button>
        {mode === "demo" ? <p className="mt-3 text-base text-mist">Modo demostración: en el siguiente paso simulas el pago.</p> : null}
      </form>
    </section>
  );
}
