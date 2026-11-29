import type { ContractType, ExtractedInputs } from "./types";

const CITIES = [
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

function capture(pattern: RegExp, text: string): string | undefined {
  const match = text.match(pattern);
  return match?.[1]?.trim().replace(/[.;]$/, "");
}

function formatINR(n: number): string {
  return `₹${n.toLocaleString("en-IN")}`;
}

function amount(raw: string): string {
  const t = raw.trim();
  const lakh = t.match(/(\d+(?:\.\d+)?)\s*(lakh|lac|lacs|l)\b/i);
  if (lakh) return formatINR(Math.round(Number(lakh[1]) * 100000));
  const thousand = t.match(/(\d+(?:\.\d+)?)\s*k\b/i);
  if (thousand) return formatINR(Math.round(Number(thousand[1]) * 1000));
  const rupees = t.replace(/[₹,\s]/g, "").match(/^(\d+)$/);
  if (rupees) return formatINR(Number(rupees[1]));
  return t;
}

function city(raw?: string): string | undefined {
  if (!raw) return undefined;
  const cleaned = raw.replace(/,?\s*india\.?$/i, "").trim();
  if (/bangalore/i.test(cleaned)) return "Bengaluru";
  if (/gurgaon/i.test(cleaned)) return "Gurugram";
  if (/new\s*delhi/i.test(cleaned)) return "Delhi";
  const known = CITIES.find((item) => new RegExp(`\\b${item}\\b`, "i").test(cleaned));
  if (known === "Bangalore") return "Bengaluru";
  return known ?? cleaned.split(/[,\n]/)[0]?.trim();
}

function name(raw: string): string {
  const t = raw.trim().replace(/^["']|["']$/g, "");
  if (t.length <= 4 && !/\s/.test(t)) return t.toUpperCase();
  return t;
}

export function isBriefBlob(text: string): boolean {
  const t = text.trim();
  if (/^BRIEF\s*:/i.test(t)) return true;
  if (t.length >= 80) return true;
  if (/^subject:|^from:|^to:/im.test(t)) return true;
  if (/term sheet|scope of (work|services)|dear\s+/i.test(t)) return true;
  return false;
}

export function inferContractType(text: string): ContractType {
  if (/master services|msa\b/i.test(text)) return "Indian Master Services Agreement";
  if (/freelancer|independent contractor|consultant/i.test(text)) return "Indian Freelancer Agreement";
  if (/\bnda\b|non-?disclosure|confidentiality agreement/i.test(text)) return "Indian Mutual NDA";
  if (/service agreement|vendor|statement of work|\bsow\b/i.test(text)) return "Indian Service Agreement";
  return "Indian Service Agreement";
}

export function ingestBrief(text: string, contractType: ContractType): ExtractedInputs {
  const blob = text.replace(/^BRIEF\s*:/i, "").trim();
  const extracted: ExtractedInputs = {};

  const between = blob.match(/between\s+([^,\n]+?)\s+and\s+([^,\n]+?)(?:[\s,.(]|$)/i);
  if (between) {
    const left = name(between[1]);
    const right = name(between[2]);
    if (contractType === "Indian Mutual NDA") {
      extracted.PARTY_A = left;
      extracted.PARTY_B = right;
    } else if (contractType === "Indian Freelancer Agreement") {
      extracted.CLIENT = left;
      extracted.FREELANCER = right;
    } else {
      extracted.CLIENT = left;
      extracted.SERVICE_PROVIDER = right;
    }
  }

  const client = capture(/client\s*[:\-]\s*([^\n]+)/i, blob);
  const freelancer = capture(/freelancer\s*[:\-]\s*([^\n]+)/i, blob);
  const provider =
    capture(/service\s*provider\s*[:\-]\s*([^\n]+)/i, blob) ?? capture(/vendor\s*[:\-]\s*([^\n]+)/i, blob);
  const partyA = capture(/party\s*a\s*[:\-]\s*([^\n]+)/i, blob);
  const partyB = capture(/party\s*b\s*[:\-]\s*([^\n]+)/i, blob);
  const scope =
    capture(/scope(?:\s*of\s*(?:work|services))?\s*[:\-]\s*([^\n]+)/i, blob) ??
    capture(/services?\s*[:\-]\s*([^\n]+)/i, blob);
  const purpose = capture(/purpose\s*[:\-]\s*([^\n]+)/i, blob);
  const duration =
    capture(/duration\s*[:\-]\s*([^\n]+)/i, blob) ?? capture(/confidentiality[^\n]{0,40}?(\d+\s*(?:year|month)s?)/i, blob);
  const term = capture(/\bterm\s*[:\-]\s*([^\n]+)/i, blob) ?? capture(/for\s+(\d+\s*(?:year|month)s?)/i, blob);
  const payment = capture(/payment(?:\s*terms)?\s*[:\-]\s*([^\n]+)/i, blob);
  const amountRaw =
    capture(/(?:fee|amount|consideration|price)\s*[:\-]\s*([^\n]+)/i, blob) ??
    blob.match(/₹\s*[\d,]+(?:\.\d+)?/)?.[0] ??
    blob.match(/(\d+(?:\.\d+)?)\s*(lakh|lac|lacs|k)\b/i)?.[0];

  if (client) extracted.CLIENT = name(client);
  if (freelancer) extracted.FREELANCER = name(freelancer);
  if (provider) extracted.SERVICE_PROVIDER = name(provider);
  if (partyA) extracted.PARTY_A = name(partyA);
  if (partyB) extracted.PARTY_B = name(partyB);
  if (scope) {
    extracted.SCOPE = scope.replace(/\bwebstie\b/i, "website");
    if (!extracted.PURPOSE) extracted.PURPOSE = extracted.SCOPE;
  }
  if (purpose) extracted.PURPOSE = purpose;
  if (duration) extracted.DURATION = duration;
  if (term) extracted.TERM = term;
  if (payment) extracted.PAYMENT_TERMS = payment;
  if (amountRaw) extracted.AMOUNT = amount(amountRaw);

  const cityHit = CITIES.find((item) => new RegExp(`\\b${item}\\b`, "i").test(blob));
  if (cityHit) extracted.CITY = city(cityHit) ?? cityHit;

  return extracted;
}
