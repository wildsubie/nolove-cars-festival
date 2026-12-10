"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { event, registrationTotalEur } from "@/data/event";
import { formatCents, formatEur, formatWhen, statusLabel } from "@/lib/format";
import { page } from "@/lib/base";
import { counts, findApplicationByCode, getOrder, isAdminSession, listApplications, listEmails, listMessages, listOrders, loginAdmin, payApplication, payOrder } from "@/lib/demo-store";
import { AdminDashboard } from "@/components/admin-dashboard";
import { EvolonLogo, OrganizerLockup, Wordmark } from "@/components/logo";
import { Shell } from "@/components/shell";

function useSearch() {
  const [search, setSearch] = useState<string | null>(null);
  useEffect(() => setSearch(window.location.search), []);
  return search;
}

export function TicketDemo() {
  const search = useSearch();
  if (search === null) return <Shell><p className="px-5 py-16 text-mist">Cargando el pedido…</p></Shell>;
  const orderId = new URLSearchParams(search).get("order") ?? "";
  const order = orderId ? getOrder(orderId) : null;
  if (!order || order.kind !== "public") {
    return (
      <Shell>
        <div className="mx-auto max-w-xl px-5 py-16">
          <h1 className="font-display text-5xl tracking-wide">Pedido no encontrado</h1>
          <a href={page("/#entradas")} className="mt-6 inline-flex text-sand underline">Volver a entradas</a>
        </div>
      </Shell>
    );
  }
  return (
    <Shell>
      <div className="mx-auto max-w-xl px-5 py-12">
        <h1 className="font-display text-5xl uppercase leading-none tracking-wide">Tu entrada</h1>
        <p className="mt-4 text-lg leading-relaxed">Modo demostración: pulsa para simular el pago. No se cobra nada.</p>
        <dl className="mt-6 space-y-3 border border-line p-5 text-base">
          <div className="flex justify-between gap-4"><dt>Código</dt><dd className="font-mono">{order.code}</dd></div>
          <div className="flex justify-between gap-4"><dt>Entrada</dt><dd>{order.quantity} × {order.tierName}</dd></div>
          <div className="flex justify-between gap-4"><dt>Total</dt><dd>{formatCents(order.amountCents)}</dd></div>
        </dl>
        {order.status === "pagado" ? (
          <a href={page(`/compra/exito/?order=${order.id}`)} className="mt-6 inline-flex min-h-12 items-center bg-brand px-5 py-3 text-base font-semibold text-white">Ver la entrada</a>
        ) : (
          <button
            className="mt-6 min-h-12 bg-brand px-5 py-3 text-base font-semibold text-white"
            onClick={() => {
              payOrder(order.id);
              window.location.href = page(`/compra/exito/?order=${order.id}`);
            }}
          >
            Simular el pago
          </button>
        )}
        <a href={page("/#entradas")} className="mt-6 flex min-h-11 items-center text-base text-sand">Volver</a>
        <p className="mt-6 text-base text-mist">{event.name} · {event.schedule.label}</p>
      </div>
    </Shell>
  );
}

export function TicketSuccess() {
  const search = useSearch();
  const [qr, setQr] = useState("");
  const orderId = search ? new URLSearchParams(search).get("order") ?? "" : "";
  const order = search && orderId ? getOrder(orderId) : null;
  const paid = order?.status === "pagado";
  const ticketCode = order?.code ?? "";
  useEffect(() => {
    if (!ticketCode) return;
    QRCode.toDataURL(ticketCode, { margin: 1, width: 180, color: { dark: "#1d1d1d", light: "#00000000" } }).then(setQr).catch(() => setQr(""));
  }, [ticketCode]);
  return (
    <Shell>
      <div className="mx-auto max-w-xl px-5 py-12">
        <div className="bg-paper p-6 text-ink sm:p-8">
          <OrganizerLockup tone="light" size="sm" />
          <div className="mt-8">
            <Wordmark tone="dark" size="md" showLine />
          </div>
          <h1 className="mt-2 font-display text-6xl leading-none tracking-wide">{search === null ? "Entrada" : paid ? "Entrada confirmada" : "Pago en curso"}</h1>
          {order ? (
            <>
              <p className="mt-4 font-mono text-lg">{order.code}</p>
              {paid && qr ? <img src={qr} alt={`Código QR de ${order.code}`} className="mt-4 w-40 bg-white p-2" /> : null}
              <dl className="mt-6 space-y-2 text-sm">
                <div className="flex justify-between gap-4 border-t border-neutral-200 pt-2"><dt>Nombre</dt><dd>{order.name}</dd></div>
                <div className="flex justify-between gap-4 border-t border-neutral-200 pt-2"><dt>Entrada</dt><dd>{order.tierName}</dd></div>
                <div className="flex justify-between gap-4 border-t border-neutral-200 pt-2"><dt>Cantidad</dt><dd>{order.quantity}</dd></div>
                <div className="flex justify-between gap-4 border-t border-neutral-200 pt-2"><dt>Total</dt><dd>{formatCents(order.amountCents)}</dd></div>
                <div className="flex justify-between gap-4 border-t border-neutral-200 pt-2"><dt>Estado</dt><dd>{paid ? "Pagado" : "Pendiente"}</dd></div>
                {order.paidAt ? (
                  <div className="flex justify-between gap-4 border-t border-neutral-200 pt-2"><dt>Fecha</dt><dd>{formatWhen(order.paidAt)}</dd></div>
                ) : null}
              </dl>
              <p className="mt-6 text-sm leading-relaxed text-neutral-600">
                {event.venue.name}, {event.schedule.label}. En la puerta basta este código y el correo {order.email}.
              </p>
            </>
          ) : (
            <p className="mt-4 text-sm text-neutral-600">{search === null ? "Cargando…" : "No encontramos el pedido."}</p>
          )}
        </div>
        <a href={page("/")} className="mt-6 inline-flex text-sm text-sand underline">Volver al evento</a>
      </div>
    </Shell>
  );
}

export function ExhibitorPay() {
  const search = useSearch();
  if (search === null) return <Shell><p className="px-5 py-16 text-mist">Cargando la cuota…</p></Shell>;
  const code = new URLSearchParams(search).get("code") ?? "";
  const application = code ? findApplicationByCode(code) : null;
  if (!application) {
    return (
      <Shell>
        <div className="mx-auto max-w-xl px-5 py-16">
          <h1 className="font-display text-5xl tracking-wide">Candidatura no encontrada</h1>
          <a href={page("/estado/")} className="mt-6 inline-flex text-sand underline">Consultar estado</a>
        </div>
      </Shell>
    );
  }
  const fee = registrationTotalEur({
    kind: application.details.kind,
    days: application.details.trackDays === "ambos" ? 2 : 1,
    tshirt: application.details.tshirt,
  }).total;
  return (
    <Shell>
      <div className="mx-auto max-w-xl px-5 py-12">
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-sand">Cuota de expositor</p>
        <h1 className="mt-2 font-display text-6xl tracking-wide">{application.code}</h1>
        <p className="mt-3 text-mist">{application.ownerName} · {application.carMake} {application.carModel}</p>
        <p className="mt-4 text-sm text-mist">Estado: {statusLabel[application.status]}. Cuota de esta edición: {formatEur(fee)}.</p>
        {application.status === "pagado" ? (
          <a href={page(`/candidatura/pago/exito/?code=${application.code}`)} className="mt-6 inline-flex bg-brand px-5 py-3 text-sm font-semibold text-white">Ver confirmación</a>
        ) : null}
        {application.status === "seleccionado" ? (
          <button
            className="mt-6 bg-brand px-5 py-3 text-sm font-semibold text-white"
            onClick={() => {
              payApplication(application.code);
              window.location.href = page(`/candidatura/pago/exito/?code=${application.code}`);
            }}
          >
            Pagar cuota en modo demostración
          </button>
        ) : null}
        {application.status === "pendiente" ? <p className="mt-6 text-sm text-mist">Todavía no hay selección. No corresponde pagar.</p> : null}
        {application.status === "rechazado" ? <p className="mt-6 text-sm text-mist">Esta candidatura está rechazada.</p> : null}
        <p className="mt-4 text-xs leading-relaxed text-mist">No se cobra nada. El botón deja la candidatura como pagada en este navegador.</p>
      </div>
    </Shell>
  );
}

export function ExhibitorPaid() {
  const search = useSearch();
  const code = search ? new URLSearchParams(search).get("code") ?? "" : "";
  const application = search && code ? findApplicationByCode(code) : null;
  return (
    <Shell>
      <div className="mx-auto max-w-xl px-5 py-12">
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-sand">{event.organizer.name}</p>
        <h1 className="mt-2 font-display text-6xl tracking-wide">{application?.status === "pagado" ? "Plaza confirmada" : "Confirmando el pago"}</h1>
        {application ? (
          <>
            <p className="mt-4 font-mono text-lg">{application.code}</p>
            <p className="mt-2 text-mist">{application.carMake} {application.carModel} · {statusLabel[application.status]}</p>
            <p className="mt-4 text-sm leading-relaxed text-mist">
              {application.status === "pagado"
                ? `La cuota está pagada. Te esperamos en ${event.venue.name} el ${event.schedule.label}.`
                : "Si acabas de confirmar, recarga en unos segundos."}
            </p>
          </>
        ) : (
          <p className="mt-4 text-sm text-mist">{search === null ? "Cargando…" : "No encontramos la candidatura de este pago."}</p>
        )}
        <a href={page("/estado/")} className="mt-6 inline-flex text-sm text-sand underline">Consultar estado</a>
      </div>
    </Shell>
  );
}

export function AdminLoginForm() {
  const [error, setError] = useState(false);
  useEffect(() => {
    if (isAdminSession()) window.location.replace(page("/admin/"));
  }, []);
  return (
    <main className="flex min-h-screen items-center justify-center bg-ink px-5 py-16">
      <div className="w-full max-w-md border border-line bg-panel p-6 sm:p-8">
        <EvolonLogo className="h-10 w-auto" />
        <p className="mt-8 font-mono text-[11px] uppercase tracking-[0.22em] text-sand">Organización</p>
        <h1 className="mt-2"><Wordmark size="md" showLine /></h1>
        <p className="mt-3 font-display text-3xl tracking-wide">Panel</p>
        <p className="mt-3 text-sm text-mist">Candidaturas, fotos, enlaces de pago y pedidos.</p>
        <form
          className="mt-6"
          onSubmit={(formEvent) => {
            formEvent.preventDefault();
            const password = String(new FormData(formEvent.currentTarget).get("password") ?? "");
            if (!loginAdmin(password)) {
              setError(true);
              return;
            }
            window.location.href = page("/admin/");
          }}
        >
          <label className="block text-sm">
            Contraseña
            <input type="password" name="password" required autoFocus className="mt-1 w-full border border-line bg-ink px-3 py-3 text-base" />
          </label>
          {error ? <p className="mt-3 text-sm text-sand">Contraseña incorrecta.</p> : null}
          <button className="mt-4 w-full bg-brand px-4 py-3 text-sm font-semibold text-white">Entrar</button>
        </form>
        <p className="mt-4 text-xs leading-relaxed text-mist">Solo demo. Contraseña: <span className="text-paper">voltaje-demo</span>.</p>
        <a href={page("/")} className="mt-6 inline-block text-sm text-sand">Volver al evento</a>
      </div>
    </main>
  );
}

export function AdminGate() {
  const search = useSearch();
  const [allowed, setAllowed] = useState<boolean | null>(null);
  useEffect(() => {
    if (!isAdminSession()) {
      window.location.replace(page("/admin/login/"));
      setAllowed(false);
      return;
    }
    setAllowed(true);
  }, []);
  if (!allowed || search === null) return <p className="px-5 py-16 text-mist">Abriendo el panel…</p>;
  const params = new URLSearchParams(search);
  const estado = params.get("estado") ?? "";
  const allowedStatus = ["pendiente", "seleccionado", "rechazado", "pagado"];
  const filter = allowedStatus.includes(estado) ? estado : undefined;
  const applications = listApplications(filter);
  const selected = params.get("id") ? applications.find((row) => row.id === params.get("id")) ?? listApplications().find((row) => row.id === params.get("id")) ?? null : (applications[0] ?? null);
  return (
    <AdminDashboard
      applications={applications}
      selected={selected}
      orders={listOrders()}
      messages={listMessages()}
      emails={listEmails()}
      stats={counts()}
      estado={filter ?? ""}
      aviso={params.get("aviso")}
      error={params.get("error")}
      stripe={false}
    />
  );
}
