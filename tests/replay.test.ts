import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { join } from "node:path";
import { runComplianceRules } from "../lib/compliance-rules";
import { assembleDraft } from "../lib/draft-core";
import { ingestBrief, inferContractType } from "../lib/ingest";
import { extractInputs, resolveIntake } from "../lib/intake";
import { INDIAN_FREELANCER_TEMPLATE, injectVariables, leftoverPlaceholders } from "../lib/legal-templates";
import { reviewContract } from "../lib/review";
import type { ChatMessage } from "../lib/types";

const FIX = join(process.cwd(), "tests", "fixtures");

function loadJson<T>(name: string): T {
  return JSON.parse(readFileSync(join(FIX, name), "utf8")) as T;
}

describe("fixture replay without Groq", () => {
  it("test1 empty NDA asks for Party A and does not draft", () => {
    const fixture = loadJson<{ messages: ChatMessage[]; contractType: string }>("test1-draft.json");
    const result = assembleDraft(fixture.messages ?? [], fixture.contractType);
    assert.equal(result.status, "clarify");
    assert.equal(result.intake.askedField, "PARTY_A");
    assert.match(result.intake.question, /Party A/i);
  });

  it("test2 labeled NDA extracts parties and city, then asks to confirm duration instead of silent default", () => {
    const fixture = loadJson<{
      messages: ChatMessage[];
      contractType: string;
      userInputs: Record<string, unknown>;
    }>("test2-draft.json");
    const result = assembleDraft(fixture.messages, fixture.contractType, fixture.userInputs);
    assert.equal(result.status, "clarify");
    assert.equal(result.intake.extracted.PARTY_A, "TechCorp Pvt Ltd");
    assert.equal(result.intake.extracted.PARTY_B, "Innovate Solutions");
    assert.equal(result.intake.extracted.CITY, "Bengaluru");
    assert.equal(result.intake.askedField, "DURATION");
    assert.ok((result.intake.options?.length ?? 0) > 0);
  });

  it("test3 non-compliant text flags rules only (no Groq extras)", () => {
    const fixture = loadJson<{ contractText: string }>("test3-review.json");
    const flags = reviewContract(fixture.contractText, []);
    const ids = flags.map((flag) => flag.ruleId).sort();
    assert.deepEqual(ids, [
      "ARBITRATION_MISSING",
      "DPDP_MISSING",
      "GST_MISSING",
      "ICA_MISSING",
      "JURISDICTION_INVALID",
      "NONCOMPETE_POST_TERM",
    ]);
    assert.equal(
      flags.some((flag) => !flag.ruleId),
      false,
    );
  });

  it("sequential freelancer short answers bind and do not loop", () => {
    const fixture = loadJson<{ messages: ChatMessage[]; contractType: string }>("test-sequential.json");
    const extracted = extractInputs(fixture.messages, "Indian Freelancer Agreement");
    assert.equal(extracted.CLIENT, "PB");
    assert.equal(extracted.FREELANCER, "PMO");
    assert.match(extracted.SCOPE, /website/i);
    assert.equal(extracted.AMOUNT, "₹30,000");
    const intake = resolveIntake(fixture.messages, "Indian Freelancer Agreement");
    assert.equal(intake.complete, false);
    assert.equal(intake.askedField, "PAYMENT_TERMS");
    assert.notEqual(intake.askedField, "CLIENT");
    assert.notEqual(intake.askedField, "FREELANCER");
  });

  it("complete freelancer template with GST/ICA/Arb/DPDP/Bengaluru has zero rule flags", () => {
    const draft = injectVariables(INDIAN_FREELANCER_TEMPLATE, {
      CLIENT: "PB",
      FREELANCER: "PMO",
      SCOPE: "freelance website",
      AMOUNT: "₹30,000",
      PAYMENT_TERMS: "in full within fifteen (15) days of a GST-compliant invoice",
      CITY: "Bengaluru",
    });
    assert.equal(leftoverPlaceholders(draft).length, 0);
    assert.deepEqual(runComplianceRules(draft), []);
    assert.deepEqual(reviewContract(draft, []), []);
  });

  it("sequential plus confirm chips drafts locally without Groq", () => {
    const fixture = loadJson<{ messages: ChatMessage[] }>("test-sequential.json");
    const messages: ChatMessage[] = [
      ...fixture.messages,
      { role: "assistant", content: "How should the fee be paid?" },
      {
        role: "user",
        content: "in full within fifteen (15) days of a GST-compliant invoice",
      },
      { role: "assistant", content: "Which Indian city is the arbitration seat and exclusive court forum?" },
      { role: "user", content: "Bengaluru" },
    ];
    const result = assembleDraft(messages, "Indian Freelancer Agreement");
    assert.equal(result.status, "draft");
    if (result.status !== "draft") return;
    assert.match(result.injected, /PB/);
    assert.match(result.injected, /PMO/);
    assert.match(result.injected, /courts in Bengaluru, India/i);
    assert.match(result.injected, /Indian Contract Act, 1872/);
    assert.match(result.injected, /Arbitration and Conciliation Act, 1996/);
    assert.match(result.injected, /DPDP Act, 2023/);
    assert.equal(result.template.id, "indian-freelancer");
    assert.ok(result.template.version);
    assert.deepEqual(runComplianceRules(result.injected), []);
    const inferred = result.mapping.filter((row) => row.status === "inferred" || row.status === "missing");
    assert.equal(inferred.length, 0);
    assert.deepEqual(reviewContract(result.injected, result.mapping), []);
  });

  it("ingests a pasted term sheet and binds parties, fee and city", () => {
    const type = inferContractType("MSA between Kaveri Fintech and Sahyadri Software for a loan portal");
    assert.equal(type, "Indian Master Services Agreement");
    const extracted = ingestBrief(
      `BRIEF:\nClient: Kaveri Fintech Pvt Ltd\nService provider: Sahyadri Software Solutions LLP\nScope: loan-servicing web portal\nFee: 48 lakh\nCity: Bengaluru\nTerm: 12 months`,
      type,
    );
    assert.equal(extracted.CLIENT, "Kaveri Fintech Pvt Ltd");
    assert.equal(extracted.SERVICE_PROVIDER, "Sahyadri Software Solutions LLP");
    assert.match(extracted.SCOPE ?? "", /loan-servicing/i);
    assert.equal(extracted.AMOUNT, "₹48,00,000");
    assert.equal(extracted.CITY, "Bengaluru");
    const result = assembleDraft(
      [
        { role: "assistant", content: "I read the term sheet." },
        {
          role: "user",
          content:
            "BRIEF:\nClient: Kaveri Fintech Pvt Ltd\nService provider: Sahyadri Software Solutions LLP\nScope: loan-servicing web portal\nFee: 48 lakh\nPayment terms: in full within fifteen (15) days of a GST-compliant invoice\nTerm: twelve (12) months\nCity: Bengaluru",
        },
      ],
      "Indian Master Services Agreement",
    );
    assert.equal(result.status, "draft");
    if (result.status !== "draft") return;
    assert.match(result.injected, /Master Services Agreement/);
    assert.match(result.injected, /Kaveri Fintech/);
    assert.equal(result.leftover.length, 0);
  });
});
