import "server-only";
import { randomUUID } from "crypto";
import { event, audioById, categoryById } from "@/data/event";
import { formatCents, formatEur } from "@/lib/format";
import type { Application, Order } from "@/lib/types";
import { insertEmail } from "@/server/db";

type Mail = {
  to: string;
  subject: string;
  text: string;
  relatedType?: string;
  relatedId?: string;
};

export async function sendEmail(mail: Mail) {
  let status = "logged";
  let error: string | null = null;
  const key = process.env.RESEND_API_KEY?.trim();
  if (key) {
    const from = process.env.EMAIL_FROM?.trim() || `${event.name} <hola@nolove.example>`;
    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from,
          to: mail.to,
          subject: mail.subject,
          text: mail.text,
        }),
      });
      if (!response.ok) {
        status = "error";
        error = (await response.text()).slice(0, 500);
      } else {
        status = "sent";
      }
    } catch (cause) {
      status = "error";
      error = cause instanceof Error ? cause.message : "No se pudo enviar el correo";
    }
  } else {
    console.log(`\n[NO LOVE email · sin proveedor]\nPara: ${mail.to}\nAsunto: ${mail.subject}\n${mail.text}\n`);
  }

  insertEmail({
    id: randomUUID(),
    toEmail: mail.to,
    subject: mail.subject,
    body: mail.text,
    status,
    error,
    relatedType: mail.relatedType,
    relatedId: mail.relatedId,
  });
}

function venueBlock() {
  return `${event.venue.name}, ${event.venue.country}\n${event.venue.postalCode} ${event.venue.city} · ${event.venue.altitude}\n${event.schedule.longLabel}`;
}

export async function emailApplicationReceived(application: Application) {
  const category = categoryById(application.categoryId);
  await sendEmail({
    to: application.email,
    subject: `Hemos recibido tu candidatura ${application.code}`,
    relatedType: "application",
    relatedId: application.id,
    text: [
      `Hola ${application.ownerName},`,
      ``,
      `Evolon ya tiene la candidatura de tu ${application.carMake} ${application.carModel} para ${event.name}.`,
      `Código: ${application.code}`,
      `Categoría: ${category?.name ?? application.categoryId}`,
      `Estado: pendiente de revisión.`,
      ``,
      `No se ha cobrado nada. Si el coche entra, te escribimos con un enlace para pagar la cuota de expositor (${formatEur(event.exhibitor.feeEur)}).`,
      ``,
      `Puedes consultar el estado con este correo y el código en la web del evento.`,
      ``,
      `${event.name} · organiza ${event.organizer.name}`,
    ].join("\n"),
  });
}

export async function emailApplicationSelected(application: Application) {
  await sendEmail({
    to: application.email,
    subject: `Tu coche entra en ${event.name} · ${application.code}`,
    relatedType: "application",
    relatedId: application.id,
    text: [
      `Hola ${application.ownerName},`,
      ``,
      `Tu ${application.carMake} ${application.carModel} está seleccionado para el paddock de ${event.name}.`,
      `Código: ${application.code}`,
      ``,
      application.paymentUrl
        ? `Para confirmar la plaza, paga la cuota de expositor (${formatEur(event.exhibitor.feeEur)}) en este enlace:\n${application.paymentUrl}`
        : `La plaza está reservada en revisión. El enlace de pago se publicará en cuanto la taquilla esté activa.`,
      ``,
      `La candidatura pasa a pagada solo cuando ese pago se confirma. Hasta entonces el estado sigue en «seleccionado».`,
      ``,
      venueBlock(),
      ``,
      `${event.name} · organiza ${event.organizer.name}`,
    ].join("\n"),
  });
}

export async function emailApplicationRejected(application: Application) {
  await sendEmail({
    to: application.email,
    subject: `Candidatura ${application.code} · ${event.name}`,
    relatedType: "application",
    relatedId: application.id,
    text: [
      `Hola ${application.ownerName},`,
      ``,
      `Esta vez no hemos podido reservar plaza de paddock para tu ${application.carMake} ${application.carModel}.`,
      `Código: ${application.code}`,
      application.reviewerNote ? `Nota de la organización: ${application.reviewerNote}` : "",
      ``,
      `No se ha generado ningún cobro. Si quieres venir de público, la taquilla de entradas sigue abierta.`,
      ``,
      `${event.name} · organiza ${event.organizer.name}`,
    ]
      .filter(Boolean)
      .join("\n"),
  });
}

export async function emailOrderPaid(order: Order) {
  const audio =
    order.kind === "exhibitor" ? "" : `Tipo: ${order.tierName}\nCantidad: ${order.quantity}\n`;
  await sendEmail({
    to: order.email,
    subject: `Pago confirmado ${order.code} · ${event.name}`,
    relatedType: "order",
    relatedId: order.id,
    text: [
      `Hola ${order.name},`,
      ``,
      `Hemos registrado el pago de ${formatCents(order.amountCents)}.`,
      `Código: ${order.code}`,
      audio.trimEnd(),
      order.kind === "exhibitor"
        ? `La cuota de expositor está pagada. Tu plaza de paddock queda confirmada.`
        : `Guarda este código. En la puerta basta el correo y el código de entrada.`,
      ``,
      venueBlock(),
      ``,
      `${event.name} · organiza ${event.organizer.name}`,
    ]
      .filter((line) => line !== undefined)
      .join("\n"),
  });
}

export function describeAudio(id: string | null) {
  if (!id) return null;
  const found = audioById(id);
  if (!found) return id;
  return `${found.modality.name} · ${found.klass.name}`;
}
