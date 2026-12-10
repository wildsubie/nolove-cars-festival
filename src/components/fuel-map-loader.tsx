"use client";

import dynamic from "next/dynamic";

const FuelMap = dynamic(() => import("@/components/fuel-map").then((mod) => mod.FuelMap), {
  ssr: false,
  loading: () => <div className="mt-8 min-h-[32rem] border border-line bg-panel" />,
});

export function FuelMapLoader() {
  return <FuelMap />;
}
