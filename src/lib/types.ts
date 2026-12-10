import type { AppStatus } from "@/lib/format";

export type Photo = {
  id: string;
  mime: string;
  dataUrl?: string;
};

export type ApplicationDetails = {
  kind: "exposicion" | "track";
  copilotName: string;
  plate: string;
  modsAesthetic: string;
  modsMechanical: string;
  categories: string[];
  audioCompete: boolean;
  audioCategories: string[];
  audioEquipment: string;
  tshirt: boolean;
  tshirtSize: string | null;
  trackDays: "sabado" | "domingo" | "ambos" | null;
  trackLevel: "rookie" | "medio" | "pro" | null;
  federationName: string | null;
  federationLicence: string | null;
  trackGear: string | null;
  trackTyres: string | null;
  trackLicence: string | null;
};

export type Application = {
  id: string;
  code: string;
  status: AppStatus;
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
  details: ApplicationDetails;
  instagram: string | null;
  tiktok: string | null;
  youtube: string | null;
  website: string | null;
  paymentUrl: string | null;
  stripePaymentLinkId: string | null;
  reviewerNote: string | null;
  createdAt: string;
  updatedAt: string;
  paidAt: string | null;
  photos: Photo[];
};

export type Order = {
  id: string;
  code: string;
  kind: "public" | "exhibitor";
  email: string;
  name: string;
  tierId: string | null;
  tierName: string;
  quantity: number;
  amountCents: number;
  currency: string;
  status: "pendiente" | "pagado" | "cancelado";
  stripeSessionId: string | null;
  applicationId: string | null;
  extras: { shirts: number; size: string | null } | null;
  createdAt: string;
  paidAt: string | null;
};

export type EmailLog = {
  id: string;
  toEmail: string;
  subject: string;
  body: string;
  status: string;
  error: string | null;
  relatedType: string | null;
  relatedId: string | null;
  createdAt: string;
};

export type ContactMessage = {
  id: string;
  name: string;
  email: string;
  topic: string;
  body: string;
  createdAt: string;
};
