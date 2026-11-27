"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/format";
import { ContactLink } from "./demo";
import { IconChat, IconPhone } from "./icons";

/** Barra fija de reserva para celulares: aparece después del hero y se oculta en la sección de reservas. */
export function MobileBookBar({
  reserveLabel,
  callLabel,
  whatsappLabel,
  telHref,
  whatsappHref,
  whatsappMessage,
}: {
  reserveLabel: string;
  callLabel: string;
  whatsappLabel: string;
  telHref: string;
  whatsappHref: string;
  whatsappMessage: string;
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const hero = document.getElementById("inicio");
    const reservas = document.getElementById("reservas");
    const footer = document.querySelector("footer");
    let pastHero = false;
    let hidden = false;
    const update = () => setVisible(pastHero && !hidden);
    const ioHero = new IntersectionObserver(([e]) => {
      pastHero = !e.isIntersecting;
      update();
    });
    const watched = [reservas, footer].filter(Boolean) as Element[];
    const inView = new Set<Element>();
    const ioHide = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? inView.add(e.target) : inView.delete(e.target)));
      hidden = inView.size > 0;
      update();
    });
    if (hero) ioHero.observe(hero);
    watched.forEach((el) => ioHide.observe(el));
    return () => {
      ioHero.disconnect();
      ioHide.disconnect();
    };
  }, []);

  return (
    <div
      className={cn(
        "print-hidden fixed inset-x-0 bottom-0 z-40 border-t border-paper/10 bg-ink/92 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-xl transition-transform duration-500 ease-[var(--ease-cine)] md:hidden",
        visible ? "translate-y-0" : "translate-y-full",
      )}
      aria-hidden={!visible}
      inert={!visible}
      data-book-bar
    >
      <div className="flex items-center gap-2">
        <a href="#reservas" className="btn btn-accent min-h-12 flex-1">
          <span>{reserveLabel}</span>
        </a>
        <ContactLink href={whatsappHref} kind="whatsapp" message={whatsappMessage} className="grid size-12 place-items-center border border-paper/20 text-paper" ariaLabel={whatsappLabel}>
          <IconChat size={20} />
        </ContactLink>
        <ContactLink href={telHref} kind="phone" className="grid size-12 place-items-center border border-paper/20 text-paper" ariaLabel={callLabel}>
          <IconPhone size={19} />
        </ContactLink>
      </div>
    </div>
  );
}
