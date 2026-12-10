import type { Metadata } from "next";
import { AdminGate } from "@/components/static-flows";

export const metadata: Metadata = { title: "Panel" };

export default function AdminPage() {
  return <AdminGate />;
}
