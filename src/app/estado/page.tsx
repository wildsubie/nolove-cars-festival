import type { Metadata } from "next";
import { Shell } from "@/components/shell";
import { StatusLookup } from "@/components/status-lookup";

export const metadata: Metadata = { title: "Estado de la candidatura" };

export default function EstadoPage() {
  return (
    <Shell>
      <StatusLookup />
    </Shell>
  );
}
