import type { Metadata } from "next";
import { Shell } from "@/components/shell";
import { page } from "@/lib/base";

export const metadata: Metadata = { title: "Pago cancelado" };

export default function CancelledPage() {
  return (
    <Shell>
      <div className="mx-auto max-w-xl px-5 py-16">
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-sand">Taquilla</p>
        <h1 className="mt-2 font-display text-6xl tracking-wide">Pago no completado</h1>
        <p className="mt-4 text-mist">No se ha cobrado nada. El pedido sigue pendiente por si quieres retomarlo desde entradas.</p>
        <a href={page("/#entradas")} className="mt-6 inline-flex bg-brand px-5 py-3 text-sm font-semibold text-white">
          Volver a entradas
        </a>
      </div>
    </Shell>
  );
}
