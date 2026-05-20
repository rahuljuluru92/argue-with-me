import { NextRequest, NextResponse } from "next/server";
import { scoreRebuttal, type Counterargument } from "@/lib/ai";

export const runtime = "nodejs";
export const maxDuration = 60;

type ScoreRequestBody = {
  claim?: string;
  counterargument?: Counterargument;
  rebuttal?: string;
};

export async function POST(req: NextRequest) {
  if (!process.env.GEMINI_API_KEY) {
    return NextResponse.json(
      { error: "GEMINI_API_KEY is not configured on the server." },
      { status: 500 }
    );
  }

  let body: ScoreRequestBody;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const claim = String(body.claim ?? "").trim();
  const rebuttal = String(body.rebuttal ?? "").trim();
  const counter = body.counterargument;

  if (!claim || !rebuttal || !counter) {
    return NextResponse.json(
      { error: "Missing claim, rebuttal, or counterargument." },
      { status: 400 }
    );
  }

  if (rebuttal.length < 20) {
    return NextResponse.json(
      { error: "Rebuttal too short. Write at least 20 characters." },
      { status: 400 }
    );
  }

  if (rebuttal.length > 2000) {
    return NextResponse.json(
      { error: "Rebuttal too long. Keep it under 2000 characters." },
      { status: 400 }
    );
  }

  try {
    const parsed = await scoreRebuttal({
      claim,
      counterargument: counter,
      rebuttal,
    });

    return NextResponse.json(parsed);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json(
      { error: `Failed to score rebuttal: ${message}` },
      { status: 500 }
    );
  }
}
