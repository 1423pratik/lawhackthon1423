import { ingestBrief, isBriefBlob } from "./ingest";
import type { AnswerOption, ChatMessage, ContractType, ExtractedInputs, FieldDef } from "./types";

const INDIAN_CITIES = [
  "Bengaluru",
  "Bangalore",
  "Mumbai",
  "Delhi",
  "Chennai",
  "Hyderabad",
  "Pune",
  "Kolkata",
  "Ahmedabad",
  "Jaipur",
  "Noida",
  "Gurugram",
  "Gurgaon",
  "Kochi",
  "Chandigarh",
];

const CITY_OPTIONS: AnswerOption[] = [
  { label: "Arbitration seated in Bengaluru", sub: "Confirm city", value: "Bengaluru" },
  { label: "Arbitration seated in Mumbai", sub: "Confirm city", value: "Mumbai" },
  { label: "Arbitration seated in Delhi", sub: "Confirm city", value: "Delhi" },
  { label: "Arbitration seated in Pune", sub: "Confirm city", value: "Pune" },
  { label: "Arbitration seated in Chennai", sub: "Confirm city", value: "Chennai" },
  { label: "Arbitration seated in Hyderabad", sub: "Confirm city", value: "Hyderabad" },
];

const PAYMENT_OPTIONS: AnswerOption[] = [
  {
    label: "50 / 50 · Net 15",
    sub: "Confirm terms",
    value:
      "fifty per cent (50%) on signing and fifty per cent (50%) on delivery of the Services, payable within fifteen (15) days of a GST-compliant invoice",
  },
  {
    label: "100% on invoice · Net 15",
    sub: "Confirm terms",
    value: "in full within fifteen (15) days of a GST-compliant invoice",
  },
  {
    label: "100% on invoice · Net 30",
    sub: "Confirm terms",
    value: "in full within thirty (30) days of a GST-compliant invoice",
  },
];

export const NDA_FIELDS: FieldDef[] = [
  {
    key: "PARTY_A",
    label: "Party A",
    question: "What is the legal name of Party A?",
    why: "I will not invent a disclosing party.",
    required: true,
  },
  {
    key: "PARTY_B",
    label: "Party B",
    question: "What is the legal name of Party B?",
    why: "Both sides have to be named before the template can be filled.",
    required: true,
  },
  {
    key: "CITY",
    label: "Forum",
    question: "Which Indian city is the arbitration seat and exclusive court forum?",
    why: "The parties may be in different states, so the forum has to be stated.",
    required: true,
    options: CITY_OPTIONS,
  },
  {
    key: "DURATION",
    label: "Term",
    question: "How long should confidentiality last?",
    why: "I will not assume a survival period. Confirm a chip or type a term.",
    required: false,
    options: [
      { label: "1 year from disclosure", sub: "Confirm", value: "one (1) year" },
      { label: "2 years from disclosure", sub: "Confirm", value: "two (2) years" },
      { label: "3 years from disclosure", sub: "Confirm", value: "three (3) years" },
    ],
  },
  {
    key: "PURPOSE",
    label: "Purpose",
    question: "What is the purpose of the disclosure?",
    why: "I will not invent a commercial purpose.",
    required: false,
    options: [
      {
        label: "Evaluate a potential deal",
        sub: "Confirm",
        value: "evaluation of a potential confidential business relationship",
      },
      {
        label: "Share technical information",
        sub: "Confirm",
        value: "evaluation of technical and commercial information for a potential engagement",
      },
    ],
  },
];

export const FREELANCER_FIELDS: FieldDef[] = [
  {
    key: "CLIENT",
    label: "Client",
    question: "What is the legal name of the Client?",
    why: "I will not invent a contracting party.",
    required: true,
  },
  {
    key: "FREELANCER",
    label: "Freelancer",
    question: "What is the legal name of the Freelancer?",
    why: "The independent contractor has to be named.",
    required: true,
  },
  {
    key: "SCOPE",
    label: "Scope",
    question: "What is the scope of work, in one or two sentences?",
    why: "I will not invent deliverables the parties never agreed.",
    required: true,
  },
  {
    key: "AMOUNT",
    label: "Fee",
    question: "What professional fees are payable (INR)?",
    why: "Consideration has to come from you, not a default.",
    required: true,
    options: [
      { label: "₹30,000", sub: "30k", value: "₹30,000" },
      { label: "₹50,000", sub: "50k", value: "₹50,000" },
      { label: "₹1,00,000", sub: "1 lakh", value: "₹1,00,000" },
      { label: "₹2,00,000", sub: "2 lakh", value: "₹2,00,000" },
    ],
  },
  {
    key: "PAYMENT_TERMS",
    label: "Payment",
    question: "How should the fee be paid?",
    why: "I will not assume a split or credit period. Confirm a chip.",
    required: false,
    options: PAYMENT_OPTIONS,
  },
  {
    key: "CITY",
    label: "Forum",
    question: "Which Indian city is the arbitration seat and exclusive court forum?",
    why: "The forum has to be an Indian city. Confirm a chip — I will not default to London or Delaware.",
    required: false,
    options: CITY_OPTIONS,
  },
];

export const SERVICE_FIELDS: FieldDef[] = [
  {
    key: "CLIENT",
    label: "Client",
    question: "What is the legal name of the Client?",
    why: "I will not invent a contracting party.",
    required: true,
  },
  {
    key: "SERVICE_PROVIDER",
    label: "Service Provider",
    question: "What is the legal name of the Service Provider?",
    why: "The supplier has to be named.",
    required: true,
  },
  {
    key: "SCOPE",
    label: "Scope",
    question: "What is the scope of services, in one or two sentences?",
    why: "I will not invent deliverables the parties never agreed.",
    required: true,
  },
  {
    key: "AMOUNT",
    label: "Fee",
    question: "What professional fees are payable (INR)?",
    why: "Consideration has to come from you, not a default.",
    required: true,
    options: FREELANCER_FIELDS.find((field) => field.key === "AMOUNT")?.options,
  },
  {
    key: "PAYMENT_TERMS",
    label: "Payment",
    question: "How should the fee be paid?",
    why: "I will not assume a split or credit period. Confirm a chip.",
    required: false,
    options: PAYMENT_OPTIONS,
  },
  {
    key: "TERM",
    label: "Term",
    question: "How long should this agreement run?",
    why: "I will not assume a twelve-month term. Confirm a chip.",
    required: false,
    options: [
      { label: "6 months", sub: "Confirm", value: "six (6) months" },
      { label: "12 months", sub: "Confirm", value: "twelve (12) months" },
      { label: "24 months", sub: "Confirm", value: "twenty-four (24) months" },
    ],
  },
  {
    key: "CITY",
    label: "Forum",
    question: "Which Indian city is the arbitration seat and exclusive court forum?",
    why: "The forum has to be an Indian city. Confirm a chip.",
    required: false,
    options: CITY_OPTIONS,
  },
];

export const NDA_QUESTIONS = NDA_FIELDS;
export const FREELANCER_QUESTIONS = FREELANCER_FIELDS;

export function fieldsFor(contractType: ContractType): FieldDef[] {
  if (contractType === "Indian Freelancer Agreement") return FREELANCER_FIELDS;
  if (contractType === "Indian Service Agreement" || contractType === "Indian Master Services Agreement") {
    return SERVICE_FIELDS;
  }
  return NDA_FIELDS;
}

export function normalizeContractType(value?: string): ContractType {
  if (value && /freelance|consultant|independent/i.test(value)) {
    return "Indian Freelancer Agreement";
  }
  if (value && /master services|\bmsa\b/i.test(value)) {
    return "Indian Master Services Agreement";
  }
  if (value && /service|vendor/i.test(value)) {
    return "Indian Service Agreement";
  }
  if (value && /nda|non-?disclosure/i.test(value)) {
    return "Indian Mutual NDA";
  }
  return "Indian Mutual NDA";
}

export function joinUserText(messages: ChatMessage[]): string {
  return messages
    .filter((message) => message.role === "user")
    .map((message) => message.content)
    .join("\n");
}

function capture(pattern: RegExp, text: string): string | undefined {
  const match = text.match(pattern);
  return match?.[1]?.trim().replace(/[.;]$/, "");
}

function formatINR(n: number): string {
  return `₹${n.toLocaleString("en-IN")}`;
}

export function normalizeAmount(raw: string): string {
  const t = raw.trim();
  const lakh = t.match(/(\d+(?:\.\d+)?)\s*(lakh|lac|lacs|l)\b/i);
  if (lakh) return formatINR(Math.round(Number(lakh[1]) * 100000));
  const thousand = t.match(/(\d+(?:\.\d+)?)\s*k\b/i);
  if (thousand) return formatINR(Math.round(Number(thousand[1]) * 1000));
  const rupees = t.replace(/[₹,\s]/g, "").match(/^(\d+)$/);
  if (rupees) return formatINR(Number(rupees[1]));
  if (/₹/.test(t) || /inr|rupee/i.test(t)) return t;
  return t;
}

function normalizeCity(raw?: string): string | undefined {
  if (!raw) return undefined;
  const cleaned = raw.replace(/,?\s*india\.?$/i, "").trim();
  if (/new\s*delhi/i.test(cleaned)) return "Delhi";
  if (/bangalore/i.test(cleaned)) return "Bengaluru";
  if (/gurgaon/i.test(cleaned)) return "Gurugram";
  const known = INDIAN_CITIES.find((city) => new RegExp(`\\b${city}\\b`, "i").test(cleaned));
  if (known === "Bangalore") return "Bengaluru";
  if (known) return known;
  return cleaned.split(/[,\n]/)[0]?.trim();
}

function normalizeName(raw: string): string {
  const t = raw.trim().replace(/^["']|["']$/g, "");
  if (!t) return t;
  if (t.length <= 4 && !/\s/.test(t)) return t.toUpperCase();
  return t;
}

export function normalizeAnswer(key: string, raw: string): string {
  const t = raw.trim();
  if (!t) return t;
  if (key === "AMOUNT") return normalizeAmount(t);
  if (key === "CITY") return normalizeCity(t) ?? t;
  if (
    key === "PARTY_A" ||
    key === "PARTY_B" ||
    key === "CLIENT" ||
    key === "FREELANCER" ||
    key === "SERVICE_PROVIDER"
  ) {
    return normalizeName(t);
  }
  if (key === "SCOPE" || key === "PURPOSE") return t.replace(/\bwebstie\b/i, "website");
  return t;
}

export function fieldFromQuestion(text: string): string | undefined {
  const t = text.toLowerCase();
  if (/party\s*a/.test(t)) return "PARTY_A";
  if (/party\s*b/.test(t)) return "PARTY_B";
  if (/service provider/.test(t) && /name|legal|who/.test(t)) return "SERVICE_PROVIDER";
  if (/client/.test(t) && /name|legal|who/.test(t)) return "CLIENT";
  if (/freelancer|contractor/.test(t) && /name|legal|who/.test(t)) return "FREELANCER";
  if (/scope|deliverable|work|services/.test(t) && !/how should/.test(t)) return "SCOPE";
  if (/fee|amount|payable|consideration|inr|₹/.test(t)) return "AMOUNT";
  if (/payment structure|how should the fee|payment terms|net 15|invoice/.test(t)) return "PAYMENT_TERMS";
  if (/how long should this agreement|agreement run|engagement last/.test(t)) return "TERM";
  if (/confidentiality last|how long|duration/.test(t) && !/terminat|agreement run/.test(t)) return "DURATION";
  if (/purpose of the disclosure|purpose/.test(t) && /disclosure|evaluate|deal/.test(t)) return "PURPOSE";
  if (/city|seat|forum|jurisdiction|arbitration seated/.test(t)) return "CITY";
  if (/service provider/.test(t)) return "SERVICE_PROVIDER";
  if (/\bclient\b/.test(t)) return "CLIENT";
  if (/\bfreelancer\b/.test(t)) return "FREELANCER";
  return undefined;
}

function extractLabeled(messages: ChatMessage[], contractType: ContractType): ExtractedInputs {
  const text = joinUserText(messages);
  const extracted: ExtractedInputs = {};

  const partyA = capture(/party\s*a\s*[:\-]\s*([^,\n]+)/i, text);
  const partyB = capture(/party\s*b\s*[:\-]\s*([^,\n]+)/i, text);
  const client = capture(/client\s*[:\-]\s*([^,\n]+)/i, text);
  const freelancer = capture(/freelancer\s*[:\-]\s*([^,\n]+)/i, text);
  const provider = capture(/service\s*provider\s*[:\-]\s*([^,\n]+)/i, text);
  const scope = capture(/scope\s*[:\-]\s*([^,\n]+)/i, text);
  const amount = capture(/(?:amount|fees?|consideration)\s*[:\-]\s*([^,\n]+)/i, text);
  const duration = capture(/duration\s*[:\-]\s*([^,\n]+)/i, text);
  const term = capture(/\bterm\s*[:\-]\s*([^,\n]+)/i, text);
  const purpose = capture(/purpose\s*[:\-]\s*([^,\n]+)/i, text);
  const payment = capture(/payment(?:\s*terms)?\s*[:\-]\s*([^,\n]+)/i, text);
  const cityRaw =
    capture(/jurisdiction\s*[:\-]\s*([^,\n]+)/i, text) ??
    capture(/courts?\s+in\s+([^,\n]+)/i, text) ??
    capture(/city\s*[:\-]\s*([^,\n]+)/i, text) ??
    INDIAN_CITIES.find((city) => new RegExp(`\\b${city}\\b`, "i").test(text));

  if (partyA) extracted.PARTY_A = normalizeAnswer("PARTY_A", partyA);
  if (partyB) extracted.PARTY_B = normalizeAnswer("PARTY_B", partyB);
  if (client) extracted.CLIENT = normalizeAnswer("CLIENT", client);
  if (freelancer) extracted.FREELANCER = normalizeAnswer("FREELANCER", freelancer);
  if (provider) extracted.SERVICE_PROVIDER = normalizeAnswer("SERVICE_PROVIDER", provider);
  if (scope) {
    extracted.SCOPE = normalizeAnswer("SCOPE", scope);
    extracted.PURPOSE = extracted.SCOPE;
  }
  if (purpose) extracted.PURPOSE = normalizeAnswer("PURPOSE", purpose);
  if (amount) extracted.AMOUNT = normalizeAnswer("AMOUNT", amount);
  if (duration) extracted.DURATION = duration;
  if (term) extracted.TERM = term;
  if (payment) extracted.PAYMENT_TERMS = payment;
  const city = normalizeCity(typeof cityRaw === "string" ? cityRaw : cityRaw);
  if (city) extracted.CITY = city;

  if (contractType === "Indian Freelancer Agreement") {
    if (extracted.PARTY_A && !extracted.CLIENT) extracted.CLIENT = extracted.PARTY_A;
    if (extracted.PARTY_B && !extracted.FREELANCER) extracted.FREELANCER = extracted.PARTY_B;
  }
  if (contractType === "Indian Service Agreement") {
    if (extracted.PARTY_A && !extracted.CLIENT) extracted.CLIENT = extracted.PARTY_A;
    if (extracted.PARTY_B && !extracted.SERVICE_PROVIDER) extracted.SERVICE_PROVIDER = extracted.PARTY_B;
    if (extracted.FREELANCER && !extracted.SERVICE_PROVIDER) extracted.SERVICE_PROVIDER = extracted.FREELANCER;
  }

  return extracted;
}

function nextMissing(contractType: ContractType, extracted: ExtractedInputs): FieldDef | undefined {
  return fieldsFor(contractType).find((field) => field.required && !extracted[field.key]);
}

function nextPendingOptional(contractType: ContractType, extracted: ExtractedInputs): FieldDef | undefined {
  return fieldsFor(contractType).find(
    (field) => !field.required && !extracted[field.key] && Boolean(field.options?.length),
  );
}

export function extractInputs(messages: ChatMessage[], contractType: ContractType): ExtractedInputs {
  const extracted = extractLabeled(messages, contractType);
  for (const message of messages) {
    if (message.role !== "user" || !isBriefBlob(message.content)) continue;
    const fromBrief = ingestBrief(message.content, contractType);
    for (const [key, value] of Object.entries(fromBrief)) {
      if (!extracted[key] && value) extracted[key] = value;
    }
  }

  for (let i = 0; i < messages.length; i += 1) {
    const current = messages[i];
    const following = messages[i + 1];
    if (current.role !== "assistant" || following?.role !== "user") continue;

    const answer = following.content.trim();
    if (!answer) continue;

    const hinted = fieldFromQuestion(current.content);
    const missing = nextMissing(contractType, extracted)?.key ?? nextPendingOptional(contractType, extracted)?.key;
    const key = hinted && !extracted[hinted] ? hinted : missing;

    if (!key || extracted[key]) continue;
    extracted[key] = normalizeAnswer(key, answer);
    if (key === "SCOPE" && !extracted.PURPOSE) extracted.PURPOSE = extracted[key];
  }

  return extracted;
}

export function applyUserInputFlags(
  extracted: ExtractedInputs,
  userInputs: Record<string, unknown> | undefined,
  messages: ChatMessage[],
): ExtractedInputs {
  const next = { ...extracted };
  const flags = userInputs ?? {};
  const blob = joinUserText(messages);

  if (flags.parties && !next.PARTY_A) {
    const guess = capture(/party\s*a\s*[:\-]\s*([^,\n]+)/i, blob);
    if (guess) next.PARTY_A = normalizeAnswer("PARTY_A", guess);
  }
  if (flags.scope && !next.SCOPE) {
    const guess = capture(/scope\s*[:\-]\s*([^,\n]+)/i, blob);
    if (guess) {
      next.SCOPE = normalizeAnswer("SCOPE", guess);
      next.PURPOSE = next.SCOPE;
    }
  }
  return next;
}

export function isIntakeComplete(
  contractType: ContractType,
  extracted: ExtractedInputs,
  userInputs?: Record<string, unknown>,
): boolean {
  const flags = userInputs ?? {};
  if (contractType === "Indian Freelancer Agreement") {
    const hasParties = Boolean(extracted.CLIENT && extracted.FREELANCER) || Boolean(flags.parties);
    const hasScope = Boolean(extracted.SCOPE) || Boolean(flags.scope);
    const hasAmount = Boolean(extracted.AMOUNT);
    return hasParties && hasScope && hasAmount;
  }
  if (contractType === "Indian Service Agreement" || contractType === "Indian Master Services Agreement") {
    const hasParties = Boolean(extracted.CLIENT && extracted.SERVICE_PROVIDER) || Boolean(flags.parties);
    const hasScope = Boolean(extracted.SCOPE) || Boolean(flags.scope);
    const hasAmount = Boolean(extracted.AMOUNT);
    return hasParties && hasScope && hasAmount;
  }
  const hasParties = Boolean(extracted.PARTY_A && extracted.PARTY_B) || Boolean(flags.parties);
  const hasCity = Boolean(extracted.CITY) || Boolean(flags.jurisdiction && extracted.CITY);
  return hasParties && hasCity;
}

export function applyDefaults(_contractType: ContractType, extracted: ExtractedInputs): ExtractedInputs {
  return { ...extracted };
}

export function nextQuestion(contractType: ContractType, extracted: ExtractedInputs): string {
  return (
    nextMissing(contractType, extracted)?.question ??
    nextPendingOptional(contractType, extracted)?.question ??
    "Any other commercial points before I fill the Indian template?"
  );
}

export function resolveIntake(
  messages: ChatMessage[],
  contractType: ContractType,
  userInputs?: Record<string, unknown>,
) {
  const extracted = applyUserInputFlags(extractInputs(messages, contractType), userInputs, messages);
  const requiredDone = isIntakeComplete(contractType, extracted, userInputs);
  const pending = requiredDone ? nextPendingOptional(contractType, extracted) : undefined;
  const field = requiredDone
    ? pending
    : (nextMissing(contractType, extracted) ?? fieldsFor(contractType).find((item) => !extracted[item.key]));
  const complete = requiredDone && !pending;
  const left =
    contractType === "Indian Mutual NDA" ? extracted.PARTY_A : extracted.CLIENT;
  const right =
    contractType === "Indian Freelancer Agreement"
      ? extracted.FREELANCER
      : contractType === "Indian Mutual NDA"
        ? extracted.PARTY_B
        : extracted.SERVICE_PROVIDER;
  const matterTitle = left && right ? `${contractType} · ${left} ↔ ${right}` : `ClauseCraft · ${contractType}`;

  return {
    extracted,
    complete,
    confirming: Boolean(pending),
    askedField: field?.key,
    question: field?.question ?? "",
    why: field?.why,
    options: field?.options ?? [],
    matterTitle,
  };
}
