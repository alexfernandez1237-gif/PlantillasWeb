"use client";

/**
 * Modo demo: en lugar de abrir WhatsApp, el correo o el teléfono de un restaurante
 * ficticio, muestra una vista previa de lo que haría el botón en una web real.
 * Con `demo: false` en la configuración, los enlaces funcionan normalmente.
 */
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { IconClose } from "./icons";

export type DemoKind = "whatsapp" | "email" | "phone" | "link";

interface DemoRequest {
  kind: DemoKind;
  message?: string;
}

interface DemoStrings {
  title: string;
  whatsapp: string;
  email: string;
  phone: string;
  link: string;
  copy: string;
  copied: string;
  close: string;
  dismiss: string;
}

interface Ctx {
  demo: boolean;
  /** Devuelve true si la acción se interceptó (modo demo). */
  intercept: (req: DemoRequest) => boolean;
}

const DemoContext = createContext<Ctx>({ demo: false, intercept: () => false });

export function useDemo() {
  return useContext(DemoContext);
}

export function DemoProvider({ demo, strings, children }: { demo: boolean; strings: DemoStrings; children: ReactNode }) {
  const [req, setReq] = useState<DemoRequest | null>(null);
  const [copied, setCopied] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const intercept = useCallback(
    (r: DemoRequest) => {
      if (!demo) return false;
      setCopied(false);
      setReq(r);
      return true;
    },
    [demo],
  );

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (req && !d.open) d.showModal();
    if (!req && d.open) d.close();
  }, [req]);

  const text = req ? strings[req.kind] : "";

  return (
    <DemoContext.Provider value={{ demo, intercept }}>
      {children}
      {demo && (
        <dialog
          ref={dialogRef}
          onClose={() => setReq(null)}
          onClick={(e) => {
            if (e.target === e.currentTarget) setReq(null);
          }}
          aria-labelledby="demo-dialog-title"
          className="m-auto w-[min(92vw,30rem)] rounded-ui border border-paper/15 bg-graphite p-0 text-paper shadow-2xl backdrop:bg-ink/70 backdrop:backdrop-blur-sm"
        >
          <div className="p-7 sm:p-8">
            <div className="flex items-start justify-between gap-6">
              <p id="demo-dialog-title" className="eyebrow text-accent">
                {strings.title}
              </p>
              <button type="button" onClick={() => setReq(null)} className="-m-2 p-2 text-paper/70 hover:text-paper" aria-label={strings.dismiss}>
                <IconClose />
              </button>
            </div>
            <p className="mt-5 text-[15px] leading-relaxed text-paper/85">{text}</p>
            {req?.message && (
              <pre className="mt-5 max-h-64 overflow-auto whitespace-pre-wrap border-l border-accent/60 bg-ink/50 px-4 py-3 font-body text-[13px] leading-relaxed text-paper/80">
                {req.message}
              </pre>
            )}
            <div className="mt-7 flex flex-wrap gap-3">
              {req?.message && (
                <button
                  type="button"
                  className="btn btn-line text-paper"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(req.message ?? "");
                      setCopied(true);
                    } catch {
                      setCopied(false);
                    }
                  }}
                >
                  <span>{copied ? strings.copied : strings.copy}</span>
                </button>
              )}
              <button type="button" className="btn btn-accent" onClick={() => setReq(null)}>
                <span>{strings.close}</span>
              </button>
            </div>
          </div>
        </dialog>
      )}
    </DemoContext.Provider>
  );
}

/** Enlace de contacto (WhatsApp, mail, teléfono, redes) que respeta el modo demo. */
export function ContactLink({
  href,
  kind,
  message,
  className,
  children,
  ariaLabel,
}: {
  href: string;
  kind: DemoKind;
  message?: string;
  className?: string;
  children: ReactNode;
  ariaLabel?: string;
}) {
  const { intercept } = useDemo();
  const external = /^https?:/.test(href);
  return (
    <a
      href={href}
      className={className}
      aria-label={ariaLabel}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      onClick={(e) => {
        if (intercept({ kind, message })) e.preventDefault();
      }}
    >
      {children}
    </a>
  );
}
