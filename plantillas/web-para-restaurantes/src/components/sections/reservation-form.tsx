"use client";

/**
 * Formulario de reserva.
 * Muestra solo los horarios en los que el restaurante está abierto (según restaurant.config.ts)
 * y envía la SOLICITUD por el medio configurado: WhatsApp, email o webhook.
 * Nunca confirma una reserva por su cuenta: la confirmación la da el restaurante.
 */
import { useEffect, useId, useMemo, useState, type FormEvent } from "react";
import { config, tx } from "@/lib/site";
import { addDays, firstBookableDate, formatDateLong, slotsFor, windowsFor, zonedNow } from "@/lib/hours";
import { mailtoHref, whatsappHref } from "@/lib/links";
import { cn } from "@/lib/format";
import { fill, type UiStrings } from "@/i18n/ui";
import type { Locale } from "@/lib/types";
import { useDemo } from "../demo";
import { useOptionalSelection } from "../selection";
import { IconArrowRight, IconChat, IconCheck } from "../icons";

type Field = "name" | "email" | "phone" | "date" | "time" | "guests";
type Status = "idle" | "submitting" | "success" | "error";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function ReservationForm({ locale, t }: { locale: Locale; t: UiStrings }) {
  const r = config.reservations;
  const uid = useId();
  const { demo, intercept } = useDemo();
  const selection = useOptionalSelection();

  const [today, setToday] = useState<string>("");
  const [values, setValues] = useState({ name: "", email: "", phone: "", date: "", time: "", guests: "2", notes: "", company: "" });
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [lastMessage, setLastMessage] = useState("");

  // Fecha inicial: el primer día con horarios disponibles (calculado en el navegador).
  useEffect(() => {
    const now = zonedNow();
    setToday(now.date);
    const first = firstBookableDate(locale, now);
    if (first) setValues((v) => (v.date ? v : { ...v, date: first }));
  }, [locale]);

  // Prefill desde otras secciones (ej. "Reservar degustación").
  useEffect(() => {
    const onPrefill = (e: Event) => {
      const notes = (e as CustomEvent<{ notes?: string }>).detail?.notes;
      if (notes) setValues((v) => (v.notes.includes(notes) ? v : { ...v, notes: v.notes ? `${v.notes}\n${notes}` : notes }));
      setStatus((s) => (s === "success" ? "idle" : s));
    };
    window.addEventListener("reservation:prefill", onPrefill);
    return () => window.removeEventListener("reservation:prefill", onPrefill);
  }, []);

  const slots = useMemo(() => (values.date ? slotsFor(values.date, locale) : []), [values.date, locale]);
  const dayClosed = values.date ? windowsFor(values.date).length === 0 : false;
  const groups = useMemo(() => Array.from(new Set(slots.map((s) => s.group))), [slots]);

  // Si cambia la fecha y el horario elegido ya no existe, se limpia.
  useEffect(() => {
    if (values.time && !slots.some((s) => s.value === values.time)) setValues((v) => ({ ...v, time: "" }));
  }, [slots, values.time]);

  const errors: Partial<Record<Field, string>> = {};
  if (values.name.trim().length < 3) errors.name = t.errName;
  if (!EMAIL_RE.test(values.email.trim())) errors.email = values.email ? t.errEmail : t.errRequired;
  if (values.phone.replace(/\D/g, "").length < 8) errors.phone = values.phone ? t.errPhone : t.errRequired;
  if (!values.date || !slots.length) errors.date = t.errDate;
  if (!values.time || !slots.some((s) => s.value === values.time)) errors.time = t.errTime;
  const g = Number(values.guests);
  if (!(g >= r.minGuests && g <= r.maxGuests)) errors.guests = t.errGuests;

  const show = (f: Field) => (submitted || touched[f]) && errors[f];
  const set = (k: keyof typeof values) => (e: { target: { value: string } }) => setValues((v) => ({ ...v, [k]: e.target.value }));
  const blur = (f: Field) => () => setTouched((tt) => ({ ...tt, [f]: true }));

  const guestsLabel = (n: number) => fill(n === 1 ? t.guest : t.guests, { n });
  const selectionLines = selection && selection.attached ? selection.lines() : [];
  const timeLabel = slots.find((s) => s.value === values.time)?.label ?? values.time;

  function buildMessage(): string {
    const lines = [
      `${t.reservationMessageTitle} — ${config.brand.name}`,
      "",
      `${t.formName}: ${values.name.trim()}`,
      `${t.formDate}: ${values.date ? formatDateLong(values.date, locale) : ""}`,
      `${t.formTime}: ${timeLabel}`,
      `${t.formGuests}: ${guestsLabel(g)}`,
      `${t.formPhone}: ${values.phone.trim()}`,
      `${t.formEmail}: ${values.email.trim()}`,
    ];
    if (values.notes.trim()) lines.push(`${t.formNotes}: ${values.notes.trim()}`);
    if (selectionLines.length) lines.push("", `${t.selectionMessageTitle}:`, ...selectionLines);
    return lines.join("\n");
  }

  function availabilityMessage(): string {
    const parts = [t.availabilityMessage];
    if (values.date) parts.push(fill(t.availabilityDate, { date: formatDateLong(values.date, locale) }));
    if (values.time) parts.push(fill(t.availabilityTime, { time: timeLabel }));
    parts.push(`(${guestsLabel(g || 2)})`);
    return `${parts.join(" ")}.`;
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitted(true);
    if (Object.keys(errors).length) {
      const first = (["name", "email", "phone", "date", "time", "guests"] as Field[]).find((f) => errors[f]);
      if (first) document.getElementById(`${uid}-${first}`)?.focus();
      return;
    }
    const message = buildMessage();
    setLastMessage(message);

    if (values.company) {
      // Campo trampa para bots: no se envía nada.
      setStatus("success");
      return;
    }
    if (demo) {
      setStatus("success");
      return;
    }
    if (r.method === "whatsapp") {
      window.open(whatsappHref(message), "_blank", "noopener,noreferrer");
      setStatus("success");
      return;
    }
    if (r.method === "email") {
      window.location.href = mailtoHref(`${t.reservationMessageTitle} — ${values.date} ${values.time}`, message);
      setStatus("success");
      return;
    }
    try {
      setStatus("submitting");
      // Formulario "simple" (x-www-form-urlencoded): funciona con Formspree, Google Apps Script,
      // Make, Zapier o un backend propio, sin configuración de CORS adicional.
      const body = new URLSearchParams({
        name: values.name.trim(),
        email: values.email.trim(),
        phone: values.phone.trim(),
        date: values.date,
        time: values.time,
        guests: String(g),
        notes: values.notes.trim(),
        dishes: selectionLines.join("\n"),
        locale,
        message,
        _subject: `${t.reservationMessageTitle} — ${config.brand.name}`,
      });
      const res = await fetch(r.webhookUrl ?? "", { method: "POST", headers: { Accept: "application/json" }, body });
      if (!res.ok) throw new Error(String(res.status));
      setStatus("success");
    } catch {
      setStatus("error");
    }
  }

  function checkAvailability() {
    const message = availabilityMessage();
    if (intercept({ kind: "whatsapp", message })) return;
    window.open(whatsappHref(message), "_blank", "noopener,noreferrer");
  }

  const label = "mb-2 block text-[11px] font-medium tracking-[0.2em] text-ink/70 uppercase";
  const errCls = "mt-2 text-[13px] text-[#a3362b]";
  const fieldProps = (f: Field) => ({
    id: `${uid}-${f}`,
    "aria-invalid": show(f) ? true : undefined,
    "aria-describedby": show(f) ? `${uid}-${f}-err` : undefined,
    onBlur: blur(f),
  });

  if (status === "success") {
    const sentByWebhook = !demo && r.method === "webhook";
    return (
      <div className="fade-in border border-ink/15 bg-paper p-7 sm:p-10" role="status" aria-live="polite">
        <div className="flex items-center gap-4">
          <span className="grid size-12 place-items-center rounded-full bg-ink text-accent">
            <IconCheck size={22} />
          </span>
          <div>
            <p className="display text-3xl">{sentByWebhook ? t.successSent : t.successTitle}</p>
            <p className="mt-1 inline-flex items-center gap-2 text-[12px] tracking-[0.16em] text-accent-ink uppercase">
              <span className="size-1.5 rounded-full bg-accent-ink" aria-hidden />
              {t.successPending}
            </p>
          </div>
        </div>
        <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 border-y border-ink/12 py-6 text-[15px] sm:grid-cols-4">
          <div className="col-span-2 sm:col-span-2">
            <dt className={label}>{t.formDate}</dt>
            <dd className="first-letter:uppercase">{values.date ? formatDateLong(values.date, locale) : ""}</dd>
          </div>
          <div>
            <dt className={label}>{t.formTime}</dt>
            <dd>{timeLabel}</dd>
          </div>
          <div>
            <dt className={label}>{t.formGuests}</dt>
            <dd>{guestsLabel(g)}</dd>
          </div>
        </dl>
        <p className="mt-6 text-[15px] leading-relaxed text-ink/75">
          {demo ? t.successDemo : r.method === "whatsapp" ? t.successWhatsapp : r.method === "email" ? t.successEmail : t.successWebhook}
        </p>
        {demo && lastMessage && (
          <pre className="mt-5 max-h-60 overflow-auto border-l-2 border-accent bg-ink/[0.04] px-4 py-3 font-body text-[13px] leading-relaxed whitespace-pre-wrap text-ink/75">
            {lastMessage}
          </pre>
        )}
        <div className="mt-8 flex flex-wrap gap-3">
          {!demo && r.method === "whatsapp" && (
            <a href={whatsappHref(lastMessage)} target="_blank" rel="noopener noreferrer" className="btn btn-ink">
              <span>{t.successReopen}</span>
            </a>
          )}
          {!demo && r.method === "email" && (
            <a href={mailtoHref(`${t.reservationMessageTitle} — ${values.date} ${values.time}`, lastMessage)} className="btn btn-ink">
              <span>{t.successReopenEmail}</span>
            </a>
          )}
          <button
            type="button"
            className="btn btn-line text-ink"
            style={{ ["--btn-line-hover" as string]: "var(--c-paper)" }}
            onClick={() => {
              setStatus("idle");
              setSubmitted(false);
              setTouched({});
              setValues((v) => ({ ...v, time: "", notes: "" }));
            }}
          >
            <span>{t.successNew}</span>
          </button>
        </div>
      </div>
    );
  }

  const errorCount = Object.keys(errors).length;

  return (
    <form onSubmit={onSubmit} noValidate className="relative grid grid-cols-1 gap-x-5 gap-y-6 sm:grid-cols-2 [&>*]:min-w-0" aria-describedby={`${uid}-note`}>
      {submitted && errorCount > 0 && (
        <p role="alert" className="border-l-2 border-[#a3362b] bg-[#a3362b]/[0.06] px-4 py-3 text-sm text-[#7d2a21] sm:col-span-2">
          {t.errSummary}
        </p>
      )}

      <div className="sm:col-span-2">
        <label htmlFor={`${uid}-name`} className={label}>
          {t.formName}
        </label>
        <input {...fieldProps("name")} className="field" type="text" autoComplete="name" value={values.name} onChange={set("name")} required />
        {show("name") && (
          <p id={`${uid}-name-err`} className={errCls}>
            {errors.name}
          </p>
        )}
      </div>

      <div>
        <label htmlFor={`${uid}-email`} className={label}>
          {t.formEmail}
        </label>
        <input {...fieldProps("email")} className="field" type="email" inputMode="email" autoComplete="email" value={values.email} onChange={set("email")} required />
        {show("email") && (
          <p id={`${uid}-email-err`} className={errCls}>
            {errors.email}
          </p>
        )}
      </div>

      <div>
        <label htmlFor={`${uid}-phone`} className={label}>
          {t.formPhone}
        </label>
        <input {...fieldProps("phone")} className="field" type="tel" inputMode="tel" autoComplete="tel" value={values.phone} onChange={set("phone")} required />
        {show("phone") && (
          <p id={`${uid}-phone-err`} className={errCls}>
            {errors.phone}
          </p>
        )}
      </div>

      <div>
        <label htmlFor={`${uid}-date`} className={label}>
          {t.formDate}
        </label>
        <input
          {...fieldProps("date")}
          className="field"
          type="date"
          min={today || undefined}
          max={today ? addDays(today, r.maxDaysAhead) : undefined}
          value={values.date}
          onChange={set("date")}
          required
        />
        {values.date && dayClosed ? (
          <p className="mt-2 text-[13px] text-ink/70">{t.formClosedDay}</p>
        ) : values.date && !slots.length ? (
          <p className="mt-2 text-[13px] text-ink/70">{t.formNoSlots}</p>
        ) : null}
        {show("date") && !(values.date && (dayClosed || !slots.length)) && (
          <p id={`${uid}-date-err`} className={errCls}>
            {errors.date}
          </p>
        )}
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)_6.5rem] gap-4">
        <div>
          <label htmlFor={`${uid}-time`} className={label}>
            {t.formTime}
          </label>
          <select {...fieldProps("time")} className="field" value={values.time} onChange={set("time")} disabled={!slots.length} required>
            <option value="">{values.date ? (slots.length ? "—" : t.formNoSlots) : t.formPickDate}</option>
            {groups.map((group) => (
              <optgroup key={group || "slots"} label={group || t.formTime}>
                {slots
                  .filter((s) => s.group === group)
                  .map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
          {show("time") && slots.length > 0 && (
            <p id={`${uid}-time-err`} className={errCls}>
              {errors.time}
            </p>
          )}
        </div>
        <div>
          <label htmlFor={`${uid}-guests`} className={label}>
            {t.formGuests}
          </label>
          <select {...fieldProps("guests")} className="field" value={values.guests} onChange={set("guests")}>
            {Array.from({ length: r.maxGuests - r.minGuests + 1 }, (_, i) => r.minGuests + i).map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p className="-mt-2 text-[13px] text-ink/65 sm:col-span-2">{tx(r.largeGroupNote, locale)}</p>

      <div className="sm:col-span-2">
        <label htmlFor={`${uid}-notes`} className={label}>
          {t.formNotes} <span className="tracking-normal text-ink/65 normal-case">({t.formOptional})</span>
        </label>
        <textarea id={`${uid}-notes`} className="field min-h-28 resize-y" rows={3} placeholder={t.formNotesPlaceholder} value={values.notes} onChange={set("notes")} />
      </div>

      {/* Campo trampa para bots (oculto para personas) */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor={`${uid}-company`}>Company</label>
        <input id={`${uid}-company`} tabIndex={-1} autoComplete="off" value={values.company} onChange={set("company")} />
      </div>

      {selection && selection.attached && selectionLines.length > 0 && (
        <div className="flex items-center justify-between gap-4 border border-accent-ink/30 bg-accent/10 px-4 py-3 text-sm sm:col-span-2">
          <span>{fill(t.formSelectionIncluded, { n: selectionLines.length })}</span>
          <button type="button" onClick={() => selection.setAttached(false)} className="link-line text-ink/70 hover:text-ink">
            {t.formRemoveSelection}
          </button>
        </div>
      )}

      {status === "error" && (
        <p role="alert" className="text-sm text-[#7d2a21] sm:col-span-2">
          {t.errNetwork}
        </p>
      )}

      <div className="flex flex-col gap-3 pt-2 sm:col-span-2">
        <button type="submit" className={cn("btn btn-ink w-full")} disabled={status === "submitting"}>
          <span>{status === "submitting" ? t.formSubmitting : t.formSubmit}</span>
          <IconArrowRight size={16} className="btn-arrow" />
        </button>
        <button type="button" onClick={checkAvailability} className="btn btn-line w-full text-ink" style={{ ["--btn-line-hover" as string]: "var(--c-paper)" }}>
          <IconChat size={17} />
          <span>{t.formWhatsappCheck}</span>
        </button>
      </div>

      <p id={`${uid}-note`} className="text-[13px] leading-relaxed text-ink/65 sm:col-span-2">
        {tx(r.note, locale)}
      </p>

      {r.externalUrl && (
        <a href={r.externalUrl} target="_blank" rel="noopener noreferrer" className="link-line justify-self-start text-sm text-ink/80 sm:col-span-2">
          {tx(r.externalLabel, locale)} ↗
        </a>
      )}
    </form>
  );
}
