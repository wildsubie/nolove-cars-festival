import { z } from "zod";
import { event } from "@/data/event";

const categoryIds = event.tuning.categories.filter((category) => category.enterable).map((category) => category.id);
const audioIds = event.audio.modalities.flatMap((modality) =>
  modality.classes.filter((item) => item.enterable).map((item) => item.id),
);
const tierIds = event.tickets.tiers.map((tier) => tier.id);
const topicIds = event.contact.topics.map((topic) => topic.id);

const currentYear = 2027;

const sizes = event.merch.sizes;
const trackIds = event.track.categories.filter((category) => category.enterable).map((category) => category.id);

export const applicationSchema = z
  .object({
    kind: z.enum(["exposicion", "track"]),
    ownerName: z.string().trim().min(3, "Escribe el nombre del piloto.").max(80),
    copilotName: z.string().trim().min(3, "Escribe el nombre del copiloto.").max(80),
    email: z.string().trim().email("Escribe un correo válido.").max(120),
    phone: z
      .string()
      .trim()
      .min(9, "El teléfono es demasiado corto.")
      .max(24)
      .refine((value) => value.replace(/\D/g, "").length >= 9, "Revisa el teléfono."),
    city: z.string().trim().min(2, "Indica la ciudad.").max(80),
    plate: z.string().trim().min(4, "Escribe la matrícula.").max(16),
    carMake: z.string().trim().min(2, "Indica la marca.").max(40),
    carModel: z.string().trim().min(1, "Indica el modelo.").max(40),
    carYear: z.coerce.number().int().min(1960).max(currentYear),
    modsAesthetic: z.string().trim().min(10, "Describe las modificaciones estéticas.").max(2000),
    modsMechanical: z.string().trim().min(10, "Describe motor y mecánica.").max(2000),
    categories: z.array(z.string()).min(1, "Elige al menos una categoría."),
    audioCompete: z.enum(["si", "no"]),
    audioCategories: z.array(z.string()).default([]),
    audioEquipment: z.string().trim().max(2000).default(""),
    tshirt: z.enum(["si", "no"]).default("no"),
    tshirtSize: z.string().optional().default(""),
    trackDays: z.enum(["sabado", "domingo", "ambos"]).optional(),
    trackLevel: z.enum(["rookie", "medio", "pro"]).optional(),
    federationName: z.string().trim().max(80).optional().default(""),
    federationLicence: z.string().trim().max(40).optional().default(""),
    trackGear: z.string().trim().max(500).optional().default(""),
    trackTyres: z.string().trim().max(200).optional().default(""),
    trackLicence: z.string().trim().max(40).optional().default(""),
    instagram: z.string().trim().max(120).optional().transform((value) => value || null),
    rules: z.literal("on", { error: "Acepta las bases para enviar la candidatura." }),
  })
  .superRefine((value, context) => {
    const allowed = value.kind === "track" ? trackIds : categoryIds;
    if (value.categories.some((id) => !(allowed as string[]).includes(id))) {
      context.addIssue({ code: "custom", path: ["categories"], message: "Hay una categoría que no corresponde a este tipo." });
    }
    if (value.audioCompete === "si") {
      if (value.audioCategories.length === 0) {
        context.addIssue({ code: "custom", path: ["audioCategories"], message: "Elige las categorías de audio." });
      }
      if (value.audioCategories.some((id) => !(audioIds as string[]).includes(id))) {
        context.addIssue({ code: "custom", path: ["audioCategories"], message: "Categoría de audio no válida." });
      }
      if (value.audioEquipment.trim().length < 10) {
        context.addIssue({ code: "custom", path: ["audioEquipment"], message: "Describe el equipo de audio." });
      }
    }
    if (value.tshirt === "si" && !sizes.includes(value.tshirtSize as (typeof sizes)[number])) {
      context.addIssue({ code: "custom", path: ["tshirtSize"], message: "Elige la talla." });
    }
    if (value.kind === "track") {
      if (!value.trackDays) context.addIssue({ code: "custom", path: ["trackDays"], message: "Elige uno o dos días." });
      if (!value.trackLevel) context.addIssue({ code: "custom", path: ["trackLevel"], message: "Elige el nivel." });
      if (value.trackGear.trim().length < 3) context.addIssue({ code: "custom", path: ["trackGear"], message: "Indica el equipamiento de seguridad." });
      if (value.trackTyres.trim().length < 3) context.addIssue({ code: "custom", path: ["trackTyres"], message: "Indica el tipo de neumático." });
      if (value.trackLicence.trim().length < 4) context.addIssue({ code: "custom", path: ["trackLicence"], message: "Escribe el permiso de conducir." });
      if (value.trackLevel === "pro") {
        if (value.federationName.trim().length < 2) {
          context.addIssue({ code: "custom", path: ["federationName"], message: "Pro es solo para pilotos federados: indica la federación." });
        }
        if (value.federationLicence.trim().length < 3) {
          context.addIssue({ code: "custom", path: ["federationLicence"], message: "Escribe el número de licencia federativa." });
        }
      }
    }
  });

export const ticketSchema = z.object({
  tierId: z.enum(tierIds as [string, ...string[]], { error: "Elige un tipo de entrada." }),
  quantity: z.coerce
    .number({ error: "Indica cuántas entradas." })
    .int()
    .min(1, "La cantidad mínima es 1.")
    .max(event.tickets.maxQuantity, `Máximo ${event.tickets.maxQuantity} entradas por pedido.`),
  name: z.string().trim().min(3, "Escribe el nombre de quien compra.").max(80),
  email: z.string().trim().email("Escribe un correo válido.").max(120),
  shirts: z.coerce.number().int().min(0).max(8).default(0),
  tshirtSize: z.string().optional().default(""),
}).superRefine((value, context) => {
  if (value.shirts > 0 && !event.merch.sizes.includes(value.tshirtSize as (typeof event.merch.sizes)[number])) {
    context.addIssue({ code: "custom", path: ["tshirtSize"], message: "Elige la talla de la camiseta." });
  }
});

export const contactSchema = z.object({
  name: z.string().trim().min(3, "Escribe tu nombre.").max(80),
  email: z.string().trim().email("Escribe un correo válido.").max(120),
  topic: z.enum(topicIds as [string, ...string[]], { error: "Elige un motivo." }),
  body: z.string().trim().min(10, "Cuéntanos un poco más.").max(2000),
});

export const statusSchema = z.object({
  email: z.string().trim().email("Escribe el correo de la candidatura."),
  code: z
    .string()
    .trim()
    .min(4, "Escribe el código VLJ-.")
    .max(20)
    .transform((value) => value.toUpperCase()),
});

export function issuesToFields(error: z.ZodError) {
  const fields: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!fields[key]) fields[key] = issue.message;
  }
  return fields;
}
