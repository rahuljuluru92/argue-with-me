"use client";

import { PERSONAS, PERSONA_DISPLAY, type Persona } from "@/lib/ai";
import { cn } from "@/lib/utils";

type Props = {
  value: Persona;
  onChange: (next: Persona) => void;
};

export function PersonaPicker({ value, onChange }: Props) {
  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-medium text-zinc-900">
        Choose your opponent
      </label>
      <div className="-mx-1 overflow-x-auto pb-1">
        <div className="flex gap-2 px-1 min-w-min">
          {PERSONAS.map((key) => {
            const display = PERSONA_DISPLAY[key];
            const selected = key === value;
            return (
              <button
                key={key}
                type="button"
                onClick={() => onChange(key)}
                className={cn(
                  "shrink-0 rounded-xl border px-4 py-3 text-left transition-all min-w-[140px]",
                  selected
                    ? "border-orange-600 bg-orange-50 ring-2 ring-orange-200"
                    : "border-zinc-200 bg-white hover:border-zinc-400 hover:shadow-sm"
                )}
              >
                <div
                  className={cn(
                    "text-sm font-semibold leading-tight",
                    selected ? "text-orange-700" : "text-zinc-900"
                  )}
                >
                  {display.name}
                </div>
                <div className="text-xs text-zinc-500 mt-0.5 leading-snug">
                  {display.tagline}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
