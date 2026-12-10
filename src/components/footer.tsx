"use client";

import { usePathname } from "next/navigation";
import { event } from "@/data/event";
import { page } from "@/lib/base";
import { OrganizerLockup, Wordmark } from "@/components/logo";

function destination(pathname: string, href: string) {
  if (href.startsWith("#")) return pathname === "/" ? href : page(`/${href}`);
  return page(href);
}

export function Footer() {
  const pathname = usePathname();
  return (
    <footer className="border-t border-line bg-ink-deep pb-24 md:pb-0">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:px-6 lg:grid-cols-[1.3fr_1fr_1fr]">
        <div>
          <Wordmark size="lg" showLine />
          <div className="mt-8">
            <OrganizerLockup size="sm" />
          </div>
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-mist">
            {event.name} {event.edition} es una concentración de tuning, car audio y escenario en {event.city}, {event.country}. La presenta {event.organizer.name}.
          </p>
        </div>
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-sand">Mapa</p>
          <ul className="mt-4 space-y-2 text-sm">
            {event.footerNav.map((item) => (
              <li key={item.href}>
                <a className="text-mist hover:text-paper" href={destination(pathname, item.href)}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-sand">Redes</p>
          <ul className="mt-4 space-y-2 text-sm text-mist">
            {event.socials.map((social) => (
              <li key={social.id}>
                <span className="text-paper">{social.label}</span>
                <span className="mx-2 text-line">/</span>
                {social.handle}
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm text-mist">
            {event.contact.email}
            <br />
            {event.contact.phone}
          </p>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-5 text-xs leading-relaxed text-mist sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>© {event.schedule.label.slice(-4)} {event.organizer.name}. Demo: no se cobra nada.</p>
          <p className="flex gap-4">
            <a href={page("/privacidad/")}>Privacidad</a>
            <a href={page("/aviso-legal/")}>Aviso legal</a>
          </p>
        </div>
      </div>
    </footer>
  );
}
