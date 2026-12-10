import type { Metadata } from "next";
import { TicketSuccess } from "@/components/static-flows";

export const metadata: Metadata = { title: "Pago confirmado" };

export default function SuccessPage() {
  return <TicketSuccess />;
}
