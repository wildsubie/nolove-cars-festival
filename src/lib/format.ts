export function formatEur(value: number) {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatCents(cents: number) {
  return formatEur(cents / 100);
}

export function eurToCents(eur: number) {
  return Math.round(eur * 100);
}

export function formatWhen(iso: string) {
  return new Intl.DateTimeFormat("es-ES", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Europe/Madrid",
  }).format(new Date(iso));
}

export const statusLabel = {
  pendiente: "Pendiente",
  seleccionado: "Seleccionado",
  rechazado: "Rechazado",
  pagado: "Pagado",
} as const;

export type AppStatus = keyof typeof statusLabel;
