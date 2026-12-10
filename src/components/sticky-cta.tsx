"use client";

import { useEffect, useState } from "react";

const options = {
  entradas: { href: "#entradas", label: "Entradas desde 10 €" },
  expo: { href: "#inscripcion", label: "Presentar mi coche · 25 €" },
  track: { href: "#track-inscripcion", label: "Apuntarme · 100 €" },
} as const;

export function StickyCta() {
  const [mode, setMode] = useState<keyof typeof options>("entradas");
  const [hide, setHide] = useState(false);

  useEffect(() => {
    const nodes = ["publico", "exposicion", "track", "entradas", "inscripcion"]
      .map((id) => document.getElementById(id))
      .filter((node): node is HTMLElement => Boolean(node));
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!visible) return;
        const id = visible.target.id;
        if (id === "entradas" || id === "inscripcion") setHide(true);
        else {
          setHide(false);
          if (id === "track") setMode("track");
          else if (id === "exposicion") setMode("expo");
          else setMode("entradas");
        }
      },
      { threshold: 0.25 },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  const item = options[mode];
  return (
    <a
      href={item.href}
      className={`fixed inset-x-3 bottom-3 z-40 flex h-14 items-center justify-center bg-brand text-base font-semibold text-white md:hidden ${hide ? "hidden" : ""}`}
    >
      {item.label}
    </a>
  );
}
