import { linksFor, userKeysFor } from "./legal-templates";
import type { ContractType, ExtractedInputs, RequirementMapping } from "./types";

export type ParsedClause = {
  number: string;
  title: string;
  body: string;
};

export function parseClauses(markdown: string): ParsedClause[] {
  const blocks = markdown.split(/^##\s+/m).slice(1);
  return blocks.map((block) => {
    const [head, ...rest] = block.split("\n");
    const match = head.match(/^(\d+)[.)]?\s*(.*)$/);
    return {
      number: match?.[1] ?? "",
      title: (match?.[2] ?? head).trim(),
      body: rest.join("\n").trim(),
    };
  });
}

function statusFor(value: string | undefined, inferred: boolean): RequirementMapping["status"] {
  if (!value) return "missing";
  return inferred ? "inferred" : "complete";
}

function newRowId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `row-${Math.random().toString(16).slice(2)}`;
}

export function buildRequirementMapping(
  contractType: ContractType,
  extracted: ExtractedInputs,
  original: ExtractedInputs,
  draft: string | null,
): RequirementMapping[] {
  const links = linksFor(contractType);
  const userKeys = userKeysFor(contractType);

  const rows: RequirementMapping[] = userKeys.map((inputKey, index) => {
    const link = links[inputKey];
    const value = extracted[inputKey];
    const inferred = Boolean(value) && !original[inputKey];
    return {
      id: newRowId(),
      reqId: `R${index + 1}`,
      inputKey,
      userInput: value ? `${inputKey.replaceAll("_", " ")}: ${value}` : `${inputKey.replaceAll("_", " ")} not provided`,
      clauseNumber: link?.clauseNumber ?? "—",
      clauseTitle: link?.clauseTitle ?? "Unmapped",
      status: statusFor(value, inferred),
      sourceSnippet: value,
    };
  });

  const mandates: { key: string; label: string }[] = [
    { key: "GST_MANDATE", label: "Mandatory GST clause (CGST/IGST)" },
    { key: "ARBITRATION_MANDATE", label: "Arbitration and Conciliation Act, 1996" },
    { key: "ICA_MANDATE", label: "Indian Contract Act, 1872" },
    { key: "DPDP_MANDATE", label: "DPDP Act, 2023" },
  ];

  if (contractType !== "Indian Mutual NDA") {
    mandates.push(
      { key: "IP_MANDATE", label: "Work-for-hire IP assignment (Copyright Act, 1957)" },
      { key: "CONTRACTOR_MANDATE", label: "Independent contractor (not employment)" },
    );
  }

  for (const mandate of mandates) {
    const link = links[mandate.key];
    if (!link) continue;
    rows.push({
      id: newRowId(),
      reqId: mandate.key.replace("_MANDATE", ""),
      inputKey: mandate.key,
      userInput: mandate.label,
      clauseNumber: link.clauseNumber,
      clauseTitle: link.clauseTitle,
      status: draft ? "complete" : "missing",
      sourceSnippet: "Hardcoded Indian-law template (not model-authored)",
    });
  }

  return rows;
}

export function matchInputsToClauses(
  draft: string,
  userInputs: Record<string, unknown>,
  contractType: ContractType,
): RequirementMapping[] {
  const clauses = parseClauses(draft);
  const extracted: ExtractedInputs = {};
  for (const [key, value] of Object.entries(userInputs)) {
    if (typeof value === "string" && value.trim()) extracted[key] = value.trim();
  }

  const mapping = buildRequirementMapping(contractType, extracted, extracted, draft);

  return mapping.map((row) => {
    const clause = clauses.find((item) => item.number === row.clauseNumber);
    if (!clause) return row;
    const snippet = row.sourceSnippet;
    if (snippet && clause.body.toLowerCase().includes(String(snippet).toLowerCase())) {
      return { ...row, status: row.status === "missing" ? "complete" : row.status };
    }
    return row;
  });
}

export function clauseNumberFromFlag(
  flag: { clause: string; ruleId?: string },
  mapping: RequirementMapping[],
): string | null {
  const numbered = flag.clause.match(/(?:clause\s*)(\d{1,2})\b/i);
  if (numbered?.[1]) return numbered[1];

  const hint = flag.clause.toLowerCase();
  const byTitle = mapping.find((row) => {
    const title = row.clauseTitle.toLowerCase();
    const head = hint.split(/[/(]/)[0]?.trim().slice(0, 12) ?? "";
    return (head && (hint.includes(title.slice(0, 12)) || title.includes(head))) || hint.includes(row.inputKey.toLowerCase());
  });
  if (byTitle) return byTitle.clauseNumber;

  const byRule: Record<string, string> = {
    GST_MISSING: "GST",
    DPDP_MISSING: "DPDP",
    ARBITRATION_MISSING: "ARBITRATION",
    ICA_MISSING: "ICA",
    JURISDICTION_INVALID: "CITY",
    NONCOMPETE_POST_TERM: "CONTRACTOR",
  };
  const keyPart = flag.ruleId ? byRule[flag.ruleId] : undefined;
  if (keyPart) {
    const row = mapping.find((item) => item.inputKey.includes(keyPart) || item.inputKey === keyPart);
    if (row) return row.clauseNumber;
  }
  return null;
}
