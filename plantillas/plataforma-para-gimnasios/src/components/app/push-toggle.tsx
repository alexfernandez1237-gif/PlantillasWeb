"use client";

import { useEffect, useState } from "react";
import { BellRing } from "lucide-react";
import { savePushSubscriptionAction } from "@/server/actions/profile";
import { buttonClass } from "@/components/ui/button";

function urlBase64ToUint8Array(base64: string) {
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + padding).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from([...raw].map((c) => c.charCodeAt(0)));
}

export function PushToggle({ vapidKey }: { vapidKey: string | null }) {
  const [state, setState] = useState<"idle" | "unsupported" | "denied" | "on" | "working" | "error">("idle");
  useEffect(() => {
    if (!("serviceWorker" in navigator) || !("PushManager" in window)) return setState("unsupported");
    if (Notification.permission === "denied") return setState("denied");
    navigator.serviceWorker.getRegistration("/sw.js").then((r) => r?.pushManager.getSubscription().then((s) => s && setState("on")));
  }, []);
  if (!vapidKey) return <p className="text-sm text-muted">Las notificaciones push todavía no están configuradas en este gimnasio.</p>;
  if (state === "unsupported") return <p className="text-sm text-muted">Tu navegador no admite notificaciones push. En iPhone, primero agregá la app a la pantalla de inicio.</p>;
  if (state === "denied") return <p className="text-sm text-muted">Bloqueaste las notificaciones. Habilitalas desde la configuración del navegador.</p>;
  if (state === "on") return <p className="flex items-center gap-2 text-sm text-ok"><BellRing className="size-4" /> Notificaciones push activas en este dispositivo.</p>;
  return (
    <div>
      <button
        type="button"
        disabled={state === "working"}
        className={buttonClass("secondary", "sm")}
        onClick={async () => {
          setState("working");
          try {
            const reg = await navigator.serviceWorker.register("/sw.js");
            const perm = await Notification.requestPermission();
            if (perm !== "granted") return setState("denied");
            const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(vapidKey) });
            const json = sub.toJSON() as { endpoint: string; keys: { p256dh: string; auth: string } };
            const r = await savePushSubscriptionAction({ endpoint: json.endpoint, keys: json.keys });
            setState(r.ok ? "on" : "error");
          } catch {
            setState("error");
          }
        }}
      >
        <BellRing className="size-4" /> Activar en este dispositivo
      </button>
      {state === "error" && <p className="mt-2 text-xs text-danger">No se pudo activar. Probá de nuevo.</p>}
    </div>
  );
}
