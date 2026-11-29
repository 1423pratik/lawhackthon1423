import { NextResponse } from "next/server";
import { guardPost, reviewBodySchema } from "@lib/api-guard";
import { completeChat, parseJsonPayload } from "@lib/groq";
import { REVIEW_PROMPT } from "@lib/prompts";
import { mergeFlags, reviewContract } from "@lib/review";
import type { RedFlag, ReviewResponse } from "@lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const guarded = await guardPost(request, reviewBodySchema);
    if ("error" in guarded) return guarded.error;

    const body = guarded.data;
    const contractText = body.contractText ?? "";
    const mapping = (body.mapping ?? []).map((row, index) => ({
      ...row,
      id: row.id ?? `map-${index}`,
    }));
    let redFlags = reviewContract(contractText, mapping);

    if (body.askModel === true) {
      const modelText = await completeChat({
        system: REVIEW_PROMPT,
        json: true,
        maxTokens: 700,
        user: JSON.stringify({
          contractType: body.contractType ?? "Indian Mutual NDA",
          flagsHint: redFlags.map((flag) => flag.ruleId),
        }),
      });
      const parsed = parseJsonPayload<{ flags?: RedFlag[] } | RedFlag[]>(modelText);
      let modelFlags: RedFlag[] = [];
      if (Array.isArray(parsed)) modelFlags = parsed;
      else if (parsed && Array.isArray(parsed.flags)) modelFlags = parsed.flags;
      modelFlags = modelFlags.filter((flag) => flag.riskLevel === "HIGH" || flag.riskLevel === "MEDIUM");
      redFlags = mergeFlags(redFlags, modelFlags);
    }

    const response: ReviewResponse = { redFlags };
    return NextResponse.json(response);
  } catch (error) {
    console.error("POST /api/review failed:", error);
    return NextResponse.json(
      { redFlags: [], error: "Review endpoint failed" } satisfies ReviewResponse,
      { status: 200 },
    );
  }
}
