"use client";

import { lawForClause } from "@lib/clause-meta";
import { lineDiff } from "@lib/diff";
import { parseClauses } from "@lib/mapping";
import type { ContractType, RedFlag, RequirementMapping } from "@lib/types";
import { useEffect, useRef, useState } from "react";

type ContractViewerProps = {
  contractDraft: string | null;
  mapping: RequirementMapping[];
  selectedClause: string | null;
  selectedReqId?: string | null;
  focusNonce?: number;
  onSelectClause: (clauseNumber: string, reqId?: string) => void;
  contractType: ContractType;
  approved: boolean;
  status: "idle" | "clarify" | "draft" | "review" | "approved";
  comparing?: boolean;
  previousDraft?: string | null;
  redFlags?: RedFlag[];
};

function scrollChildInto(container: HTMLElement, child: HTMLElement) {
  const frame = container.getBoundingClientRect();
  const box = child.getBoundingClientRect();
  if (box.top >= frame.top && box.bottom <= frame.bottom) return;
  container.scrollTo({
    top: container.scrollTop + (box.top - frame.top) - 24,
    behavior: "smooth",
  });
}

export default function ContractViewer({
  contractDraft,
  mapping,
  selectedClause,
  selectedReqId,
  focusNonce = 0,
  onSelectClause,
  contractType,
  approved,
  status,
  comparing,
  previousDraft,
  redFlags = [],
}: ContractViewerProps) {
  const [openLaw, setOpenLaw] = useState<string | null>(null);
  const docRef = useRef<HTMLDivElement>(null);
  const clauses = contractDraft ? parseClauses(contractDraft) : [];
  const title =
    contractType === "Indian Freelancer Agreement"
      ? "Independent Contractor Agreement"
      : contractType === "Indian Master Services Agreement"
        ? "Master Services Agreement"
        : contractType === "Indian Service Agreement"
          ? "Service Agreement"
          : "Mutual Non-Disclosure Agreement";

  const pill =
    status === "approved"
      ? { cls: "is-ok", text: "Approved" }
      : status === "review" || status === "draft"
        ? { cls: "is-review", text: status === "draft" ? "Draft v1" : "Ready for approval" }
        : { cls: "", text: "Not started" };

  const previousClauses = previousDraft ? parseClauses(previousDraft) : [];

  useEffect(() => {
    if (!selectedClause || !docRef.current) return;
    const node = docRef.current.querySelector<HTMLElement>(`[data-clause="${selectedClause}"]`);
    if (!node) return;
    scrollChildInto(docRef.current, node);
    node.classList.remove("is-flash");
    void node.offsetWidth;
    node.classList.add("is-flash");
  }, [selectedClause, focusNonce]);

  const heading = contractDraft?.split("\n")[0]?.replace(/^#\s*/, "") ?? title;
  const subtitle = contractDraft
    ?.split("\n")
    .slice(1, 4)
    .filter((line) => line.startsWith("**"))
    .map((line) => line.replaceAll("*", ""))
    .join(" · ");

  return (
    <section className="pane pane-doc" aria-labelledby="docLabel">
      <header className="pane-head doc-head">
        <div>
          <h3 id="docLabel">Draft agreement</h3>
          <p>
            {clauses.length ? `${clauses.length} clauses` : "Waiting for a template"}
            {mapping.filter((row) => row.status !== "missing").length
              ? ` · ${mapping.filter((row) => row.status !== "missing").length} traced`
              : ""}
          </p>
        </div>
        <span className={`status-pill ${pill.cls}`}>{pill.text}</span>
      </header>

      <div className="doc" ref={docRef}>
        {!contractDraft ? (
          <div className="doc-empty">
            <svg width="44" height="44" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M7 3h7l5 5v13H7z" stroke="currentColor" strokeWidth="1.3" />
              <path d="M14 3v5h5M10 12h6M10 15h6M10 18h4" stroke="currentColor" strokeWidth="1.3" />
            </svg>
            <p>
              Pick a template on the left to begin.
              <br />
              The draft will assemble here, clause by clause, from the approved Indian form.
            </p>
          </div>
        ) : (
          <>
            <div className="doc-title">
              <h4>{heading}</h4>
              {subtitle ? <p>{subtitle}</p> : null}
            </div>
            {clauses.map((clause) => {
              const reqs = mapping.filter(
                (row) => row.clauseNumber === clause.number && row.status !== "missing",
              );
              const laws = lawForClause(contractType, clause.number);
              const active = selectedClause === clause.number;
              const flag = redFlags.find((item) => item.clause.includes(clause.number) || item.clause.toLowerCase().includes(clause.title.toLowerCase().slice(0, 18)));
              const prev = previousClauses.find((item) => item.number === clause.number);
              const tracked = comparing && prev ? lineDiff(prev.body, clause.body) : null;
              const mark =
                flag?.riskLevel === "HIGH" ? "is-conflict" : flag?.riskLevel === "MEDIUM" ? "is-missing" : "";
              return (
                <article
                  key={clause.number}
                  data-clause={clause.number}
                  className={`clause ${active ? "is-active" : ""} ${approved ? "is-approved" : ""} ${mark}`}
                  onClick={() => onSelectClause(clause.number)}
                >
                  <h5>
                    <span>{clause.number.padStart(2, "0")}</span>
                    {clause.title}
                    {flag ? <em className="track-tag">{flag.riskLevel === "HIGH" ? "Conflict" : "Missing"}</em> : null}
                    {tracked?.some((line) => line.op !== "eq") ? <em className="track-tag">Redline</em> : null}
                  </h5>
                  {tracked ? (
                    <div className="clause-redline" aria-label="Tracked changes">
                      {tracked.map((line, index) => (
                        <p key={`${clause.number}-${index}`} className={`diff-${line.op}`}>
                          {line.text.replaceAll("**", "") || " "}
                        </p>
                      ))}
                    </div>
                  ) : (
                    <p>{clause.body.replaceAll("**", "")}</p>
                  )}
                  <div className="chips">
                    {reqs.slice(0, 3).map((row) => (
                      <button
                        key={row.id}
                        type="button"
                        className={`chip chip-req ${selectedReqId === row.id ? "is-active" : ""}`}
                        onClick={(event) => {
                          event.stopPropagation();
                          onSelectClause(clause.number, row.id);
                        }}
                      >
                        ↳ {row.reqId ?? row.inputKey} · {row.clauseTitle}
                      </button>
                    ))}
                    {laws.map((law) => (
                      <button
                        key={law.id}
                        type="button"
                        className="chip chip-law"
                        onClick={(event) => {
                          event.stopPropagation();
                          setOpenLaw((current) => (current === `${clause.number}-${law.id}` ? null : `${clause.number}-${law.id}`));
                        }}
                      >
                        {law.label}
                      </button>
                    ))}
                  </div>
                  {laws.map((law) =>
                    openLaw === `${clause.number}-${law.id}` ? (
                      <p key={`${law.id}-note`} className="law-note">
                        {law.note}
                      </p>
                    ) : null,
                  )}
                </article>
              );
            })}
            {approved ? <div className="approved-stamp">Approved · lawyer · version locked</div> : null}
          </>
        )}
      </div>
    </section>
  );
}
