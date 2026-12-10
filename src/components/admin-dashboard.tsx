"use client";

import { audioById, categoryById, topicLabel } from "@/data/event";
import { page } from "@/lib/base";
import { logoutAdmin, reviewApplication } from "@/lib/demo-store";
import { formatCents, formatWhen, statusLabel, type AppStatus } from "@/lib/format";
import type { Application, ContactMessage, EmailLog, Order } from "@/lib/types";
import { CopyLink } from "@/components/copy-link";
import { EvolonLogo } from "@/components/logo";

const filters: { id: string; label: string }[] = [
  { id: "", label: "Todas" },
  { id: "pendiente", label: "Pendientes" },
  { id: "seleccionado", label: "Seleccionadas" },
  { id: "pagado", label: "Pagadas" },
  { id: "rechazado", label: "Rechazadas" },
];

const pill: Record<AppStatus, string> = {
  pendiente: "bg-amber-200/15 text-amber-100",
  seleccionado: "bg-white/10 text-paper",
  rechazado: "bg-white/5 text-mist",
  pagado: "bg-brand text-white",
};

export function AdminDashboard({
  applications,
  selected,
  orders,
  messages,
  emails,
  stats,
  estado,
  aviso,
  error,
  stripe,
}: {
  applications: Application[];
  selected: Application | null;
  orders: Order[];
  messages: ContactMessage[];
  emails: EmailLog[];
  stats: { byStatus: Record<string, number>; paidOrders: number; revenueCents: number };
  estado: string;
  aviso: string | null;
  error: string | null;
  stripe: boolean;
}) {
  const notices: Record<string, string> = {
    seleccionado: "Candidatura seleccionada. Enlace de pago generado y correo registrado.",
    rechazado: "Candidatura rechazada. El correo de aviso está en el registro.",
    pendiente: "La candidatura vuelve a pendiente y el enlace de pago queda retirado.",
    "ya-pagada": "Esa candidatura ya está pagada.",
  };
  const errors: Record<string, string> = {
    pago: "No se ha podido crear el enlace de pago.",
    decision: "Esa acción no vale.",
    "no-existe": "No encontramos la candidatura.",
  };

  return (
    <div className="min-h-screen bg-ink text-paper">
      <header className="border-b border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-5 py-4">
          <a href={page("/")} className="flex items-center gap-3">
            <EvolonLogo className="h-7 w-auto" />
            <span className="font-display text-2xl tracking-wide">Panel</span>
          </a>
          <p className="text-xs text-mist">{stripe ? "Pagos: Stripe test" : "Pagos: modo demostración"}</p>
          <button
            className="ml-auto text-sm text-mist hover:text-paper"
            onClick={() => {
              logoutAdmin();
              window.location.href = page("/admin/login/");
            }}
          >
            Salir
          </button>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-8">
        {aviso && notices[aviso] ? <p className="mb-4 border border-brand bg-brand/15 px-4 py-3 text-sm">{notices[aviso]}</p> : null}
        {error && errors[error] ? <p className="mb-4 border border-sand/40 px-4 py-3 text-sm text-sand">{errors[error]}</p> : null}
        <div className="grid gap-3 sm:grid-cols-3">
          <Stat label="Pendientes" value={String(stats.byStatus.pendiente ?? 0)} />
          <Stat label="Seleccionadas" value={String(stats.byStatus.seleccionado ?? 0)} />
          <Stat label="Ingresos confirmados" value={formatCents(stats.revenueCents)} hint={`${stats.paidOrders} pedidos pagados`} />
        </div>

        <div className="mt-8 flex flex-wrap gap-2">
          {filters.map((filter) => {
            const active = estado === filter.id;
            const href = filter.id ? page(`/admin/?estado=${filter.id}`) : page("/admin/");
            return (
              <a key={filter.id || "todas"} href={href} className={`px-3 py-1.5 text-sm ${active ? "bg-brand text-white" : "border border-line text-mist"}`}>
                {filter.label}
              </a>
            );
          })}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <ul className="space-y-2">
            {applications.map((application) => {
              const params = new URLSearchParams();
              if (estado) params.set("estado", estado);
              params.set("id", application.id);
              const active = selected?.id === application.id;
              return (
                <li key={application.id}>
                  <a href={page(`/admin/?${params.toString()}`)} className={`block border p-4 ${active ? "border-brand" : "border-line"}`}>
                    <span className="flex items-center justify-between gap-3">
                      <span className="font-mono text-xs">{application.code}</span>
                      <span className={`px-2 py-0.5 text-[10px] uppercase tracking-[0.14em] ${pill[application.status]}`}>
                        {statusLabel[application.status]}
                      </span>
                    </span>
                    <span className="mt-2 block">{application.ownerName}</span>
                    <span className="block text-sm text-mist">
                      {application.carMake} {application.carModel} · {application.carYear}
                    </span>
                  </a>
                </li>
              );
            })}
            {applications.length === 0 ? <li className="text-sm text-mist">No hay candidaturas en este filtro.</li> : null}
          </ul>

          {selected ? <Detail application={selected} /> : <p className="text-sm text-mist">Elige una candidatura para ver fotos y decidir.</p>}
        </div>

        <section className="mt-12">
          <h2 className="font-display text-4xl tracking-wide">Pedidos</h2>
          <div className="mt-4 overflow-x-auto border border-line">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-panel text-mist">
                <tr>
                  <th className="px-3 py-2 font-medium">Código</th>
                  <th className="px-3 py-2 font-medium">Tipo</th>
                  <th className="px-3 py-2 font-medium">Nombre</th>
                  <th className="px-3 py-2 font-medium">Importe</th>
                  <th className="px-3 py-2 font-medium">Estado</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id} className="border-t border-line">
                    <td className="px-3 py-2 font-mono text-xs">{order.code}</td>
                    <td className="px-3 py-2">{order.tierName}</td>
                    <td className="px-3 py-2">{order.name}</td>
                    <td className="px-3 py-2">{formatCents(order.amountCents)}</td>
                    <td className="px-3 py-2">{order.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="mt-12 grid gap-8 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-4xl tracking-wide">Mensajes</h2>
            <ul className="mt-4 space-y-3">
              {messages.map((message) => (
                <li key={message.id} className="border border-line p-4 text-sm">
                  <p className="text-sand">{topicLabel(message.topic)}</p>
                  <p className="mt-1">{message.name}</p>
                  <p className="text-mist">{message.email}</p>
                  <p className="mt-2 leading-relaxed">{message.body}</p>
                  <p className="mt-2 text-xs text-mist">{formatWhen(message.createdAt)}</p>
                </li>
              ))}
              {messages.length === 0 ? <li className="text-sm text-mist">Todavía no hay mensajes.</li> : null}
            </ul>
          </div>
          <div>
            <h2 className="font-display text-4xl tracking-wide">Correos</h2>
            <p className="mt-2 text-xs text-mist">Si no hay clave de Resend, se guardan aquí y en el log del servidor.</p>
            <ul className="mt-4 space-y-3">
              {emails.map((mail) => (
                <li key={mail.id} className="border border-line p-4 text-sm">
                  <p className="text-sand">
                    {mail.status} · {mail.toEmail}
                  </p>
                  <p className="mt-1 font-medium">{mail.subject}</p>
                  <details className="mt-2">
                    <summary className="cursor-pointer text-base">Leer</summary>
                    <pre className="mt-2 whitespace-pre-wrap font-sans text-base leading-relaxed text-mist">{mail.body}</pre>
                  </details>
                  {mail.error ? <p className="mt-2 text-xs text-sand">{mail.error}</p> : null}
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
    </div>
  );
}

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="border border-line bg-panel p-4">
      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-sand">{label}</p>
      <p className="mt-2 font-display text-4xl tracking-wide">{value}</p>
      {hint ? <p className="text-xs text-mist">{hint}</p> : null}
    </div>
  );
}

function Detail({ application }: { application: Application }) {
  const category = categoryById(application.categoryId);
  const audio = application.audioClassId ? audioById(application.audioClassId) : null;
  const socials = [
    ["Instagram", application.instagram],
    ["TikTok", application.tiktok],
    ["YouTube", application.youtube],
    ["Web", application.website],
  ].filter((entry): entry is [string, string] => Boolean(entry[1]));

  return (
    <article className="border border-line p-5">
      <p className={`inline-block px-2 py-0.5 text-[10px] uppercase tracking-[0.14em] ${pill[application.status]}`}>
        {statusLabel[application.status]}
      </p>
      <h2 className="mt-3 font-display text-5xl tracking-wide">{application.code}</h2>
      <p className="mt-2">
        {application.ownerName} · {application.city}
      </p>
      <p className="text-sm text-mist">
        {application.email} · {application.phone}
      </p>
      <p className="mt-4 font-medium">
        {application.carMake} {application.carModel} · {application.carYear}
      </p>
      <p className="text-sm text-sand">{category?.name ?? application.categoryId}</p>
      {audio ? (
        <p className="text-sm text-mist">
          Audio: {audio.klass.name} ({audio.modality.name})
        </p>
      ) : null}
      <p className="mt-3 text-sm leading-relaxed text-mist">{application.modifications}</p>
      {application.details.plate ? (
        <div className="mt-3 text-sm text-mist">
          <p>{application.details.kind === "track" ? "Track Day" : "Exposición"} · {application.details.plate}</p>
          <p>Copiloto: {application.details.copilotName}</p>
          {application.details.trackLevel ? <p>Nivel: {application.details.trackLevel} · Días: {application.details.trackDays}</p> : null}
          {application.details.federationName ? <p>Federación: {application.details.federationName} · Licencia {application.details.federationLicence}</p> : null}
          {application.details.tshirt ? <p>Camiseta {application.details.tshirtSize}</p> : null}
        </div>
      ) : null}
      {socials.length > 0 ? (
        <ul className="mt-3 space-y-1 text-sm">
          {socials.map(([label, value]) => (
            <li key={label}>
              <span className="text-mist">{label}: </span>
              {value.startsWith("https://") ? (
                <a href={value} className="underline" rel="noreferrer noopener">
                  {value}
                </a>
              ) : (
                value
              )}
            </li>
          ))}
        </ul>
      ) : null}
      <div className="mt-4 grid grid-cols-2 gap-2">
        {application.photos.map((photo) => (
          photo.dataUrl ? (
            <a key={photo.id} href={photo.dataUrl} target="_blank" rel="noreferrer">
              <img src={photo.dataUrl} alt="" className="aspect-[16/9] w-full object-cover" />
            </a>
          ) : null
        ))}
      </div>
      <p className="mt-3 text-xs text-mist">Recibida {formatWhen(application.createdAt)}</p>
      {application.paymentUrl ? <CopyLink url={absolute(application.paymentUrl)} /> : null}
      {application.reviewerNote ? <p className="mt-3 text-sm text-mist">Nota: {application.reviewerNote}</p> : null}
      {application.status !== "pagado" ? (
        <form
          className="mt-5 grid gap-3"
          onSubmit={(formEvent) => {
            formEvent.preventDefault();
            const submitter = (formEvent.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
            const data = new FormData(formEvent.currentTarget, submitter ?? undefined);
            const decision = String(data.get("decision") ?? submitter?.value ?? "");
            const note = String(data.get("note") ?? "");
            const result = reviewApplication(application.id, decision, note);
            const key = result === "no-existe" || result === "decision" ? "error" : "aviso";
            window.location.href = page(`/admin/?id=${application.id}&${key}=${result}`);
          }}
        >
          <label className="text-sm">
            Nota para el correo (opcional)
            <textarea name="note" rows={3} defaultValue={application.reviewerNote ?? ""} className="mt-1 w-full border border-line bg-ink px-3 py-2 text-sm" />
          </label>
          <div className="flex flex-wrap gap-2">
            <button name="decision" value="seleccionado" className="bg-brand px-4 py-2 text-sm font-semibold text-white">
              {application.paymentUrl ? "Reenviar selección" : "Seleccionar y crear enlace de pago"}
            </button>
            <button name="decision" value="rechazado" className="border border-line px-4 py-2 text-sm">
              Rechazar
            </button>
            {application.status !== "pendiente" ? (
              <button name="decision" value="pendiente" className="border border-line px-4 py-2 text-sm">
                Volver a pendiente
              </button>
            ) : null}
          </div>
        </form>
      ) : (
        <p className="mt-4 text-sm">Cuota pagada{application.paidAt ? ` el ${formatWhen(application.paidAt)}` : ""}.</p>
      )}
    </article>
  );
}

function absolute(url: string) {
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  const path = page(url);
  if (typeof window === "undefined") return path;
  return `${window.location.origin}${path}`;
}
