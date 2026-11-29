import { runComplianceRules } from "./compliance-rules";
import type { RedFlag, RequirementMapping } from "./types";

export function mappingGapFlags(mapping: RequirementMapping[] = []): RedFlag[] {
  return mapping
    .filter(
      (row) =>
        !row.inputKey.endsWith("_MANDATE") && (row.status === "missing" || row.status === "inferred"),
    )
    .map((row) => ({
      clause: `${row.clauseTitle} (${row.inputKey})`,
      riskLevel: "MEDIUM" as const,
      suggestion:
        row.status === "missing"
          ? `${row.inputKey.replaceAll("_", " ")} was not provided.`
          : `${row.inputKey.replaceAll("_", " ")} was inferred and should be confirmed.`,
      ruleId: row.status === "missing" ? "MAPPING_MISSING" : "MAPPING_INFERRED",
    }));
}

export function mergeFlags(ruleFlags: RedFlag[], extra: RedFlag[]): RedFlag[] {
  const merged = [...ruleFlags];
  for (const flag of extra) {
    const duplicate = merged.some(
      (item) =>
        item.clause.toLowerCase() === flag.clause.toLowerCase() &&
        item.suggestion.toLowerCase() === flag.suggestion.toLowerCase(),
    );
    if (!duplicate) merged.push(flag);
  }
  return merged;
}

export function reviewContract(contractText: string, mapping: RequirementMapping[] = []): RedFlag[] {
  return mergeFlags(runComplianceRules(contractText), mappingGapFlags(mapping));
}
