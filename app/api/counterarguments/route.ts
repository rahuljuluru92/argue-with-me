import { NextRequest, NextResponse } from "next/server";
import { generateCounterarguments, PERSONAS, type Persona } from "@/lib/ai";

export const runtime = "nodejs";
export const maxDuration = 60;

function isPersona(v: unknown): v is Persona {
  return typeof v === "string" && (PERSONAS as string[]).includes(v);
}

export async function POST(req: NextRequest) {
  if (!process.env.GEMINI_API_KEY) {
    return NextResponse.json(
      { error: "GEMINI_API_KEY is not configured on the server." },
      { status: 500 }
    );
  }

  let claim: string;
  let persona: Persona = "scholar";
  try {
    const body = await req.json();
    claim = String(body.claim ?? "").trim();
    if (isPersona(body.persona)) {
      persona = body.persona;
    }
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!claim || claim.length < 8) {
    return NextResponse.json(
      { error: "Please enter a claim of at least 8 characters." },
      { status: 400 }
    );
  }

  if (claim.length > 600) {
    return NextResponse.json(
      { error: "Claim is too long. Please keep it under 600 characters." },
      { status: 400 }
    );
  }

  try {
    const parsed = await generateCounterarguments(claim, persona);

    if (
      !parsed.counterarguments ||
      !Array.isArray(parsed.counterarguments) ||
      parsed.counterarguments.length === 0
    ) {
      return NextResponse.json(
        { error: "Model returned malformed counterarguments." },
        { status: 502 }
      );
    }

    return NextResponse.json(parsed);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json(
      { error: `Failed to generate counterarguments: ${message}` },
      { status: 500 }
    );
  }
}
