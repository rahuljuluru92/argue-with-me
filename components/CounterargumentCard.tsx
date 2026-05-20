"use client";

import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { Counterargument } from "@/lib/ai";

const ANGLE_COLORS: Record<Counterargument["angle"], string> = {
  empirical: "bg-blue-50 text-blue-700 ring-blue-200",
  ethical: "bg-purple-50 text-purple-700 ring-purple-200",
  practical: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  structural: "bg-amber-50 text-amber-700 ring-amber-200",
  philosophical: "bg-rose-50 text-rose-700 ring-rose-200",
};

type Props = {
  counter: Counterargument;
  index: number;
  onPick: () => void;
};

export function CounterargumentCard({ counter, index, onPick }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 + index * 0.12, duration: 0.4, ease: "easeOut" }}
      className="h-full"
    >
      <Card className="h-full flex flex-col">
        <CardHeader>
          <div className="flex items-start justify-between gap-3">
            <CardTitle className="leading-snug">{counter.title}</CardTitle>
            <span
              className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider ring-1 ring-inset ${
                ANGLE_COLORS[counter.angle] ?? ANGLE_COLORS.empirical
              }`}
            >
              {counter.angle}
            </span>
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 flex-1">
          <p className="text-sm font-medium text-zinc-900 italic leading-relaxed">
            “{counter.thesis}”
          </p>
          <p className="text-sm text-zinc-700 leading-relaxed">
            {counter.argument}
          </p>
          <div className="mt-1 rounded-lg bg-zinc-50 border border-zinc-100 p-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-1">
              Evidence
            </p>
            <p className="text-sm text-zinc-700 leading-relaxed">
              {counter.evidence}
            </p>
          </div>
          <div className="mt-auto pt-3">
            <Button variant="accent" className="w-full" onClick={onPick}>
              Rebut this argument →
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
