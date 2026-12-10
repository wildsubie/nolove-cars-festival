import { event } from "@/data/event";

export type ProgramTrack = "circuito" | "jueces" | "premios" | "escenario";
export type ProgramDay = "sabado" | "domingo";
export type AudienceId = "publico" | "expo" | "track";
export type LevelId = "rookie" | "medio" | "pro";

export type ProgramItem = {
  id: string;
  day: ProgramDay;
  track: ProgramTrack;
  start: string;
  end: string;
  title: string;
  detail: string;
  href?: string;
  keys?: string[];
  audience: AudienceId[];
  level?: LevelId;
  banner?: boolean;
};

export const programTrackLabel: Record<ProgramTrack, string> = {
  circuito: "Circuito",
  jueces: "Zona expo",
  premios: "Premios",
  escenario: "Escenario",
};

export const lanes: { id: ProgramTrack; label: string; color: string }[] = [
  { id: "circuito", label: "Circuito", color: "#3ecbff" },
  { id: "jueces", label: "Zona expo", color: "#e23a78" },
  { id: "escenario", label: "Escenario", color: "#ff9f1c" },
  { id: "premios", label: "Premios", color: "#e6c15a" },
];

export const programDays: { id: ProgramDay; label: string; date: string; from: string; to: string }[] = [
  { id: "sabado", label: "Sábado 28", date: "2027-08-28", from: "08:00", to: "01:30" },
  { id: "domingo", label: "Domingo 29", date: "2027-08-29", from: "10:00", to: "15:30" },
];

export const levelColor: Record<LevelId, string> = {
  rookie: "#b7f4ff",
  medio: "#3ecbff",
  pro: "#147a99",
};

export function blockInk(item: ProgramItem) {
  return item.level === "pro" ? "#f6f3ec" : "#1d1d1d";
}

export function blockColor(item: ProgramItem) {
  if (item.level) return levelColor[item.level];
  return lanes.find((lane) => lane.id === item.track)?.color ?? "#f4efe6";
}

const items: ProgramItem[] = [
  { id: "c-entrada-s", day: "sabado", track: "circuito", start: "08:00", end: "09:00", title: "Entrada y verificación", detail: "Acreditación, colocación y verificación técnica de los coches de pista.", audience: ["track"] },
  { id: "c-brief-s", day: "sabado", track: "circuito", start: "09:00", end: "09:30", title: "Briefing", detail: "Obligatorio. Sin briefing no se sale a pista.", audience: ["track"] },
  { id: "c-rookie-s1", day: "sabado", track: "circuito", start: "09:30", end: "10:10", title: "Tanda Rookie", detail: "40 minutos. Ritmo para aprender las 7 curvas.", level: "rookie", audience: ["track"] },
  { id: "c-medio-s1", day: "sabado", track: "circuito", start: "10:10", end: "10:50", title: "Tanda Medio", detail: "40 minutos. El grupo Medio sale solo.", level: "medio", audience: ["track"] },
  { id: "c-pro-s1", day: "sabado", track: "circuito", start: "10:50", end: "11:30", title: "Tanda Pro", detail: "40 minutos. Solo pilotos federados.", level: "pro", audience: ["track"] },
  { id: "c-rookie-s2", day: "sabado", track: "circuito", start: "11:30", end: "12:10", title: "Tanda Rookie", detail: "Segunda pasada de la mañana.", level: "rookie", audience: ["track"] },
  { id: "c-pausa-s", day: "sabado", track: "circuito", start: "12:10", end: "13:10", title: "Pausa para comer", detail: "Pista cerrada. Boxes y Glassbar abiertos.", audience: ["track"] },
  { id: "c-medio-s2", day: "sabado", track: "circuito", start: "13:10", end: "13:50", title: "Tanda Medio", detail: "Primera de la tarde.", level: "medio", audience: ["track"] },
  { id: "c-pro-s2", day: "sabado", track: "circuito", start: "13:50", end: "14:30", title: "Tanda Pro", detail: "Primera de la tarde.", level: "pro", audience: ["track"] },
  { id: "c-rookie-s3", day: "sabado", track: "circuito", start: "14:30", end: "15:10", title: "Tanda Rookie", detail: "Tercera pasada.", level: "rookie", audience: ["track"] },
  { id: "c-medio-s3", day: "sabado", track: "circuito", start: "15:10", end: "15:50", title: "Tanda Medio", detail: "Segunda de la tarde.", level: "medio", audience: ["track"] },
  { id: "c-pro-s3", day: "sabado", track: "circuito", start: "15:50", end: "16:30", title: "Tanda Pro", detail: "Segunda de la tarde.", level: "pro", audience: ["track"] },
  { id: "c-libre-s", day: "sabado", track: "circuito", start: "16:30", end: "17:10", title: "Exhibición", detail: "Vueltas de pase. Se ven desde el público. No puntúan.", audience: ["track", "publico"] },
  { id: "c-crono-s", day: "sabado", track: "circuito", start: "17:10", end: "18:00", title: "Cronos", detail: "Street, Sport y Open. El tiempo de hoy cuenta el domingo.", audience: ["track", "publico"] },

  { id: "e-entrada-s", day: "sabado", track: "jueces", start: "08:00", end: "09:00", title: "Entrada de coches", detail: "Acreditación y colocación en la zona expo. La llegada del viernes es opcional.", audience: ["expo"] },
  { id: "j-exterior", day: "sabado", track: "jueces", start: "10:00", end: "12:00", title: "Exterior y estética", detail: "Quédate junto al coche. Exterior, pintura, detalle, JDM, Euro, VAG y clásico.", href: "#premios", keys: ["exterior", "pintura", "detalle", "jdm", "euro", "vag", "clasico", "debut"], audience: ["expo"] },
  { id: "j-interior", day: "sabado", track: "jueces", start: "12:00", end: "13:30", title: "Interior", detail: "Abres puertas y te quedas al lado para las preguntas.", href: "#premios", keys: ["interior"], audience: ["expo"] },
  { id: "j-motor", day: "sabado", track: "jueces", start: "13:30", end: "15:00", title: "Motor", detail: "Capó abierto. Pueden pedirte un arranque corto.", href: "#premios", keys: ["motor"], audience: ["expo"] },
  { id: "j-ruedas", day: "sabado", track: "jueces", start: "15:00", end: "16:30", title: "Ruedas y suspensión", detail: "Llantas, stance y off-road. El coche llega rodando.", href: "#premios", keys: ["llantas", "stance", "offroad"], audience: ["expo"] },
  { id: "j-spl", day: "sabado", track: "jueces", start: "16:30", end: "18:00", title: "Car audio SPL", detail: "Pasadas de SPL, dB drag y bass race. Te llaman por megafonía.", href: "#premios", keys: ["spl-street", "spl-pro", "spl-extreme", "spl-unlimited", "drag-street", "drag-pro", "drag-extreme", "bass-open"], audience: ["expo", "publico"] },
  { id: "j-sq", day: "sabado", track: "jueces", start: "18:00", end: "19:30", title: "Car audio SQ", detail: "Escucha en parado. SQ, instalación y show audio.", href: "#premios", keys: ["sq-amateur", "sq-pro", "sq-experto", "install-daily", "install-show", "show", "frontal", "muro"], audience: ["expo", "publico"] },
  { id: "j-luces", day: "sabado", track: "jueces", start: "20:30", end: "22:30", title: "Iluminación", detail: "Se juzga de noche, con las luces encendidas, y cierra con un light show.", href: "#premios", keys: ["iluminacion"], audience: ["expo", "publico"] },

  { id: "s-puerto", day: "sabado", track: "escenario", start: "10:00", end: "11:30", title: "DJ Puerto", detail: "Apertura. A las 10:00 abre el público.", audience: ["publico"] },
  { id: "s-selva", day: "sabado", track: "escenario", start: "11:30", end: "13:00", title: "Selva 909", detail: "Mediodía.", audience: ["publico"] },
  { id: "s-bruma", day: "sabado", track: "escenario", start: "13:00", end: "15:00", title: "DJ Bruma", detail: "Tarde.", audience: ["publico"] },
  { id: "s-bajo", day: "sabado", track: "escenario", start: "15:00", end: "17:00", title: "MC Bajo Cero", detail: "Micrófono.", audience: ["publico"] },
  { id: "s-filtros", day: "sabado", track: "escenario", start: "17:00", end: "19:00", title: "Los Filtros", detail: "Directo.", audience: ["publico"] },
  { id: "s-aura", day: "sabado", track: "escenario", start: "19:00", end: "21:30", title: "Aura Phase", detail: "Noche.", audience: ["publico"] },
  { id: "s-nitro", day: "sabado", track: "escenario", start: "21:30", end: "23:30", title: "Nitro Velasco", detail: "Cierre de la noche.", audience: ["publico"] },
  { id: "s-club", day: "sabado", track: "escenario", start: "23:30", end: "01:00", title: "Club Envalira", detail: "Última sesión. El sábado acaba sobre la 01:00.", audience: ["publico"] },

  { id: "p-puertas", day: "sabado", track: "premios", start: "10:00", end: "10:20", title: "Apertura de puertas", detail: "Entra el público. Los coches ya están colocados.", audience: ["publico", "expo", "track"], banner: true },
  { id: "b-cierre-s", day: "sabado", track: "premios", start: "01:00", end: "01:20", title: "Cierre", detail: "Acaba el sábado.", audience: ["publico", "expo", "track"], banner: true },
  { id: "p-luces", day: "sabado", track: "premios", start: "22:45", end: "23:15", title: "Trofeo de iluminación", detail: "Se entrega al cerrar el light show.", href: "#premios", audience: ["publico", "expo"] },

  { id: "c-brief-d", day: "domingo", track: "circuito", start: "10:00", end: "10:30", title: "Briefing", detail: "Repaso corto. Quien no estuvo el sábado hace el briefing completo.", audience: ["track"] },
  { id: "c-rookie-d", day: "domingo", track: "circuito", start: "10:30", end: "11:05", title: "Tanda Rookie", detail: "35 minutos.", level: "rookie", audience: ["track"] },
  { id: "c-medio-d", day: "domingo", track: "circuito", start: "11:05", end: "11:40", title: "Tanda Medio", detail: "35 minutos.", level: "medio", audience: ["track"] },
  { id: "c-pro-d", day: "domingo", track: "circuito", start: "11:40", end: "12:15", title: "Tanda Pro", detail: "35 minutos.", level: "pro", audience: ["track"] },
  { id: "c-crono-d", day: "domingo", track: "circuito", start: "12:15", end: "12:50", title: "Cronos finales", detail: "La vuelta que desempata.", audience: ["track", "publico"] },
  { id: "c-libre-d", day: "domingo", track: "circuito", start: "12:50", end: "13:25", title: "Exhibición", detail: "Últimas vueltas, sin crono.", audience: ["track", "publico"] },

  { id: "j-resto", day: "domingo", track: "jueces", start: "10:00", end: "11:15", title: "Resto de jurado", detail: "Furgoneta, moto, club y stand.", href: "#premios", keys: ["furgoneta", "moto", "club", "stand", "lejano", "publico", "matricula"], audience: ["expo"] },
  { id: "j-limbo", day: "domingo", track: "jueces", start: "11:15", end: "12:00", title: "Prueba de limbo", detail: "El coche más bajo que pasa. Te apuntas en la zona expo.", audience: ["expo", "publico"] },
  { id: "j-escapes", day: "domingo", track: "jueces", start: "12:00", end: "12:40", title: "Prueba de escapes", detail: "Se mide el sonido y los decibelios del escape.", audience: ["expo", "publico"] },
  { id: "j-spl-final", day: "domingo", track: "jueces", start: "12:40", end: "13:20", title: "Finales SPL", detail: "La última pasada de SPL. Si competiste el sábado, estate aquí.", href: "#premios", keys: ["spl-street", "spl-pro", "spl-extreme", "spl-unlimited", "drag-street", "drag-pro", "drag-extreme", "bass-open"], audience: ["expo", "publico"] },

  { id: "d-nieve", day: "domingo", track: "escenario", start: "10:00", end: "11:20", title: "Nieve 44", detail: "Apertura del domingo.", audience: ["publico"] },
  { id: "d-tormenta", day: "domingo", track: "escenario", start: "11:20", end: "12:40", title: "DJ Tormenta", detail: "Mañana.", audience: ["publico"] },
  { id: "d-luna", day: "domingo", track: "escenario", start: "12:40", end: "13:30", title: "Luna Reverb", detail: "Última sesión antes de los trofeos.", audience: ["publico"] },
  { id: "d-trofeos", day: "domingo", track: "escenario", start: "13:30", end: "14:50", title: "Entrega de trofeos", detail: "En el escenario. A las 15:00 se cierra.", audience: ["publico", "expo", "track"] },

  { id: "p-tuning", day: "domingo", track: "premios", start: "13:30", end: "14:05", title: "Trofeos de tuning", detail: "Exterior, interior, motor, ruedas y el resto del paddock.", href: "#premios", audience: ["publico", "expo"] },
  { id: "p-podio", day: "domingo", track: "premios", start: "14:05", end: "14:30", title: "Podio Track Day", detail: "Mejor vuelta, mejor piloto y mejor progresión.", href: "#premios", audience: ["publico", "track"] },
  { id: "p-final", day: "domingo", track: "premios", start: "14:30", end: "14:50", title: "Best of Show", detail: "Gran final. Best of Show y Trofeo Evolon.", href: "#premios", audience: ["publico", "expo", "track"] },
  { id: "b-cierre-d", day: "domingo", track: "premios", start: "15:00", end: "15:20", title: "Cierre 15:00", detail: "El recinto cierra y salen los coches.", audience: ["publico", "expo", "track"], banner: true },
];

export const program: ProgramItem[] = items;

export const judgingFaq = [
  {
    q: "¿Y si no estoy en mi coche?",
    a: "El jurado no espera. Quédate junto al coche durante tu franja. Te avisamos por megafonía y, si estás seleccionado, la página de estado muestra «Jueces en camino».",
  },
  {
    q: "¿Puedo pedir que vuelvan?",
    a: "Una vez, al cierre de tu franja, si estabas en el recinto. Cuando el jurado cambia de zona, no hay segunda pasada.",
  },
];

export function judgingHow() {
  return "Quédate junto al coche durante tu franja. El jurado pasa por tu zona, no te espera en un escenario. Te avisan por megafonía y, en esta demo, la página de estado muestra «Jueces en camino».";
}

function clock(time: string) {
  const [hour, minute] = time.split(":").map(Number);
  return hour * 60 + minute;
}

export function rangeMinutes(item: Pick<ProgramItem, "start" | "end">) {
  const start = clock(item.start);
  let end = clock(item.end);
  if (end <= start) end += 24 * 60;
  return { start, end };
}

export function dayWindow(day: ProgramDay) {
  const meta = programDays.find((item) => item.id === day)!;
  return rangeMinutes({ start: meta.from, end: meta.to });
}

function stamp(day: ProgramDay, time: string, roll: boolean) {
  const date = day === "sabado" ? "2027-08-28" : "2027-08-29";
  const base = new Date(`${date}T${time}:00+02:00`).getTime();
  return roll ? base + 24 * 60 * 60 * 1000 : base;
}

export function itemIsNow(item: ProgramItem, now = Date.now()) {
  const start = stamp(item.day, item.start, false);
  const { start: startMin, end: endMin } = rangeMinutes(item);
  const end = stamp(item.day, item.end, endMin > 24 * 60 || endMin < startMin);
  return now >= start && now < end;
}

export function judgingFor(ids: string[]) {
  const wanted = new Set(ids.filter(Boolean));
  return program.filter((item) => item.track === "jueces" && item.keys?.some((key) => wanted.has(key)));
}

export function programFor(audience: AudienceId) {
  return program.filter((item) => item.audience.includes(audience));
}

export const doorsOpen = event.schedule.startISO;
