"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Palette, X, Check } from "lucide-react";
import { DESIGN_STYLES, useDesignStyle } from "@/components/providers/DesignStyleProvider";
import { cn } from "@/lib/utils";

export function StyleStudioDrawer() {
  const { style, setStyle, isStudioOpen, setStudioOpen } = useDesignStyle();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isStudioOpen) {
        setStudioOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isStudioOpen, setStudioOpen]);

  const activeStyleObj = DESIGN_STYLES.find((s) => s.id === style) ?? DESIGN_STYLES[0];

  return (
    <>
      {/* Floating Studio Trigger Pill */}
      <button
        type="button"
        onClick={() => setStudioOpen(!isStudioOpen)}
        aria-label="Open 20 Design Styles Switcher"
        aria-expanded={isStudioOpen}
        className="fixed bottom-5 left-5 z-50 inline-flex items-center gap-2 px-4 py-2.5 rounded-full border-2 border-[#111111] bg-[#FAF6ED] text-[#111111] text-xs font-bold shadow-[3px_3px_0_#D9541E] hover:-translate-y-0.5 hover:shadow-[4px_4px_0_#111111] active:scale-[0.98] transition-all cursor-pointer"
      >
        <Palette size={15} className="text-[#D9541E]" />
        <span className="hidden sm:inline">Style:</span>
        <span className="font-mono uppercase tracking-wide text-[#D9541E]">
          {activeStyleObj.label}
        </span>
      </button>

      {/* Studio Modal Drawer */}
      <AnimatePresence>
        {isStudioOpen && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-3 sm:p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setStudioOpen(false)}
              className="fixed inset-0 bg-[#111111]/45 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.96 }}
              transition={{ duration: 0.28, ease: [0.32, 0.72, 0, 1] }}
              role="dialog"
              aria-modal="true"
              aria-label="20 Design Styles Studio"
              className="relative z-10 w-full max-w-2xl rounded-2xl border-2 border-[#111111] bg-[#F3EEE3] p-5 sm:p-6 shadow-[8px_8px_0_#D9541E] max-h-[85dvh] overflow-y-auto"
            >
              <div className="flex items-start justify-between gap-4 pb-4 mb-5 border-b border-[#111111]/15">
                <div>
                  <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-[#D9541E]">
                    20 Aesthetic Modes • Cream #F3EEE3 / Ink #111111 / Burnt #D9541E
                  </span>
                  <h2 className="text-2xl font-bold text-[#111111] mt-1">
                    Design System Studio
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setStudioOpen(false)}
                  aria-label="Close Style Studio"
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border border-[#111111]/20 hover:bg-[#D9541E] hover:text-[#111111] transition-colors cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {DESIGN_STYLES.map((item) => {
                  const isActive = style === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setStyle(item.id)}
                      className={cn(
                        "flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border text-left text-xs font-semibold transition-all cursor-pointer min-h-[44px]",
                        isActive
                          ? "bg-[#111111] text-[#F3EEE3] border-[#111111] shadow-[3px_3px_0_#D9541E]"
                          : "bg-[#FAF6ED] text-[#111111] border-[#D8CEBC] hover:border-[#D9541E]"
                      )}
                    >
                      <span className="truncate">{item.label}</span>
                      {isActive ? (
                        <Check size={14} className="text-[#D9541E] shrink-0" />
                      ) : (
                        <span className="text-[10px] font-mono text-[#4E463D] shrink-0">
                          {item.tag}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
