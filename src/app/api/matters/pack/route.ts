import { NextResponse } from "next/server";
import { guardGet, guardPost, matterPackSchema } from "@lib/api-guard";
import { readWorkspaceMatters, writeWorkspaceMatters } from "@lib/matter-store";
import { normalizeMatter } from "@lib/matters";
import type { AnswerOption, ChatMessage, ContractType, MatterEvent, RedFlag, RequirementMapping } from "@lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const guarded = guardGet(request);
    if ("error" in guarded) return guarded.error;
    const matters = await readWorkspaceMatters(guarded.workspaceId);
    return NextResponse.json({
      version: 1,
      workspaceId: guarded.workspaceId,
      exportedAt: new Date().toISOString(),
      matters,
    });
  } catch (error) {
    console.error("GET /api/matters/pack failed:", error);
    return NextResponse.json({ error: "Pack export failed" }, { status: 200 });
  }
}

export async function POST(request: Request) {
  try {
    const guarded = await guardPost(request, matterPackSchema);
    if ("error" in guarded) return guarded.error;
    const incoming = guarded.data.matters.map((item) =>
      normalizeMatter({
        ...item,
        workspaceId: guarded.workspaceId,
        contractType: (item.contractType as ContractType) ?? "Indian Mutual NDA",
        messages: (item.messages as ChatMessage[] | undefined) ?? [],
        mapping: (item.mapping as RequirementMapping[] | undefined) ?? [],
        redFlags: (item.redFlags as RedFlag[] | undefined) ?? [],
        events: (item.events as MatterEvent[] | undefined) ?? [],
        options: (item.options as AnswerOption[] | undefined) ?? [],
      }),
    );
    await writeWorkspaceMatters(guarded.workspaceId, incoming);
    return NextResponse.json({ matters: incoming });
  } catch (error) {
    console.error("POST /api/matters/pack failed:", error);
    return NextResponse.json({ error: "Pack import failed" }, { status: 200 });
  }
}
