export type ComplianceSeverity = "HIGH" | "MEDIUM" | "LOW";

export type ComplianceRule = {
  id: string;
  rule: string;
  check: (t: string) => boolean;
  severity: ComplianceSeverity;
  clauseHint: string;
};

export const COMPLIANCE_RULES: ComplianceRule[] = [
  {
    id: "GST_MISSING",
    rule: "Commercial agreements must include GST clause",
    check: (t: string) => {
      if (/cgst|igst|gstin|goods and services tax/i.test(t)) return true;
      if (/no gst mentioned|gst (is )?missing|without gst/i.test(t)) return false;
      return t.toLowerCase().includes("gst");
    },
    severity: "HIGH",
    clauseHint: "GST / Consideration",
  },
  {
    id: "JURISDICTION_INVALID",
    rule: "Must specify Indian city courts",
    check: (t: string) => /courts in \w+, india/i.test(t),
    severity: "MEDIUM",
    clauseHint: "Jurisdiction",
  },
  {
    id: "ARBITRATION_MISSING",
    rule: "Must reference Arbitration & Conciliation Act 1996",
    check: (t: string) => /arbitration.*conciliation.*act.*1996/i.test(t),
    severity: "HIGH",
    clauseHint: "Dispute Resolution",
  },
  {
    id: "ICA_MISSING",
    // Indian Contract Act 1872 is the default governing statute; US/UK UCC/Restatement language is rejected.
    rule: "Governing law must cite the Indian Contract Act, 1872",
    check: (t: string) => /indian contract act,?\s*1872/i.test(t),
    severity: "HIGH",
    clauseHint: "Governing Law",
  },
  {
    id: "DPDP_MISSING",
    // DPDP Act 2023 applies whenever personal data of Indian data principals is processed.
    rule: "Agreements handling personal data must cite the DPDP Act, 2023",
    check: (t: string) => /digital personal data protection act,?\s*2023|dpdp act,?\s*2023/i.test(t),
    severity: "MEDIUM",
    clauseHint: "Personal Data",
  },
  {
    id: "NONCOMPETE_POST_TERM",
    // Section 27 of the Indian Contract Act, 1872 voids agreements in restraint of trade.
    rule: "Post-termination non-competes are generally void under s.27, Indian Contract Act 1872",
    check: (t: string) => {
      // Template language that disclaims a post-term restraint is compliant.
      if (/not a non-compete|non-compete would be void|nothing in this agreement restrains/i.test(t)) {
        return true;
      }
      const hasNonCompete = /non-?compete|restraint of trade/i.test(t);
      if (!hasNonCompete) return true;
      const postTerm = /post-?termination|after (the )?terminat|years? (post|after)/i.test(t);
      return !postTerm;
    },
    severity: "HIGH",
    clauseHint: "Non-compete / Restraint",
  },
];

export function runComplianceRules(contractText: string) {
  return COMPLIANCE_RULES.filter((rule) => !rule.check(contractText)).map((rule) => ({
    clause: rule.clauseHint,
    riskLevel: rule.severity,
    suggestion: rule.rule,
    ruleId: rule.id,
  }));
}
