"use client";

import { useEffect, useRef } from "react";

const INTERACTIVE = "a, button, [role='slider'], [role='radio'], input, select, textarea, label, [data-cursor]";
const TILT_DEGREES = 3.2;

/**
 * Pointer-driven finish for fine pointers only: a trailing gold ring, a light that follows
 * the cursor across `.spot` surfaces and a restrained 3D tilt on `.tilt` cards.
 */
export function PointerFX() {
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ring = ringRef.current;
    if (!ring || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const pointer = { x: -100, y: -100 };
    const pos = { x: -100, y: -100, scale: 1 };
    let targetScale = 1;
    let tilted: HTMLElement | null = null;
    let pending: PointerEvent | null = null;
    let raf = 0;
    let seen = false;

    const resetTilt = () => {
      if (!tilted) return;
      tilted.style.setProperty("--rx", "0deg");
      tilted.style.setProperty("--ry", "0deg");
      tilted = null;
    };

    const apply = (e: PointerEvent) => {
      const target = e.target instanceof Element ? e.target : null;
      const hovering = Boolean(target?.closest(INTERACTIVE));
      targetScale = hovering ? 1.7 : 1;
      ring.dataset.hover = String(hovering);

      const spot = target?.closest<HTMLElement>(".spot");
      if (spot) {
        const rect = spot.getBoundingClientRect();
        spot.style.setProperty("--mx", `${e.clientX - rect.left}px`);
        spot.style.setProperty("--my", `${e.clientY - rect.top}px`);
      }

      const tilt = reduceMotion ? null : (target?.closest<HTMLElement>(".tilt") ?? null);
      if (tilt !== tilted) resetTilt();
      if (tilt) {
        const rect = tilt.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        tilt.style.setProperty("--rx", `${(-ny * TILT_DEGREES).toFixed(2)}deg`);
        tilt.style.setProperty("--ry", `${(nx * TILT_DEGREES).toFixed(2)}deg`);
        tilted = tilt;
      }
    };

    const loop = () => {
      if (pending) {
        apply(pending);
        pending = null;
      }
      pos.x += (pointer.x - pos.x) * 0.2;
      pos.y += (pointer.y - pos.y) * 0.2;
      pos.scale += (targetScale - pos.scale) * 0.16;
      ring.style.transform = `translate3d(${pos.x.toFixed(1)}px, ${pos.y.toFixed(1)}px, 0) scale(${pos.scale.toFixed(3)})`;
      raf = requestAnimationFrame(loop);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pending = e;
      if (!seen) {
        seen = true;
        pos.x = pointer.x;
        pos.y = pointer.y;
        ring.style.opacity = "1";
      }
    };
    const onLeave = () => {
      ring.style.opacity = "0";
      seen = false;
      resetTilt();
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      resetTilt();
    };
  }, []);

  return <div ref={ringRef} aria-hidden className="cursor-ring no-print" />;
}
