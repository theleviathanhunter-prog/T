"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { HomeCopy, Lang } from "@/lib/cms/types";
import { brand } from "@/lib/content";
import { formatDate, localiseReason, ui } from "@/lib/i18n";
import { SEATINGS, MAX_PARTY, type SeatingId } from "@/lib/reserve/config";

type Seat = "Counter" | "Room" | "Either";

type Values = {
  date: string;
  seating: SeatingId | "";
  guests: number;
  seat: Seat;
  name: string;
  email: string;
  notes: string;
};

type Errors = Partial<Record<keyof Values | "form", string>>;
type Status = "idle" | "sending" | "done";

type Confirmed = {
  reference: string;
  date: string;
  seating: SeatingId;
  guests: number;
  seat: Seat;
  name: string;
  email: string;
  mail: { confirmation: "sent" | "queued" | "failed" };
};

type Availability = {
  date: string;
  open: boolean;
  reason: string | null;
  night: { capacity: number; booked: number; remaining: number };
  seatings: { id: SeatingId; time: string; capacity: number; booked: number; remaining: number; full: boolean }[];
};

type BookingText = (typeof ui)["en"]["booking"];

const OPEN_DAYS = [4, 5, 6];
const EMAIL = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

function todayISO() {
  const d = new Date();
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 10);
}

function seatingTime(id: string) {
  return SEATINGS.find((seating) => seating.id === id)?.time ?? "";
}

function validate(values: Values, t: BookingText): Errors {
  const errors: Errors = {};

  if (!values.date) {
    errors.date = t.errNight;
  } else if (values.date < todayISO()) {
    errors.date = t.errPast;
  } else {
    const day = new Date(`${values.date}T12:00:00`).getDay();
    if (!OPEN_DAYS.includes(day)) {
      errors.date = t.errClosed;
    }
  }

  if (!values.seating) errors.seating = t.errSeating;

  if (!values.name.trim()) errors.name = t.errName;
  else if (values.name.trim().length < 2) errors.name = t.errNameShort;

  if (!values.email.trim()) errors.email = t.errEmail;
  else if (!EMAIL.test(values.email.trim())) errors.email = t.errEmailBad;

  return errors;
}

export function Booking({ copy, lang }: { copy: HomeCopy; lang: Lang }) {
  const uid = useId();
  const t = ui[lang].booking;
  const [values, setValues] = useState<Values>({
    date: "",
    seating: "",
    guests: 2,
    seat: "Room",
    name: "",
    email: "",
    notes: "",
  });
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [confirmed, setConfirmed] = useState<Confirmed | null>(null);
  const [lookup, setLookup] = useState<{ date: string; availability: Availability | null } | null>(
    null,
  );
  const summaryRef = useRef<HTMLDivElement | null>(null);
  const dateRef = useRef<HTMLInputElement | null>(null);

  const attachDate = useCallback((el: HTMLInputElement | null) => {
    dateRef.current = el;
    if (el) el.min = todayISO();
  }, []);

  const dateHasError = Boolean(errors.date);
  const night = values.date && !dateHasError ? values.date : "";
  const checking = Boolean(night) && lookup?.date !== night;
  const availability = night && lookup?.availability?.date === night ? lookup.availability : null;

  useEffect(() => {
    if (!values.date || dateHasError) return;

    const controller = new AbortController();

    fetch(`/api/availability?date=${encodeURIComponent(values.date)}`, {
      signal: controller.signal,
      cache: "no-store",
    })
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error("lookup"))))
      .then((data: Availability) => {
        setLookup({ date: values.date, availability: data });
        setValues((prev) => {
          if (!prev.seating) return prev;
          const chosen = data.seatings.find((seating) => seating.id === prev.seating);
          return chosen && !chosen.full && data.open ? prev : { ...prev, seating: "" };
        });
      })
      .catch((error: Error) => {
        if (error.name === "AbortError") return;
        setLookup({ date: values.date, availability: null });
      });

    return () => controller.abort();
    // Re-run only when the night changes; a stale error from typing is ignored.
  }, [values.date, dateHasError]);

  const setFieldError = (key: keyof Values | "form", message: string | undefined) => {
    setErrors((current) => {
      const next = { ...current };
      if (message) next[key] = message;
      else delete next[key];
      return next;
    });
  };

  const set = <K extends keyof Values>(key: K, value: Values[K]) => {
    const next = { ...values, [key]: value };
    setValues(next);
    if (touched[key] || errors[key]) {
      setFieldError(key, validate(next, t)[key]);
    }
  };

  const blur = (key: keyof Values) => {
    setTouched((prev) => ({ ...prev, [key]: true }));
    setFieldError(key, validate(values, t)[key]);
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const found = validate(values, t);
    if (availability && !availability.open) {
      found.form = localiseReason(availability.reason, lang) ?? t.errFull;
    }
    setErrors(found);
    setTouched({ date: true, seating: true, name: true, email: true });

    if (Object.values(found).filter(Boolean).length) {
      summaryRef.current?.focus();
      return;
    }

    setStatus("sending");

    try {
      const response = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date: values.date,
          seating: values.seating,
          guests: values.guests,
          seat: values.seat,
          name: values.name,
          email: values.email,
          notes: values.notes,
        }),
      });

      const payload = await response.json().catch(() => ({}));

      if (!response.ok) {
        const incoming = (payload.errors ?? {}) as Errors;
        if (lang === "pt") {
          const localised: Errors = validate(values, t);
          if (incoming.form) localised.form = localiseReason(incoming.form, lang) ?? t.errBook;
          setErrors(localised);
        } else {
          setErrors(incoming);
        }
        if (payload.availability)
          setLookup({ date: values.date, availability: payload.availability as Availability });
        setStatus("idle");
        requestAnimationFrame(() => summaryRef.current?.focus());
        return;
      }

      setConfirmed({ ...(payload.reservation as Omit<Confirmed, "mail">), mail: payload.mail });
      if (payload.availability)
        setLookup({ date: values.date, availability: payload.availability as Availability });
      setStatus("done");
    } catch {
      setErrors({ form: t.errNetwork });
      setStatus("idle");
      requestAnimationFrame(() => summaryRef.current?.focus());
    }
  };

  const reset = () => {
    setValues({ date: "", seating: "", guests: 2, seat: "Room", name: "", email: "", notes: "" });
    setErrors({});
    setTouched({});
    setStatus("idle");
    setConfirmed(null);
    setLookup(null);
    requestAnimationFrame(() => dateRef.current?.focus());
  };

  const errorCount = Object.values(errors).filter(Boolean).length;
  const field = (key: keyof Values) => ({
    id: `${uid}-${key}`,
    "aria-invalid": errors[key] ? true : undefined,
    "aria-describedby": errors[key] ? `${uid}-${key}-error` : undefined,
  });

  const nightFull = availability !== null && !availability.open;

  return (
    <section id="visit" className="section visit theme-day">
      <div className="shell visit-grid">
        <div className="visit-info">
          <p className="eyebrow">{copy.booking.eyebrow}</p>
          <h2 className="display visit-title">
            {copy.booking.title1}
            <br />
            <em>{copy.booking.title2}</em>
          </h2>
          <p className="lede">
            {copy.booking.windows} {copy.booking.note}
          </p>

          <dl className="visit-list">
            <div>
              <dt>{t.address}</dt>
              <dd>
                {brand.address[0]}
                <br />
                {brand.address[1]}
              </dd>
            </div>
            <div>
              <dt>{t.hours}</dt>
              <dd>
                {brand.hours.map(([days, time]) => (
                  <span key={days}>
                    {days} — {time}
                  </span>
                ))}
              </dd>
            </div>
            <div>
              <dt>{t.talk}</dt>
              <dd>
                <a href={`tel:${brand.phoneHref}`}>{brand.phone}</a>
                <a href={`mailto:${brand.email}`}>{brand.email}</a>
              </dd>
            </div>
          </dl>
        </div>

        <div className="booking-card">
          {status === "done" && confirmed ? (
            <div className="booking-done" role="status">
              <p className="eyebrow">{t.inBook}</p>
              <h3 className="booking-done-title">
                {t.heldLead} {confirmed.guests}, <em>{t.heldEnd}</em>
              </h3>
              <p className="booking-done-text">
                {t.heldText(
                  formatDate(confirmed.date, lang),
                  seatingTime(confirmed.seating),
                  ui[lang].booking.seats.find((s) => s.value === confirmed.seat)?.label ?? confirmed.seat,
                )}
              </p>
              <dl className="booking-summary">
                <div>
                  <dt>{t.reference}</dt>
                  <dd className="mono">{confirmed.reference}</dd>
                </div>
                <div>
                  <dt>{t.name}</dt>
                  <dd>{confirmed.name}</dd>
                </div>
                <div>
                  <dt>{t.email}</dt>
                  <dd>{confirmed.email}</dd>
                </div>
              </dl>
              <p className="booking-demo" data-state={confirmed.mail.confirmation}>
                {confirmed.mail.confirmation === "sent"
                  ? t.mailSent(confirmed.email)
                  : confirmed.mail.confirmation === "failed"
                    ? t.mailFailed(brand.phone)
                    : t.mailQueued(confirmed.email)}
              </p>
              <button type="button" className="btn btn-ghost" onClick={reset}>
                {t.again}
              </button>
            </div>
          ) : (
            <form className="booking-form" onSubmit={submit} noValidate>
              <div className="booking-form-head">
                <h3>{t.formTitle}</h3>
                <p>{t.formText}</p>
              </div>

              <div
                className="booking-errors"
                ref={summaryRef}
                tabIndex={-1}
                aria-live="polite"
                hidden={errorCount === 0}
              >
                {errorCount > 0 ? errors.form ?? (errorCount === 1 ? t.checkOne : t.checkMany(errorCount)) : ""}
              </div>

              <div className="field-row">
                <div className="field">
                  <label htmlFor={`${uid}-date`}>{t.night}</label>
                  <input
                    ref={attachDate}
                    type="date"
                    value={values.date}
                    onChange={(e) => set("date", e.target.value)}
                    onBlur={() => blur("date")}
                    {...field("date")}
                    className="input"
                    required
                  />
                  {errors.date && (
                    <p className="field-error" id={`${uid}-date-error`}>
                      {errors.date}
                    </p>
                  )}
                </div>

                <div className="field">
                  <span className="field-label" id={`${uid}-guests-label`}>
                    {t.guests}
                  </span>
                  <div className="stepper" role="group" aria-labelledby={`${uid}-guests-label`}>
                    <button
                      type="button"
                      onClick={() => set("guests", Math.max(1, values.guests - 1))}
                      disabled={values.guests <= 1}
                      aria-label={t.fewer}
                    >
                      −
                    </button>
                    <output aria-live="polite">
                      {values.guests}
                      <span className="sr-only">{t.guestsSr}</span>
                    </output>
                    <button
                      type="button"
                      onClick={() => set("guests", Math.min(MAX_PARTY, values.guests + 1))}
                      disabled={values.guests >= MAX_PARTY}
                      aria-label={t.more}
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              <fieldset className="field">
                <legend>{t.seating}</legend>
                <div
                  className="seating-options"
                  role="radiogroup"
                  aria-label={t.seating}
                  aria-invalid={errors.seating ? true : undefined}
                  aria-describedby={errors.seating ? `${uid}-seating-error` : undefined}
                  data-checking={checking ? "true" : "false"}
                  onKeyDown={(event) => {
                    const keys = ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"];
                    if (!keys.includes(event.key)) return;
                    event.preventDefault();
                    const open = SEATINGS.filter((option) => {
                      const live = availability?.seatings.find((seating) => seating.id === option.id);
                      return !nightFull && !live?.full && Boolean(values.date);
                    });
                    if (open.length === 0) return;
                    const at = open.findIndex((option) => option.id === values.seating);
                    const step = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : -1;
                    const next = open[(Math.max(at, 0) + step + open.length) % open.length];
                    set("seating", next.id);
                    event.currentTarget
                      .querySelector<HTMLButtonElement>(`[data-seating="${next.id}"]`)
                      ?.focus();
                  }}
                >
                  {SEATINGS.map((option, index) => {
                    const live = availability?.seatings.find((seating) => seating.id === option.id);
                    const full = live?.full ?? false;
                    const disabled = nightFull || full || !values.date;
                    const checked = values.seating === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        role="radio"
                        aria-checked={checked}
                        data-seating={option.id}
                        tabIndex={checked || (!values.seating && index === 0) ? 0 : -1}
                        disabled={disabled}
                        onClick={() => set("seating", option.id)}
                        className={[checked ? "is-on" : "", disabled ? "is-off" : ""]
                          .filter(Boolean)
                          .join(" ")}
                      >
                        <span className="seating-time">{option.time}</span>
                        <span className="seating-note">
                          {!values.date
                            ? t.pickNight
                            : checking
                              ? t.checking
                              : full
                                ? t.full
                                : live
                                  ? t.left(live.remaining)
                                  : "—"}
                        </span>
                      </button>
                    );
                  })}
                </div>
                {errors.seating && (
                  <p className="field-error" id={`${uid}-seating-error`}>
                    {errors.seating}
                  </p>
                )}
                <p className="seating-status" aria-live="polite">
                  {values.date && availability && !nightFull
                    ? t.coversLeft(availability.night.remaining, availability.night.capacity)
                    : null}
                  {values.date && nightFull ? localiseReason(availability?.reason ?? null, lang) : null}
                </p>
              </fieldset>

              <fieldset className="field">
                <legend>{t.where}</legend>
                <div className="segmented">
                  {t.seats.map((seat) => (
                    <label key={seat.value} className={values.seat === seat.value ? "is-on" : ""}>
                      <input
                        type="radio"
                        name={`${uid}-seat`}
                        value={seat.value}
                        checked={values.seat === seat.value}
                        onChange={() => set("seat", seat.value as Seat)}
                      />
                      <span>{seat.label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="field-row">
                <div className="field">
                  <label htmlFor={`${uid}-name`}>{t.nameLabel}</label>
                  <input
                    className="input"
                    type="text"
                    autoComplete="name"
                    placeholder={t.namePh}
                    value={values.name}
                    onChange={(e) => set("name", e.target.value)}
                    onBlur={() => blur("name")}
                    {...field("name")}
                    required
                  />
                  {errors.name && (
                    <p className="field-error" id={`${uid}-name-error`}>
                      {errors.name}
                    </p>
                  )}
                </div>

                <div className="field">
                  <label htmlFor={`${uid}-email`}>{t.emailLabel}</label>
                  <input
                    className="input"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={values.email}
                    onChange={(e) => set("email", e.target.value)}
                    onBlur={() => blur("email")}
                    {...field("email")}
                    required
                  />
                  {errors.email && (
                    <p className="field-error" id={`${uid}-email-error`}>
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div className="field">
                <label htmlFor={`${uid}-notes`}>
                  {t.notes} <span className="field-hint">{t.optional}</span>
                </label>
                <textarea
                  className="input"
                  id={`${uid}-notes`}
                  rows={3}
                  placeholder={t.notesPh}
                  value={values.notes}
                  onChange={(e) => set("notes", e.target.value)}
                />
              </div>

              <button
                type="submit"
                className="btn btn-solid btn-block"
                disabled={status === "sending" || nightFull}
              >
                {status === "sending" ? (
                  <>
                    <span className="spinner" aria-hidden="true" />
                    {t.sending}
                  </>
                ) : (
                  <>
                    {nightFull ? t.fullCta : t.submit} <span aria-hidden="true">→</span>
                  </>
                )}
              </button>
              <p className="booking-fine">{t.fine(brand.email)}</p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
