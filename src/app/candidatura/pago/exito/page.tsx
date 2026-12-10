import type { Metadata } from "next";
import { ExhibitorPaid } from "@/components/static-flows";

export const metadata: Metadata = { title: "Cuota pagada" };

export default function ExhibitorPaidPage() {
  return <ExhibitorPaid />;
}
