import { NextResponse } from "next/server";
import { z } from "zod";
import { WORKSPACE_HEADER } from "./types";

export const MAX_BODY_BYTES = 1024 * 1024;
const WINDOW_MS = 60_000;
const MAX_HITS = 60;

const hits = new Map<string, { n: number; t: number }>();

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const mappingRowSchema = z.object({
  id: z.string().max(80).optional(),
  reqId: z.string().max(40).optional(),
  inputKey: z.string().max(80),
  userInput: z.string().max(4000),
  clauseNumber: z.string().max(20),
  clauseTitle: z.string().max(200),
  status: z.enum(["complete", "missing", "inferred"]),
  sourceSnippet: z.string().max(4000).optional(),
  law: z.string().max(200).optional(),
});

export const draftBodySchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().max(20000),
      }),
    )
    .max(80)
    .optional(),
  contractType: z.string().max(80).optional(),
  userInputs: z.record(z.string(), z.unknown()).optional(),
});

export const reviewBodySchema = z.object({
  contractText: z.string().max(200000).optional(),
  contractType: z.string().max(80).optional(),
  mapping: z.array(mappingRowSchema).max(80).optional(),
  askModel: z.boolean().optional(),
});

export const mappingBodySchema = z.object({
  contractDraft: z.string().max(200000).optional(),
  userInputs: z.record(z.string(), z.unknown()).optional(),
  contractType: z.string().max(80).optional(),
});

export const matterBodySchema = z.object({
  id: z.string().max(80),
  title: z.string().max(300).optional(),
  contractType: z.string().max(80).optional(),
  pickingTemplate: z.boolean().optional(),
  messages: z.array(z.unknown()).max(80).optional(),
  contractDraft: z.string().max(200000).nullable().optional(),
  mapping: z.array(z.unknown()).max(80).optional(),
  redFlags: z.array(z.unknown()).max(80).optional(),
  reviewed: z.boolean().optional(),
  approved: z.boolean().optional(),
  approvedAt: z.string().max(80).optional(),
  version: z.number().optional(),
  versionHash: z.string().max(80).optional(),
  options: z.array(z.unknown()).max(40).optional(),
  why: z.string().max(1000).optional(),
  updatedAt: z.string().max(80).optional(),
  templateId: z.string().max(80).optional(),
  templateVersion: z.string().max(40).optional(),
  events: z.array(z.unknown()).max(80).optional(),
  lastApprovedDraft: z.string().max(200000).nullable().optional(),
  workspaceId: z.string().max(80).optional(),
});

export const matterPackSchema = z.object({
  version: z.number().optional(),
  workspaceId: z.string().max(80).optional(),
  exportedAt: z.string().max(80).optional(),
  matters: z.array(matterBodySchema).max(40),
});

export function clientIp(request: Request): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "local"
  );
}

export function rateLimit(request: Request): NextResponse | null {
  const ip = clientIp(request);
  const now = Date.now();
  const rec = hits.get(ip);
  if (!rec || now - rec.t > WINDOW_MS) {
    hits.set(ip, { n: 1, t: now });
    return null;
  }
  rec.n += 1;
  if (rec.n > MAX_HITS) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }
  return null;
}

export function requireWorkspace(
  request: Request,
): { workspaceId: string } | { error: NextResponse } {
  const id = request.headers.get(WORKSPACE_HEADER)?.trim() ?? "";
  if (!UUID_RE.test(id)) {
    return {
      error: NextResponse.json(
        { error: `${WORKSPACE_HEADER} header required` },
        { status: 401 },
      ),
    };
  }
  return { workspaceId: id };
}

export async function readJson<T>(
  request: Request,
  schema: z.ZodType<T>,
): Promise<{ data: T } | { error: NextResponse }> {
  const declared = Number(request.headers.get("content-length") ?? 0);
  if (declared > MAX_BODY_BYTES) {
    return { error: NextResponse.json({ error: "Payload too large" }, { status: 413 }) };
  }
  const text = await request.text();
  if (text.length > MAX_BODY_BYTES) {
    return { error: NextResponse.json({ error: "Payload too large" }, { status: 413 }) };
  }
  let raw: unknown = {};
  if (text.trim()) {
    try {
      raw = JSON.parse(text) as unknown;
    } catch {
      return { error: NextResponse.json({ error: "Invalid JSON" }, { status: 400 }) };
    }
  }
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    return {
      error: NextResponse.json({ error: "Invalid body" }, { status: 400 }),
    };
  }
  return { data: parsed.data };
}

export async function guardPost<T>(
  request: Request,
  schema: z.ZodType<T>,
): Promise<{ workspaceId: string; data: T } | { error: NextResponse }> {
  const limited = rateLimit(request);
  if (limited) return { error: limited };
  const ws = requireWorkspace(request);
  if ("error" in ws) return ws;
  const body = await readJson(request, schema);
  if ("error" in body) return body;
  return { workspaceId: ws.workspaceId, data: body.data };
}

export function guardGet(
  request: Request,
): { workspaceId: string } | { error: NextResponse } {
  const limited = rateLimit(request);
  if (limited) return { error: limited };
  return requireWorkspace(request);
}

export function isWorkspaceId(value: string): boolean {
  return UUID_RE.test(value);
}
