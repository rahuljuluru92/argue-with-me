# Argue With Me

> Train against the **strongest** version of the other side, not the weakest.

A debate-prep tool that steelmans the opposition to a claim you hold, lets you write a rebuttal, then scores how well you actually engaged.

Built for **AlgoFest 2026** — Open Innovation track.

---

## The problem

Most people lose arguments because they're rebutting a strawman. Their opponent's actual position is usually stronger than the cartoon version they're arguing against. The result: bad debates, polarized takes, no minds changed — including their own.

## The insight

**Steelmanning** — the practice of constructing the strongest possible version of an opposing argument before responding to it — is the cure. But people don't do it because (a) it's hard, (b) they're motivated to avoid it, and (c) no tool helps them.

So we built one.

## How it works

```
Claim ──▶ Claude steelmans 3 distinct counterarguments ──▶ User picks one
                                                              │
                                                              ▼
                                              User writes rebuttal
                                                              │
                                                              ▼
                          Claude scores rebuttal on rubric ◀──┘
                          (addresses-counter · structure · evidence
                           + fallacies + strengths + improvements)
```

### The scoring rubric (the "algorithmic" angle)

Every rebuttal is scored on three dimensions, 0–10:

| Dimension | What it measures |
|---|---|
| **Addresses the counter** | Did you engage with the actual argument, or dodge into something easier? (Most important) |
| **Logical structure** | Coherent, organized, free of contradictions |
| **Evidence quality** | Specific facts, data, examples — not vague appeals |

Plus: logical fallacies detected, specific strengths identified, actionable suggestions for improvement.

## Stack

- **Next.js 16** (App Router) + TypeScript + React 19
- **Tailwind CSS v4** + custom shadcn/ui primitives
- **Framer Motion** for the staged reveal animations
- **Google Gemini 2.5 Flash** via `@google/generative-ai`
  - Native structured JSON output (`responseMimeType` + `responseSchema`)
  - Different temperatures for generation (0.8) vs. judging (0.3)
- Deployed on **Vercel**

## Run locally

```bash
cp .env.example .env.local
# add your GEMINI_API_KEY

npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Get a free Gemini API key in 60 seconds at [aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey) — no credit card required, generous free tier.

## Project layout

```
app/
  page.tsx                       # main state machine (claim → counters → rebuttal → score)
  layout.tsx                     # Inter + Fraunces fonts, metadata
  globals.css                    # Tailwind v4 theme
  api/
    counterarguments/route.ts    # POST: claim → 3 steelmanned counters
    score/route.ts               # POST: rebuttal → rubric score + feedback
lib/
  ai.ts                          # Gemini client + system prompts + structured schemas + types
  utils.ts                       # cn() helper
components/
  CounterargumentCard.tsx        # one of three counter cards
  ScoreBreakdown.tsx             # animated rubric reveal
  ui/                            # button, card, textarea
```

## What we deliberately didn't build (and why)

- **Auth / accounts** — pure friction for a 2-day build; the demo doesn't need persisted users
- **Database** — single-session app; the only "state" worth keeping is the current debate
- **Practice modes** (Hitchens / academic / casual) — would have been a 30-min addition but cut to focus on polish over surface area
- **Dark mode toggle** — one well-designed theme > two half-designed themes
- **Debate history** — same reasoning; the score IS the takeaway

## Credits

Built solo in 2 days with Claude Code. Designed, engineered, and pitched by a single hacker.
