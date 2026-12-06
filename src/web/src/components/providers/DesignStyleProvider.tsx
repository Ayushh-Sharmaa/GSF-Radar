"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

export const DESIGN_STYLES = [
  { id: "editorial", label: "Editorial", tag: "Default" },
  { id: "minimalism", label: "Minimalism", tag: "01" },
  { id: "maximalism", label: "Maximalism", tag: "02" },
  { id: "futuristic", label: "Futuristic", tag: "03" },
  { id: "vector", label: "Vector Art", tag: "04" },
  { id: "collage", label: "Collage Art", tag: "05" },
  { id: "retro", label: "Retro", tag: "06" },
  { id: "cyberpunk", label: "Cyberpunk", tag: "07" },
  { id: "popart", label: "Pop Art", tag: "08" },
  { id: "glassmorphism", label: "Glassmorphism", tag: "09" },
  { id: "clay", label: "Clay Style", tag: "10" },
  { id: "pixel", label: "Pixel Art", tag: "11" },
  { id: "y2k", label: "Y2K", tag: "12" },
  { id: "swiss", label: "Swiss Design", tag: "13" },
  { id: "surreal", label: "Surreal", tag: "14" },
  { id: "bohemian", label: "Bohemian", tag: "15" },
  { id: "victorian", label: "Victorian", tag: "16" },
  { id: "graffiti", label: "Graffiti", tag: "17" },
  { id: "aurora", label: "Aurora", tag: "18" },
  { id: "handwritten", label: "Handwritten", tag: "19" },
] as const;

export type DesignStyleId = (typeof DESIGN_STYLES)[number]["id"];

interface DesignStyleContextValue {
  style: DesignStyleId;
  setStyle: (style: DesignStyleId) => void;
  isStudioOpen: boolean;
  setStudioOpen: (open: boolean) => void;
}

const DesignStyleContext = createContext<DesignStyleContextValue | null>(null);

export function DesignStyleProvider({ children }: { children: React.ReactNode }) {
  const [style, setStyleState] = useState<DesignStyleId>("editorial");
  const [isStudioOpen, setStudioOpen] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("cl-design-style") as DesignStyleId | null;
    const valid = DESIGN_STYLES.some((s) => s.id === saved);
    const initial: DesignStyleId = saved && valid ? saved : "editorial";
    document.documentElement.setAttribute("data-style", initial);
    document.documentElement.classList.remove("dark");
    const id = requestAnimationFrame(() => setStyleState(initial));
    return () => cancelAnimationFrame(id);
  }, []);

  const setStyle = useCallback((nextStyle: DesignStyleId) => {
    setStyleState(nextStyle);
    localStorage.setItem("cl-design-style", nextStyle);
    document.documentElement.setAttribute("data-style", nextStyle);
  }, []);

  return (
    <DesignStyleContext.Provider value={{ style, setStyle, isStudioOpen, setStudioOpen }}>
      {children}
    </DesignStyleContext.Provider>
  );
}

export function useDesignStyle() {
  const ctx = useContext(DesignStyleContext);
  if (!ctx) {
    throw new Error("useDesignStyle must be used within DesignStyleProvider");
  }
  return ctx;
}
