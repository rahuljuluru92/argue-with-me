"use client";

import { useMemo } from "react";
import { findFallacyRange, mergeRanges } from "@/lib/match";
import type { Fallacy } from "@/lib/ai";

type Props = {
  text: string;
  fallacies: Fallacy[];
};

type Segment =
  | { type: "plain"; text: string }
  | { type: "fallacy"; text: string; fallacy: Fallacy };

export function HighlightedRebuttal({ text, fallacies }: Props) {
  const { segments, unmatched } = useMemo(() => {
    const matchedRanges: Array<{
      start: number;
      end: number;
      fallacy: Fallacy;
    }> = [];
    const unmatchedFallacies: Fallacy[] = [];

    for (const f of fallacies) {
      const range = findFallacyRange(text, f.excerpt);
      if (range) {
        matchedRanges.push({ ...range, fallacy: f });
      } else {
        unmatchedFallacies.push(f);
      }
    }

    matchedRanges.sort((a, b) => a.start - b.start);
    const merged = mergeRanges(matchedRanges);
    const rangeToFallacy = new Map<string, Fallacy>();
    for (const m of matchedRanges) {
      const key = `${m.start}:${m.end}`;
      if (!rangeToFallacy.has(key)) {
        rangeToFallacy.set(key, m.fallacy);
      }
    }

    const segs: Segment[] = [];
    let cursor = 0;
    for (const range of merged) {
      if (range.start > cursor) {
        segs.push({ type: "plain", text: text.slice(cursor, range.start) });
      }
      const overlapping = matchedRanges.find(
        (m) => m.start >= range.start && m.end <= range.end
      );
      segs.push({
        type: "fallacy",
        text: text.slice(range.start, range.end),
        fallacy: overlapping?.fallacy ?? matchedRanges[0].fallacy,
      });
      cursor = range.end;
    }
    if (cursor < text.length) {
      segs.push({ type: "plain", text: text.slice(cursor) });
    }

    return { segments: segs, unmatched: unmatchedFallacies };
  }, [text, fallacies]);

  if (fallacies.length === 0) return null;

  return (
    <div className="flex flex-col gap-3">
      <div className="text-sm font-semibold uppercase tracking-wider text-zinc-500">
        Your rebuttal, with fallacies caught
      </div>
      <div className="rounded-xl border border-zinc-200 bg-white p-5 text-zinc-800 leading-relaxed">
        {segments.length === 0 ? (
          <span>{text}</span>
        ) : (
          segments.map((s, i) =>
            s.type === "plain" ? (
              <span key={i}>{s.text}</span>
            ) : (
              <span
                key={i}
                title={`${s.fallacy.name}: ${s.fallacy.explanation}`}
                className="relative bg-rose-100 text-rose-900 rounded px-0.5 underline decoration-rose-400 decoration-wavy underline-offset-4 cursor-help"
              >
                {s.text}
              </span>
            )
          )
        )}
      </div>

      {unmatched.length > 0 && (
        <div className="flex flex-col gap-2">
          <div className="text-xs text-zinc-500 uppercase tracking-wider font-medium">
            Also noted (couldn&apos;t locate exact phrase)
          </div>
          <div className="flex flex-col gap-1.5">
            {unmatched.map((f, i) => (
              <div
                key={i}
                className="rounded-lg bg-rose-50 border border-rose-100 px-3 py-2 text-sm"
              >
                <div className="font-semibold text-rose-900 capitalize">
                  {f.name}
                </div>
                <div className="text-rose-800 italic mt-0.5">
                  &ldquo;{f.excerpt}&rdquo;
                </div>
                <div className="text-zinc-700 mt-0.5 text-xs">
                  {f.explanation}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
