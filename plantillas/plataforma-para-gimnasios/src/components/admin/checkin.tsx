"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { Camera, CameraOff, CircleCheck, CircleX } from "lucide-react";
import { checkInAction } from "@/server/actions/admin/members";
import { SubmitButton } from "@/components/ui/form";
import { buttonClass } from "@/components/ui/button";
import { cn } from "@/lib/cn";

type BarcodeDetectorLike = { detect: (src: CanvasImageSource) => Promise<{ rawValue: string }[]> };

export function CheckIn() {
  const [state, action] = useActionState(checkInAction, null);
  const formRef = useRef<HTMLFormElement>(null);
  const codeRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [camera, setCamera] = useState<"off" | "on" | "unsupported" | "denied">("off");
  const last = useRef<{ v: string; t: number }>({ v: "", t: 0 });

  useEffect(() => {
    if (camera !== "on") return;
    let stream: MediaStream | null = null;
    let raf = 0;
    let stopped = false;
    const Detector = (window as unknown as { BarcodeDetector?: new (o: { formats: string[] }) => BarcodeDetectorLike }).BarcodeDetector;
    if (!Detector) {
      setCamera("unsupported");
      return;
    }
    const detector = new Detector({ formats: ["qr_code"] });
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: "environment" } })
      .then((s) => {
        stream = s;
        if (!videoRef.current) return;
        videoRef.current.srcObject = s;
        videoRef.current.play();
        const scan = async () => {
          if (stopped || !videoRef.current) return;
          try {
            const codes = await detector.detect(videoRef.current);
            const v = codes[0]?.rawValue;
            // Evita registrar dos veces el mismo código seguido.
            if (v && (v !== last.current.v || Date.now() - last.current.t > 8000)) {
              last.current = { v, t: Date.now() };
              if (codeRef.current) codeRef.current.value = v;
              formRef.current?.requestSubmit();
            }
          } catch {
            /* frame sin código */
          }
          raf = window.setTimeout(scan, 350) as unknown as number;
        };
        scan();
      })
      .catch(() => setCamera("denied"));
    return () => {
      stopped = true;
      clearTimeout(raf);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [camera]);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="card p-5">
        <div className="relative aspect-square overflow-hidden rounded-card bg-bg">
          {camera === "on" ? (
            <>
              <video ref={videoRef} className="size-full object-cover" muted playsInline />
              <div className="pointer-events-none absolute inset-[18%] rounded-card border-2 border-accent/80" />
            </>
          ) : (
            <div className="grid size-full place-items-center p-6 text-center text-sm text-muted">
              {camera === "unsupported" ? "Este navegador no puede leer QR con la cámara. Usá un lector USB o pegá el código." : camera === "denied" ? "No hay permiso para usar la cámara." : "Activá la cámara para escanear la credencial del socio."}
            </div>
          )}
        </div>
        <button type="button" onClick={() => setCamera((c) => (c === "on" ? "off" : "on"))} className={buttonClass(camera === "on" ? "outline" : "primary", "md", "mt-4 w-full")}>
          {camera === "on" ? <CameraOff className="size-4" /> : <Camera className="size-4" />} {camera === "on" ? "Apagar cámara" : "Escanear con la cámara"}
        </button>
      </div>
      <div className="space-y-4">
        <form ref={formRef} action={action} className="card space-y-3 p-5">
          <label htmlFor="code" className="text-sm font-medium">
            Código de la credencial
          </label>
          <input ref={codeRef} id="code" name="code" autoFocus autoComplete="off" placeholder="Escaneá o pegá el código" className="field num" />
          <SubmitButton className="w-full">Registrar ingreso</SubmitButton>
          <p className="text-xs text-muted">Funciona con lectores USB (escriben el código y presionan Enter).</p>
        </form>
        {state && (
          <div role="status" aria-live="assertive" className={cn("card flex items-start gap-3 p-5", state.ok ? "border-ok/60 bg-ok/8" : "border-danger/60 bg-danger/8")}>
            {state.ok ? <CircleCheck className="size-8 shrink-0 text-ok" /> : <CircleX className="size-8 shrink-0 text-danger" />}
            <div>
              <p className="text-lg font-semibold">{state.ok ? "Ingreso permitido" : "Ingreso rechazado"}</p>
              <p className="mt-1 text-sm">{state.ok ? state.message : state.error}</p>
              {state.member?.plan && <p className="mt-1 text-xs text-muted">Plan {state.member.plan} · vence {state.member.endsAt}</p>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
