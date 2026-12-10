"use client";

import { useEffect, useMemo, useState } from "react";
import { event, registrationTotalEur, spotsLeft } from "@/data/event";
import { formatEur } from "@/lib/format";
import { page } from "@/lib/base";
import { submitApplication } from "@/lib/demo-store";

type Fields = Record<string, string>;
type Kind = "exposicion" | "track";

const inputClass = "mt-1 w-full border border-line bg-ink px-3 py-3 text-base text-paper";

export function ApplicationForm({ initialKind = "exposicion" }: { initialKind?: Kind }) {
  const [kind, setKind] = useState<Kind>(initialKind);
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [drag, setDrag] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Fields>({});
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState<{ code: string; email: string } | null>(null);
  const [values, setValues] = useState({
    ownerName: "",
    copilotName: "",
    email: "",
    phone: "",
    city: "",
    plate: "",
    carMake: "",
    carModel: "",
    carYear: "2008",
    modsAesthetic: "",
    modsMechanical: "",
    categories: [] as string[],
    audioCompete: "no",
    audioCategories: [] as string[],
    audioEquipment: "",
    tshirt: "no",
    tshirtSize: "M",
    trackDays: "ambos" as "sabado" | "domingo" | "ambos",
    trackLevel: "rookie" as "rookie" | "medio" | "pro",
    federationName: "",
    federationLicence: "",
    trackGear: "",
    trackTyres: "",
    trackLicence: "",
    instagram: "",
    rules: false,
  });

  useEffect(() => {
    const sync = () => {
      if (window.location.hash === "#track" || window.location.hash === "#track-inscripcion") setKind("track");
      if (window.location.hash === "#exposicion") setKind("exposicion");
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  const categories = kind === "track"
    ? event.track.categories.filter((item) => item.enterable)
    : event.tuning.categories.filter((item) => item.enterable);
  const audioOptions = event.audio.modalities.flatMap((modality) =>
    modality.classes.filter((item) => item.enterable).map((item) => ({ id: item.id, label: `${modality.name} — ${item.name}` })),
  );
  const quote = useMemo(
    () => registrationTotalEur({ kind, days: values.trackDays === "ambos" ? 2 : 1, tshirt: values.tshirt === "si" }),
    [kind, values.trackDays, values.tshirt],
  );

  function toggle(list: string[], id: string) {
    return list.includes(id) ? list.filter((item) => item !== id) : [...list, id];
  }

  function addFiles(list: FileList | File[]) {
    const next = [...files, ...Array.from(list)].slice(0, 8);
    previews.forEach((url) => URL.revokeObjectURL(url));
    setFiles(next);
    setPreviews(next.map((file) => URL.createObjectURL(file)));
  }

  async function onSubmit(formEvent: React.FormEvent<HTMLFormElement>) {
    formEvent.preventDefault();
    setError(null);
    setFields({});
    const form = formEvent.currentTarget;
    if (!form.checkValidity()) {
      const first = form.querySelector(":invalid") as HTMLElement | null;
      form.reportValidity();
      first?.focus();
      setError("Revisa los campos. El nombre y el copiloto necesitan 3 letras, el teléfono 9 números, la matrícula 4 y las modificaciones 10.");
      return;
    }
    if (files.length < 3) {
      setFields({ photos: "Hacen falta las 3 fotos: frontal, trasera o lateral, e interior o motor." });
      document.getElementById("fotos-coche")?.scrollIntoView({ block: "center" });
      return;
    }
    setPending(true);
    const honey = String(new FormData(formEvent.currentTarget).get("company_site") ?? "");
    const photos = await Promise.all(
      files.slice(0, 8).map(async (file, index) => {
        let dataUrl: string | undefined;
        if (file.size <= 700_000) {
          dataUrl = await new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result));
            reader.onerror = () => resolve("");
            reader.readAsDataURL(file);
          });
        }
        return { id: `${index}-${file.name}`, mime: file.type || "image/jpeg", dataUrl: dataUrl || undefined };
      }),
    );
    const payload = submitApplication({ ...values, kind, rules: values.rules, honey, photos });
    if (!payload.code || !payload.email) {
      setError(payload.error ?? "No se ha podido enviar.");
      setFields(payload.fields ?? {});
      setPending(false);
      return;
    }
    setDone({ code: payload.code, email: payload.email });
  }

  if (done) {
    return (
      <section id="inscripcion" className="mx-auto max-w-3xl px-5 py-16">
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-sand">Candidatura registrada</p>
        <p className="mt-3 font-display text-6xl tracking-wide">{done.code}</p>
        <button type="button" className="mt-4 min-h-11 border border-line px-4 py-2 text-base" onClick={() => navigator.clipboard.writeText(done.code)}>Copiar código</button>
        <p className="mt-4 text-base text-mist">Guárdalo. Consulta el estado con {done.email}. Todavía no se ha cobrado nada.</p>
        <a href={page(`/estado/?code=${done.code}`)} className="mt-6 inline-flex bg-brand px-5 py-3 text-sm font-semibold text-white">Consultar estado</a>
      </section>
    );
  }

  return (
    <section id="inscripcion" className="border-t border-line">
      <div id="track-inscripcion" className="sr-only">Track Day</div>
      <form onSubmit={onSubmit} className="mx-auto max-w-6xl px-5 py-16 sm:px-6">
        <div className="max-w-3xl border-l-2 border-brand pl-5">
          <p className="text-sm text-sand">Inscripción</p>
          <h2 className="mt-2 font-display text-5xl uppercase leading-none tracking-wide">Tu inscripción</h2>
          <p className="mt-4 text-lg text-mist">Exposición o Track Day. Tres fotos. No pagas hasta que te digamos que entras.</p>
        </div>
        <div className="absolute -left-[9999px]" aria-hidden="true">
          <input name="company_site" tabIndex={-1} autoComplete="off" />
        </div>
        <div className="mt-8 flex flex-wrap gap-2">
          {(["exposicion", "track"] as const).map((item) => (
            <button key={item} type="button" onClick={() => { setKind(item); setValues((current) => ({ ...current, categories: [] })); }} className={`px-4 py-2 text-sm ${kind === item ? "bg-brand text-white" : "border border-line"}`}>
              {item === "exposicion" ? "Exposición" : "Track Day"}
            </button>
          ))}
        </div>
        <p className="mt-4 text-sm text-sand">
          {kind === "exposicion"
            ? `Cuota si entras: ${formatEur(event.exhibitor.feeEur)}${values.tshirt === "si" ? ` + camiseta ${formatEur(event.merch.tshirtEur)}` : ""}. ${event.exhibitor.dropoff}`
            : `100 € + seguro, o 190 € + seguro. Seguro (40 €, importe demo). ${values.trackDays === "ambos" ? "190 + 40" : "100 + 40"}${values.tshirt === "si" ? " + 10" : ""} = ${formatEur(quote.total)}.`}
        </p>
        {kind === "track" ? (
          <p className="mt-2 text-sm text-mist">
            Plazas limitadas: sábado quedan {spotsLeft("sabado")} de {event.track.spotsPerDay}. Domingo quedan {spotsLeft("domingo")} de {event.track.spotsPerDay}.
          </p>
        ) : null}
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <Field label="Piloto" required error={fields.ownerName}><input required minLength={3} autoComplete="name" aria-required="true" className={inputClass} value={values.ownerName} onChange={(event) => setValues({ ...values, ownerName: event.target.value })} /></Field>
          <Field label="Copiloto" required error={fields.copilotName}><input required minLength={3} autoComplete="name" aria-required="true" className={inputClass} value={values.copilotName} onChange={(event) => setValues({ ...values, copilotName: event.target.value })} /></Field>
          <Field label="Correo" required error={fields.email}><input required type="email" autoComplete="email" aria-required="true" className={inputClass} value={values.email} onChange={(event) => setValues({ ...values, email: event.target.value })} /></Field>
          <Field label="Teléfono" required error={fields.phone}><input required minLength={9} autoComplete="tel" aria-required="true" className={inputClass} value={values.phone} onChange={(event) => setValues({ ...values, phone: event.target.value })} /></Field>
          <Field label="Ciudad" required error={fields.city}><input required minLength={2} autoComplete="address-level2" aria-required="true" className={inputClass} value={values.city} onChange={(event) => setValues({ ...values, city: event.target.value })} /></Field>
          <Field label="Matrícula" required error={fields.plate}><input required minLength={4} autoComplete="off" aria-required="true" className={inputClass} value={values.plate} onChange={(event) => setValues({ ...values, plate: event.target.value })} /></Field>
          <Field label="Marca" required error={fields.carMake}><input required minLength={2} autoComplete="off" aria-required="true" className={inputClass} value={values.carMake} onChange={(event) => setValues({ ...values, carMake: event.target.value })} /></Field>
          <Field label="Modelo" required error={fields.carModel}><input required minLength={1} autoComplete="off" aria-required="true" className={inputClass} value={values.carModel} onChange={(event) => setValues({ ...values, carModel: event.target.value })} /></Field>
          <Field label="Año" required error={fields.carYear}><input required type="number" min={1960} max={2027} className={inputClass} value={values.carYear} onChange={(event) => setValues({ ...values, carYear: event.target.value })} /></Field>
          <Field label="Instagram"><input autoComplete="off" className={inputClass} value={values.instagram} onChange={(event) => setValues({ ...values, instagram: event.target.value })} /></Field>
          <Field label="Modificaciones estéticas" required error={fields.modsAesthetic} className="sm:col-span-2"><textarea required minLength={10} rows={3} className={inputClass} value={values.modsAesthetic} onChange={(event) => setValues({ ...values, modsAesthetic: event.target.value })} /></Field>
          <Field label="Motor y mecánica" required error={fields.modsMechanical} className="sm:col-span-2"><textarea required minLength={10} rows={3} className={inputClass} value={values.modsMechanical} onChange={(event) => setValues({ ...values, modsMechanical: event.target.value })} /></Field>
        </div>
        <fieldset className="mt-6">
          <legend className="text-sm">Categorías {kind === "track" ? "de Track Day" : "de tuning"}</legend>
          {fields.categories ? <p className="text-sm text-sand">{fields.categories}</p> : null}
          <div className="mt-2 flex flex-wrap gap-2">
            {categories.map((category) => (
              <label key={category.id} className={`border px-3 py-2 text-sm ${values.categories.includes(category.id) ? "border-brand bg-brand/20" : "border-line"}`}>
                <input type="checkbox" className="sr-only" checked={values.categories.includes(category.id)} onChange={() => setValues({ ...values, categories: toggle(values.categories, category.id) })} />
                {category.name}
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className="mt-6">
          <legend className="text-sm">¿Compite también en car audio?</legend>
          <div className="mt-2 flex gap-3 text-sm">
            <label><input type="radio" checked={values.audioCompete === "no"} onChange={() => setValues({ ...values, audioCompete: "no" })} /> No</label>
            <label><input type="radio" checked={values.audioCompete === "si"} onChange={() => setValues({ ...values, audioCompete: "si" })} /> Sí</label>
          </div>
          {values.audioCompete === "si" ? (
            <div className="mt-3">
              <div className="flex flex-wrap gap-2">
                {audioOptions.map((option) => (
                  <label key={option.id} className={`border px-3 py-2 text-sm ${values.audioCategories.includes(option.id) ? "border-brand" : "border-line"}`}>
                    <input type="checkbox" className="sr-only" checked={values.audioCategories.includes(option.id)} onChange={() => setValues({ ...values, audioCategories: toggle(values.audioCategories, option.id) })} />
                    {option.label}
                  </label>
                ))}
              </div>
              {fields.audioCategories ? <p className="mt-2 text-sm text-sand">{fields.audioCategories}</p> : null}
              <Field label="Equipo de audio" error={fields.audioEquipment}><textarea rows={3} className={inputClass} value={values.audioEquipment} onChange={(event) => setValues({ ...values, audioEquipment: event.target.value })} /></Field>
            </div>
          ) : null}
        </fieldset>
        {kind === "track" ? (
          <fieldset id="datos-track" className="mt-6 grid gap-4 sm:grid-cols-2">
            <legend className="sm:col-span-2 text-sm">Track Day</legend>
            <Field label="Días" error={fields.trackDays}>
              <select className={inputClass} value={values.trackDays} onChange={(event) => setValues({ ...values, trackDays: event.target.value as typeof values.trackDays })}>
                <option value="sabado">Sábado 28 · {formatEur(event.track.oneDayEur)} + seguro</option>
                <option value="domingo">Domingo 29 · {formatEur(event.track.oneDayEur)} + seguro</option>
                <option value="ambos">Sábado y domingo · {formatEur(event.track.twoDaysEur)} + seguro</option>
              </select>
            </Field>
            <Field label="Nivel" error={fields.trackLevel}>
              <select className={inputClass} value={values.trackLevel} onChange={(event) => setValues({ ...values, trackLevel: event.target.value as typeof values.trackLevel })}>
                {event.track.levels.map((level) => (
                  <option key={level.id} value={level.id}>{level.name}</option>
                ))}
              </select>
            </Field>
            <p className="sm:col-span-2 text-sm text-mist">{event.track.levels.find((level) => level.id === values.trackLevel)?.note}</p>
            {values.trackLevel === "pro" ? (
              <>
                <Field label="Federación" error={fields.federationName}><input className={inputClass} value={values.federationName} onChange={(event) => setValues({ ...values, federationName: event.target.value })} /></Field>
                <Field label="Nº de licencia federativa" error={fields.federationLicence}><input className={inputClass} value={values.federationLicence} onChange={(event) => setValues({ ...values, federationLicence: event.target.value })} /></Field>
              </>
            ) : null}
            <Field label="Equipamiento de seguridad" error={fields.trackGear}><input className={inputClass} value={values.trackGear} onChange={(event) => setValues({ ...values, trackGear: event.target.value })} /></Field>
            <Field label="Neumáticos" error={fields.trackTyres}><input className={inputClass} value={values.trackTyres} onChange={(event) => setValues({ ...values, trackTyres: event.target.value })} /></Field>
            <Field label="Permiso de conducir" error={fields.trackLicence}><input className={inputClass} value={values.trackLicence} onChange={(event) => setValues({ ...values, trackLicence: event.target.value })} /></Field>
          </fieldset>
        ) : null}
        <fieldset id="fotos-coche" className="mt-6">
          <legend className="text-base">Fotos del coche</legend>
          <p className="text-base text-mist">Tres huecos obligatorios. Si quieres, añade extras hasta 8.</p>
          {fields.photos ? <p className="text-base text-sand">{fields.photos}</p> : null}
          <div
            onDragOver={(event) => { event.preventDefault(); setDrag(true); }}
            onDragLeave={() => setDrag(false)}
            onDrop={(event) => { event.preventDefault(); setDrag(false); addFiles(event.dataTransfer.files); }}
            className={`mt-3 grid gap-3 sm:grid-cols-3 ${drag ? "bg-brand/10" : ""}`}
          >
            {["Frontal", "Trasera / lateral", "Interior / motor"].map((label, index) => (
              <label key={label} className="block border border-dashed border-line p-3 text-center">
                {previews[index] ? (
                  <img src={previews[index]} alt={label} width={320} height={240} className="aspect-[4/3] w-full object-cover" />
                ) : (
                  <span className="flex aspect-[4/3] items-center justify-center bg-ink-deep text-base text-mist">Añadir foto</span>
                )}
                <span className="mt-2 block text-sm">{label}</span>
                <input type="file" accept="image/jpeg,image/png,image/webp" className="mt-2 w-full text-sm" onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (!file) return;
                  const next = [...files];
                  next[index] = file;
                  const compact = next.filter(Boolean);
                  while (compact.length < next.length && compact.length < index) compact.push(next[compact.length]);
                  const ordered = [0, 1, 2].map((slot) => next[slot]).filter((item): item is File => Boolean(item));
                  const rest = next.slice(3);
                  const merged = [...ordered, ...rest].slice(0, 8);
                  previews.forEach((url) => URL.revokeObjectURL(url));
                  setFiles(merged);
                  setPreviews(merged.map((item) => URL.createObjectURL(item)));
                }} />
              </label>
            ))}
          </div>
          {previews.slice(3).length > 0 ? (
            <div className="mt-3 grid grid-cols-3 gap-2">
              {previews.slice(3).map((src) => (
                <img key={src} src={src} alt="Foto extra" width={240} height={180} className="aspect-[4/3] w-full object-cover" />
              ))}
            </div>
          ) : null}
        </fieldset>
        <fieldset className="mt-6">
          <legend className="text-sm">Camiseta del evento, opcional (+{formatEur(event.merch.tshirtEur)})</legend>
          <label className="mt-2 block text-sm"><input type="checkbox" checked={values.tshirt === "si"} onChange={(event) => setValues({ ...values, tshirt: event.target.checked ? "si" : "no" })} /> Añadir camiseta</label>
          {values.tshirt === "si" ? (
            <Field label="Talla" error={fields.tshirtSize}>
              <select className={inputClass} value={values.tshirtSize} onChange={(event) => setValues({ ...values, tshirtSize: event.target.value })}>
                {event.merch.sizes.map((size) => <option key={size}>{size}</option>)}
              </select>
            </Field>
          ) : null}
        </fieldset>
        <label className="mt-6 flex items-start gap-3 text-sm text-mist">
          <input type="checkbox" required checked={values.rules} onChange={(event) => setValues({ ...values, rules: event.target.checked })} className="mt-1 h-5 w-5 accent-[#821812]" />
          <span>He leído las bases. Las fotos son del coche que va a entrar y acepto que Evolon pueda decir que no.</span>
        </label>
        {fields.rules ? <p className="text-sm text-sand">{fields.rules}</p> : null}
        {error ? <p className="mt-4 text-sm text-sand" role="alert">{error}</p> : null}
        <button type="submit" disabled={pending} className="mt-6 bg-brand px-5 py-3 text-sm font-semibold text-white disabled:opacity-60">
          {pending ? "Enviando…" : "Enviar candidatura"}
        </button>
      </form>
    </section>
  );
}

function Field({ label, error, required, children, className = "" }: { label: string; error?: string; required?: boolean; children: React.ReactNode; className?: string }) {
  return (
    <label className={`block text-base ${className}`}>
      {label}
      {required ? <span className="text-sand"> *</span> : null}
      {children}
      {error ? <span className="mt-1 block text-sand">{error}</span> : null}
    </label>
  );
}
