import { applyDefaults, normalizeContractType, resolveIntake } from "./intake";
import { injectVariables, leftoverPlaceholders, templateFor } from "./legal-templates";
import { buildRequirementMapping } from "./mapping";
import type { ChatMessage } from "./types";

export function assembleDraft(
  messages: ChatMessage[],
  contractTypeRaw?: string,
  userInputs?: Record<string, unknown>,
) {
  const contractType = normalizeContractType(contractTypeRaw);
  const intake = resolveIntake(messages, contractType, userInputs);
  if (!intake.complete) {
    return { status: "clarify" as const, contractType, intake };
  }
  const values = applyDefaults(contractType, intake.extracted);
  const template = templateFor(contractType);
  const injected = injectVariables(template.content, values);
  const leftover = leftoverPlaceholders(injected);
  const mapping = buildRequirementMapping(contractType, values, intake.extracted, injected);
  return {
    status: "draft" as const,
    contractType,
    intake,
    values,
    template,
    injected,
    leftover,
    mapping,
  };
}
