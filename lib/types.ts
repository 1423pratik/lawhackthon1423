export type ContractType =
  | "Indian Mutual NDA"
  | "Indian Freelancer Agreement"
  | "Indian Service Agreement"
  | "Indian Master Services Agreement";

export type ChatRole = "user" | "assistant";

export type ChatMessage = {
  role: ChatRole;
  content: string;
};

export type AnswerOption = {
  label: string;
  sub?: string;
  value: string;
};

export type FieldDef = {
  key: string;
  label: string;
  question: string;
  why: string;
  required: boolean;
  options?: AnswerOption[];
};

export type MappingStatus = "complete" | "missing" | "inferred";

export type RequirementMapping = {
  id: string;
  reqId?: string;
  inputKey: string;
  userInput: string;
  clauseNumber: string;
  clauseTitle: string;
  status: MappingStatus;
  sourceSnippet?: string;
  law?: string;
};

export type RedFlag = {
  clause: string;
  riskLevel: "HIGH" | "MEDIUM" | "LOW";
  suggestion: string;
  ruleId?: string;
};

export type MatterEvent = {
  at: string;
  type: string;
  note?: string;
};

export type DraftRequest = {
  messages?: ChatMessage[];
  contractType?: string;
  userInputs?: Record<string, unknown>;
};

export type DraftResponse = {
  chatMessage: string;
  contractDraft: string | null;
  mapping: RequirementMapping[];
  requirementMapping: RequirementMapping[];
  askedField?: string;
  why?: string;
  options?: AnswerOption[];
  matterTitle?: string;
  extracted?: ExtractedInputs;
  templateId?: string;
  templateVersion?: string;
  confirming?: boolean;
  error?: string;
};

export type ReviewRequest = {
  contractText?: string;
  contractType?: string;
  mapping?: RequirementMapping[];
  askModel?: boolean;
};

export type ReviewResponse = {
  redFlags: RedFlag[];
  error?: string;
};

export type MappingRequest = {
  contractDraft?: string;
  userInputs?: Record<string, unknown>;
  contractType?: string;
};

export type ExtractedInputs = Record<string, string>;

export const WORKSPACE_HEADER = "x-clausecraft-workspace";
export const WORKSPACE_STORAGE_KEY = "clausecraft.workspace.v1";
export const MATTERS_STORAGE_KEY = "clausecraft.matters.v1";
export const ACTIVE_MATTER_KEY = "clausecraft.activeMatter.v1";
