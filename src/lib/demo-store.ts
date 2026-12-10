"use client";

import { audioById, categoryById, event, registrationTotalEur } from "@/data/event";
import { itemIsNow, judgingFor } from "@/data/program";
import { statusLabel } from "@/lib/format";
import { page } from "@/lib/base";
import type { Application, ApplicationDetails, ContactMessage, EmailLog, Order, Photo } from "@/lib/types";

const KEY = "nolove-demo-v1";

type Db = {
  applications: Application[];
  orders: Order[];
  emails: EmailLog[];
  messages: ContactMessage[];
};

function blankDetails(partial: Partial<ApplicationDetails> = {}): ApplicationDetails {
  return {
    kind: "exposicion",
    copilotName: "",
    plate: "",
    modsAesthetic: "",
    modsMechanical: "",
    categories: [],
    audioCompete: false,
    audioCategories: [],
    audioEquipment: "",
    tshirt: false,
    tshirtSize: null,
    trackDays: null,
    trackLevel: null,
    federationName: null,
    federationLicence: null,
    trackGear: null,
    trackTyres: null,
    trackLicence: null,
    ...partial,
  };
}

function seed(): Db {
  const now = "2026-11-02T09:00:00.000Z";
  const hector: Application = {
    id: "app-hector",
    code: "VLJ-7K3PQA",
    status: "seleccionado",
    ownerName: "Héctor Luna",
    email: "hector.luna@example.com",
    phone: "612345678",
    city: "Girona",
    carMake: "BMW",
    carModel: "E36",
    carYear: 1996,
    modifications: "Pintura mate y jaula vista",
    categoryId: "exterior",
    audioClassId: "spl-street",
    details: blankDetails({
      copilotName: "Laia Serra",
      plate: "1234 BCD",
      modsAesthetic: "Pintura mate y jaula vista",
      modsMechanical: "Suspensión roscada y escape",
      categories: ["exterior"],
      audioCompete: true,
      audioCategories: ["spl-street"],
      audioEquipment: "Frontal de dos vías y un subwoofer",
    }),
    instagram: "https://instagram.com/hectorluna",
    tiktok: null,
    youtube: null,
    website: null,
    paymentUrl: "/candidatura/pago/demo/?code=VLJ-7K3PQA",
    stripePaymentLinkId: null,
    reviewerNote: null,
    createdAt: now,
    updatedAt: now,
    paidAt: null,
    photos: [],
  };
  const nuria: Application = {
    id: "app-nuria",
    code: "VLJ-2M8CDE",
    status: "pagado",
    ownerName: "Nuria Beltrán",
    email: "nuria.beltran@example.com",
    phone: "623456789",
    city: "Sabadell",
    carMake: "Volkswagen",
    carModel: "Golf",
    carYear: 2004,
    modifications: "Interior rehecho y equipo de sonido",
    categoryId: "interior",
    audioClassId: "sq-amateur",
    details: blankDetails({
      copilotName: "Marc Puig",
      plate: "5678 FGH",
      modsAesthetic: "Tapicería nueva",
      modsMechanical: "Frenos y suspensión",
      categories: ["interior"],
      audioCompete: true,
      audioCategories: ["sq-amateur"],
      audioEquipment: "Delantera de componentes y un subwoofer",
    }),
    instagram: null,
    tiktok: null,
    youtube: null,
    website: null,
    paymentUrl: null,
    stripePaymentLinkId: null,
    reviewerNote: null,
    createdAt: now,
    updatedAt: now,
    paidAt: now,
    photos: [],
  };
  const marcos: Application = {
    id: "app-marcos",
    code: "VLJ-9Q4LWN",
    status: "pendiente",
    ownerName: "Marcos Vidal",
    email: "marcos.vidal@example.com",
    phone: "634567890",
    city: "Lleida",
    carMake: "Seat",
    carModel: "León",
    carYear: 2012,
    modifications: "Llantas y suspensión",
    categoryId: "exterior",
    audioClassId: null,
    details: blankDetails({
      copilotName: "Anna Vidal",
      plate: "9012 JKL",
      modsAesthetic: "Llantas y vinilo",
      modsMechanical: "Suspensión",
      categories: ["exterior"],
    }),
    instagram: null,
    tiktok: null,
    youtube: null,
    website: null,
    paymentUrl: null,
    stripePaymentLinkId: null,
    reviewerNote: null,
    createdAt: now,
    updatedAt: now,
    paidAt: null,
    photos: [],
  };
  return {
    applications: [hector, nuria, marcos],
    orders: [
      {
        id: "ord-laia",
        code: "ENT-4H8K2P",
        kind: "public",
        email: "laia.serra@example.com",
        name: "Laia Serra",
        tierId: "general",
        tierName: "General",
        quantity: 2,
        amountCents: 2000,
        currency: "eur",
        status: "pagado",
        stripeSessionId: null,
        applicationId: null,
        extras: null,
        createdAt: now,
        paidAt: now,
      },
      {
        id: "ord-nuria",
        code: "EXP-2M8CDE",
        kind: "exhibitor",
        email: nuria.email,
        name: nuria.ownerName,
        tierId: null,
        tierName: "Cuota de expositor",
        quantity: 1,
        amountCents: event.exhibitor.feeEur * 100,
        currency: "eur",
        status: "pagado",
        stripeSessionId: null,
        applicationId: nuria.id,
        extras: null,
        createdAt: now,
        paidAt: now,
      },
    ],
    emails: [],
    messages: [],
  };
}

function read(): Db {
  if (typeof window === "undefined") return seed();
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) {
      const initial = seed();
      window.localStorage.setItem(KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw) as Db;
    if (!parsed.applications?.length) return seed();
    return parsed;
  } catch {
    return seed();
  }
}

function write(db: Db) {
  window.localStorage.setItem(KEY, JSON.stringify(db));
}

function code(prefix: string) {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let value = "";
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  bytes.forEach((byte) => {
    value += alphabet[byte % alphabet.length];
  });
  return `${prefix}-${value}`;
}

export function isAdminSession() {
  return typeof window !== "undefined" && window.localStorage.getItem("nolove-admin") === "1";
}

export function loginAdmin(password: string) {
  if (password !== "voltaje-demo") return false;
  window.localStorage.setItem("nolove-admin", "1");
  return true;
}

export function logoutAdmin() {
  window.localStorage.removeItem("nolove-admin");
}

export function listApplications(status?: string) {
  const rows = read().applications;
  const filtered = status ? rows.filter((row) => row.status === status) : rows;
  return filtered.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function getApplication(id: string) {
  return read().applications.find((row) => row.id === id) ?? null;
}

export function listOrders() {
  return read().orders.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function getOrder(id: string) {
  return read().orders.find((row) => row.id === id) ?? null;
}

export function listEmails() {
  return read().emails.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 12);
}

export function listMessages() {
  return read().messages.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function counts() {
  const db = read();
  const byStatus: Record<string, number> = {};
  db.applications.forEach((row) => {
    byStatus[row.status] = (byStatus[row.status] ?? 0) + 1;
  });
  const paid = db.orders.filter((row) => row.status === "pagado");
  return {
    byStatus,
    paidOrders: paid.length,
    revenueCents: paid.reduce((sum, row) => sum + row.amountCents, 0),
  };
}

export type SubmitInput = {
  kind: string;
  ownerName: string;
  copilotName: string;
  email: string;
  phone: string;
  city: string;
  plate: string;
  carMake: string;
  carModel: string;
  carYear: string;
  modsAesthetic: string;
  modsMechanical: string;
  categories: string[];
  audioCompete: string;
  audioCategories: string[];
  audioEquipment: string;
  tshirt: string;
  tshirtSize: string;
  trackDays: string;
  trackLevel: string;
  federationName: string;
  federationLicence: string;
  trackGear: string;
  trackTyres: string;
  trackLicence: string;
  instagram: string;
  rules: boolean;
  honey: string;
  photos: Photo[];
};

export function submitApplication(input: SubmitInput): { code?: string; email?: string; error?: string; fields?: Record<string, string> } {
  if (input.honey) return { code: "VLJ-DEMO00", email: input.email || "demo@example.com" };
  const fields: Record<string, string> = {};
  if (input.ownerName.trim().length < 3) fields.ownerName = "El nombre necesita al menos 3 letras.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email)) fields.email = "El correo no es válido.";
  if (!/^[0-9]{9}$/.test(input.phone.replace(/\s/g, ""))) fields.phone = "El teléfono necesita 9 números.";
  if (input.copilotName.trim().length < 3) fields.copilotName = "El copiloto necesita al menos 3 letras.";
  if (input.plate.trim().length < 4) fields.plate = "La matrícula necesita al menos 4 caracteres.";
  if (!input.categories.length) fields.categories = "Elige al menos un tema.";
  if (input.modsAesthetic.trim().length < 10) fields.modsAesthetic = "Cuéntanos un poco más de la estética.";
  if (input.modsMechanical.trim().length < 10) fields.modsMechanical = "Cuéntanos un poco más de la mecánica.";
  if (input.photos.length < 3) fields.photos = "Hacen falta las 3 fotos.";
  if (!input.rules) fields.rules = "Hay que aceptar las normas.";
  if (input.kind === "track") {
    if (!input.trackDays) fields.trackDays = "Elige los días.";
    if (!input.trackLevel) fields.trackLevel = "Elige el nivel.";
    if (input.trackGear.trim().length < 3) fields.trackGear = "Indica el equipamiento.";
    if (input.trackTyres.trim().length < 3) fields.trackTyres = "Indica los neumáticos.";
  }
  if (Object.keys(fields).length) return { error: "Revisa los campos marcados.", fields };

  const year = Number(input.carYear);
  const audio = input.audioCompete === "si";
  const details = blankDetails({
    kind: input.kind === "track" ? "track" : "exposicion",
    copilotName: input.copilotName.trim(),
    plate: input.plate.trim().toUpperCase(),
    modsAesthetic: input.modsAesthetic.trim(),
    modsMechanical: input.modsMechanical.trim(),
    categories: input.categories,
    audioCompete: audio,
    audioCategories: audio ? input.audioCategories : [],
    audioEquipment: audio ? input.audioEquipment.trim() : "",
    tshirt: input.tshirt === "si",
    tshirtSize: input.tshirt === "si" ? input.tshirtSize || null : null,
    trackDays: input.kind === "track" ? (input.trackDays as ApplicationDetails["trackDays"]) : null,
    trackLevel: input.kind === "track" ? (input.trackLevel as ApplicationDetails["trackLevel"]) : null,
    federationName: input.kind === "track" ? input.federationName.trim() || null : null,
    federationLicence: input.kind === "track" ? input.federationLicence.trim() || null : null,
    trackGear: input.kind === "track" ? input.trackGear.trim() : null,
    trackTyres: input.kind === "track" ? input.trackTyres.trim() : null,
    trackLicence: input.kind === "track" ? input.trackLicence.trim() || null : null,
  });
  const createdAt = new Date().toISOString();
  const application: Application = {
    id: crypto.randomUUID(),
    code: code("VLJ"),
    status: "pendiente",
    ownerName: input.ownerName.trim(),
    email: input.email.trim().toLowerCase(),
    phone: input.phone.replace(/\s/g, ""),
    city: input.city.trim(),
    carMake: input.carMake.trim(),
    carModel: input.carModel.trim(),
    carYear: Number.isFinite(year) ? year : new Date().getFullYear(),
    modifications: details.modsAesthetic,
    categoryId: input.categories[0] ?? "exterior",
    audioClassId: audio ? input.audioCategories[0] ?? null : null,
    details,
    instagram: input.instagram.trim() || null,
    tiktok: null,
    youtube: null,
    website: null,
    paymentUrl: null,
    stripePaymentLinkId: null,
    reviewerNote: null,
    createdAt,
    updatedAt: createdAt,
    paidAt: null,
    photos: input.photos,
  };
  const db = read();
  db.applications.unshift(application);
  db.emails.unshift({
    id: crypto.randomUUID(),
    toEmail: application.email,
    subject: "Hemos recibido tu candidatura",
    body: `Código ${application.code}. Todavía no se cobra nada.`,
    status: "demo",
    error: null,
    relatedType: "application",
    relatedId: application.id,
    createdAt,
  });
  try {
    write(db);
  } catch {
    application.photos = application.photos.map((photo) => ({ id: photo.id, mime: photo.mime }));
    write(db);
  }
  return { code: application.code, email: application.email };
}

export function lookupStatus(email: string, rawCode: string) {
  const normalized = rawCode.trim().toUpperCase();
  const application = read().applications.find((row) => row.email === email.trim().toLowerCase() && row.code === normalized);
  if (!application) return { error: "No hay ninguna candidatura con ese correo y ese código." };
  const category = categoryById(application.categoryId);
  const audio = application.audioClassId ? audioById(application.audioClassId) : null;
  const selected = application.status === "seleccionado" || application.status === "pagado";
  const windows = selected
    ? judgingFor([application.categoryId, application.audioClassId ?? "", ...application.details.categories, ...application.details.audioCategories])
    : [];
  const live = windows.some((item) => itemIsNow(item));
  return {
    code: application.code,
    status: application.status,
    statusLabel: statusLabel[application.status],
    ownerName: application.ownerName,
    car: `${application.carMake} ${application.carModel} · ${application.carYear}`,
    category: category?.name ?? application.categoryId,
    audio: audio ? audio.klass.name : null,
    paymentUrl: application.status === "seleccionado" && application.paymentUrl ? page(application.paymentUrl) : null,
    paidAt: application.paidAt,
    note: application.status === "rechazado" ? application.reviewerNote : null,
    feeEur: registrationTotalEur({
      kind: application.details.kind,
      days: application.details.trackDays === "ambos" ? 2 : 1,
      tshirt: application.details.tshirt,
    }).total,
    judging:
      windows.length === 0
        ? null
        : {
            live,
            duringWindowLabel: "Jueces en camino",
            windows: windows.map((item) => ({
              day: item.day === "sabado" ? "Sábado 28" : "Domingo 29",
              start: item.start,
              end: item.end,
              title: item.title,
              detail: item.detail,
            })),
          },
  };
}

export function reviewApplication(id: string, decision: string, note: string) {
  const db = read();
  const application = db.applications.find((row) => row.id === id);
  if (!application) return "no-existe";
  if (application.status === "pagado") return "ya-pagada";
  const now = new Date().toISOString();
  application.reviewerNote = note.trim() || null;
  application.updatedAt = now;
  if (decision === "seleccionado") {
    application.status = "seleccionado";
    application.paymentUrl = `/candidatura/pago/demo/?code=${application.code}`;
    db.emails.unshift({
      id: crypto.randomUUID(),
      toEmail: application.email,
      subject: "Tu coche entra en NO LOVE",
      body: `Puedes pagar la cuota en ${page(application.paymentUrl)}.`,
      status: "demo",
      error: null,
      relatedType: "application",
      relatedId: application.id,
      createdAt: now,
    });
    write(db);
    return "seleccionado";
  }
  if (decision === "rechazado") {
    application.status = "rechazado";
    application.paymentUrl = null;
    db.emails.unshift({
      id: crypto.randomUUID(),
      toEmail: application.email,
      subject: "Tu candidatura no entra esta vez",
      body: application.reviewerNote || "Gracias por enviarla.",
      status: "demo",
      error: null,
      relatedType: "application",
      relatedId: application.id,
      createdAt: now,
    });
    write(db);
    return "rechazado";
  }
  if (decision === "pendiente") {
    application.status = "pendiente";
    application.paymentUrl = null;
    write(db);
    return "pendiente";
  }
  return "decision";
}

export function createTicketOrder(input: { tierId: string; quantity: number; name: string; email: string }): { url?: string; error?: string; fields?: Record<string, string> } {
  const tier = event.tickets.tiers.find((item) => item.id === input.tierId);
  if (!tier) return { error: "Esa entrada no existe." };
  if (!input.name.trim()) return { error: "Falta el nombre.", fields: { name: "Falta el nombre." } };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email)) return { error: "El correo no es válido.", fields: { email: "El correo no es válido." } };
  const quantity = Math.min(6, Math.max(1, input.quantity));
  const now = new Date().toISOString();
  const order: Order = {
    id: crypto.randomUUID(),
    code: code("ENT"),
    kind: "public",
    email: input.email.trim().toLowerCase(),
    name: input.name.trim(),
    tierId: tier.id,
    tierName: tier.name,
    quantity,
    amountCents: tier.priceEur * quantity * 100,
    currency: "eur",
    status: "pendiente",
    stripeSessionId: null,
    applicationId: null,
    extras: null,
    createdAt: now,
    paidAt: null,
  };
  const db = read();
  db.orders.unshift(order);
  write(db);
  return { url: page(`/compra/demo/?order=${order.id}`) };
}

export function payOrder(orderId: string) {
  const db = read();
  const order = db.orders.find((row) => row.id === orderId);
  if (!order) return null;
  order.status = "pagado";
  order.paidAt = new Date().toISOString();
  write(db);
  return order;
}

export function findApplicationByCode(raw: string) {
  const codeValue = raw.trim().toUpperCase();
  return read().applications.find((row) => row.code === codeValue) ?? null;
}

export function payApplication(raw: string) {
  const db = read();
  const application = db.applications.find((row) => row.code === raw.trim().toUpperCase());
  if (!application || application.status !== "seleccionado") return null;
  const now = new Date().toISOString();
  application.status = "pagado";
  application.paidAt = now;
  application.updatedAt = now;
  application.paymentUrl = null;
  const fee = registrationTotalEur({
    kind: application.details.kind,
    days: application.details.trackDays === "ambos" ? 2 : 1,
    tshirt: application.details.tshirt,
  }).total;
  db.orders.unshift({
    id: crypto.randomUUID(),
    code: `EXP-${application.code.slice(4)}`,
    kind: "exhibitor",
    email: application.email,
    name: application.ownerName,
    tierId: null,
    tierName: "Cuota de expositor",
    quantity: 1,
    amountCents: fee * 100,
    currency: "eur",
    status: "pagado",
    stripeSessionId: null,
    applicationId: application.id,
    extras: null,
    createdAt: now,
    paidAt: now,
  });
  write(db);
  return application;
}

export function saveMessage(input: { name: string; email: string; topic: string; body: string }) {
  if (input.name.trim().length < 2 || !input.email.includes("@") || input.body.trim().length < 5) {
    return { error: "Revisa el nombre, el correo y el mensaje." };
  }
  const db = read();
  db.messages.unshift({
    id: crypto.randomUUID(),
    name: input.name.trim(),
    email: input.email.trim(),
    topic: input.topic,
    body: input.body.trim(),
    createdAt: new Date().toISOString(),
  });
  write(db);
  return { ok: true };
}
