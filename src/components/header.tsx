"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { event } from "@/data/event";
import { page } from "@/lib/base";
import { EvolonLogo, Wordmark } from "@/components/logo";

function destination(pathname: string, href: string) {
  if (href.startsWith("#")) return pathname === "/" ? href : page(`/${href}`);
  return page(href);
}

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <header className={`fixed inset-x-0 top-0 z-40 border-b transition ${scrolled || open ? "border-line bg-ink/95 backdrop-blur" : "border-transparent bg-gradient-to-b from-ink via-ink/80 to-transparent"}`}>
      <a href="#contenido" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-paper focus:px-3 focus:py-2 focus:text-ink">
        Saltar al contenido
      </a>
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 sm:h-[4.5rem] sm:px-6">
        <a href={destination(pathname, "/")} className="flex items-center gap-3">
          <EvolonLogo className="h-7 w-auto sm:h-8" />
          <span className="hidden h-6 w-px bg-line sm:block" />
          <Wordmark size="sm" />
        </a>
        <nav className="ml-auto hidden items-center gap-5 lg:flex" aria-label="Secciones">
          {event.nav.map((item) => (
            <a key={item.href} href={destination(pathname, item.href)} className="text-sm text-mist transition hover:text-paper">
              {item.label}
            </a>
          ))}
          <a href={destination(pathname, "#entradas")} className="bg-brand px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-bright">
            Entradas
          </a>
        </nav>
        <button
          type="button"
          className="ml-auto inline-flex h-10 w-10 items-center justify-center border border-line lg:hidden"
          aria-expanded={open}
          aria-controls="menu-movil"
          onClick={() => setOpen((value) => !value)}
        >
          <span className="sr-only">{open ? "Cerrar menú" : "Abrir menú"}</span>
          <span className="flex w-4 flex-col gap-1.5">
            <span className={`h-px bg-paper transition ${open ? "translate-y-[3.5px] rotate-45" : ""}`} />
            <span className={`h-px bg-paper transition ${open ? "-translate-y-[3.5px] -rotate-45" : ""}`} />
          </span>
        </button>
      </div>
      {open ? (
        <nav id="menu-movil" className="border-t border-line bg-ink px-5 py-6 lg:hidden" aria-label="Secciones">
          <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-sand">Organiza Evolon</p>
          <ul className="mt-4">
            {[
              ...event.nav.map((item) => ({ ...item, color: "#f6f3ec" })),
              { href: "#premios", label: "Premios", color: "#e6c15a" },
              { href: "#llegar", label: "Cómo llegar", color: "#ff9f1c" },
              { href: "/estado", label: "Mi candidatura", color: "#e23a78" },
              { href: "#faq", label: "Preguntas", color: "#3ecbff" },
            ].map((item) => (
              <li key={item.href} className="border-b border-line">
                <a href={destination(pathname, item.href)} className="flex min-h-11 items-center gap-3 py-3 text-2xl" onClick={() => setOpen(false)}>
                  <span className="h-3 w-3 shrink-0" style={{ background: item.color }} aria-hidden="true" />
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          <a href={destination(pathname, "#entradas")} className="mt-5 flex justify-center bg-brand px-5 py-4 text-lg font-semibold text-white" onClick={() => setOpen(false)}>
            Comprar entrada
          </a>
        </nav>
      ) : null}
    </header>
  );
}
