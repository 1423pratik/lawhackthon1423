import type { ChatMessage, MatterEvent, RedFlag, RequirementMapping } from "./types";

export type HoodKind = "ok" | "warn" | "err" | "info";

export type HoodLine = {
  t: string;
  kind: HoodKind;
  text: string;
};

function rel(index: number): string {
  const sec = (index * 0.4).toFixed(1).padStart(4, "0");
  return `+${sec}s`;
}

export function buildHoodLog(input: {
  pickingTemplate: boolean;
  contractType: string;
  templateId?: string;
  templateVersion?: string;
  messages: ChatMessage[];
  mapping: RequirementMapping[];
  contractDraft: string | null;
  redFlags: RedFlag[];
  reviewed: boolean;
  approved: boolean;
  versionHash?: string;
  events: MatterEvent[];
}): HoodLine[] {
  const lines: HoodLine[] = [];
  const push = (kind: HoodKind, text: string) => {
    lines.push({ t: rel(lines.length), kind, text });
  };

  push("info", "Workspace vault · drafts stay here until you delete · not used to train");
  push("info", "Pipeline: intake → template inject → COMPLIANCE_RULES · model is not the source of clauses");

  if (input.pickingTemplate) {
    push("ok", "Catalog ready · NDA · Freelancer · Service Agreement · MSA");
    push("info", "Waiting for the lawyer to pick a template");
    return lines;
  }

  push(
    "ok",
    `Loaded ${input.contractType}${input.templateId ? ` · ${input.templateId}` : ""}${input.templateVersion ? ` v${input.templateVersion}` : ""} · placeholders only`,
  );

  const answers = input.messages.filter((item) => item.role === "user");
  for (const answer of answers) {
    const snippet = answer.content.replace(/\s+/g, " ").slice(0, 72);
    push("ok", `Intake bound · ${snippet}`);
  }

  const inferred = input.mapping.filter((row) => row.status === "inferred");
  const missing = input.mapping.filter((row) => row.status === "missing");
  for (const row of inferred) {
    push("warn", `Inferred default pending confirm · ${row.userInput}`);
  }
  for (const row of missing) {
    push("err", `Missing fact · ${row.userInput}`);
  }

  if (input.contractDraft) {
    const traced = input.mapping.filter((row) => row.status !== "missing").length;
    push("ok", `Injected template · ${traced} of ${input.mapping.length} requirements mapped`);
  }

  if (input.reviewed) {
    const high = input.redFlags.filter((flag) => flag.riskLevel === "HIGH");
    const medium = input.redFlags.filter((flag) => flag.riskLevel === "MEDIUM");
    if (high.length === 0 && medium.length === 0) {
      push("ok", "COMPLIANCE_RULES · GST · ICA 1872 · Arb Act 1996 · DPDP 2023 · s.27 · flags 0");
    } else {
      for (const flag of high) {
        push("err", `HIGH · ${flag.clause} · ${flag.suggestion}`);
      }
      for (const flag of medium) {
        push("warn", `MEDIUM · ${flag.clause} · ${flag.suggestion}`);
      }
    }
  }

  if (input.approved) {
    push("ok", `Lawyer lock${input.versionHash ? ` · hash ${input.versionHash}` : ""} · export unlocked`);
  }

  for (const event of input.events.slice(-6)) {
    if (event.type === "exported") push("ok", `Exported .docx${event.note ? ` · ${event.note}` : ""}`);
  }

  return lines;
}
