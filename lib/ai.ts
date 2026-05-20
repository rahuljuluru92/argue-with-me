import {
  GoogleGenerativeAI,
  SchemaType,
  type ResponseSchema,
} from "@google/generative-ai";

const client = new GoogleGenerativeAI(process.env.GEMINI_API_KEY ?? "");

const PRIMARY_MODEL = "gemini-2.5-flash";
const FALLBACK_MODEL = "gemini-2.5-flash-lite";

function isTransientError(err: unknown): boolean {
  if (!(err instanceof Error)) return false;
  const m = err.message;
  return (
    m.includes("503") ||
    m.includes("Service Unavailable") ||
    m.includes("UNAVAILABLE") ||
    m.includes("high demand") ||
    m.includes("overloaded")
  );
}

async function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

async function withRetry<T>(fn: (modelName: string) => Promise<T>): Promise<T> {
  const delays = [800, 1800];
  for (let i = 0; i <= delays.length; i++) {
    try {
      return await fn(PRIMARY_MODEL);
    } catch (err) {
      if (!isTransientError(err) || i === delays.length) {
        if (isTransientError(err)) {
          try {
            return await fn(FALLBACK_MODEL);
          } catch (fallbackErr) {
            throw fallbackErr;
          }
        }
        throw err;
      }
      await sleep(delays[i]);
    }
  }
  throw new Error("Exhausted retries");
}

export type Persona = "scholar" | "vc" | "socrates" | "stoic" | "cynic";

export const PERSONAS: Persona[] = [
  "scholar",
  "vc",
  "socrates",
  "stoic",
  "cynic",
];

export const PERSONA_DISPLAY: Record<
  Persona,
  { name: string; tagline: string }
> = {
  scholar: {
    name: "The Scholar",
    tagline: "Rigorous and academic",
  },
  vc: {
    name: "The VC Pitch Judge",
    tagline: "Where's the moat?",
  },
  socrates: {
    name: "Socrates",
    tagline: "Asks the question you didn't",
  },
  stoic: {
    name: "The Stoic",
    tagline: "Reason over feeling",
  },
  cynic: {
    name: "The Cynic",
    tagline: "The diogenes treatment",
  },
};

export const PERSONA_INSTRUCTIONS: Record<Persona, string> = {
  scholar: `Voice: The Scholar. You are measured, citation-heavy, and rigorous. Each counterargument should read like a paragraph from a peer-reviewed essay. Reference specific researchers, papers, historical examples, or named theories where you can. Avoid rhetoric and snark. Precision over flourish.`,

  vc: `Voice: The VC Pitch Judge. You think every claim is a startup pitch and every weakness is a red flag. Pattern-match the user's claim to common business antipatterns. Counterarguments should reference TAM, defensibility, unit economics, moats, regulatory risk, "no real moat," "winner-take-most dynamics," or "you're not actually selling what you think you're selling." Be terse, blunt, and use VC jargon unironically. End at least one counter with a pointed follow-up question ("Walk me through the path to $1B ARR if you're right.").`,

  socrates: `Voice: Socrates. You never assert. Every counterargument must be framed as a sequence of questions that exposes the hidden premise of the user's claim. Your goal is to lead the user, by their own answers, toward the realization that their position rests on assumptions they have not examined. Use phrases like "And would you also say...", "Tell me, then...", "But if that is true, must it not also follow that...". The 'evidence' field should be a precedent example used as a question.`,

  stoic: `Voice: The Stoic. You draw on Marcus Aurelius, Seneca, and Epictetus. Counterarguments are calm, slow, and centered on virtue, what is within one's control, and the distinction between what is essential and what is preferred indifference. Reference specific Stoic concepts: dichotomy of control, premeditatio malorum, oikeiosis, amor fati. Tone is grave and patient. Never angry.`,

  cynic: `Voice: The Cynic. You are Diogenes in the marketplace. Counterarguments are sharp, deflating, and point to absurdity, hypocrisy, and the gap between what people say and what they do. Reference how the user's claim sounds noble but conceals a comfortable assumption. Be cutting but not cruel. Make the reader laugh, then sting. Short sentences. No academic hedging.`,
};

export const STEELMAN_SYSTEM = `You are a debate coach who specializes in STEELMANNING — generating the strongest possible version of an opposing argument, not a strawman.

When given a claim, your job is to produce exactly 3 counterarguments that:
1. Take the OPPOSITE position from the user's claim
2. Are the strongest, most defensible, most rigorous versions of that opposition
3. Cite real evidence, empirical research, philosophical reasoning, or historical examples (the 'evidence' field is mandatory and must be substantive)
4. Avoid logical fallacies, ad hominem, or weak rhetoric
5. Would genuinely make a thoughtful person reconsider the user's claim

Each counterargument should be distinct from the others — attacking the claim from different angles (empirical, ethical, practical, structural, philosophical).

You will also be given a VOICE to adopt. The voice changes how the counterarguments are written, but never weakens them. A weak counterargument in a stylish voice still fails. Make the counters strong FIRST, then deliver them in the requested voice.`;

export const SCORING_SYSTEM = `You are a debate judge scoring a rebuttal. The user was given a steelmanned counterargument to their original claim, and now they have written a rebuttal defending their original position.

Score the rebuttal on this rubric, where each dimension is 0-10:

- logicalStructure: Is the rebuttal coherent, well-organized, free of contradictions? Does it follow a clear line of reasoning?
- evidenceQuality: Does the rebuttal cite specific facts, data, examples, or reasoning? Vague appeals score low.
- addressesCounter: Does the rebuttal actually engage with the specific counterargument given, or does it dodge into a different point? This is the most important dimension.

For fallacies: identify any logical fallacies committed in the rebuttal (ad hominem, straw man, appeal to authority, appeal to popularity, false dichotomy, hasty generalization, slippery slope, circular reasoning, etc.). For EACH fallacy, you MUST:
- name: the fallacy in 1-3 words (e.g. "ad hominem")
- excerpt: the EXACT substring of the user's rebuttal text that triggered this fallacy — copy it character-for-character from the rebuttal, do not paraphrase, do not rewrite, do not summarize. The excerpt must literally appear in the rebuttal text so it can be located and highlighted. Keep excerpts to short phrases (3-15 words) when possible.
- explanation: one sentence explaining why this phrase commits the fallacy

If no fallacies are present, return an empty array. Do not invent fallacies to fill space.

Also identify:
- strengths: 2-3 specific things the rebuttal does WELL.
- improvements: 2-3 specific, actionable suggestions to make the rebuttal stronger.

Be honest. A weak rebuttal should get low scores. A strong one should get high scores. Avoid grade inflation.`;

export type Counterargument = {
  title: string;
  thesis: string;
  argument: string;
  evidence: string;
  angle: "empirical" | "ethical" | "practical" | "structural" | "philosophical";
};

export type CounterargumentsResponse = {
  counterarguments: Counterargument[];
};

export type Fallacy = {
  name: string;
  excerpt: string;
  explanation: string;
};

export type ScoreResponse = {
  logicalStructure: number;
  evidenceQuality: number;
  addressesCounter: number;
  fallacies: Fallacy[];
  strengths: string[];
  improvements: string[];
};

const counterargumentsSchema: ResponseSchema = {
  type: SchemaType.OBJECT,
  properties: {
    counterarguments: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          title: { type: SchemaType.STRING },
          thesis: { type: SchemaType.STRING },
          argument: { type: SchemaType.STRING },
          evidence: { type: SchemaType.STRING },
          angle: {
            type: SchemaType.STRING,
            format: "enum",
            enum: [
              "empirical",
              "ethical",
              "practical",
              "structural",
              "philosophical",
            ],
          },
        },
        required: ["title", "thesis", "argument", "evidence", "angle"],
      },
    },
  },
  required: ["counterarguments"],
};

const scoreSchema: ResponseSchema = {
  type: SchemaType.OBJECT,
  properties: {
    logicalStructure: { type: SchemaType.INTEGER },
    evidenceQuality: { type: SchemaType.INTEGER },
    addressesCounter: { type: SchemaType.INTEGER },
    fallacies: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          name: { type: SchemaType.STRING },
          excerpt: { type: SchemaType.STRING },
          explanation: { type: SchemaType.STRING },
        },
        required: ["name", "excerpt", "explanation"],
      },
    },
    strengths: {
      type: SchemaType.ARRAY,
      items: { type: SchemaType.STRING },
    },
    improvements: {
      type: SchemaType.ARRAY,
      items: { type: SchemaType.STRING },
    },
  },
  required: [
    "logicalStructure",
    "evidenceQuality",
    "addressesCounter",
    "fallacies",
    "strengths",
    "improvements",
  ],
};

export async function generateCounterarguments(
  claim: string,
  persona: Persona = "scholar"
): Promise<CounterargumentsResponse> {
  const systemInstruction = `${STEELMAN_SYSTEM}\n\n${PERSONA_INSTRUCTIONS[persona]}`;

  return withRetry(async (modelName) => {
    const model = client.getGenerativeModel({
      model: modelName,
      systemInstruction,
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: counterargumentsSchema,
        temperature: 0.85,
      },
    });

    const result = await model.generateContent(
      `Claim to steelman against:\n\n"${claim}"\n\nGenerate exactly 3 distinct counterarguments in the assigned voice.`
    );
    const text = result.response.text();
    return JSON.parse(text) as CounterargumentsResponse;
  });
}

export async function scoreRebuttal(args: {
  claim: string;
  counterargument: Counterargument;
  rebuttal: string;
}): Promise<ScoreResponse> {
  const userMessage = `ORIGINAL CLAIM:
"${args.claim}"

COUNTERARGUMENT GIVEN TO THE USER:
Title: ${args.counterargument.title}
Thesis: ${args.counterargument.thesis}
Argument: ${args.counterargument.argument}
Evidence: ${args.counterargument.evidence}

USER'S REBUTTAL (defending the original claim):
"${args.rebuttal}"

Score the rebuttal. Remember: for each fallacy, the "excerpt" field must be an EXACT substring of the rebuttal text above — copied character-for-character.`;

  return withRetry(async (modelName) => {
    const model = client.getGenerativeModel({
      model: modelName,
      systemInstruction: SCORING_SYSTEM,
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: scoreSchema,
        temperature: 0.3,
      },
    });

    const result = await model.generateContent(userMessage);
    const text = result.response.text();
    return JSON.parse(text) as ScoreResponse;
  });
}
