import { Wordmark } from "@/components/logo";
import { Shell } from "@/components/shell";
import { page } from "@/lib/base";

export default function NotFound() {
  return (
    <Shell>
      <div className="mx-auto max-w-3xl px-5 py-20">
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-sand">404</p>
        <h1 className="mt-3">
          <Wordmark size="lg" showLine />
        </h1>
        <p className="mt-4 text-mist">Esta página no está en el recinto.</p>
        <a href={page("/")} className="mt-6 inline-flex bg-brand px-5 py-3 text-sm font-semibold text-white">
          Volver al festival
        </a>
      </div>
    </Shell>
  );
}
