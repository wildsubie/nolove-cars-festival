import "server-only";
import fs from "fs";
import path from "path";
import { DatabaseSync } from "node:sqlite";
import type { Application, ContactMessage, EmailLog, Order, Photo } from "@/lib/types";
import type { AppStatus } from "@/lib/format";
import { seedDatabase } from "@/server/seed";

const DATA_DIR = path.join(process.cwd(), "data");
const UPLOAD_DIR = path.join(DATA_DIR, "uploads");
const DB_PATH = path.join(DATA_DIR, "voltaje.sqlite");

const globalForDb = globalThis as unknown as { voltajeDb?: DatabaseSync };

function migrate(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS meta (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS applications (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL UNIQUE,
      status TEXT NOT NULL,
      owner_name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      city TEXT NOT NULL,
      car_make TEXT NOT NULL,
      car_model TEXT NOT NULL,
      car_year INTEGER NOT NULL,
      modifications TEXT NOT NULL,
      category_id TEXT NOT NULL,
      audio_class_id TEXT,
      instagram TEXT,
      tiktok TEXT,
      youtube TEXT,
      website TEXT,
      payment_url TEXT,
      stripe_payment_link_id TEXT,
      reviewer_note TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      paid_at TEXT
    );

    CREATE TABLE IF NOT EXISTS photos (
      id TEXT PRIMARY KEY,
      application_id TEXT NOT NULL,
      filename TEXT NOT NULL,
      mime TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (application_id) REFERENCES applications(id)
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL UNIQUE,
      kind TEXT NOT NULL,
      email TEXT NOT NULL,
      name TEXT NOT NULL,
      tier_id TEXT,
      tier_name TEXT NOT NULL,
      quantity INTEGER NOT NULL,
      amount_cents INTEGER NOT NULL,
      currency TEXT NOT NULL,
      status TEXT NOT NULL,
      stripe_session_id TEXT,
      application_id TEXT,
      created_at TEXT NOT NULL,
      paid_at TEXT
    );

    CREATE TABLE IF NOT EXISTS email_log (
      id TEXT PRIMARY KEY,
      to_email TEXT NOT NULL,
      subject TEXT NOT NULL,
      body TEXT NOT NULL,
      status TEXT NOT NULL,
      error TEXT,
      related_type TEXT,
      related_id TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      topic TEXT NOT NULL,
      body TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_applications_email ON applications(email);
    CREATE INDEX IF NOT EXISTS idx_orders_session ON orders(stripe_session_id);
    CREATE INDEX IF NOT EXISTS idx_photos_app ON photos(application_id);
  `);
  ensureColumn(db, "applications", "details", "TEXT");
  ensureColumn(db, "orders", "extras", "TEXT");
}

function ensureColumn(db: DatabaseSync, table: string, column: string, ddl: string) {
  const rows = db.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[];
  if (!rows.some((row) => row.name === column)) db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${ddl}`);
}

function emptyDetails(): import("@/lib/types").ApplicationDetails {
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
  };
}

function parseExtras(raw: string | null) {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as { shirts?: number; size?: string | null };
    return { shirts: Number(parsed.shirts ?? 0), size: parsed.size ?? null };
  } catch {
    return null;
  }
}

function parseDetails(raw: string | null) {
  if (!raw) return emptyDetails();
  try {
    return { ...emptyDetails(), ...(JSON.parse(raw) as Partial<ReturnType<typeof emptyDetails>>) };
  } catch {
    return emptyDetails();
  }
}

export function getDb() {
  if (!globalForDb.voltajeDb) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
    const db = new DatabaseSync(DB_PATH);
    db.exec("PRAGMA journal_mode = WAL;");
    db.exec("PRAGMA foreign_keys = ON;");
    migrate(db);
    const seeded = db.prepare("SELECT value FROM meta WHERE key = 'seeded'").get() as
      | { value: string }
      | undefined;
    if (seeded?.value !== "1") {
      db.exec("BEGIN");
      try {
        seedDatabase(db);
        db.prepare("INSERT INTO meta (key, value) VALUES ('seeded', '1')").run();
        db.exec("COMMIT");
      } catch (error) {
        db.exec("ROLLBACK");
        throw error;
      }
    }
    globalForDb.voltajeDb = db;
  }
  return globalForDb.voltajeDb;
}

export function uploadDir() {
  return UPLOAD_DIR;
}

type Row = Record<string, unknown>;

function text(row: Row, key: string) {
  const value = row[key];
  return value == null ? null : String(value);
}

function required(row: Row, key: string) {
  return String(row[key]);
}

function mapApplication(row: Row, photos: Photo[]): Application {
  return {
    id: required(row, "id"),
    code: required(row, "code"),
    status: required(row, "status") as AppStatus,
    ownerName: required(row, "owner_name"),
    email: required(row, "email"),
    phone: required(row, "phone"),
    city: required(row, "city"),
    carMake: required(row, "car_make"),
    carModel: required(row, "car_model"),
    carYear: Number(row.car_year),
    modifications: required(row, "modifications"),
    categoryId: required(row, "category_id"),
    audioClassId: text(row, "audio_class_id"),
    details: parseDetails(text(row, "details")),
    instagram: text(row, "instagram"),
    tiktok: text(row, "tiktok"),
    youtube: text(row, "youtube"),
    website: text(row, "website"),
    paymentUrl: text(row, "payment_url"),
    stripePaymentLinkId: text(row, "stripe_payment_link_id"),
    reviewerNote: text(row, "reviewer_note"),
    createdAt: required(row, "created_at"),
    updatedAt: required(row, "updated_at"),
    paidAt: text(row, "paid_at"),
    photos,
  };
}

function mapOrder(row: Row): Order {
  return {
    id: required(row, "id"),
    code: required(row, "code"),
    kind: required(row, "kind") as Order["kind"],
    email: required(row, "email"),
    name: required(row, "name"),
    tierId: text(row, "tier_id"),
    tierName: required(row, "tier_name"),
    quantity: Number(row.quantity),
    amountCents: Number(row.amount_cents),
    currency: required(row, "currency"),
    status: required(row, "status") as Order["status"],
    stripeSessionId: text(row, "stripe_session_id"),
    applicationId: text(row, "application_id"),
    extras: parseExtras(text(row, "extras")),
    createdAt: required(row, "created_at"),
    paidAt: text(row, "paid_at"),
  };
}

function photosByApplication(db: DatabaseSync) {
  const rows = db.prepare("SELECT id, application_id, mime FROM photos ORDER BY created_at").all() as Row[];
  const grouped = new Map<string, Photo[]>();
  for (const row of rows) {
    const applicationId = required(row, "application_id");
    const list = grouped.get(applicationId) ?? [];
    list.push({ id: required(row, "id"), mime: required(row, "mime") });
    grouped.set(applicationId, list);
  }
  return grouped;
}

export function listApplications(status?: string) {
  const db = getDb();
  const photos = photosByApplication(db);
  const rows = (
    status
      ? db
          .prepare(
            `SELECT * FROM applications WHERE status = ? ORDER BY
              CASE status WHEN 'pendiente' THEN 0 WHEN 'seleccionado' THEN 1 WHEN 'pagado' THEN 2 ELSE 3 END,
              created_at DESC`,
          )
          .all(status)
      : db
          .prepare(
            `SELECT * FROM applications ORDER BY
              CASE status WHEN 'pendiente' THEN 0 WHEN 'seleccionado' THEN 1 WHEN 'pagado' THEN 2 ELSE 3 END,
              created_at DESC`,
          )
          .all()
  ) as Row[];
  return rows.map((row) => mapApplication(row, photos.get(required(row, "id")) ?? []));
}

export function getApplication(id: string) {
  const db = getDb();
  const row = db.prepare("SELECT * FROM applications WHERE id = ?").get(id) as Row | undefined;
  if (!row) return null;
  const photos = db
    .prepare("SELECT id, mime FROM photos WHERE application_id = ? ORDER BY created_at")
    .all(id) as Row[];
  return mapApplication(
    row,
    photos.map((photo) => ({ id: required(photo, "id"), mime: required(photo, "mime") })),
  );
}

export function getApplicationByCode(code: string) {
  const db = getDb();
  const row = db.prepare("SELECT id FROM applications WHERE code = ?").get(code.toUpperCase()) as
    | Row
    | undefined;
  if (!row) return null;
  return getApplication(required(row, "id"));
}

export function findApplication(email: string, code: string) {
  const db = getDb();
  const row = db
    .prepare("SELECT id FROM applications WHERE code = ? AND email = ?")
    .get(code.trim().toUpperCase(), email.trim().toLowerCase()) as Row | undefined;
  if (!row) return null;
  return getApplication(required(row, "id"));
}

export type NewApplication = Omit<
  Application,
  "photos" | "paymentUrl" | "stripePaymentLinkId" | "reviewerNote" | "paidAt" | "createdAt" | "updatedAt"
> & { createdAt?: string };

export function insertApplication(input: NewApplication) {
  const now = input.createdAt ?? new Date().toISOString();
  getDb()
    .prepare(
      `INSERT INTO applications (
        id, code, status, owner_name, email, phone, city, car_make, car_model, car_year,
        modifications, category_id, audio_class_id, instagram, tiktok, youtube, website,
        payment_url, stripe_payment_link_id, reviewer_note, created_at, updated_at, paid_at, details
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, NULL, NULL, ?, ?, NULL, ?)`,
    )
    .run(
      input.id,
      input.code,
      input.status,
      input.ownerName,
      input.email.toLowerCase(),
      input.phone,
      input.city,
      input.carMake,
      input.carModel,
      input.carYear,
      input.modifications,
      input.categoryId,
      input.audioClassId,
      input.instagram,
      input.tiktok,
      input.youtube,
      input.website,
      now,
      now,
      JSON.stringify(input.details),
    );
  return getApplication(input.id)!;
}

export function insertPhoto(input: { id: string; applicationId: string; filename: string; mime: string }) {
  getDb()
    .prepare("INSERT INTO photos (id, application_id, filename, mime, created_at) VALUES (?, ?, ?, ?, ?)")
    .run(input.id, input.applicationId, input.filename, input.mime, new Date().toISOString());
}

export function getPhotoFile(id: string) {
  const row = getDb()
    .prepare(
      "SELECT p.filename, p.mime, p.application_id FROM photos p WHERE p.id = ?",
    )
    .get(id) as Row | undefined;
  if (!row) return null;
  const filename = required(row, "filename");
  const applicationId = required(row, "application_id");
  const full = path.resolve(UPLOAD_DIR, applicationId, filename);
  if (!full.startsWith(path.resolve(UPLOAD_DIR))) return null;
  return { full, mime: required(row, "mime") };
}

export function setApplicationReview(input: {
  id: string;
  status: AppStatus;
  paymentUrl?: string | null;
  stripePaymentLinkId?: string | null;
  reviewerNote?: string | null;
  paidAt?: string | null;
}) {
  const current = getApplication(input.id);
  if (!current) return null;
  const now = new Date().toISOString();
  getDb()
    .prepare(
      `UPDATE applications SET
        status = ?,
        payment_url = ?,
        stripe_payment_link_id = ?,
        reviewer_note = ?,
        paid_at = ?,
        updated_at = ?
      WHERE id = ?`,
    )
    .run(
      input.status,
      input.paymentUrl === undefined ? current.paymentUrl : input.paymentUrl,
      input.stripePaymentLinkId === undefined ? current.stripePaymentLinkId : input.stripePaymentLinkId,
      input.reviewerNote === undefined ? current.reviewerNote : input.reviewerNote,
      input.paidAt === undefined ? current.paidAt : input.paidAt,
      now,
      input.id,
    );
  return getApplication(input.id);
}

export function insertOrder(input: {
  id: string;
  code: string;
  kind: Order["kind"];
  email: string;
  name: string;
  tierId: string | null;
  tierName: string;
  quantity: number;
  amountCents: number;
  status?: Order["status"];
  stripeSessionId?: string | null;
  applicationId?: string | null;
  createdAt?: string;
  paidAt?: string | null;
  extras?: { shirts: number; size: string | null } | null;
}) {
  const now = input.createdAt ?? new Date().toISOString();
  getDb()
    .prepare(
      `INSERT INTO orders (
        id, code, kind, email, name, tier_id, tier_name, quantity, amount_cents, currency,
        status, stripe_session_id, application_id, created_at, paid_at, extras
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'eur', ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      input.id,
      input.code,
      input.kind,
      input.email.toLowerCase(),
      input.name,
      input.tierId,
      input.tierName,
      input.quantity,
      input.amountCents,
      input.status ?? "pendiente",
      input.stripeSessionId ?? null,
      input.applicationId ?? null,
      now,
      input.paidAt ?? null,
      input.extras ? JSON.stringify(input.extras) : null,
    );
  return getOrder(input.id)!;
}

export function getOrder(id: string) {
  const row = getDb().prepare("SELECT * FROM orders WHERE id = ?").get(id) as Row | undefined;
  return row ? mapOrder(row) : null;
}

export function getOrderByCode(code: string) {
  const row = getDb().prepare("SELECT * FROM orders WHERE code = ?").get(code) as Row | undefined;
  return row ? mapOrder(row) : null;
}

export function getOrderBySession(sessionId: string) {
  const row = getDb().prepare("SELECT * FROM orders WHERE stripe_session_id = ?").get(sessionId) as
    | Row
    | undefined;
  return row ? mapOrder(row) : null;
}

export function getOrderByApplication(applicationId: string) {
  const row = getDb()
    .prepare("SELECT * FROM orders WHERE application_id = ? AND kind = 'exhibitor' ORDER BY created_at DESC")
    .get(applicationId) as Row | undefined;
  return row ? mapOrder(row) : null;
}

export function setOrderSession(id: string, sessionId: string) {
  getDb().prepare("UPDATE orders SET stripe_session_id = ? WHERE id = ?").run(sessionId, id);
  return getOrder(id);
}

export function markOrderPaid(id: string, sessionId?: string | null) {
  const now = new Date().toISOString();
  getDb()
    .prepare(
      `UPDATE orders SET status = 'pagado', paid_at = COALESCE(paid_at, ?), stripe_session_id = COALESCE(?, stripe_session_id) WHERE id = ?`,
    )
    .run(now, sessionId ?? null, id);
  return getOrder(id);
}

export function cancelOrder(id: string) {
  getDb().prepare("UPDATE orders SET status = 'cancelado' WHERE id = ? AND status = 'pendiente'").run(id);
}

export function listOrders() {
  const rows = getDb().prepare("SELECT * FROM orders ORDER BY created_at DESC").all() as Row[];
  return rows.map(mapOrder);
}

export function insertEmail(input: {
  id: string;
  toEmail: string;
  subject: string;
  body: string;
  status: string;
  error?: string | null;
  relatedType?: string | null;
  relatedId?: string | null;
  createdAt?: string;
}) {
  getDb()
    .prepare(
      `INSERT INTO email_log (id, to_email, subject, body, status, error, related_type, related_id, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      input.id,
      input.toEmail,
      input.subject,
      input.body,
      input.status,
      input.error ?? null,
      input.relatedType ?? null,
      input.relatedId ?? null,
      input.createdAt ?? new Date().toISOString(),
    );
}

export function listEmails(limit = 30) {
  const rows = getDb()
    .prepare("SELECT * FROM email_log ORDER BY created_at DESC LIMIT ?")
    .all(limit) as Row[];
  return rows.map(
    (row): EmailLog => ({
      id: required(row, "id"),
      toEmail: required(row, "to_email"),
      subject: required(row, "subject"),
      body: required(row, "body"),
      status: required(row, "status"),
      error: text(row, "error"),
      relatedType: text(row, "related_type"),
      relatedId: text(row, "related_id"),
      createdAt: required(row, "created_at"),
    }),
  );
}

export function insertMessage(input: { id: string; name: string; email: string; topic: string; body: string }) {
  const createdAt = new Date().toISOString();
  getDb()
    .prepare("INSERT INTO messages (id, name, email, topic, body, created_at) VALUES (?, ?, ?, ?, ?, ?)")
    .run(input.id, input.name, input.email.toLowerCase(), input.topic, input.body, createdAt);
}

export function listMessages() {
  const rows = getDb().prepare("SELECT * FROM messages ORDER BY created_at DESC").all() as Row[];
  return rows.map(
    (row): ContactMessage => ({
      id: required(row, "id"),
      name: required(row, "name"),
      email: required(row, "email"),
      topic: required(row, "topic"),
      body: required(row, "body"),
      createdAt: required(row, "created_at"),
    }),
  );
}

export function counts() {
  const db = getDb();
  const apps = db.prepare("SELECT status, COUNT(*) AS n FROM applications GROUP BY status").all() as Row[];
  const byStatus: Record<string, number> = { pendiente: 0, seleccionado: 0, rechazado: 0, pagado: 0 };
  for (const row of apps) byStatus[required(row, "status")] = Number(row.n);
  const revenue = db
    .prepare("SELECT COUNT(*) AS n, COALESCE(SUM(amount_cents), 0) AS cents FROM orders WHERE status = 'pagado'")
    .get() as Row;
  return {
    byStatus,
    paidOrders: Number(revenue.n),
    revenueCents: Number(revenue.cents),
  };
}
