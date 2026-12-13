"use client";

import { useId, useState } from "react";
import Link from "next/link";
import type { HomeCopy, Lang, SiteContent } from "@/lib/cms/types";

type Status = "idle" | "saving" | "saved" | "error";

function Field({
  label,
  value,
  onChange,
  textarea,
  rows = 3,
  wide,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  textarea?: boolean;
  rows?: number;
  wide?: boolean;
}) {
  const id = `cms-${useId().replace(/[^a-zA-Z0-9]+/g, "")}`;
  return (
    <label className={`cms-field${wide ? " is-wide" : ""}`} htmlFor={id}>
      <span>{label}</span>
      {textarea ? (
        <textarea id={id} rows={rows} value={value} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input id={id} type="text" value={value} onChange={(e) => onChange(e.target.value)} />
      )}
    </label>
  );
}

export function ContentEditor({ initial }: { initial: SiteContent }) {
  const [content, setContent] = useState<SiteContent>(initial);
  const [lang, setLang] = useState<Lang>("en");
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const [dirty, setDirty] = useState(false);

  const copy = content[lang];

  const patch = (fn: (draft: HomeCopy) => HomeCopy) => {
    setContent((prev) => ({ ...prev, [lang]: fn(prev[lang]) }));
    setDirty(true);
    setStatus("idle");
  };

  const setHero = (key: keyof HomeCopy["hero"], value: string) =>
    patch((c) => ({ ...c, hero: { ...c.hero, [key]: value } }));

  const setMenu = <K extends keyof HomeCopy["menu"]>(key: K, value: HomeCopy["menu"][K]) =>
    patch((c) => ({ ...c, menu: { ...c.menu, [key]: value } }));

  const setPrice = (key: keyof HomeCopy["menu"]["price"], value: string) =>
    patch((c) => ({ ...c, menu: { ...c.menu, price: { ...c.menu.price, [key]: value } } }));

  const setCourse = (index: number, key: string, value: string) =>
    patch((c) => ({
      ...c,
      menu: {
        ...c.menu,
        courses: c.menu.courses.map((course, i) =>
          i === index ? { ...course, [key]: value } : course,
        ),
      },
    }));

  const addCourse = () =>
    patch((c) => ({
      ...c,
      menu: {
        ...c.menu,
        courses: [
          ...c.menu.courses,
          {
            no: String(c.menu.courses.length + 1).padStart(2, "0"),
            name: "New course",
            line: "",
            description: "",
            pairing: "",
            element: "Sea" as const,
          },
        ],
      },
    }));

  const removeCourse = (index: number) =>
    patch((c) => ({
      ...c,
      menu: {
        ...c.menu,
        courses: c.menu.courses
          .filter((_, i) => i !== index)
          .map((course, i) => ({ ...course, no: String(i + 1).padStart(2, "0") })),
      },
    }));

  const setChef = <K extends keyof HomeCopy["chef"]>(key: K, value: HomeCopy["chef"][K]) =>
    patch((c) => ({ ...c, chef: { ...c.chef, [key]: value } }));

  const setRoom = <K extends keyof HomeCopy["room"]>(key: K, value: string) =>
    patch((c) => ({ ...c, room: { ...c.room, [key]: value } }));

  const save = async () => {
    setStatus("saving");
    setMessage("Saving…");
    try {
      const response = await fetch("/api/admin/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        setStatus("error");
        setMessage(payload.error ?? "The content could not be saved.");
        return;
      }
      setStatus("saved");
      setDirty(false);
      setMessage(`Published ${new Date(payload.updatedAt).toLocaleTimeString("en-GB")}. The live pages read it now.`);
    } catch {
      setStatus("error");
      setMessage("Could not reach the server. Check the connection and try again.");
    }
  };

  const discard = () => {
    setContent(initial);
    setDirty(false);
    setStatus("idle");
    setMessage("Changes discarded.");
  };

  return (
    <div className="cms">
      <div className="cms-bar">
        <div className="cms-langs" role="tablist" aria-label="Language">
          {(["en", "pt"] as Lang[]).map((code) => (
            <button
              key={code}
              type="button"
              role="tab"
              aria-selected={lang === code}
              className={lang === code ? "is-on" : ""}
              onClick={() => setLang(code)}
            >
              {code === "en" ? "English" : "Português"}
            </button>
          ))}
        </div>

        <div className="cms-actions">
          <span className="cms-state" role="status">
            {message || (dirty ? "Unsaved changes" : "Published")}
          </span>
          {dirty && (
            <button type="button" className="btn btn-ghost" onClick={discard}>
              Discard
            </button>
          )}
          <button type="button" className="btn btn-solid" onClick={save} disabled={status === "saving"}>
            {status === "saving" ? "Publishing…" : "Publish"}
          </button>
          <Link className="btn btn-ghost" href={lang === "pt" ? "/pt" : "/"} target="_blank">
            View live
          </Link>
        </div>
      </div>

      {status === "error" && message.includes("Sign in") && (
        <p className="cms-error">
          <Link href="/admin/login">Sign in again</Link> to publish.
        </p>
      )}

      <div className="cms-grid">
        <div className="cms-form">
          <section className="cms-section">
            <h2>Hero</h2>
            <div className="cms-fields">
              <Field label="Eyebrow" value={copy.hero.eyebrow} onChange={(v) => setHero("eyebrow", v)} />
              <Field label="Line 1" value={copy.hero.line1} onChange={(v) => setHero("line1", v)} />
              <Field label="Line 2" value={copy.hero.line2} onChange={(v) => setHero("line2", v)} />
              <Field label="Intro" value={copy.hero.intro} onChange={(v) => setHero("intro", v)} textarea wide />
            </div>
          </section>

          <section className="cms-section">
            <h2>Menu</h2>
            <div className="cms-fields">
              <Field label="Eyebrow" value={copy.menu.eyebrow} onChange={(v) => setMenu("eyebrow", v)} />
              <Field label="Title line 1" value={copy.menu.title1} onChange={(v) => setMenu("title1", v)} />
              <Field label="Title line 2" value={copy.menu.title2} onChange={(v) => setMenu("title2", v)} />
              <Field label="Intro" value={copy.menu.intro} onChange={(v) => setMenu("intro", v)} textarea wide />
              <Field label="Price label" value={copy.menu.priceLabel} onChange={(v) => setMenu("priceLabel", v)} />
              <Field label="Price suffix" value={copy.menu.priceSuffix} onChange={(v) => setMenu("priceSuffix", v)} />
              <Field label="Menu price €" value={copy.menu.price.menu} onChange={(v) => setPrice("menu", v)} />
              <Field label="Pairing price €" value={copy.menu.price.pairing} onChange={(v) => setPrice("pairing", v)} />
              <Field label="Zero price €" value={copy.menu.price.zero} onChange={(v) => setPrice("zero", v)} />
              <Field label="Foot note" value={copy.menu.foot} onChange={(v) => setMenu("foot", v)} textarea wide />
            </div>

            <div className="cms-courses">
              {copy.menu.courses.map((course, index) => (
                <article className="cms-course" key={index}>
                  <div className="cms-course-head">
                    <strong>{`Course ${course.no}`}</strong>
                    <button
                      type="button"
                      className="cms-remove"
                      onClick={() => removeCourse(index)}
                      disabled={copy.menu.courses.length <= 1}
                    >
                      Remove
                    </button>
                  </div>
                  <div className="cms-fields">
                    <Field label={`No ${index + 1}`} value={course.no} onChange={(v) => setCourse(index, "no", v)} />
                    <Field label="Name" value={course.name} onChange={(v) => setCourse(index, "name", v)} />
                    <Field label="Short line" value={course.line} onChange={(v) => setCourse(index, "line", v)} />
                    <Field label="Pairing" value={course.pairing} onChange={(v) => setCourse(index, "pairing", v)} />
                    <Field
                      label="Description"
                      value={course.description}
                      onChange={(v) => setCourse(index, "description", v)}
                      textarea
                      wide
                    />
                    <label className="cms-field">
                      <span>Element</span>
                      <select
                        value={course.element}
                        onChange={(e) => setCourse(index, "element", e.target.value)}
                      >
                        {["Sea", "Garden", "Fire", "Cellar"].map((element) => (
                          <option key={element} value={element}>
                            {element}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                </article>
              ))}
              <button type="button" className="btn btn-ghost" onClick={addCourse}>
                Add a course
              </button>
            </div>
          </section>

          <section className="cms-section">
            <h2>Chef</h2>
            <div className="cms-fields">
              <Field label="Eyebrow" value={copy.chef.eyebrow} onChange={(v) => setChef("eyebrow", v)} />
              <Field label="Name" value={copy.chef.name} onChange={(v) => setChef("name", v)} />
              <Field label="Role" value={copy.chef.role} onChange={(v) => setChef("role", v)} />
              <Field label="Quote" value={copy.chef.quote} onChange={(v) => setChef("quote", v)} textarea wide />
              <Field
                label="Story (blank line between paragraphs)"
                value={copy.chef.body.join("\n\n")}
                onChange={(v) => setChef("body", v.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean))}
                textarea
                rows={6}
                wide
              />
            </div>
          </section>

          <section className="cms-section">
            <h2>Room</h2>
            <div className="cms-fields">
              <Field label="Eyebrow" value={copy.room.eyebrow} onChange={(v) => setRoom("eyebrow", v)} />
              <Field label="Title line 1" value={copy.room.title1} onChange={(v) => setRoom("title1", v)} />
              <Field label="Title line 2" value={copy.room.title2} onChange={(v) => setRoom("title2", v)} />
              <Field label="Intro" value={copy.room.intro} onChange={(v) => setRoom("intro", v)} textarea wide />
              <Field label="Seats" value={copy.room.seatsValue} onChange={(v) => setRoom("seatsValue", v)} />
              <Field label="Seating" value={copy.room.seatingValue} onChange={(v) => setRoom("seatingValue", v)} />
            </div>
          </section>
        </div>

        <aside className="cms-preview" aria-label="Preview">
          <p className="cms-preview-label">Preview · {lang === "en" ? "English" : "Português"} · unsaved draft</p>
          <div className="cms-preview-page">
            <p className="eyebrow">{copy.hero.eyebrow}</p>
            <h2 className="display cms-preview-title">
              {copy.hero.line1}
              <br />
              <em>{copy.hero.line2}</em>
            </h2>
            <p className="cms-preview-lede">{copy.hero.intro}</p>

            <div className="cms-preview-menu">
              <p className="eyebrow">{copy.menu.eyebrow}</p>
              <h3 className="display cms-preview-sub">
                {copy.menu.title1} <em>{copy.menu.title2}</em>
              </h3>
              <p className="cms-preview-price">
                {copy.menu.priceLabel} · €{copy.menu.price.menu} {copy.menu.priceSuffix}
              </p>
              <ol className="cms-preview-courses">
                {copy.menu.courses.map((course, i) => (
                  <li key={i}>
                    <span className="cms-preview-no">{course.no}</span>
                    <span>
                      <strong>{course.name}</strong>
                      <em>{course.line}</em>
                      <small>{course.pairing}</small>
                    </span>
                  </li>
                ))}
              </ol>
              <p className="cms-preview-foot">{copy.menu.foot}</p>
            </div>

            <blockquote className="cms-preview-quote">
              <p>&ldquo;{copy.chef.quote}&rdquo;</p>
              <cite>
                {copy.chef.name} <span>{copy.chef.role}</span>
              </cite>
            </blockquote>
          </div>
        </aside>
      </div>
    </div>
  );
}
