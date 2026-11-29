import { writeVaultRaw } from "./vault";
import {
  ACTIVE_MATTER_KEY,
  MATTERS_STORAGE_KEY,
  type AnswerOption,
  type ChatMessage,
  type ContractType,
  type MatterEvent,
  type RedFlag,
  type RequirementMapping,
} from "./types";

export type MatterStatus = "intake" | "draft" | "review" | "approved";

export type MatterRecord = {
  id: string;
  title: string;
  contractType: ContractType;
  pickingTemplate: boolean;
  messages: ChatMessage[];
  contractDraft: string | null;
  mapping: RequirementMapping[];
  redFlags: RedFlag[];
  reviewed: boolean;
  approved: boolean;
  approvedAt?: string;
  version: number;
  versionHash?: string;
  options: AnswerOption[];
  why?: string;
  updatedAt: string;
  templateId?: string;
  templateVersion?: string;
  events: MatterEvent[];
  lastApprovedDraft?: string | null;
  workspaceId?: string;
};

const MAX = 40;

function readAll(): MatterRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(MATTERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Partial<MatterRecord>[];
    if (!Array.isArray(parsed)) return [];
    return parsed.map(normalizeMatter).filter((item) => Boolean(item.id));
  } catch {
    return [];
  }
}

function writeAll(items: MatterRecord[]) {
  if (typeof window === "undefined") return;
  const next = items.slice(0, MAX);
  window.localStorage.setItem(MATTERS_STORAGE_KEY, JSON.stringify(next));
  void writeVaultRaw(next);
}

export function normalizeMatter(item: Partial<MatterRecord>): MatterRecord {
  return {
    id: item.id ?? "",
    title: item.title ?? "ClauseCraft · New matter",
    contractType: item.contractType ?? "Indian Mutual NDA",
    pickingTemplate: item.pickingTemplate ?? true,
    messages: Array.isArray(item.messages) ? item.messages : [],
    contractDraft: item.contractDraft ?? null,
    mapping: Array.isArray(item.mapping) ? item.mapping : [],
    redFlags: Array.isArray(item.redFlags) ? item.redFlags : [],
    reviewed: Boolean(item.reviewed),
    approved: Boolean(item.approved),
    approvedAt: item.approvedAt,
    version: item.version ?? 1,
    versionHash: item.versionHash,
    options: Array.isArray(item.options) ? item.options : [],
    why: item.why,
    updatedAt: item.updatedAt ?? new Date().toISOString(),
    templateId: item.templateId,
    templateVersion: item.templateVersion,
    events: Array.isArray(item.events) ? item.events : [],
    lastApprovedDraft: item.lastApprovedDraft ?? null,
    workspaceId: item.workspaceId,
  };
}

export function listMatters(): MatterRecord[] {
  return readAll().sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function getMatter(id: string): MatterRecord | undefined {
  return readAll().find((item) => item.id === id);
}

export function saveMatter(record: MatterRecord): MatterRecord[] {
  const next = [record, ...readAll().filter((item) => item.id !== record.id)].slice(0, MAX);
  writeAll(next);
  return next.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function deleteMatter(id: string): MatterRecord[] {
  const next = readAll().filter((item) => item.id !== id);
  writeAll(next);
  if (typeof window !== "undefined" && window.localStorage.getItem(ACTIVE_MATTER_KEY) === id) {
    window.localStorage.removeItem(ACTIVE_MATTER_KEY);
  }
  return next.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function replaceMatters(items: MatterRecord[]): MatterRecord[] {
  const next = items.map(normalizeMatter).filter((item) => Boolean(item.id)).slice(0, MAX);
  writeAll(next);
  return next.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function getActiveMatterId(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(ACTIVE_MATTER_KEY);
}

export function setActiveMatterId(id: string) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(ACTIVE_MATTER_KEY, id);
}

export function pushEvent(record: MatterRecord, type: string, note?: string): MatterRecord {
  const event: MatterEvent = { at: new Date().toISOString(), type, note };
  return { ...record, events: [...(record.events ?? []), event].slice(-40) };
}

export function mergeMatterLists(local: MatterRecord[], remote: MatterRecord[]): MatterRecord[] {
  const map = new Map<string, MatterRecord>();
  for (const item of [...remote, ...local]) {
    const prev = map.get(item.id);
    if (!prev || item.updatedAt >= prev.updatedAt) map.set(item.id, normalizeMatter(item));
  }
  return Array.from(map.values())
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, MAX);
}

export function matterStatus(
  record: Pick<MatterRecord, "approved" | "reviewed" | "contractDraft" | "pickingTemplate">,
): MatterStatus {
  if (record.approved) return "approved";
  if (record.reviewed) return "review";
  if (record.contractDraft) return "draft";
  if (record.pickingTemplate) return "intake";
  return "intake";
}

export function draftHash(draft: string): string {
  let hash = 0;
  for (let i = 0; i < draft.length; i += 1) {
    hash = (hash * 31 + draft.charCodeAt(i)) >>> 0;
  }
  return hash.toString(16).padStart(8, "0").slice(0, 8);
}

export function exportMatterPack(workspaceId: string, matters: MatterRecord[]): string {
  return JSON.stringify(
    {
      version: 1,
      workspaceId,
      exportedAt: new Date().toISOString(),
      matters,
    },
    null,
    2,
  );
}
