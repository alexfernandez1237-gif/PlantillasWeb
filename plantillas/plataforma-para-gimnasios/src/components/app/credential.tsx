"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";

/** Muestra el QR y lo renueva solo antes de que venza. */
export function CredentialQr({ svg, expiresAt }: { svg: string; expiresAt: string }) {
  const router = useRouter();
  const [left, setLeft] = useState(() => Math.max(0, Math.round((Date.parse(expiresAt) - Date.now()) / 1000)));
  useEffect(() => {
    const t = setInterval(() => {
      const l = Math.max(0, Math.round((Date.parse(expiresAt) - Date.now()) / 1000));
      setLeft(l);
      if (l <= 20) router.refresh();
    }, 1000);
    return () => clearInterval(t);
  }, [expiresAt, router]);
  return (
    <div className="flex flex-col items-center">
      <div className="rounded-card bg-white p-3" role="img" aria-label="Código QR de tu credencial" dangerouslySetInnerHTML={{ __html: svg }} />
      <p className="num mt-3 flex items-center gap-1.5 text-xs text-muted">
        <RefreshCw className="size-3" /> Se renueva en {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
      </p>
    </div>
  );
}
