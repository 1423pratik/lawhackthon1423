import { NextResponse } from "next/server";
import { guardPost, mappingBodySchema } from "@lib/api-guard";
import { normalizeContractType } from "@lib/intake";
import { matchInputsToClauses } from "@lib/mapping";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const guarded = await guardPost(request, mappingBodySchema);
    if ("error" in guarded) return guarded.error;

    const body = guarded.data;
    const contractDraft = body.contractDraft ?? "";
    const userInputs = body.userInputs ?? {};
    const contractType = normalizeContractType(body.contractType);

    if (!contractDraft) {
      return NextResponse.json({ mapping: [], requirementMapping: [] });
    }

    const requirementMapping = matchInputsToClauses(contractDraft, userInputs, contractType);
    return NextResponse.json({ mapping: requirementMapping, requirementMapping });
  } catch (error) {
    console.error("POST /api/mapping failed:", error);
    return NextResponse.json({ mapping: [], requirementMapping: [], error: "Mapping endpoint failed" }, { status: 200 });
  }
}
