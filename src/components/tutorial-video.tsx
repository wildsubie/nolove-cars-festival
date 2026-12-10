"use client";

import { useEffect, useState } from "react";
import { event } from "@/data/event";

type Props = {
  id?: string;
  title: string;
  line: string;
  src: string;
  poster: string;
  captions?: string;
  color: string;
};

export function TutorialVideo({ id, title, line, src, poster, captions, color }: Props) {
  const [cover, setCover] = useState(poster);
  useEffect(() => {
    const image = new Image();
    image.onload = () => setCover(poster);
    image.onerror = () => setCover("/media/hero-poster.webp");
    image.src = poster;
  }, [poster]);

  return (
    <figure id={id} className="mt-10">
      <div className="relative">
        <img src={cover} alt="" width={1280} height={720} className="aspect-video w-full object-cover" />
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/45">
          <span className="flex h-16 w-16 items-center justify-center text-2xl font-semibold text-ink" style={{ background: color }} aria-hidden="true">
            ▶
          </span>
          <p className="bg-black/70 px-3 py-1 text-sm font-semibold text-paper">Próximamente</p>
        </div>
        <video className="sr-only" preload="none" playsInline poster={cover}>
          <source src={src} type="video/mp4" />
          {captions ? <track kind="subtitles" srcLang="es" label="Español" src={captions} /> : null}
        </video>
      </div>
      <figcaption className="mt-3">
        <p className="text-xl font-medium">{title}</p>
        <p className="mt-1 text-base leading-relaxed text-mist">{line}</p>
      </figcaption>
    </figure>
  );
}

const teasers = [
  { href: "#video-publico", poster: "/media/tutoriales/publico-poster.jpg", title: "Por qué venir", line: "El ambiente del puerto.", color: "#ff9f1c" },
  { href: "#video-expo", poster: "/media/tutoriales/expo-poster.jpg", title: "Así funciona la expo", line: "Fotos, selección y el viernes.", color: "#e23a78" },
  { href: "#video-track", poster: "/media/tutoriales/track-day-poster.jpg", title: "Así funciona el Track Day", line: "Nivel, briefing y tandas.", color: "#3ecbff" },
];

export function VideoTeasers() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-16 sm:px-6">
      <h2 className="font-display text-5xl uppercase leading-none tracking-wide sm:text-6xl">Tres vídeos cortos</h2>
      <div className="mt-8 grid gap-6 sm:grid-cols-3">
        {teasers.map((item) => (
          <a key={item.href} href={item.href} className="group block">
            <span className="relative block">
              <Poster src={item.poster} />
              <span className="absolute bottom-3 left-3 px-2 py-1 text-sm font-semibold text-ink" style={{ background: item.color }}>
                Próximamente
              </span>
            </span>
            <p className="mt-3 text-lg font-medium">{item.title}</p>
            <p className="text-base text-mist">{item.line}</p>
          </a>
        ))}
      </div>
    </section>
  );
}

function Poster({ src }: { src: string }) {
  const [cover, setCover] = useState(src);
  return <img src={cover} alt="" width={640} height={360} className="aspect-video w-full object-cover" onError={() => setCover(event.media.poster)} />;
}
