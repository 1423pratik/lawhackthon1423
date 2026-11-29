import { NextResponse } from "next/server";
import { guardGet, guardPost, matterBodySchema } from "@lib/api-guard";
import {
  deleteWorkspaceMatter,
  readWorkspaceMatters,
  upsertWorkspaceMatter,
} from "@lib/matter-store";
import { normalizeMatter } from "@lib/matters";
import type { AnswerOption, ChatMessage, ContractType, MatterEvent, RedFlag, RequirementMapping } from "@lib/types";
import { z } from "zod";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const guarded = guardGet(request);
    if ("error" in guarded) return guarded.error;
    const matters = await readWorkspaceMatters(guarded.workspaceId);
    return NextResponse.json({ matters });
  } catch (error) {
    console.error("GET /api/matters failed:", error);
    return NextResponse.json({ matters: [], error: "Matters read failed" }, { status: 200 });
  }
}

export async function POST(request: Request) {
  try {
    const guarded = await guardPost(request, matterBodySchema);
    if ("error" in guarded) return guarded.error;
    const record = normalizeMatter({
      ...guarded.data,
      workspaceId: guarded.workspaceId,
      contractType: (guarded.data.contractType as ContractType) ?? "Indian Mutual NDA",
      messages: (guarded.data.messages as ChatMessage[] | undefined) ?? [],
      mapping: (guarded.data.mapping as RequirementMapping[] | undefined) ?? [],
      redFlags: (guarded.data.redFlags as RedFlag[] | undefined) ?? [],
      events: (guarded.data.events as MatterEvent[] | undefined) ?? [],
      options: (guarded.data.options as AnswerOption[] | undefined) ?? [],
    });
    const matters = await upsertWorkspaceMatter(guarded.workspaceId, record);
    return NextResponse.json({ matters });
  } catch (error) {
    console.error("POST /api/matters failed:", error);
    return NextResponse.json({ error: "Matters write failed" }, { status: 200 });
  }
}

export async function DELETE(request: Request) {
  try {
    const guarded = guardGet(request);
    if ("error" in guarded) return guarded.error;
    const url = new URL(request.url);
    const id = z.string().min(1).max(80).parse(url.searchParams.get("id") ?? "");
    const matters = await deleteWorkspaceMatter(guarded.workspaceId, id);
    return NextResponse.json({ matters });
  } catch (error) {
    console.error("DELETE /api/matters failed:", error);
    return NextResponse.json({ error: "Matters delete failed" }, { status: 400 });
  }
}
