"use client";

import { useState } from "react";
import { IconPin } from "../icons";

/** Mapa con carga diferida: no se conecta a Google Maps hasta que la persona lo pide. */
export function LocationMap({ src, title, loadLabel, note, place }: { src: string; title: string; loadLabel: string; note: string; place: string }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <div className="relative h-full min-h-[420px] overflow-hidden bg-graphite">
      {loaded ? (
        <iframe src={src} title={title} className="absolute inset-0 size-full border-0 grayscale-[0.85] invert-[0.92] hue-rotate-180" loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
      ) : (
        <>
          <svg aria-hidden className="absolute inset-0 size-full text-paper/[0.09]" preserveAspectRatio="xMidYMid slice" viewBox="0 0 600 600">
            <g stroke="currentColor" fill="none" strokeWidth="1">
              {Array.from({ length: 14 }, (_, i) => (
                <path key={`h${i}`} d={`M-20 ${40 + i * 44} L620 ${10 + i * 46}`} />
              ))}
              {Array.from({ length: 14 }, (_, i) => (
                <path key={`v${i}`} d={`M${30 + i * 46} -20 L${70 + i * 42} 620`} />
              ))}
              <path d="M-20 420 C 150 380, 260 470, 620 300" strokeWidth="10" className="text-paper/[0.05]" />
              <path d="M180 -20 C 220 200, 140 360, 260 620" strokeWidth="6" />
            </g>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 p-8 text-center">
            <span className="relative grid size-16 place-items-center rounded-full bg-accent text-ink shadow-[0_0_0_10px_rgba(185,154,100,.15)]">
              <IconPin size={24} />
            </span>
            <p className="display max-w-xs text-2xl">{place}</p>
            <button type="button" onClick={() => setLoaded(true)} className="btn btn-line text-paper">
              <span>{loadLabel}</span>
            </button>
            <p className="max-w-xs text-xs text-paper/60">{note}</p>
          </div>
        </>
      )}
    </div>
  );
}
