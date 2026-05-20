"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { CounterargumentCard } from "@/components/CounterargumentCard";
import { ScoreBreakdown } from "@/components/ScoreBreakdown";
import { PersonaPicker } from "@/components/PersonaPicker";
import {
  PERSONA_DISPLAY,
  type Counterargument,
  type CounterargumentsResponse,
  type Persona,
  type ScoreResponse,
} from "@/lib/ai";

type Step = "claim" | "counters" | "rebuttal" | "score";

const EXAMPLE_CLAIMS = [
  "Social media has been net-negative for society.",
  "Remote work is more productive than working in an office.",
  "Universal basic income would reduce poverty without harming the economy.",
  "AI will create more jobs than it destroys over the next 20 years.",
];

function LoadingDots() {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="loading-dot inline-block h-2 w-2 rounded-full bg-zinc-500" />
      <span
        className="loading-dot inline-block h-2 w-2 rounded-full bg-zinc-500"
        style={{ animationDelay: "0.16s" }}
      />
      <span
        className="loading-dot inline-block h-2 w-2 rounded-full bg-zinc-500"
        style={{ animationDelay: "0.32s" }}
      />
    </span>
  );
}

export default function Home() {
  const [step, setStep] = useState<Step>("claim");
  const [claim, setClaim] = useState("");
  const [persona, setPersona] = useState<Persona>("scholar");
  const [counters, setCounters] = useState<Counterargument[]>([]);
  const [selected, setSelected] = useState<Counterargument | null>(null);
  const [rebuttal, setRebuttal] = useState("");
  const [submittedRebuttal, setSubmittedRebuttal] = useState("");
  const [scoreResult, setScoreResult] = useState<ScoreResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmitClaim() {
    if (!claim.trim() || claim.trim().length < 8) {
      setError("Write a claim of at least 8 characters.");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/counterarguments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ claim: claim.trim(), persona }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong.");
        return;
      }
      const parsed = data as CounterargumentsResponse;
      setCounters(parsed.counterarguments);
      setStep("counters");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to reach the server."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmitRebuttal() {
    if (!selected) return;
    if (rebuttal.trim().length < 20) {
      setError("Write at least 20 characters of rebuttal.");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/score", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          claim,
          counterargument: selected,
          rebuttal: rebuttal.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong.");
        return;
      }
      setScoreResult(data as ScoreResponse);
      setSubmittedRebuttal(rebuttal.trim());
      setStep("score");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to reach the server."
      );
    } finally {
      setLoading(false);
    }
  }

  function resetAll() {
    setStep("claim");
    setClaim("");
    setCounters([]);
    setSelected(null);
    setRebuttal("");
    setSubmittedRebuttal("");
    setScoreResult(null);
    setError(null);
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-zinc-200/70 bg-white/60 backdrop-blur sticky top-0 z-10">
        <div className="mx-auto max-w-6xl px-6 py-4 flex items-center justify-between">
          <button
            onClick={resetAll}
            className="flex items-center gap-2 text-zinc-900 font-semibold tracking-tight hover:opacity-70 transition"
          >
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-orange-600" />
            Argue With Me
          </button>
          <div className="text-xs text-zinc-500 hidden sm:block">
            Steelman · Rebut · Score
          </div>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-6xl px-6 py-10 sm:py-16">
        <AnimatePresence mode="wait">
          {step === "claim" && (
            <motion.section
              key="claim"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35 }}
              className="max-w-3xl mx-auto flex flex-col gap-8"
            >
              <div className="flex flex-col gap-4">
                <p className="text-sm uppercase tracking-[0.18em] text-orange-600 font-semibold">
                  Debate prep, for thinking people
                </p>
                <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl text-zinc-900 leading-[1.05] tracking-tight">
                  Argue against the <em>strongest</em> version of the other
                  side.
                </h1>
                <p className="text-lg text-zinc-600 leading-relaxed max-w-2xl">
                  Most people lose arguments because they rebut a strawman.
                  Type a claim you hold. We&apos;ll steelman the opposition,
                  you rebut, and we score how well you actually engaged.
                </p>
              </div>

              <PersonaPicker value={persona} onChange={setPersona} />

              <div className="flex flex-col gap-3">
                <label className="text-sm font-medium text-zinc-900">
                  Your claim
                </label>
                <Textarea
                  rows={4}
                  placeholder="e.g. Social media has been net-negative for society."
                  value={claim}
                  onChange={(e) => setClaim(e.target.value)}
                  maxLength={600}
                  className="text-base"
                />
                <div className="flex flex-wrap gap-2">
                  <span className="text-xs text-zinc-500 mr-1 self-center">
                    Try:
                  </span>
                  {EXAMPLE_CLAIMS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setClaim(c)}
                      className="text-xs text-zinc-600 hover:text-zinc-900 underline-offset-4 hover:underline transition"
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              {error && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                  {error}
                </div>
              )}

              <div className="flex items-center gap-3">
                <Button
                  size="lg"
                  variant="accent"
                  onClick={handleSubmitClaim}
                  disabled={loading || claim.trim().length < 8}
                >
                  {loading ? (
                    <>
                      Steelmanning the opposition <LoadingDots />
                    </>
                  ) : (
                    <>Generate strongest counters →</>
                  )}
                </Button>
                <span className="text-xs text-zinc-500">
                  ~10s · powered by Claude
                </span>
              </div>
            </motion.section>
          )}

          {step === "counters" && (
            <motion.section
              key="counters"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35 }}
              className="flex flex-col gap-8"
            >
              <div className="flex flex-col gap-2">
                <button
                  onClick={resetAll}
                  className="text-sm text-zinc-500 hover:text-zinc-900 transition self-start"
                >
                  ← Change claim
                </button>
                <p className="text-sm uppercase tracking-[0.18em] text-orange-600 font-semibold">
                  Your claim · arguing against {PERSONA_DISPLAY[persona].name}
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl text-zinc-900 leading-tight">
                  &ldquo;{claim}&rdquo;
                </h2>
                <p className="text-zinc-600 mt-2">
                  Here are the three strongest objections. Pick the one
                  you&apos;d most struggle to answer — that&apos;s the one
                  worth practicing against.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {counters.map((c, i) => (
                  <CounterargumentCard
                    key={i}
                    counter={c}
                    index={i}
                    onPick={() => {
                      setSelected(c);
                      setStep("rebuttal");
                    }}
                  />
                ))}
              </div>
            </motion.section>
          )}

          {step === "rebuttal" && selected && (
            <motion.section
              key="rebuttal"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35 }}
              className="max-w-3xl mx-auto flex flex-col gap-8"
            >
              <div className="flex flex-col gap-2">
                <button
                  onClick={() => {
                    setSelected(null);
                    setRebuttal("");
                    setError(null);
                    setStep("counters");
                  }}
                  className="text-sm text-zinc-500 hover:text-zinc-900 transition self-start"
                >
                  ← Pick a different counter
                </button>
                <p className="text-sm uppercase tracking-[0.18em] text-orange-600 font-semibold">
                  The counterargument
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl text-zinc-900 leading-tight">
                  {selected.title}
                </h2>
              </div>

              <div className="rounded-2xl border border-zinc-200 bg-white p-6 flex flex-col gap-3">
                <p className="text-base font-medium italic text-zinc-900 leading-relaxed">
                  “{selected.thesis}”
                </p>
                <p className="text-zinc-700 leading-relaxed">
                  {selected.argument}
                </p>
                <div className="mt-1 rounded-lg bg-zinc-50 border border-zinc-100 p-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-1">
                    Evidence
                  </p>
                  <p className="text-sm text-zinc-700 leading-relaxed">
                    {selected.evidence}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <label className="text-sm font-medium text-zinc-900">
                  Your rebuttal
                </label>
                <Textarea
                  rows={6}
                  placeholder="Defend your original claim against this counter. Be specific. Cite something. Address the actual argument, not a softer version of it."
                  value={rebuttal}
                  onChange={(e) => setRebuttal(e.target.value)}
                  maxLength={2000}
                />
                <div className="text-xs text-zinc-500 self-end">
                  {rebuttal.length} / 2000
                </div>
              </div>

              {error && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                  {error}
                </div>
              )}

              <div className="flex items-center gap-3">
                <Button
                  size="lg"
                  variant="accent"
                  onClick={handleSubmitRebuttal}
                  disabled={loading || rebuttal.trim().length < 20}
                >
                  {loading ? (
                    <>
                      Scoring your rebuttal <LoadingDots />
                    </>
                  ) : (
                    <>Score my rebuttal →</>
                  )}
                </Button>
              </div>
            </motion.section>
          )}

          {step === "score" && scoreResult && selected && (
            <motion.section
              key="score"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35 }}
              className="max-w-3xl mx-auto flex flex-col gap-10"
            >
              <div className="flex flex-col gap-2">
                <p className="text-sm uppercase tracking-[0.18em] text-orange-600 font-semibold">
                  Verdict
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl text-zinc-900 leading-tight">
                  Your rebuttal, scored.
                </h2>
              </div>

              <ScoreBreakdown
                score={scoreResult}
                rebuttal={submittedRebuttal}
              />

              <div className="flex flex-wrap gap-3 pt-4 border-t border-zinc-200">
                <Button
                  variant="default"
                  onClick={() => {
                    setRebuttal("");
                    setScoreResult(null);
                    setError(null);
                    setStep("rebuttal");
                  }}
                >
                  Rewrite this rebuttal
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setSelected(null);
                    setRebuttal("");
                    setScoreResult(null);
                    setError(null);
                    setStep("counters");
                  }}
                >
                  Try a different counter
                </Button>
                <Button variant="ghost" onClick={resetAll}>
                  Start over with a new claim
                </Button>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      <footer className="border-t border-zinc-200/70 mt-10">
        <div className="mx-auto max-w-6xl px-6 py-6 flex flex-wrap items-center justify-between gap-3 text-xs text-zinc-500">
          <div>
            Built for{" "}
            <a
              href="https://algofest.devpost.com"
              className="underline underline-offset-4 hover:text-zinc-900"
              target="_blank"
              rel="noreferrer"
            >
              AlgoFest 2026
            </a>{" "}
            · Open Innovation Track
          </div>
          <div>Argue better. Change minds. Change yours.</div>
        </div>
      </footer>
    </div>
  );
}
