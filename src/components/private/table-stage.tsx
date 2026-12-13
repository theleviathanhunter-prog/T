"use client";

import { useEffect, useRef, useState } from "react";
import { photos, privateDining } from "@/lib/content";
import { createTableScene, type TableSceneHandle } from "./table-scene";

export function TableStage() {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const node = canvas.current;
    if (!node) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const scene: TableSceneHandle = createTableScene(node, {
      reducedMotion: reduced,
      onReady: () => setReady(true),
      onFail: () => setFailed(true),
    });

    const onScroll = () => {
      const box = wrap.current;
      if (!box) return;
      const rect = box.getBoundingClientRect();
      const viewport = window.innerHeight || 1;
      const progress = (viewport - rect.top) / (viewport + rect.height);
      scene.setProgress(progress);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      scene.dispose();
    };
  }, []);

  return (
    <div className="pvt-stage" ref={wrap} data-ready={ready} data-failed={failed}>
      <canvas ref={canvas} className="pvt-canvas" aria-hidden="true" />

      {!ready && !failed && (
        <div className="pvt-loader" role="status">
          <span className="pvt-loader-line" aria-hidden="true" />
          Laying the table
        </div>
      )}

      {failed && (
        <img
          className="pvt-fallback"
          src={photos.room.src}
          alt={privateDining.sceneAlt}
          width={photos.room.width}
          height={photos.room.height}
        />
      )}

      <p className="pvt-caption">{privateDining.sceneCaption}</p>
    </div>
  );
}
