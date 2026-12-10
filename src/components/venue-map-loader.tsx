"use client";

import dynamic from "next/dynamic";
import { asset } from "@/lib/base";

const VenueMap = dynamic(() => import("@/components/venue-map").then((mod) => mod.VenueMap), {
  ssr: false,
  loading: () => <div className="mt-4 min-h-[20rem] border border-line bg-panel" />,
});

export function VenuePlan() {
  return (
    <section id="plano" className="border-t border-line">
      <span id="plano-circuito" className="sr-only">Circuito</span>
      <span id="plano-expo" className="sr-only">Expo</span>
      <span id="plano-escenario" className="sr-only">Escenario</span>
      <div className="mx-auto max-w-6xl px-5 py-14 sm:px-6">
        <p className="text-sm font-semibold text-sand">Plano ilustrativo · demo</p>
        <h2 className="mt-2 font-display text-5xl uppercase leading-none tracking-wide sm:text-6xl">Plano del recinto</h2>
        <p className="mt-3 max-w-2xl text-lg text-mist">Circuit Andorra, sobre la foto de satélite. Las zonas son de esta demo.</p>
        <div className="mt-6">
          <VenueMap />
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-[16rem_1fr] sm:items-center">
          <img src={asset("/plano/plano-aereo.png")} alt="Plano aéreo ilustrativo del recinto" width={1200} height={800} className="w-full border border-line" />
          <div>
            <p className="text-base text-mist">Si el mapa no carga, el plano dibujado sigue aquí.</p>
            <a href={asset("/plano/plano-aereo.png")} download className="mt-3 inline-flex min-h-11 items-center border border-line px-4 py-2 text-base">Descargar plano</a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function PlanThumb({ zone, label }: { zone: "circuito" | "expo" | "escenario"; label: string }) {
  return (
    <a href={`#plano-${zone}`} className="mt-8 flex items-center gap-4 border border-line p-3">
      <img src={asset("/plano/plano-aereo.png")} alt="" width={160} height={100} className="h-16 w-28 object-cover" />
      <span>
        <span className="block text-lg font-medium">{label}</span>
        <span className="text-base text-mist">Abrir el plano del recinto</span>
      </span>
    </a>
  );
}
