"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type Props = {
  children: ReactNode;
  className?: string;
  delay?: number;
  as?: "div" | "li";
};

/** Fades a block in the first time it enters the viewport. Motion is in CSS. */
export function Reveal({ children, className = "", delay = 0, as = "div" }: Props) {
  const ref = useRef<HTMLElement | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const cls = `reveal${shown ? " is-in" : ""} ${className}`;
  const style = delay ? ({ transitionDelay: `${delay}ms` } as React.CSSProperties) : undefined;

  if (as === "li") {
    return (
      <li ref={ref as unknown as React.Ref<HTMLLIElement>} className={cls} style={style}>
        {children}
      </li>
    );
  }

  return (
    <div ref={ref as unknown as React.Ref<HTMLDivElement>} className={cls} style={style}>
      {children}
    </div>
  );
}
