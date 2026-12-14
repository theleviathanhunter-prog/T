"use client";

import { useEffect, useState } from "react";
import type { Lang } from "@/lib/cms/types";
import { brand } from "@/lib/content";
import { altHref, ui } from "@/lib/i18n";

type HeaderProps = {
  lang?: Lang;
  base?: string;
  switchHref?: string | null;
};

export function Header({ lang = "en", base = "", switchHref = altHref(lang) }: HeaderProps) {
  const [open, setOpen] = useState(false);
  const [lifted, setLifted] = useState(false);
  const [footered, setFootered] = useState(false);
  const [day, setDay] = useState(false);
  const t = ui[lang];

  useEffect(() => {
    const onScroll = () => setLifted(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const observers: IntersectionObserver[] = [];

    const stage = document.querySelector(".stage");
    if (stage) {
      const io = new IntersectionObserver(
        ([entry]) => setDay(!entry.isIntersecting && entry.boundingClientRect.top < 0),
        { threshold: 0 },
      );
      io.observe(stage);
      observers.push(io);
    }

    const footer = document.querySelector("footer");
    if (footer) {
      const io = new IntersectionObserver(
        ([entry]) => setFootered(entry.isIntersecting && entry.intersectionRatio > 0.08),
        { threshold: [0, 0.08, 0.2] },
      );
      io.observe(footer);
      observers.push(io);
    }

    return () => {
      window.removeEventListener("scroll", onScroll);
      observers.forEach((io) => io.disconnect());
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onDown = (event: PointerEvent) => {
      const target = event.target as Element | null;
      if (!target?.closest("#mobile-menu, .hdr-inner")) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    window.dispatchEvent(new CustomEvent("nocturne:menu", { detail: true }));
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
      window.dispatchEvent(new CustomEvent("nocturne:menu", { detail: false }));
    };
  }, [open]);

  return (
    <header
      className={`hdr${lifted ? " is-lifted" : ""}${day ? " is-day" : ""}${open ? " is-open" : ""}${footered && !open ? " is-away" : ""}`}
    >
      <div className="hdr-inner">
        <a className="hdr-mark" href={`${base}#top`} aria-label={t.backTop}>
          {brand.wordmark}
          <span className="hdr-dot" aria-hidden="true" />
        </a>

        <nav className="hdr-nav" aria-label={t.sections}>
          {t.nav.map((item) => (
            <a key={item.href} href={`${base}${item.href}`}>
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hdr-end">
          {switchHref && (
            <a className="hdr-lang" href={switchHref} lang={lang === "en" ? "pt" : "en"}>
              {t.switchLabel}
            </a>
          )}
          <a className="hdr-book" href={`${base}#visit`}>
            {t.reserve}
          </a>
          <button
            type="button"
            className="hdr-burger"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            <span className="sr-only">{open ? t.closeMenu : t.openMenu}</span>
            <i aria-hidden="true" />
            <i aria-hidden="true" />
          </button>
        </div>
      </div>

      <div id="mobile-menu" className="hdr-sheet" hidden={!open}>
        <nav aria-label={t.sectionsMobile}>
          {t.nav.map((item, i) => (
            <a key={item.href} href={`${base}${item.href}`} onClick={() => setOpen(false)}>
              <span>{`0${i + 1}`}</span>
              {item.label}
            </a>
          ))}
          <a href={`${base}#visit`} onClick={() => setOpen(false)}>
            <span>05</span>
            {t.reserve}
          </a>
          {switchHref && (
            <a href={switchHref} lang={lang === "en" ? "pt" : "en"} onClick={() => setOpen(false)}>
              <span>06</span>
              {t.switchLabel}
            </a>
          )}
        </nav>
        <p className="hdr-sheet-meta">
          {brand.address.join(", ")}
          <br />
          {brand.phone}
        </p>
      </div>
    </header>
  );
}
