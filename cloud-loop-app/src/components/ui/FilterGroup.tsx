"use client";

import { cn } from "@/lib/utils";

export function FilterGroup({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: string[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#4E463D] mr-1">
        {label}:
      </span>
      {options.map((opt) => {
        const active = value === opt;
        return (
          <button
            key={opt}
            type="button"
            onClick={() => onChange(opt)}
            aria-pressed={active}
            className={cn(
              "text-xs px-3.5 py-2 rounded-full border font-semibold transition-all cursor-pointer min-h-[36px] active:scale-95",
              active
                ? "bg-[#111111] text-[#F3EEE3] border-[#111111] shadow-[2px_2px_0_#D9541E]"
                : "style-clay border-[#111111]/15 text-[#111111] hover:border-[#D9541E] hover:text-[#D9541E]"
            )}
          >
            {opt}
          </button>
        );
      })}
    </div>
  );
}
