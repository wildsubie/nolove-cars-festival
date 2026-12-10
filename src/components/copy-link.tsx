"use client";

import { useState } from "react";

export function CopyLink({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="mt-3 border border-line bg-ink p-3">
      <a href={url} className="break-all text-sm text-sand underline">
        {url}
      </a>
      <button
        type="button"
        className="mt-2 block text-xs uppercase tracking-[0.16em] text-paper"
        onClick={async () => {
          await navigator.clipboard.writeText(url);
          setCopied(true);
        }}
      >
        {copied ? "Copiado" : "Copiar enlace"}
      </button>
    </div>
  );
}
