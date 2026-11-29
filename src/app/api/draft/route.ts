import { NextResponse } from "next/server";
import { draftBodySchema, guardPost } from "@lib/api-guard";
import { assembleDraft } from "@lib/draft-core";
import type { DraftResponse } from "@lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function emptyMappingResponse(chatMessage: string, extra?: Partial<DraftResponse>): DraftResponse {
  return {
    chatMessage,
    contractDraft: null,
    mapping: [],
    requirementMapping: [],
    ...extra,
  };
}

export async function POST(request: Request) {
  try {
    const guarded = await guardPost(request, draftBodySchema);
    if ("error" in guarded) return guarded.error;

    const body = guarded.data;
    const messages = Array.isArray(body.messages) ? body.messages : [];
    const assembled = assembleDraft(messages, body.contractType, body.userInputs);

    if (assembled.status === "clarify") {
      const chatMessage = assembled.intake.question || "What else do the parties need in this Indian template?";
      return NextResponse.json(
        emptyMappingResponse(chatMessage, {
          askedField: assembled.intake.askedField,
          why: assembled.intake.why,
          options: assembled.intake.options,
          matterTitle: assembled.intake.matterTitle,
          extracted: assembled.intake.extracted,
          confirming: assembled.intake.confirming,
        }),
      );
    }

    if (assembled.leftover.length) {
      const slot = assembled.leftover[0];
      return NextResponse.json(
        emptyMappingResponse(
          `A template slot is still empty (${slot}). Tell me the value — I will not send the draft to a model to invent it.`,
          {
            askedField: slot,
            why: "Leftover placeholders are filled from intake, not from a model.",
            extracted: assembled.values,
            matterTitle: assembled.intake.matterTitle,
          },
        ),
      );
    }

    const contractDraft = assembled.injected;

    const response: DraftResponse = {
      chatMessage:
        "Draft assembled from the approved Indian template. Every clause is linked on the right. I found nothing invented — review GST, seat and jurisdiction, then approve. I will not sign or send.",
      contractDraft,
      mapping: assembled.mapping,
      requirementMapping: assembled.mapping,
      matterTitle: assembled.intake.matterTitle,
      extracted: assembled.values,
      options: [],
      templateId: assembled.template.id,
      templateVersion: assembled.template.version,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error("POST /api/draft failed:", error);
    return NextResponse.json(
      emptyMappingResponse(
        "I could not complete drafting just now. Retry with the party names and an Indian city (for example, Bengaluru).",
        { error: "Draft endpoint failed" },
      ),
      { status: 200 },
    );
  }
}
