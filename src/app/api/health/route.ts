import { NextResponse } from "next/server";
import { rateLimit } from "@lib/api-guard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const limited = rateLimit(request);
  if (limited) return limited;

  return NextResponse.json({
    ok: true,
    groqKey: process.env.GROQ_API_KEY ? "present" : "missing",
    groqModel: process.env.GROQ_MODEL ? "set" : "unset",
    time: new Date().toISOString(),
  });
}
