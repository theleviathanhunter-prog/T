"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { HomeCopy } from "@/lib/cms/types";
import { photos } from "@/lib/content";
import type { SceneHandle } from "./scene";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smoothish = (edge0: number, edge1: number, x: number) => {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};

export function Stage({ copy }: { copy: HomeCopy }) {
  const wrapRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sceneRef = useRef<SceneHandle | null>(null);
  const heroRef = useRef<HTMLDivElement | null>(null);
  const cueRef = useRef<HTMLDivElement | null>(null);
  const chapterRef = useRef<HTMLDivElement | null>(null);
  const countRef = useRef<HTMLSpanElement | null>(null);
  const hudRef = useRef<HTMLDivElement | null>(null);

  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [active, setActive] = useState(0);

  const chapters = copy.stage.chapters;

  const apply = useCallback((p: number) => {
    const hero = heroRef.current;
    if (hero) {
      const fade = smoothish(0.05, 0.22, p);
      hero.style.opacity = String(1 - fade);
      hero.style.pointerEvents = fade > 0.99 ? "none" : "auto";
    }
    if (cueRef.current) cueRef.current.style.opacity = String(1 - smoothish(0, 0.05, p));
    if (hudRef.current) {
      const gone = smoothish(0.9, 0.98, p);
      hudRef.current.style.opacity = String(1 - gone);
      hudRef.current.style.visibility = gone > 0.99 ? "hidden" : "visible";
    }

    const windows: [number, number][] = [
      [0.04, 0.26],
      [0.28, 0.5],
      [0.52, 0.74],
      [0.76, 1.001],
    ];
    const index = p < 0.27 ? 0 : p < 0.51 ? 1 : p < 0.75 ? 2 : 3;
    const [start, end] = windows[index];
    const inn = smoothish(start, start + 0.07, p);
    const out = 1 - smoothish(end - 0.06, end, p);
    const o = Math.min(inn, out);
    const el = chapterRef.current;
    if (el) {
      el.style.opacity = o.toFixed(3);
      el.style.transform = `translate3d(0, ${(1 - o) * 18}px, 0)`;
      el.style.visibility = o < 0.01 ? "hidden" : "visible";
    }
    setActive(index);
    if (countRef.current) countRef.current.textContent = `0${index + 1}`;
  }, []);

  useEffect(() => {
    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const canvas = canvasRef.current;
    if (!canvas) return;

    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const wrap = wrapRef.current;
        if (!wrap) return;
        const rect = wrap.getBoundingClientRect();
        const span = rect.height - window.innerHeight;
        const p = span > 0 ? clamp01(-rect.top / span) : 0;
        sceneRef.current?.setProgress(p);
        apply(p);
      });
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    let menuHeld = false;
    const onMenu = (event: Event) => {
      menuHeld = Boolean((event as CustomEvent<boolean>).detail);
      sceneRef.current?.setHold(menuHeld);
    };
    window.addEventListener("nocturne:menu", onMenu);

    let disposed = false;
    void import("./scene").then(({ createDishScene }) => {
      if (disposed) return;
      sceneRef.current = createDishScene(canvas, {
        reducedMotion: reducedQuery.matches,
        onReady: () => setReady(true),
        onFail: () => setFailed(true),
      });
      sceneRef.current.setHold(menuHeld);
      onScroll();
    });

    return () => {
      disposed = true;
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("nocturne:menu", onMenu);
      if (frame) cancelAnimationFrame(frame);
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, [apply]);

  return (
    <section ref={wrapRef} className="stage" aria-labelledby="stage-title">
      <div className="stage-pin">
        <div className="stage-media">
          {!failed && (
            <canvas ref={canvasRef} className="stage-canvas" role="img" aria-label={copy.hero.canvasAlt} />
          )}
          {failed && (
            <img
              className="stage-poster"
              src={photos.dish.src}
              alt={copy.photos.dish.alt}
              width={photos.dish.width}
              height={photos.dish.height}
            />
          )}
          <div className="stage-wash" aria-hidden="true" />
          <div className="stage-grain" aria-hidden="true" />
        </div>

        <div className="stage-copy" ref={heroRef}>
          <p className="eyebrow">{copy.hero.eyebrow}</p>
          <h1 id="stage-title" className="stage-title">
            <span className="stage-line">
              {copy.hero.line1}
              <span className="stage-comma">,</span>
            </span>
            <br />
            <em className="stage-line">{copy.hero.line2}</em>
          </h1>
          <p className="stage-lede">{copy.hero.intro}</p>
          <div className="stage-actions">
            <a className="btn btn-solid" href="#visit">
              {copy.hero.primary}
              <span aria-hidden="true">→</span>
            </a>
            <a className="btn btn-ghost" href="#menu">
              {copy.hero.secondary}
            </a>
          </div>
        </div>

        <div className="stage-chapters" aria-live="polite">
          <div className="stage-chapter" ref={chapterRef}>
            <span className="stage-chapter-no">{chapters[active].no}</span>
            <div>
              <h2 className="stage-chapter-title">{chapters[active].title}</h2>
              <p className="stage-chapter-line">{chapters[active].line}</p>
            </div>
          </div>
        </div>

        <div className="stage-hud" ref={hudRef} aria-hidden="true">
          <span ref={countRef}>01</span>
          <span className="stage-hud-of">/ 0{chapters.length}</span>
        </div>

        <div className="stage-cue" ref={cueRef} aria-hidden="true">
          <span>{copy.stage.scroll}</span>
          <i />
        </div>

        <div className={`stage-loader${ready || failed ? " is-done" : ""}`} aria-hidden={ready}>
          <span className="stage-loader-label">{copy.stage.loader}</span>
          <span className="stage-loader-bar" />
        </div>
      </div>
    </section>
  );
}
