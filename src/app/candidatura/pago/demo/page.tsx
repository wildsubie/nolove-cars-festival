import type { Metadata } from "next";
import { ExhibitorPay } from "@/components/static-flows";

export const metadata: Metadata = { title: "Cuota de expositor" };

export default function DemoExhibitorPayPage() {
  return <ExhibitorPay />;
}
