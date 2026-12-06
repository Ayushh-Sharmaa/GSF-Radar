"use client";

import React, { useRef, useState, useEffect } from "react";
import { motion, useScroll, useTransform, useSpring, AnimatePresence } from "framer-motion";
import { usePathname } from "next/navigation";

/**
 * Interactive 3D tilt container with subtle Burnt Orange sheen on hover.
 */
export function Tilt3DCard({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, glowX: 50, glowY: 50 });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rotateX: (0.5 - py) * 7,
      rotateY: (px - 0.5) * 7,
      glowX: px * 100,
      glowY: py * 100,
    });
  };

  const handleLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0, glowX: 50, glowY: 50 });
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={className}
      style={{
        perspective: "1000px",
      }}
    >
      <div
        className="h-full transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] relative"
        style={{
          transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
          transformStyle: "preserve-3d",
        }}
      >
        <div
          className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 hover:opacity-100 transition-opacity duration-300"
          style={{
            background: `radial-gradient(circle at ${tilt.glowX}% ${tilt.glowY}%, rgba(217,84,30,0.12), transparent 60%)`,
          }}
        />
        {children}
      </div>
    </div>
  );
}

/**
 * Scroll entrance reveal animation using Framer Motion whileInView.
 */
export function RevealOnScroll({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.55, delay, ease: [0.32, 0.72, 0, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Scroll-driven GPU-accelerated parallax wrapper.
 */
export function ParallaxLayer({
  children,
  offset = 45,
  className = "",
}: {
  children: React.ReactNode;
  offset?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [-offset, offset]);

  return (
    <div ref={ref} className={className}>
      <motion.div style={{ y }}>{children}</motion.div>
    </div>
  );
}

/**
 * Smooth top scroll-progress bar + brief route transition shimmer bar.
 */
export function SmoothRouteLoader() {
  const pathname = usePathname();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 160, damping: 24, restDelta: 0.001 });
  const [navigating, setNavigating] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setNavigating(true));
    const timer = setTimeout(() => setNavigating(false), 380);
    return () => {
      cancelAnimationFrame(id);
      clearTimeout(timer);
    };
  }, [pathname]);

  return (
    <>
      {/* Continuous reading progress hairline */}
      <motion.div
        style={{ scaleX, transformOrigin: "0%" }}
        className="fixed top-0 left-0 right-0 h-[3px] bg-[#D9541E] z-50 pointer-events-none"
        aria-hidden="true"
      />
      {/* Smooth navigation shimmer loader */}
      <AnimatePresence>
        {navigating && (
          <motion.div
            initial={{ scaleX: 0, opacity: 1 }}
            animate={{ scaleX: 1, opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.32, 0.72, 0, 1] }}
            style={{ transformOrigin: "0%" }}
            className="fixed top-0 left-0 right-0 h-[3px] bg-[#111111] z-50 pointer-events-none"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>
    </>
  );
}
