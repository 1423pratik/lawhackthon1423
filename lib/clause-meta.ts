import type { ContractType } from "./types";

export type LawChip = { id: string; label: string; note: string };

export const LAW: Record<string, LawChip> = {
  s10: {
    id: "s10",
    label: "ICA 1872 · s.10",
    note: "Indian Contract Act, 1872, s.10 — agreements are contracts if made by free consent of parties competent to contract, for lawful consideration and a lawful object.",
  },
  s27: {
    id: "s27",
    label: "ICA 1872 · s.27",
    note: "Indian Contract Act, 1872, s.27 — agreements in restraint of a lawful profession, trade or business are void to that extent. Post-term non-competes are not used.",
  },
  s28: {
    id: "s28",
    label: "ICA 1872 · s.28",
    note: "Indian Contract Act, 1872, s.28 — Exception 1 saves agreements to refer disputes to arbitration. Choosing one Indian seat is generally permissible.",
  },
  gst: {
    id: "gst",
    label: "CGST / IGST 2017",
    note: "Taxable supplies must be invoiced under the CGST Act, 2017 and IGST Act, 2017. Consideration is exclusive of GST unless stated inclusive.",
  },
  dpdp: {
    id: "dpdp",
    label: "DPDP Act 2023 · s.8(2)",
    note: "Digital Personal Data Protection Act, 2023, s.8(2) — a Data Fiduciary may engage a Data Processor only under a valid contract.",
  },
  arb: {
    id: "arb",
    label: "Arb. Act 1996",
    note: "Arbitration and Conciliation Act, 1996 — seat and venue in an Indian city. No ICC / LCIA default.",
  },
  copy: {
    id: "copy",
    label: "Copyright Act 1957",
    note: "Commissioned work is assigned to the Client for India and worldwide to the extent Indian law allows.",
  },
};

const NDA_LAW: Record<string, string[]> = {
  "1": ["s10"],
  "5": ["gst"],
  "6": ["dpdp"],
  "7": ["s10"],
  "8": ["arb", "s28"],
  "9": ["s28"],
  "12": ["s27"],
};

const FREELANCER_LAW: Record<string, string[]> = {
  "1": ["s10"],
  "3": ["gst"],
  "5": ["copy"],
  "8": ["dpdp"],
  "9": ["s10"],
  "10": ["arb", "s28"],
  "11": ["s28"],
  "12": ["s27"],
};

const SERVICE_LAW: Record<string, string[]> = {
  "1": ["s10"],
  "3": ["gst"],
  "6": ["copy"],
  "8": ["dpdp"],
  "9": ["s10"],
  "10": ["arb", "s28"],
  "11": ["s28"],
  "12": ["s27"],
};

export function lawForClause(contractType: ContractType, clauseNumber: string): LawChip[] {
  const table =
    contractType === "Indian Freelancer Agreement"
      ? FREELANCER_LAW
      : contractType === "Indian Service Agreement" || contractType === "Indian Master Services Agreement"
        ? SERVICE_LAW
        : NDA_LAW;
  const keys = table[clauseNumber] ?? [];
  return keys.map((key) => LAW[key]).filter(Boolean);
}
