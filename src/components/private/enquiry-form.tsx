"use client";

import { useId, useRef, useState } from "react";
import { brand, privateDining, type PrivateRoom } from "@/lib/content";

type Kind = PrivateRoom["id"];

type Values = {
  kind: Kind;
  date: string;
  guests: number;
  name: string;
  email: string;
  phone: string;
  notes: string;
};

type Errors = Partial<Record<keyof Values | "form", string>>;
type Status = "idle" | "sending" | "done";

type Confirmed = {
  reference: string;
  kind: Kind;
  date: string;
  guests: number;
  name: string;
  email: string;
  mail: { guest: string; house: string };
};

const OPEN_DAYS = [4, 5, 6]; // Thursday, Friday, Saturday
const EMAIL = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;
const PHONE = /^[+()\d][+()\d\s.-]{4,23}$/;
const WINDOW_DAYS = 365;

function todayISO() {
  const d = new Date();
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 10);
}

function lastISO() {
  const d = new Date();
  d.setDate(d.getDate() + WINDOW_DAYS);
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 10);
}

function prettyDate(iso: string) {
  const d = new Date(`${iso}T12:00:00`);
  return d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
}

function roomFor(kind: Kind): PrivateRoom {
  return privateDining.rooms.find((room) => room.id === kind) ?? privateDining.rooms[0];
}

function validate(values: Values): Errors {
  const errors: Errors = {};
  const room = roomFor(values.kind);

  if (!values.date) {
    errors.date = "Choose a night.";
  } else if (values.date < todayISO()) {
    errors.date = "That night has passed. Pick a date from today onward.";
  } else if (values.date > lastISO()) {
    errors.date = "We take private dining up to a year ahead.";
  } else {
    const day = new Date(`${values.date}T12:00:00`).getDay();
    if (!OPEN_DAYS.includes(day)) errors.date = "We only open Thursday to Saturday.";
  }

  if (!Number.isInteger(values.guests)) errors.guests = "How many of you?";
  else if (values.guests < room.guests.min || values.guests > room.guests.max)
    errors.guests = `${room.name} takes ${room.seats}.`;

  if (!values.name.trim()) errors.name = "A name, for the room book.";
  else if (values.name.trim().length < 2) errors.name = "That looks a little short.";

  if (!values.email.trim()) errors.email = "An email, so we can answer.";
  else if (!EMAIL.test(values.email.trim())) errors.email = "Check the email — it is missing something.";

  if (values.phone.trim() && !PHONE.test(values.phone.trim()))
    errors.phone = "A number we can dial, or leave it empty.";

  if (values.notes.trim().length > 600) errors.notes = "Keep it under 600 characters, please.";

  return errors;
}

export function EnquiryForm() {
  const uid = useId();
  const firstRoom = privateDining.rooms[0];
  const [values, setValues] = useState<Values>({
    kind: firstRoom.id,
    date: "",
    guests: firstRoom.guests.min,
    name: "",
    email: "",
    phone: "",
    notes: "",
  });
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [confirmed, setConfirmed] = useState<Confirmed | null>(null);
  const summaryRef = useRef<HTMLDivElement | null>(null);
  const dateRef = useRef<HTMLInputElement | null>(null);
  const [today] = useState(todayISO);
  const [last] = useState(lastISO);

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
      setFieldError(key, validate(next)[key]);
    }
  };

  const pickRoom = (kind: Kind) => {
    const room = roomFor(kind);
    const guests = Math.min(room.guests.max, Math.max(room.guests.min, values.guests));
    const next = { ...values, kind, guests };
    setValues(next);
    setFieldError("guests", touched.guests ? validate(next).guests : undefined);
  };

  const blur = (key: keyof Values) => {
    setTouched((prev) => ({ ...prev, [key]: true }));
    setFieldError(key, validate(values)[key]);
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const found = validate(values);
    setErrors(found);
    setTouched({ date: true, guests: true, name: true, email: true, phone: true });

    if (Object.values(found).filter(Boolean).length) {
      summaryRef.current?.focus();
      return;
    }

    setStatus("sending");

    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values }),
      });

      const payload = await response.json().catch(() => ({}));

      if (!response.ok) {
        setErrors(payload.errors ?? { form: "The events desk did not answer. Try again in a moment." });
        setStatus("idle");
        requestAnimationFrame(() => summaryRef.current?.focus());
        return;
      }

      setConfirmed({ ...(payload.enquiry as Omit<Confirmed, "mail">), mail: payload.mail });
      setStatus("done");
    } catch {
      setErrors({
        form: "We could not reach the desk. Check your connection and send it again — nothing was saved.",
      });
      setStatus("idle");
      requestAnimationFrame(() => summaryRef.current?.focus());
    }
  };

  const reset = () => {
    setValues({
      kind: firstRoom.id,
      date: "",
      guests: firstRoom.guests.min,
      name: "",
      email: "",
      phone: "",
      notes: "",
    });
    setErrors({});
    setTouched({});
    setStatus("idle");
    setConfirmed(null);
    requestAnimationFrame(() => dateRef.current?.focus());
  };

  const errorCount = Object.values(errors).filter(Boolean).length;
  const room = roomFor(values.kind);
  const field = (key: keyof Values) => ({
    id: `${uid}-${key}`,
    "aria-invalid": errors[key] ? true : undefined,
    "aria-describedby": errors[key] ? `${uid}-${key}-error` : undefined,
  });
  const confirmedRoom = confirmed ? roomFor(confirmed.kind) : null;

  return (
    <section id="enquire" className="section pvt-enquire">
      <div className="shell pvt-enquire-grid">
        <div className="pvt-enquire-info">
          <p className="eyebrow">Enquiries</p>
          <h2 className="display pvt-enquire-title">
            Ask for
            <br />
            <em>the room.</em>
          </h2>
          <p className="lede">{privateDining.enquiry.lede}</p>

          <dl className="pvt-facts">
            <div>
              <dt>Answer</dt>
              <dd>{privateDining.answer}</dd>
            </div>
            <div>
              <dt>Horizon</dt>
              <dd>{privateDining.window}</dd>
            </div>
            <div>
              <dt>Events desk</dt>
              <dd>
                <a href={`mailto:${privateDining.eventsEmail}`}>{privateDining.eventsEmail}</a>
              </dd>
            </div>
            <div>
              <dt>By phone</dt>
              <dd>
                <a href={`tel:${brand.phoneHref}`}>{brand.phone}</a>
              </dd>
            </div>
          </dl>
        </div>

        <div className="booking-card">
          {status === "done" && confirmed && confirmedRoom ? (
            <div className="booking-done" role="status">
              <p className="eyebrow">Enquiry received</p>
              <h3 className="booking-done-title">
                Thank you, {confirmed.name.split(" ")[0]}. <em>The room is next.</em>
              </h3>
              <p className="booking-done-text">
                {confirmedRoom.name} · {prettyDate(confirmed.date)} · {confirmed.guests} guests.
                Nothing is held yet — we answer within one working day with a proposal and a
                deposit link.
              </p>
              <dl className="booking-summary">
                <div>
                  <dt>Reference</dt>
                  <dd className="mono">{confirmed.reference}</dd>
                </div>
                <div>
                  <dt>Room</dt>
                  <dd>{confirmedRoom.name}</dd>
                </div>
                <div>
                  <dt>Email</dt>
                  <dd>{confirmed.email}</dd>
                </div>
              </dl>
              <p className="booking-demo" data-state={confirmed.mail.guest}>
                {confirmed.mail.guest === "sent"
                  ? `A confirmation is on its way to ${confirmed.email}. The events desk has the enquiry.`
                  : confirmed.mail.guest === "failed"
                    ? `The enquiry is saved and the events desk has it, but the email to you did not go out. We will write by hand — call ${brand.phone} if you would rather.`
                    : `The enquiry is saved and the events desk has it. Your confirmation is queued and goes out as soon as the mailer is connected.`}
              </p>
              <button type="button" className="btn btn-ghost" onClick={reset}>
                Ask about another night
              </button>
            </div>
          ) : (
            <form className="booking-form" onSubmit={submit} noValidate>
              <div className="booking-form-head">
                <h3>{privateDining.enquiry.title}</h3>
                <p>One sitting a night, Thursday to Saturday. No payment on this form.</p>
              </div>

              <div
                className="booking-errors"
                ref={summaryRef}
                tabIndex={-1}
                aria-live="polite"
                hidden={errorCount === 0}
              >
                {errorCount > 0
                  ? errors.form ??
                    `Check ${errorCount === 1 ? "one field" : `${errorCount} fields`} below.`
                  : ""}
              </div>

              <fieldset className="field">
                <legend>Room</legend>
                <div
                  className="pvt-room-options"
                  role="radiogroup"
                  aria-label="Room"
                  aria-invalid={errors.kind ? true : undefined}
                  onKeyDown={(event) => {
                    const keys = ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"];
                    if (!keys.includes(event.key)) return;
                    event.preventDefault();
                    const index = privateDining.rooms.findIndex((item) => item.id === values.kind);
                    const step = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : -1;
                    const next =
                      privateDining.rooms[
                        (Math.max(index, 0) + step + privateDining.rooms.length) %
                          privateDining.rooms.length
                      ];
                    pickRoom(next.id);
                    event.currentTarget
                      .querySelector<HTMLButtonElement>(`[data-kind="${next.id}"]`)
                      ?.focus();
                  }}
                >
                  {privateDining.rooms.map((option, index) => {
                    const checked = values.kind === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        role="radio"
                        aria-checked={checked}
                        data-kind={option.id}
                        tabIndex={checked || (!values.kind && index === 0) ? 0 : -1}
                        onClick={() => pickRoom(option.id)}
                        className={checked ? "is-on" : ""}
                      >
                        <span className="pvt-room-name">{option.name}</span>
                        <span className="pvt-room-meta">{option.seats}</span>
                        <span className="pvt-room-price">
                          {option.price} · {option.minimum}
                        </span>
                      </button>
                    );
                  })}
                </div>
                {errors.kind && (
                  <p className="field-error" id={`${uid}-kind-error`}>
                    {errors.kind}
                  </p>
                )}
              </fieldset>

              <div className="field-row">
                <div className="field">
                  <label htmlFor={`${uid}-date`}>Night</label>
                  <input
                    ref={dateRef}
                    type="date"
                    name="date"
                    min={today}
                    max={last}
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
                    Guests
                  </span>
                  <div className="stepper" role="group" aria-labelledby={`${uid}-guests-label`}>
                    <button
                      type="button"
                      onClick={() => set("guests", Math.max(room.guests.min, values.guests - 1))}
                      disabled={values.guests <= room.guests.min}
                      aria-label="One guest fewer"
                    >
                      −
                    </button>
                    <output aria-live="polite">
                      {values.guests}
                      <span className="sr-only"> guests</span>
                    </output>
                    <button
                      type="button"
                      onClick={() => set("guests", Math.min(room.guests.max, values.guests + 1))}
                      disabled={values.guests >= room.guests.max}
                      aria-label="One guest more"
                    >
                      +
                    </button>
                  </div>
                  {errors.guests && (
                    <p className="field-error" id={`${uid}-guests-error`}>
                      {errors.guests}
                    </p>
                  )}
                </div>
              </div>

              <div className="field-row">
                <div className="field">
                  <label htmlFor={`${uid}-name`}>Name</label>
                  <input
                    className="input"
                    type="text"
                    name="name"
                    autoComplete="name"
                    placeholder="First and last"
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
                  <label htmlFor={`${uid}-email`}>Email</label>
                  <input
                    className="input"
                    type="email"
                    name="email"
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
                <label htmlFor={`${uid}-phone`}>
                  Phone <span className="field-hint">{privateDining.enquiry.phoneHint}</span>
                </label>
                <input
                  className="input"
                  type="tel"
                  name="phone"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="+351"
                  value={values.phone}
                  onChange={(e) => set("phone", e.target.value)}
                  onBlur={() => blur("phone")}
                  {...field("phone")}
                />
                {errors.phone && (
                  <p className="field-error" id={`${uid}-phone-error`}>
                    {errors.phone}
                  </p>
                )}
              </div>

              <div className="field">
                <label htmlFor={`${uid}-notes`}>
                  Notes <span className="field-hint">optional</span>
                </label>
                <textarea
                  className="input"
                  rows={4}
                  name="notes"
                  placeholder={privateDining.enquiry.occasionHint}
                  value={values.notes}
                  onChange={(e) => set("notes", e.target.value)}
                  {...field("notes")}
                />
                {errors.notes && (
                  <p className="field-error" id={`${uid}-notes-error`}>
                    {errors.notes}
                  </p>
                )}
              </div>

              <button type="submit" className="btn btn-solid btn-block" disabled={status === "sending"}>
                {status === "sending" ? (
                  <>
                    <span className="spinner" aria-hidden="true" />
                    Sending to the desk…
                  </>
                ) : (
                  <>
                    Send the enquiry <span aria-hidden="true">→</span>
                  </>
                )}
              </button>
              <p className="booking-fine">
                An enquiry, not a held table. The events desk replies from{" "}
                {privateDining.eventsEmail}.
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
