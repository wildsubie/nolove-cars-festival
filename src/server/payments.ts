import "server-only";
import Stripe from "stripe";
import { randomBytes, randomUUID } from "crypto";
import { event, registrationTotalEur } from "@/data/event";
import { eurToCents } from "@/lib/format";
import type { Application, Order } from "@/lib/types";
import {
  cancelOrder,
  getApplication,
  getApplicationByCode,
  getOrder,
  getOrderByApplication,
  getOrderBySession,
  insertOrder,
  markOrderPaid,
  setApplicationReview,
  setOrderSession,
} from "@/server/db";
import { emailOrderPaid } from "@/server/email";

export function stripeSecret() {
  return process.env.STRIPE_SECRET_KEY?.trim() ?? "";
}

export function stripeReady() {
  const key = stripeSecret();
  return key.startsWith("sk_test_") && key.length > 16;
}

export function liveKeyBlocked() {
  return stripeSecret().startsWith("sk_live_");
}

function stripeClient() {
  if (liveKeyBlocked()) {
    throw new Error("Esta demo solo admite claves de Stripe en modo test (sk_test_).");
  }
  if (!stripeReady()) return null;
  return new Stripe(stripeSecret());
}

export function requestBaseUrl(req: Request) {
  const configured = process.env.NEXT_PUBLIC_BASE_URL?.trim();
  if (configured) return configured.replace(/\/$/, "");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  const proto = req.headers.get("x-forwarded-proto") ?? "http";
  return `${proto}://${host}`;
}

function makeCode(prefix: string) {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = randomBytes(6);
  let body = "";
  for (const byte of bytes) body += alphabet[byte % alphabet.length];
  return `${prefix}-${body}`;
}

export async function startPublicCheckout(input: {
  tierId: string;
  quantity: number;
  name: string;
  email: string;
  shirts?: number;
  tshirtSize?: string;
  req: Request;
}) {
  const tier = event.tickets.tiers.find((item) => item.id === input.tierId);
  if (!tier) throw new Error("Esa entrada no está en la taquilla.");
  const shirts = input.shirts ?? 0;
  const amountCents = eurToCents(tier.priceEur) * input.quantity + eurToCents(event.merch.tshirtEur) * shirts;
  const order = insertOrder({
    id: randomUUID(),
    code: makeCode("ENT"),
    kind: "public",
    email: input.email,
    name: input.name,
    tierId: tier.id,
    tierName: shirts > 0 ? `${tier.name} + ${shirts} camiseta${shirts > 1 ? "s" : ""}` : tier.name,
    quantity: input.quantity,
    amountCents,
    extras: shirts > 0 ? { shirts, size: input.tshirtSize ?? null } : null,
  });
  const base = requestBaseUrl(input.req);
  const stripe = stripeClient();
  if (!stripe) {
    return { url: `${base}/compra/demo/${order.id}`, order };
  }
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    customer_email: input.email,
    client_reference_id: order.id,
    metadata: { kind: "public", orderId: order.id, code: order.code },
    line_items: [
      {
        quantity: input.quantity,
        price_data: {
          currency: "eur",
          unit_amount: eurToCents(tier.priceEur),
          product_data: {
            name: `${event.name} — ${tier.name}`,
            description: tier.description,
          },
        },
      },
      ...(shirts > 0
        ? [
            {
              quantity: shirts,
              price_data: {
                currency: "eur" as const,
                unit_amount: eurToCents(event.merch.tshirtEur),
                product_data: {
                  name: `${event.name} — ${event.merch.name} ${input.tshirtSize ?? ""}`.trim(),
                },
              },
            },
          ]
        : []),
    ],
    success_url: `${base}/compra/exito?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${base}/compra/cancelada?order=${order.id}`,
    expires_at: Math.floor(Date.now() / 1000) + 30 * 60,
  });
  if (!session.url) throw new Error("Stripe no ha devuelto la página de pago.");
  setOrderSession(order.id, session.id);
  return { url: session.url, order };
}

export async function createExhibitorPayment(application: Application, req: Request) {
  const base = requestBaseUrl(req);
  const days = application.details.trackDays === "ambos" ? 2 : 1;
  const quote = registrationTotalEur({
    kind: application.details.kind,
    days,
    tshirt: application.details.tshirt,
  });
  const fee = eurToCents(quote.total);
  const feeName =
    application.details.kind === "track"
      ? `Track Day ${days === 2 ? "2 días" : "1 día"} + seguro${application.details.tshirt ? " + camiseta" : ""}`
      : `Cuota de expositor${application.details.tshirt ? " + camiseta" : ""}`;
  let order = getOrderByApplication(application.id);
  if (!order || order.status === "cancelado") {
    order = insertOrder({
      id: randomUUID(),
      code: makeCode("EXP"),
      kind: "exhibitor",
      email: application.email,
      name: application.ownerName,
      tierId: "expositor",
      tierName: feeName,
      quantity: 1,
      amountCents: fee,
      applicationId: application.id,
    });
  }
  const stripe = stripeClient();
  if (!stripe) {
    return {
      url: `${base}/candidatura/pago/demo/${application.code}`,
      stripePaymentLinkId: null as string | null,
      order,
    };
  }
  if (application.paymentUrl && application.stripePaymentLinkId) {
    return { url: application.paymentUrl, stripePaymentLinkId: application.stripePaymentLinkId, order };
  }
  const price = await stripe.prices.create({
    currency: "eur",
    unit_amount: fee,
    product_data: { name: `${event.name} — ${feeName} ${application.code}` },
  });
  const link = await stripe.paymentLinks.create({
    line_items: [{ price: price.id, quantity: 1 }],
    metadata: { kind: "exhibitor", applicationId: application.id, code: application.code, orderId: order.id },
    payment_intent_data: {
      metadata: { kind: "exhibitor", applicationId: application.id, code: application.code, orderId: order.id },
    },
    after_completion: {
      type: "redirect",
      redirect: { url: `${base}/candidatura/pago/exito?session_id={CHECKOUT_SESSION_ID}` },
    },
    restrictions: { completed_sessions: { limit: 1 } },
  });
  return { url: link.url, stripePaymentLinkId: link.id, order };
}

export async function deactivatePaymentLink(application: Application) {
  if (!application.stripePaymentLinkId) return;
  const stripe = stripeClient();
  if (!stripe) return;
  try {
    await stripe.paymentLinks.update(application.stripePaymentLinkId, { active: false });
  } catch (error) {
    console.error("[NO LOVE] no se pudo desactivar el enlace de Stripe", error);
  }
}

async function markExhibitorPaid(applicationId: string, sessionId: string | null) {
  const application = getApplication(applicationId);
  if (!application) return null;
  const already = application.status === "pagado";
  setApplicationReview({
    id: application.id,
    status: "pagado",
    paidAt: application.paidAt ?? new Date().toISOString(),
  });
  const order = getOrderByApplication(application.id);
  if (order && order.status !== "pagado") {
    markOrderPaid(order.id, sessionId);
    await emailOrderPaid(getOrder(order.id)!);
  } else if (order && sessionId) {
    markOrderPaid(order.id, sessionId);
  }
  return { application: getApplication(application.id), order: order ? getOrder(order.id) : null, already };
}

export async function markPublicOrderPaid(order: Order, sessionId: string | null) {
  if (order.status === "pagado") return order;
  const updated = markOrderPaid(order.id, sessionId);
  if (updated) await emailOrderPaid(updated);
  return updated;
}

export async function fulfillCheckoutSession(sessionId: string) {
  const stripe = stripeClient();
  if (!stripe) return null;
  const session = await stripe.checkout.sessions.retrieve(sessionId);
  if (session.payment_status !== "paid") {
    const pendingId = session.metadata?.orderId || session.client_reference_id;
    return pendingId ? getOrder(pendingId) : getOrderBySession(session.id);
  }
  const kind = session.metadata?.kind;
  const linkId = typeof session.payment_link === "string" ? session.payment_link : session.payment_link?.id;
  if (kind === "exhibitor" || linkId) {
    const applicationId = session.metadata?.applicationId;
    const code = session.metadata?.code;
    const application = applicationId
      ? getApplication(applicationId)
      : code
        ? getApplicationByCode(code)
        : null;
    if (application) {
      const result = await markExhibitorPaid(application.id, session.id);
      return result?.order ?? null;
    }
  }
  const orderId = session.metadata?.orderId || session.client_reference_id;
  const order = (orderId ? getOrder(orderId) : null) ?? getOrderBySession(session.id);
  if (!order) return null;
  if (order.kind === "exhibitor" && order.applicationId) {
    const result = await markExhibitorPaid(order.applicationId, session.id);
    return result?.order ?? null;
  }
  return markPublicOrderPaid(order, session.id);
}

export async function completeDemoOrder(orderId: string) {
  if (stripeReady()) {
    throw new Error("El pago de demostración está apagado porque Stripe test está configurado.");
  }
  const order = getOrder(orderId);
  if (!order) return null;
  if (order.kind === "exhibitor" && order.applicationId) {
    await markExhibitorPaid(order.applicationId, null);
    return getOrder(orderId);
  }
  return markPublicOrderPaid(order, null);
}

export async function completeDemoApplication(code: string) {
  if (stripeReady()) {
    throw new Error("El pago de demostración está apagado porque Stripe test está configurado.");
  }
  const application = getApplicationByCode(code);
  if (!application || application.status === "rechazado" || application.status === "pendiente") return application;
  if (application.status === "pagado") return application;
  await markExhibitorPaid(application.id, null);
  return getApplication(application.id);
}

export function cancelPendingOrder(orderId: string) {
  cancelOrder(orderId);
}
