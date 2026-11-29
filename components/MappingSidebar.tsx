"use client";

import { clauseNumberFromFlag } from "@lib/mapping";
import type { MatterEvent, RedFlag, RequirementMapping } from "@lib/types";
import { useEffect, useRef } from "react";

type MappingSidebarProps = {
  mapping: RequirementMapping[];
  selectedClause: string | null;
  selectedReqId?: string | null;
  focusNonce?: number;
  onSelectClause: (clauseNumber: string, reqId?: string) => void;
  onAddNow: (inputKey: string, label: string) => void;
  redFlags: RedFlag[];
  reviewed: boolean;
  approved: boolean;
  onReview: () => void;
  onApprove: () => void;
  onExport: () => void;
  onRevise: () => void;
  isReviewing: boolean;
  hasDraft: boolean;
  approvedAt?: string;
  versionHash?: string;
  events?: MatterEvent[];
  overrideHigh?: boolean;
  onOverrideHigh?: () => void;
  onCompare?: () => void;
  canCompare?: boolean;
  comparing?: boolean;
  templateId?: string;
  templateVersion?: string;
};

function flagClass(level: string) {
  if (level === "HIGH") return "flag-conflict";
  if (level === "MEDIUM") return "flag-missing";
  return "flag-ok";
}

function flagLabel(level: string) {
  if (level === "HIGH") return "Conflict";
  if (level === "MEDIUM") return "Missing";
  return "Traced";
}

export default function MappingSidebar({
  mapping,
  selectedClause,
  selectedReqId,
  focusNonce = 0,
  onSelectClause,
  onAddNow,
  redFlags,
  reviewed,
  approved,
  onReview,
  onApprove,
  onExport,
  onRevise,
  isReviewing,
  hasDraft,
  overrideHigh = false,
  onOverrideHigh,
  onCompare,
  canCompare,
  comparing,
}: MappingSidebarProps) {
  const reviewBodyRef = useRef<HTMLDivElement>(null);
  const userReqs = mapping.filter((row) => !row.inputKey.endsWith("_MANDATE"));
  const traced = mapping.filter((row) => row.status !== "missing").length;
  const highCount = redFlags.filter((flag) => flag.riskLevel === "HIGH").length;
  const blocked = reviewed && highCount > 0 && !overrideHigh && !approved;

  useEffect(() => {
    if (!selectedReqId || !reviewBodyRef.current) return;
    const node = reviewBodyRef.current.querySelector<HTMLElement>(`[data-req="${selectedReqId}"]`);
    if (!node) return;
    const frame = reviewBodyRef.current.getBoundingClientRect();
    const box = node.getBoundingClientRect();
    if (box.top < frame.top || box.bottom > frame.bottom) {
      reviewBodyRef.current.scrollTo({
        top: reviewBodyRef.current.scrollTop + (box.top - frame.top) - 16,
        behavior: "smooth",
      });
    }
    node.classList.remove("flash");
    void node.offsetWidth;
    node.classList.add("flash");
  }, [selectedReqId, focusNonce]);

  return (
    <aside className="pane pane-review" aria-labelledby="reviewLabel">
      <header className="pane-head">
        <div>
          <h3 id="reviewLabel">Review</h3>
          <p>Requirements, flags and sign-off</p>
        </div>
      </header>

      <div className="review-body" ref={reviewBodyRef}>
        <div>
          <p className="side-label">
            Flags <span>{reviewed ? (approved ? redFlags.length + 1 : redFlags.length) : 0}</span>
          </p>
          {!reviewed ? (
            <p className="req-empty">No flags yet.</p>
          ) : (
            <div className="flags">
              {approved ? (
                <div className="flag flag-ok">
                  <b>Approved</b>
                  {traced} of {mapping.length} clauses traced and approved. Version locked.
                </div>
              ) : redFlags.length === 0 ? (
                <div className="flag flag-ok">
                  <b>Traced</b>
                  {traced} of {mapping.length} items linked. Indian GST, seat and DPDP clauses are present.
                </div>
              ) : null}
              {redFlags.map((flag, index) => {
                const clauseNumber = clauseNumberFromFlag(flag, mapping);
                const active = Boolean(clauseNumber && selectedClause === clauseNumber);
                return (
                  <button
                    key={`${flag.clause}-${index}`}
                    type="button"
                    className={`flag ${flagClass(flag.riskLevel)} ${active ? "is-active" : ""}`}
                    disabled={!clauseNumber}
                    onClick={() => {
                      if (clauseNumber) onSelectClause(clauseNumber);
                    }}
                  >
                    <b>
                      {flagLabel(flag.riskLevel)}
                      {flag.ruleId ? ` · ${flag.ruleId}` : ""}
                    </b>
                    {flag.clause} — {flag.suggestion}
                    {clauseNumber ? <span className="flag-meta">Show clause {clauseNumber}</span> : null}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div>
          <p className="side-label">
            Requirements <span>{userReqs.length}</span>
          </p>
          {userReqs.length === 0 ? (
            <p className="req-empty">Requirements appear as the agent gathers them.</p>
          ) : (
            <ul className="req-list">
              {userReqs.map((row) => (
                <li key={row.id}>
                  <button
                    type="button"
                    data-req={row.id}
                    className={selectedReqId === row.id || (!selectedReqId && selectedClause === row.clauseNumber) ? "is-active" : ""}
                    title={`Show clause ${row.clauseNumber} in the draft`}
                    onClick={() => onSelectClause(row.clauseNumber, row.id)}
                  >
                    <b>{row.reqId ?? "R"}</b>
                    <span>
                      {row.userInput}
                      <small>
                        Clause {row.clauseNumber} ·{" "}
                        {row.status === "missing" ? "missing" : row.status === "inferred" ? "inferred default" : "from intake"}
                      </small>
                    </span>
                  </button>
                  {row.status === "missing" ? (
                    <button
                      type="button"
                      className="chip chip-req"
                      style={{ marginTop: 6 }}
                      onClick={() => onAddNow(row.inputKey, row.userInput)}
                    >
                      Add now
                    </button>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="signoff">
        {!reviewed ? (
          <button type="button" className="btn btn-approve" disabled={!hasDraft || isReviewing} onClick={onReview}>
            {isReviewing ? "Checking rules…" : "Run compliance review"}
          </button>
        ) : (
          <button
            type="button"
            className={`btn btn-approve ${approved ? "done" : ""}`}
            disabled={!hasDraft || approved || blocked}
            onClick={onApprove}
          >
            {approved ? "✓ Approved by lawyer" : blocked ? "Resolve HIGH flags to approve" : "Lawyer approves"}
          </button>
        )}
        <button type="button" className="btn btn-export" disabled={!approved} onClick={onExport}>
          ⇩ Export .docx
        </button>
        <p className="signoff-note">
          {approved
            ? "Export creates an editable file for your own process. Nothing is signed or sent."
            : blocked
              ? "Approval stays locked until HIGH flags are resolved. The agent never signs or sends."
              : "Approval unlocks once every flag is resolved. The agent never signs or sends."}
          {blocked && onOverrideHigh ? (
            <>
              {" "}
              <button type="button" className="text-btn" onClick={onOverrideHigh}>
                {overrideHigh ? "HIGH override on" : "Override HIGH"}
              </button>
            </>
          ) : null}
          {canCompare && onCompare ? (
            <>
              {" "}
              <button type="button" className="text-btn" onClick={onCompare}>
                {comparing ? "Hide redline" : "Compare with previous"}
              </button>
            </>
          ) : null}
          {approved ? (
            <>
              {" "}
              <button type="button" className="text-btn" onClick={onRevise}>
                Create revision
              </button>
            </>
          ) : null}
        </p>
      </div>
    </aside>
  );
}
