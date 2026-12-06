"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Dual-layer Cream/Ink/Burnt-Orange custom cursor:
 * - Precision ink inner dot
 * - Trailing burnt-orange outer ring that expands over interactive controls
 */
export function CursorDot() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const target = useRef({ x: -100, y: -100 });
  const ringPos = useRef({ x: -100, y: -100 });
  const frameId = useRef<number>(0);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const onMove = (e: MouseEvent) => {
      target.current = { x: e.clientX, y: e.clientY };
      const el = e.target as HTMLElement | null;
      const isInteractive = Boolean(
        el?.closest("a, button, input, select, textarea, [role='button']")
      );
      setHovered(isInteractive);
    };

    const animate = () => {
      ringPos.current.x += (target.current.x - ringPos.current.x) * 0.18;
      ringPos.current.y += (target.current.y - ringPos.current.y) * 0.18;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${target.current.x}px, ${target.current.y}px, 0) translate(-50%, -50%)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringPos.current.x}px, ${ringPos.current.y}px, 0) translate(-50%, -50%)`;
      }
      frameId.current = requestAnimationFrame(animate);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    frameId.current = requestAnimationFrame(animate);

    const onLeave = () => {
      if (dotRef.current) dotRef.current.style.opacity = "0";
      if (ringRef.current) ringRef.current.style.opacity = "0";
    };
    const onEnter = () => {
      if (dotRef.current) dotRef.current.style.opacity = "1";
      if (ringRef.current) ringRef.current.style.opacity = "1";
    };

    document.addEventListener("mouseleave", onLeave);
    document.addEventListener("mouseenter", onEnter);

    return () => {
      cancelAnimationFrame(frameId.current);
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      document.removeEventListener("mouseenter", onEnter);
    };
  }, []);

  return (
    <>
      <div
        ref={ringRef}
        className="hidden md:block pointer-events-none fixed top-0 left-0 z-50 rounded-full transition-[width,height,border-color,background-color,opacity] duration-200"
        aria-hidden="true"
        style={{
          width: hovered ? 42 : 26,
          height: hovered ? 42 : 26,
          border: hovered ? "2px solid #D9541E" : "1.5px solid rgba(217, 84, 30, 0.65)",
          background: hovered ? "rgba(217, 84, 30, 0.10)" : "transparent",
        }}
      />
      <div
        ref={dotRef}
        className="hidden md:block pointer-events-none fixed top-0 left-0 z-50 rounded-full transition-opacity duration-200"
        aria-hidden="true"
        style={{
          width: 7,
          height: 7,
          backgroundColor: "#111111",
          boxShadow: "0 0 0 1.5px #F3EEE3",
        }}
      />
    </>
  );
}
