"use client";

import { motion } from "framer-motion";
import type { ScoreResponse } from "@/lib/ai";
import { HighlightedRebuttal } from "@/components/HighlightedRebuttal";

type Props = {
  score: ScoreResponse;
  rebuttal: string;
};

const dimensions: {
  key: keyof Pick<
    ScoreResponse,
    "addressesCounter" | "logicalStructure" | "evidenceQuality"
  >;
  label: string;
  description: string;
}[] = [
  {
    key: "addressesCounter",
    label: "Addresses the counter",
    description: "Did you engage with the actual argument, not dodge it?",
  },
  {
    key: "logicalStructure",
    label: "Logical structure",
    description: "Coherent, organized, free of contradictions.",
  },
  {
    key: "evidenceQuality",
    label: "Evidence quality",
    description: "Specific facts, data, examples — not vague appeals.",
  },
];

function scoreColor(score: number): string {
  if (score >= 8) return "bg-emerald-500";
  if (score >= 5) return "bg-amber-500";
  return "bg-rose-500";
}

function scoreLabel(score: number): string {
  if (score >= 9) return "Excellent";
  if (score >= 7) return "Strong";
  if (score >= 5) return "Adequate";
  if (score >= 3) return "Weak";
  return "Very weak";
}

export function ScoreBreakdown({ score, rebuttal }: Props) {
  const overall =
    Math.round(
      (score.addressesCounter +
        score.logicalStructure +
        score.evidenceQuality) /
        0.3
    ) / 10;

  return (
    <div className="flex flex-col gap-8">
      <motion.div
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="flex items-baseline gap-3"
      >
        <div className="text-6xl font-semibold tracking-tight text-zinc-900 tabular-nums">
          {overall.toFixed(1)}
        </div>
        <div className="text-zinc-500">
          <div className="text-sm uppercase tracking-wider font-medium">
            Overall
          </div>
          <div className="text-lg text-zinc-900 font-medium">
            {scoreLabel(overall)}
          </div>
        </div>
      </motion.div>

      {score.fallacies.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.4 }}
        >
          <HighlightedRebuttal text={rebuttal} fallacies={score.fallacies} />
        </motion.div>
      )}

      <div className="flex flex-col gap-5">
        {dimensions.map((dim, i) => {
          const value = score[dim.key];
          return (
            <motion.div
              key={dim.key}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 + i * 0.1, duration: 0.4 }}
              className="flex flex-col gap-1.5"
            >
              <div className="flex items-baseline justify-between gap-3">
                <div className="text-sm font-medium text-zinc-900">
                  {dim.label}
                </div>
                <div className="text-sm font-semibold text-zinc-900 tabular-nums">
                  {value}/10
                </div>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-100">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${value * 10}%` }}
                  transition={{
                    delay: 0.5 + i * 0.1,
                    duration: 0.7,
                    ease: "easeOut",
                  }}
                  className={`h-full rounded-full ${scoreColor(value)}`}
                />
              </div>
              <div className="text-xs text-zinc-500">{dim.description}</div>
            </motion.div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {score.strengths.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9, duration: 0.4 }}
            className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-5"
          >
            <div className="text-sm font-semibold uppercase tracking-wider text-emerald-700 mb-2">
              Strengths
            </div>
            <ul className="flex flex-col gap-2 text-sm text-zinc-800">
              {score.strengths.map((s, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-emerald-600 mt-0.5">✓</span>
                  <span className="leading-relaxed">{s}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        )}

        {score.improvements.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.0, duration: 0.4 }}
            className="rounded-xl border border-amber-100 bg-amber-50/50 p-5"
          >
            <div className="text-sm font-semibold uppercase tracking-wider text-amber-700 mb-2">
              How to improve
            </div>
            <ul className="flex flex-col gap-2 text-sm text-zinc-800">
              {score.improvements.map((s, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-amber-600 mt-0.5">→</span>
                  <span className="leading-relaxed">{s}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </div>
    </div>
  );
}
