import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import { isWorkspaceId } from "./api-guard";
import { normalizeMatter, type MatterRecord } from "./matters";

const DATA_ROOT =
  process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME
    ? path.join("/tmp", "clausecraft-data")
    : path.resolve(process.cwd(), ".data");

function workspaceFile(workspaceId: string): string {
  if (!isWorkspaceId(workspaceId)) {
    throw new Error("Invalid workspace");
  }
  const dir = path.resolve(DATA_ROOT, "workspaces", workspaceId);
  if (!dir.startsWith(DATA_ROOT)) {
    throw new Error("Invalid workspace path");
  }
  return path.join(dir, "matters.json");
}

async function ensureDir(filePath: string) {
  await mkdir(path.dirname(filePath), { recursive: true });
}

export async function readWorkspaceMatters(workspaceId: string): Promise<MatterRecord[]> {
  try {
    const file = workspaceFile(workspaceId);
    const raw = await readFile(file, "utf8");
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.map((item) => normalizeMatter(item as Partial<MatterRecord>)).filter((item) => item.id);
  } catch {
    return [];
  }
}

export async function writeWorkspaceMatters(workspaceId: string, matters: MatterRecord[]): Promise<void> {
  const file = workspaceFile(workspaceId);
  await ensureDir(file);
  const payload = matters.map(normalizeMatter).slice(0, 40);
  await writeFile(file, JSON.stringify(payload, null, 2), "utf8");
}

export async function upsertWorkspaceMatter(workspaceId: string, record: MatterRecord): Promise<MatterRecord[]> {
  const current = await readWorkspaceMatters(workspaceId);
  const next = [normalizeMatter(record), ...current.filter((item) => item.id !== record.id)].slice(0, 40);
  await writeWorkspaceMatters(workspaceId, next);
  return next;
}

export async function deleteWorkspaceMatter(workspaceId: string, id: string): Promise<MatterRecord[]> {
  const next = (await readWorkspaceMatters(workspaceId)).filter((item) => item.id !== id);
  await writeWorkspaceMatters(workspaceId, next);
  return next;
}
