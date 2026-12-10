"use client";

import { useState } from "react";
import { event } from "@/data/event";
import { saveMessage } from "@/lib/demo-store";

export function ContactForm() {
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function onSubmit(formEvent: React.FormEvent<HTMLFormElement>) {
    formEvent.preventDefault();
    setPending(true);
    setError(null);
    const data = new FormData(formEvent.currentTarget);
    const result = saveMessage({
      name: String(data.get("name") ?? ""),
      email: String(data.get("email") ?? ""),
      topic: String(data.get("topic") ?? ""),
      body: String(data.get("body") ?? data.get("message") ?? ""),
    });
    if ("error" in result) {
      setError(result.error ?? "No se ha podido enviar.");
      setPending(false);
      return;
    }
    setDone(true);
  }

  return (
    <section id="contacto" className="border-t border-line">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-20 sm:px-6 sm:py-28 lg:grid-cols-2">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-sand">10 — {event.contact.kicker}</p>
          <h2 className="mt-2 font-display text-5xl uppercase leading-[0.9] tracking-wide sm:text-7xl">{event.contact.title}</h2>
          <p className="mt-4 max-w-md text-mist">{event.contact.intro}</p>
          <p className="mt-6 text-sm text-paper">
            {event.contact.email}
            <br />
            {event.contact.phone}
          </p>
        </div>
        {done ? (
          <p className="border border-brand bg-brand/10 p-6 text-mist">
            Mensaje guardado. La organización lo ve en el panel. También puedes escribir a {event.contact.email}.
          </p>
        ) : (
          <form onSubmit={onSubmit} className="grid gap-4">
            <div className="absolute -left-[9999px]" aria-hidden="true">
              <input name="company_site" tabIndex={-1} autoComplete="off" />
            </div>
            <label className="text-sm">
              Nombre
              <input name="name" required minLength={3} className="mt-1 w-full border border-line bg-ink px-3 py-3 text-base" />
            </label>
            <label className="text-sm">
              Correo electrónico
              <input name="email" type="email" required className="mt-1 w-full border border-line bg-ink px-3 py-3 text-base" />
            </label>
            <label className="text-sm">
              Motivo
              <select name="topic" className="mt-1 w-full border border-line bg-ink px-3 py-3 text-base">
                {event.contact.topics.map((topic) => (
                  <option key={topic.id} value={topic.id}>
                    {topic.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm">
              Mensaje
              <textarea name="body" required minLength={10} rows={5} className="mt-1 w-full border border-line bg-ink px-3 py-3 text-base" />
            </label>
            {error ? <p className="text-sm text-sand">{error}</p> : null}
            <button type="submit" disabled={pending} className="bg-brand px-5 py-3 text-sm font-semibold text-white disabled:opacity-60">
              {pending ? "Enviando…" : "Enviar"}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
