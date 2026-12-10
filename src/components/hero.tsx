"use client";

import { useEffect, useState } from "react";
import { event } from "@/data/event";
import { asset } from "@/lib/base";

function parts(target: number, now: number) {
  const total = Math.max(0, Math.floor((target - now) / 1000));
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}

export function Hero() {
  const start = new Date(event.schedule.startISO).getTime();
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  const left = now == null ? null : parts(start, now);

  return (
    <section className="relative isolate overflow-hidden bg-ink">
      <img src={asset("/media/hero-lqip.webp")} alt="" width={40} height={22} className="absolute inset-0 h-full w-full scale-110 object-cover blur-md" />
      <img
        src={asset("/media/hero-960.webp")}
        srcSet={`${asset("/media/hero-960.webp")} 960w, ${asset("/media/hero.webp")} 1920w`}
        sizes="100vw"
        alt=""
        width={1920}
        height={1080}
        className="absolute inset-0 h-full w-full object-cover object-[center_72%] sm:object-[center_60%]"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/35 to-black/10" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#821812]/35 via-transparent to-black/25" />
      <div className="relative mx-auto flex min-h-[88svh] max-w-6xl flex-col justify-center px-5 pb-16 pt-28 sm:px-6">
        <h1 className="max-w-5xl font-display text-[3.5rem] uppercase leading-[0.82] tracking-wide text-paper sm:text-[6rem] lg:text-[7.5rem]">
          N<span className="text-brand">O</span> L<span className="text-brand">O</span>VE
          <span className="mt-2 block text-[2.4rem] sm:text-[4rem] lg:text-[5rem]">Cars Festival</span>
        </h1>
        <p className="mt-6 text-base font-medium tracking-wide text-sand sm:text-lg">28–29 AGO 2027 · PAS DE LA CASA · 2.400 m</p>
        <div className="mt-6 grid max-w-xl grid-cols-4 gap-2" aria-live="polite">
          {[
            ["Días", left?.days],
            ["Horas", left?.hours],
            ["Min", left?.minutes],
            ["Seg", left?.seconds],
          ].map(([label, value]) => (
            <div key={String(label)} className="border border-white/20 bg-black/50 px-2 py-3 text-center">
              <p className="font-display text-4xl leading-none sm:text-5xl">{String(value ?? 0).padStart(2, "0")}</p>
              <p className="mt-1 text-sm text-sand">{label}</p>
            </div>
          ))}
        </div>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <a href="#publico" className="bg-[#ff9f1c] px-6 py-4 text-center text-base font-semibold text-ink">Público</a>
          <a href="#exposicion" className="bg-[#e23a78] px-6 py-4 text-center text-base font-semibold text-white">Presentar mi coche</a>
          <a href="#track" className="bg-[#3ecbff] px-6 py-4 text-center text-base font-semibold text-ink">Track Day</a>
        </div>
      </div>
    </section>
  );
}
