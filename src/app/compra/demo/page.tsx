import type { Metadata } from "next";
import { TicketDemo } from "@/components/static-flows";

export const metadata: Metadata = { title: "Pago de demostración" };

export default function DemoCheckoutPage() {
  return <TicketDemo />;
}
