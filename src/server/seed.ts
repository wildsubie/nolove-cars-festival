import "server-only";
import fs from "fs";
import path from "path";
import zlib from "zlib";
import type { DatabaseSync } from "node:sqlite";
import { demoSamples } from "@/data/demo-samples";

const WIDTH = 640;
const HEIGHT = 360;

function crcChunk(type: string, data: Buffer) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const name = Buffer.from(type);
  const checksum = Buffer.alloc(4);
  checksum.writeUInt32BE(zlib.crc32(Buffer.concat([name, data])) >>> 0);
  return Buffer.concat([length, name, data, checksum]);
}

function encodePng(rgb: Buffer, width: number, height: number) {
  const raw = Buffer.alloc((width * 3 + 1) * height);
  for (let y = 0; y < height; y++) {
    const row = y * (width * 3 + 1);
    raw[row] = 0;
    rgb.copy(raw, row + 1, y * width * 3, (y + 1) * width * 3);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    crcChunk("IHDR", ihdr),
    crcChunk("IDAT", zlib.deflateSync(raw, { level: 6 })),
    crcChunk("IEND", Buffer.alloc(0)),
  ]);
}

function mulberry32(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Poster = {
  seed: number;
  body: [number, number, number];
  ride: number;
  wheel: number;
  spoiler: boolean;
  glow: [number, number, number];
};

function poster(options: Poster) {
  const { width, height } = { width: WIDTH, height: HEIGHT };
  const rgb = Buffer.alloc(width * height * 3);
  const rand = mulberry32(options.seed);
  const set = (x: number, y: number, r: number, g: number, b: number) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return;
    const i = (y * width + x) * 3;
    rgb[i] = r;
    rgb[i + 1] = g;
    rgb[i + 2] = b;
  };
  const ground = Math.round(height * 0.78);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const vignette = Math.min(1, Math.hypot((x - width * 0.5) / width, (y - height * 0.4) / height) * 1.6);
      const glow = Math.exp(-(((x - width * 0.72) ** 2 + (y - height * 0.28) ** 2) / 28000));
      const base = 22 + (1 - vignette) * 16;
      set(
        x,
        y,
        Math.min(255, base + glow * options.glow[0]),
        Math.min(255, base + glow * options.glow[1] * 0.25),
        Math.min(255, base + glow * options.glow[2] * 0.2),
      );
    }
  }
  for (let i = 0; i < 40; i++) {
    const x = Math.floor(rand() * width);
    const y = Math.floor(rand() * ground * 0.7);
    set(x, y, 246, 243, 236);
  }
  for (let x = 0; x < width; x++) {
    set(x, ground, 80, 22, 18);
    set(x, ground + 1, 40, 14, 12);
  }

  const ride = options.ride;
  const cx = width * 0.48;
  const cy = ground - 18 - ride;
  const bodyW = 250;
  const bodyH = 42;
  for (let y = cy - 70; y < ground; y++) {
    for (let x = cx - bodyW; x < cx + bodyW; x++) {
      const nx = (x - cx) / bodyW;
      const cabin = y < cy - 8 && Math.abs(nx + 0.05) < 0.34 - (cy - 8 - y) / 180;
      const shell = y >= cy - bodyH && y <= cy + 8 && Math.abs(nx) < 0.92 - (y > cy ? 0 : 0);
      const nose = y >= cy - 24 && y <= cy + 6 && nx > 0.55 && nx < 1.05;
      const tail = y >= cy - 20 && y <= cy + 6 && nx < -0.55 && nx > -1.02;
      if (cabin || shell || nose || tail) {
        const shade = cabin ? 0.55 : 1;
        set(
          x,
          y,
          Math.round(options.body[0] * shade),
          Math.round(options.body[1] * shade),
          Math.round(options.body[2] * shade),
        );
      }
    }
  }
  if (options.spoiler) {
    for (let y = cy - 78; y < cy - 48; y++) {
      for (let x = cx - bodyW + 10; x < cx - bodyW + 70; x++) set(x, y, 246, 243, 236);
    }
  }
  for (let x = cx - bodyW + 20; x < cx + bodyW - 10; x++) {
    set(x, cy + 10, 130, 24, 18);
    set(x, cy + 11, 168, 36, 28);
  }
  const wheels = [
    [cx - 150, ground - 8],
    [cx + 145, ground - 8],
  ] as const;
  const radius = options.wheel;
  for (const [wx, wy] of wheels) {
    for (let y = wy - radius; y <= wy + radius; y++) {
      for (let x = wx - radius; x <= wx + radius; x++) {
        const d = Math.hypot(x - wx, y - wy);
        if (d <= radius) set(x, y, 12, 12, 12);
        else if (d <= radius + 3) set(x, y, 230, 226, 218);
        if (d <= radius * 0.45) set(x, y, 196, 190, 182);
      }
    }
  }
  return encodePng(rgb, width, height);
}

function writePhoto(applicationId: string, photoId: string, image: Buffer) {
  const dir = path.join(process.cwd(), "data", "uploads", applicationId);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `${photoId}.png`), image);
}

type SeedCar = {
  id: string;
  code: string;
  status: string;
  ownerName: string;
  email: string;
  phone: string;
  city: string;
  carMake: string;
  carModel: string;
  carYear: number;
  modifications: string;
  categoryId: string;
  audioClassId: string | null;
  instagram: string | null;
  statusNote: string | null;
  paymentUrl: string | null;
  paidAt: string | null;
  createdAt: string;
  poster: Poster;
};

const cars: SeedCar[] = [
  {
    id: "app-hector",
    code: demoSamples[0].code,
    status: "seleccionado",
    ownerName: "Héctor Luna",
    email: demoSamples[0].email,
    phone: "+34 600 110 201",
    city: "Torrent",
    carMake: "Honda",
    carModel: "Civic",
    carYear: 1995,
    modifications:
      "Suspensión coilover, llanta cóncava de 16, labio delantero y escape de una salida. El interior lleva butacas y un equipo street medido para la clase de hasta 1.500 W.",
    categoryId: "exterior",
    audioClassId: "spl-street",
    instagram: "@civic.de.hector",
    statusNote: null,
    paymentUrl: `/candidatura/pago/demo/${demoSamples[0].code}`,
    paidAt: null,
    createdAt: "2027-03-02T10:15:00.000Z",
    poster: { seed: 11, body: [210, 214, 208], ride: 6, wheel: 28, spoiler: false, glow: [90, 20, 16] },
  },
  {
    id: "app-nuria",
    code: demoSamples[1].code,
    status: "pagado",
    ownerName: "Nuria Beltrán",
    email: demoSamples[1].email,
    phone: "+34 600 220 318",
    city: "Valencia",
    carMake: "Cupra",
    carModel: "León",
    carYear: 2021,
    modifications:
      "Pintura perlada hecha en cabina, gráficos en el tercio trasero y llantas forjadas. El vano está vestido, sin preparación de motor abierta.",
    categoryId: "pintura",
    audioClassId: null,
    instagram: "@nuria.beltran",
    statusNote: null,
    paymentUrl: null,
    paidAt: "2027-03-18T18:04:00.000Z",
    createdAt: "2027-02-20T09:00:00.000Z",
    poster: { seed: 22, body: [168, 28, 36], ride: 18, wheel: 30, spoiler: true, glow: [120, 24, 20] },
  },
  {
    id: "app-marcos",
    code: demoSamples[2].code,
    status: "pendiente",
    ownerName: "Marcos Vidal",
    email: demoSamples[2].email,
    phone: "+34 600 330 441",
    city: "Castellón",
    carMake: "Volkswagen",
    carModel: "Golf",
    carYear: 2002,
    modifications:
      "Swap documentado, admisión frontal y escape de 3 pulgadas. El vano se enseña con la tapa de balancines mecanizada y el mazo recogido.",
    categoryId: "motor",
    audioClassId: "sq-pro",
    instagram: null,
    statusNote: null,
    paymentUrl: null,
    paidAt: null,
    createdAt: "2027-04-04T16:40:00.000Z",
    poster: { seed: 33, body: [32, 36, 40], ride: 22, wheel: 27, spoiler: false, glow: [70, 16, 14] },
  },
  {
    id: "app-aina",
    code: "VLJ-5H2RXT",
    status: "pendiente",
    ownerName: "Aina Costa",
    email: "aina.costa@example.com",
    phone: "+34 600 441 552",
    city: "Gandia",
    carMake: "Mazda",
    carModel: "MX-5",
    carYear: 1994,
    modifications:
      "Altura de stance, bandas estiradas y un arco de seguridad visto. No entra en audio: solo quiere la categoría Stance / Low.",
    categoryId: "stance",
    audioClassId: null,
    instagram: "@aina.mx5",
    statusNote: null,
    paymentUrl: null,
    paidAt: null,
    createdAt: "2027-04-11T12:05:00.000Z",
    poster: { seed: 44, body: [232, 196, 92], ride: 2, wheel: 26, spoiler: false, glow: [110, 40, 18] },
  },
  {
    id: "app-ruben",
    code: "VLJ-8D6YBK",
    status: "rechazado",
    ownerName: "Rubén Ortiz",
    email: "ruben.ortiz@example.com",
    phone: "+34 600 552 663",
    city: "Alzira",
    carMake: "BMW",
    carModel: "E36",
    carYear: 1997,
    modifications:
      "Clásico con suspensión y pintura oscura. Las fotos de esta solicitud no enseñan el interior ni el vano, que es lo que pide la categoría.",
    categoryId: "clasico",
    audioClassId: null,
    instagram: null,
    statusNote: "Faltan fotos del interior y del vano. Se puede volver a presentar.",
    paymentUrl: null,
    paidAt: null,
    createdAt: "2027-03-28T08:20:00.000Z",
    poster: { seed: 55, body: [70, 78, 88], ride: 16, wheel: 29, spoiler: false, glow: [60, 16, 14] },
  },
];

export function seedDatabase(db: DatabaseSync) {
  const insertApp = db.prepare(`
    INSERT INTO applications (
      id, code, status, owner_name, email, phone, city, car_make, car_model, car_year,
      modifications, category_id, audio_class_id, instagram, tiktok, youtube, website,
      payment_url, stripe_payment_link_id, reviewer_note, created_at, updated_at, paid_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, NULL, NULL, ?, NULL, ?, ?, ?, ?)
  `);
  const insertPhoto = db.prepare(
    "INSERT INTO photos (id, application_id, filename, mime, created_at) VALUES (?, ?, ?, 'image/png', ?)",
  );

  for (const car of cars) {
    insertApp.run(
      car.id,
      car.code,
      car.status,
      car.ownerName,
      car.email,
      car.phone,
      car.city,
      car.carMake,
      car.carModel,
      car.carYear,
      car.modifications,
      car.categoryId,
      car.audioClassId,
      car.instagram,
      car.paymentUrl,
      car.statusNote,
      car.createdAt,
      car.createdAt,
      car.paidAt,
    );
    const photoId = `${car.id}-foto`;
    writePhoto(car.id, photoId, poster(car.poster));
    insertPhoto.run(photoId, car.id, `${photoId}.png`, car.createdAt);
  }

  db.prepare(
    `INSERT INTO orders (
      id, code, kind, email, name, tier_id, tier_name, quantity, amount_cents, currency,
      status, stripe_session_id, application_id, created_at, paid_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'eur', ?, NULL, ?, ?, ?)`,
  ).run(
    "order-laia",
    "ENT-4P8K2M",
    "public",
    "laia.gomez@example.com",
    "Laia Gómez",
    "general",
    "Público general",
    2,
    2000,
    "pagado",
    null,
    "2027-04-02T11:00:00.000Z",
    "2027-04-02T11:02:00.000Z",
  );

  db.prepare(
    `INSERT INTO orders (
      id, code, kind, email, name, tier_id, tier_name, quantity, amount_cents, currency,
      status, stripe_session_id, application_id, created_at, paid_at
    ) VALUES (?, ?, 'exhibitor', ?, ?, 'expositor', 'Cuota de expositor', 1, 2500, 'eur', ?, NULL, ?, ?, ?)`,
  ).run(
    "order-nuria",
    "EXP-2M8CDE",
    demoSamples[1].email,
    "Nuria Beltrán",
    "pagado",
    "app-nuria",
    "2027-03-18T18:00:00.000Z",
    "2027-03-18T18:04:00.000Z",
  );

  db.prepare(
    `INSERT INTO orders (
      id, code, kind, email, name, tier_id, tier_name, quantity, amount_cents, currency,
      status, stripe_session_id, application_id, created_at, paid_at
    ) VALUES (?, ?, 'exhibitor', ?, ?, 'expositor', 'Cuota de expositor', 1, 2500, 'eur', 'pendiente', NULL, ?, ?, NULL)`,
  ).run("order-hector", "EXP-7K3PQA", demoSamples[0].email, "Héctor Luna", "app-hector", "2027-03-12T09:30:00.000Z");

  const insertMail = db.prepare(
    `INSERT INTO email_log (id, to_email, subject, body, status, error, related_type, related_id, created_at)
     VALUES (?, ?, ?, ?, 'logged', NULL, ?, ?, ?)`,
  );
  insertMail.run(
    "mail-hector",
    demoSamples[0].email,
    "Tu coche entra en NO LOVE Cars Festival · VLJ-7K3PQA",
    "Hola Héctor Luna,\n\nTu Honda Civic está seleccionado para el paddock de NO LOVE Cars Festival.\nCódigo: VLJ-7K3PQA\n\nPara confirmar la plaza, paga la cuota de expositor en el enlace de la candidatura.\n\nNO LOVE Cars Festival · organiza Evolon",
    "application",
    "app-hector",
    "2027-03-12T09:31:00.000Z",
  );
  insertMail.run(
    "mail-nuria",
    demoSamples[1].email,
    "Pago confirmado EXP-2M8CDE · NO LOVE Cars Festival",
    "Hola Nuria Beltrán,\n\nHemos registrado el pago de 25 €.\nCódigo: EXP-2M8CDE\nLa cuota de expositor está pagada. Tu plaza de paddock queda confirmada.\n\nNO LOVE Cars Festival · 28 y 29 de agosto de 2027 · Pas de la Casa",
    "order",
    "order-nuria",
    "2027-03-18T18:04:00.000Z",
  );
  insertMail.run(
    "mail-laia",
    "laia.gomez@example.com",
    "Pago confirmado ENT-4P8K2M · NO LOVE Cars Festival",
    "Hola Laia Gómez,\n\nHemos registrado el pago de 20 €.\nCódigo: ENT-4P8K2M\nTipo: Público general\nCantidad: 2\n\nNO LOVE Cars Festival · 28 y 29 de agosto de 2027 · Pas de la Casa",
    "order",
    "order-laia",
    "2027-04-02T11:02:00.000Z",
  );

  db.prepare(
    "INSERT INTO messages (id, name, email, topic, body, created_at) VALUES (?, ?, ?, ?, ?, ?)",
  ).run(
    "msg-prensa",
    "Inés Navarro",
    "ines.navarro@example.com",
    "prensa",
    "Soy de una revista de motor y quiero acreditar a dos personas para el 28 y 29 de agosto, incluida la entrega de premios.",
    "2027-04-08T15:12:00.000Z",
  );
}
