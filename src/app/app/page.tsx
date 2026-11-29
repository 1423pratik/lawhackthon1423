"use client";

import ChatPanel from "@components/ChatPanel";
import ContractViewer from "@components/ContractViewer";
import HoodLog, { HoodButton } from "@components/HoodLog";
import MappingSidebar from "@components/MappingSidebar";
import MatterRail from "@components/MatterRail";
import { buildHoodLog } from "@lib/hood-log";
import { inferContractType } from "@lib/ingest";
import { downloadAgreementDocx } from "@lib/export-doc";
import { fieldsFor, nextQuestion, normalizeContractType } from "@lib/intake";
import { readVaultRaw } from "@lib/vault";
import { TEMPLATE_CATALOG } from "@lib/legal-templates";
import {
  deleteMatter,
  draftHash,
  exportMatterPack,
  getActiveMatterId,
  listMatters,
  mergeMatterLists,
  normalizeMatter,
  pushEvent,
  replaceMatters,
  saveMatter,
  setActiveMatterId,
  type MatterRecord,
} from "@lib/matters";
import type {
  AnswerOption,
  ChatMessage,
  ContractType,
  DraftResponse,
  MatterEvent,
  RedFlag,
  RequirementMapping,
  ReviewResponse,
} from "@lib/types";
import { apiFetch, getWorkspaceId } from "@lib/workspace";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

const STEPS = ["Template", "Clarify", "Draft", "Review", "Approve"] as const;

function newId() {
  return crypto.randomUUID();
}

export default function WorkspacePage() {
  const [matterId, setMatterId] = useState<string>("");
  const [matters, setMatters] = useState<MatterRecord[]>([]);
  const [pickingTemplate, setPickingTemplate] = useState(true);
  const [contractType, setContractType] = useState<ContractType>("Indian Mutual NDA");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [contractDraft, setContractDraft] = useState<string | null>(null);
  const [mapping, setMapping] = useState<RequirementMapping[]>([]);
  const [redFlags, setRedFlags] = useState<RedFlag[]>([]);
  const [selectedClause, setSelectedClause] = useState<string | null>(null);
  const [selectedReqId, setSelectedReqId] = useState<string | null>(null);
  const [focusNonce, setFocusNonce] = useState(0);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isReviewing, setIsReviewing] = useState(false);
  const [reviewed, setReviewed] = useState(false);
  const [approved, setApproved] = useState(false);
  const [approvedAt, setApprovedAt] = useState<string | undefined>();
  const [version, setVersion] = useState(1);
  const [versionHash, setVersionHash] = useState<string | undefined>();
  const [options, setOptions] = useState<AnswerOption[]>([]);
  const [why, setWhy] = useState<string | undefined>();
  const [matterTitle, setMatterTitle] = useState("ClauseCraft · New matter");
  const [hydrated, setHydrated] = useState(false);
  const [events, setEvents] = useState<MatterEvent[]>([]);
  const [templateId, setTemplateId] = useState<string | undefined>();
  const [templateVersion, setTemplateVersion] = useState<string | undefined>();
  const [lastApprovedDraft, setLastApprovedDraft] = useState<string | null>(null);
  const [overrideHigh, setOverrideHigh] = useState(false);
  const [comparing, setComparing] = useState(false);
  const [hoodOpen, setHoodOpen] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const skipSave = useRef(true);

  const focusMapping = useCallback((clauseNumber: string, reqId?: string) => {
    setSelectedClause(clauseNumber);
    setSelectedReqId(reqId ?? null);
    setFocusNonce((value) => value + 1);
  }, []);

  const stepIndex = useMemo(() => {
    if (pickingTemplate) return 0;
    if (!contractDraft) return 1;
    if (!reviewed) return 2;
    if (!approved) return 3;
    return 4;
  }, [pickingTemplate, contractDraft, reviewed, approved]);

  const status = approved ? "approved" : reviewed ? "review" : contractDraft ? "draft" : pickingTemplate ? "idle" : "clarify";

  const hoodLines = useMemo(
    () =>
      buildHoodLog({
        pickingTemplate,
        contractType,
        templateId,
        templateVersion,
        messages,
        mapping,
        contractDraft,
        redFlags,
        reviewed,
        approved,
        versionHash,
        events,
      }),
    [
      pickingTemplate,
      contractType,
      templateId,
      templateVersion,
      messages,
      mapping,
      contractDraft,
      redFlags,
      reviewed,
      approved,
      versionHash,
      events,
    ],
  );

  const snapshot = useCallback((): MatterRecord => {
    return {
      id: matterId,
      title: matterTitle,
      contractType,
      pickingTemplate,
      messages,
      contractDraft,
      mapping,
      redFlags,
      reviewed,
      approved,
      approvedAt,
      version,
      versionHash,
      options,
      why,
      updatedAt: new Date().toISOString(),
      templateId,
      templateVersion,
      events,
      lastApprovedDraft,
      workspaceId: typeof window === "undefined" ? undefined : getWorkspaceId(),
    };
  }, [
    matterId,
    matterTitle,
    contractType,
    pickingTemplate,
    messages,
    contractDraft,
    mapping,
    redFlags,
    reviewed,
    approved,
    approvedAt,
    version,
    versionHash,
    options,
    why,
    templateId,
    templateVersion,
    events,
    lastApprovedDraft,
  ]);

  function hydrate(record: MatterRecord) {
    skipSave.current = true;
    setMatterId(record.id);
    setContractType(record.contractType);
    setPickingTemplate(record.pickingTemplate);
    setMessages(record.messages);
    setContractDraft(record.contractDraft);
    setMapping(record.mapping);
    setRedFlags(record.redFlags);
    setReviewed(record.reviewed);
    setApproved(record.approved);
    setApprovedAt(record.approvedAt);
    setVersion(record.version);
    setVersionHash(record.versionHash);
    setOptions(record.options);
    setWhy(record.why);
    setMatterTitle(record.title);
    setEvents(record.events ?? []);
    setTemplateId(record.templateId);
    setTemplateVersion(record.templateVersion);
    setLastApprovedDraft(record.lastApprovedDraft ?? null);
    setOverrideHigh(false);
    setComparing(false);
    setSelectedClause(null);
    setSelectedReqId(null);
    setInput("");
    setActiveMatterId(record.id);
  }

  function blankMatter(id = newId()) {
    skipSave.current = true;
    setMatterId(id);
    setPickingTemplate(true);
    setMessages([]);
    setContractDraft(null);
    setMapping([]);
    setRedFlags([]);
    setSelectedClause(null);
    setSelectedReqId(null);
    setInput("");
    setReviewed(false);
    setApproved(false);
    setApprovedAt(undefined);
    setVersion(1);
    setVersionHash(undefined);
    setOptions([]);
    setWhy(undefined);
    setMatterTitle("ClauseCraft · New matter");
    setEvents([]);
    setTemplateId(undefined);
    setTemplateVersion(undefined);
    setLastApprovedDraft(null);
    setOverrideHigh(false);
    setComparing(false);
    setActiveMatterId(id);
  }

  async function persist(record: MatterRecord) {
    const next = saveMatter(record);
    setMatters(next);
    try {
      await apiFetch("/api/matters", { method: "POST", body: JSON.stringify(record) });
    } catch {
      /* local vault remains source of truth */
    }
  }

  useEffect(() => {
    getWorkspaceId();
    const saved = listMatters();
    const active = getActiveMatterId();
    const found = saved.find((item) => item.id === active) ?? saved[0];
    setMatters(saved);
    if (found) hydrate(found);
    else setMatterId(newId());
    setHydrated(true);
    void (async () => {
      const vaultRaw = await readVaultRaw();
      const vault = vaultRaw.map((item) => normalizeMatter(item as Partial<MatterRecord>)).filter((item) => item.id);
      const remote = await apiFetch("/api/matters")
        .then((response) => response.json())
        .then((data: { matters?: MatterRecord[] }) => (Array.isArray(data.matters) ? data.matters.map(normalizeMatter) : []))
        .catch(() => [] as MatterRecord[]);
      const merged = mergeMatterLists(listMatters(), mergeMatterLists(vault, remote));
      if (merged.length) {
        replaceMatters(merged);
        setMatters(merged);
        const currentActive = getActiveMatterId();
        const restore = merged.find((item) => item.id === currentActive) ?? merged[0];
        if (restore) hydrate(restore);
      }
      const tmpl = new URLSearchParams(window.location.search).get("template");
      if (tmpl) {
        pickTemplate(normalizeContractType(tmpl));
      }
    })();
  }, []);

  useEffect(() => {
    if (!hydrated || !matterId) return;
    if (skipSave.current) {
      skipSave.current = false;
      return;
    }
    const worthSaving = !pickingTemplate || messages.length > 0 || Boolean(contractDraft) || approved;
    if (!worthSaving) return;
    void persist(snapshot());
  }, [hydrated, matterId, snapshot, pickingTemplate, messages.length, contractDraft, approved]);

  function pickTemplate(type: ContractType) {
    if (approved) return;
    const tmpl = TEMPLATE_CATALOG.find((item) => item.type === type);
    setContractType(type);
    setPickingTemplate(false);
    setReviewed(false);
    setApproved(false);
    setApprovedAt(undefined);
    setContractDraft(null);
    setMapping([]);
    setRedFlags([]);
    setTemplateId(tmpl?.id);
    setTemplateVersion(tmpl?.version);
    const first = fieldsFor(type)[0];
    setMessages([{ role: "assistant", content: first.question }]);
    setWhy(first.why);
    setOptions(first.options ?? []);
    setMatterTitle(`ClauseCraft · ${type}`);
    setEvents([{ at: new Date().toISOString(), type: "template", note: `${type} ${tmpl?.version ?? ""}`.trim() }]);
  }

  async function callDraft(nextMessages: ChatMessage[], type = contractType) {
    if (approved) return;
    setIsLoading(true);
    try {
      const response = await apiFetch("/api/draft", {
        method: "POST",
        body: JSON.stringify({ messages: nextMessages, contractType: type, userInputs: {} }),
      });
      const data = (await response.json()) as DraftResponse;
      const requirementMapping = data.requirementMapping ?? data.mapping ?? [];
      setMapping(requirementMapping);
      setContractDraft(data.contractDraft);
      setOptions(data.options ?? []);
      setWhy(data.why);
      if (data.matterTitle) setMatterTitle(data.matterTitle);
      if (data.templateId) setTemplateId(data.templateId);
      if (data.templateVersion) setTemplateVersion(data.templateVersion);
      if (data.chatMessage) {
        setMessages([...nextMessages, { role: "assistant", content: data.chatMessage }]);
      } else {
        setMessages(nextMessages);
      }
      if (data.contractDraft) {
        setReviewed(false);
        setApproved(false);
        setEvents((current) => [
          ...current,
          { at: new Date().toISOString(), type: "drafted", note: data.templateId },
        ]);
        void runReview(data.contractDraft, type, requirementMapping);
      }
    } catch (err) {
      console.error(err);
      setMessages([...nextMessages, { role: "assistant", content: nextQuestion(type, {}) }]);
    } finally {
      setIsLoading(false);
    }
  }

  function handleSend(text?: string) {
    const value = (text ?? input).trim();
    if (!value || isLoading || pickingTemplate || approved) return;
    const nextMessages: ChatMessage[] = [...messages, { role: "user", content: value }];
    setInput("");
    setMessages(nextMessages);
    setOptions([]);
    void callDraft(nextMessages);
  }

  function handlePasteBrief(text: string) {
    if (!text.trim() || isLoading || approved) return;
    const type = pickingTemplate ? inferContractType(text) : contractType;
    const tmpl = TEMPLATE_CATALOG.find((item) => item.type === type);
    setContractType(type);
    setPickingTemplate(false);
    setReviewed(false);
    setApproved(false);
    setApprovedAt(undefined);
    setContractDraft(null);
    setMapping([]);
    setRedFlags([]);
    setTemplateId(tmpl?.id);
    setTemplateVersion(tmpl?.version);
    const blob = /^BRIEF\s*:/i.test(text) ? text : `BRIEF:\n${text}`;
    const nextMessages: ChatMessage[] = [
      { role: "assistant", content: "I read the term sheet / email. I'll extract what I can and ask only for gaps." },
      { role: "user", content: blob },
    ];
    setInput("");
    setMessages(nextMessages);
    setWhy("Extracted from the brief. I will not invent missing commercials.");
    setOptions([]);
    setMatterTitle(`ClauseCraft · ${type}`);
    setEvents([{ at: new Date().toISOString(), type: "ingest", note: type }]);
    void callDraft(nextMessages, type);
  }

  async function runReview(text = contractDraft, type = contractType, map = mapping) {
    if (!text || approved) return;
    setIsReviewing(true);
    try {
      const response = await apiFetch("/api/review", {
        method: "POST",
        body: JSON.stringify({ contractText: text, contractType: type, mapping: map, askModel: false }),
      });
      const data = (await response.json()) as ReviewResponse;
      setRedFlags(data.redFlags ?? []);
      setReviewed(true);
      setEvents((current) => [
        ...current,
        { at: new Date().toISOString(), type: "reviewed", note: `${(data.redFlags ?? []).length} flags` },
      ]);
    } catch (err) {
      console.error(err);
      setReviewed(true);
    } finally {
      setIsReviewing(false);
    }
  }

  function handleApprove() {
    if (!contractDraft) return;
    const high = redFlags.filter((flag) => flag.riskLevel === "HIGH");
    if (high.length && !overrideHigh) return;
    const stamp = new Date().toISOString();
    const hash = draftHash(contractDraft);
    const nextEvents = [
      ...events,
      { at: stamp, type: "approved", note: hash },
    ];
    setApproved(true);
    setApprovedAt(stamp);
    setVersionHash(hash);
    setEvents(nextEvents);
    setLastApprovedDraft(contractDraft);
    skipSave.current = true;
    void persist({
      ...snapshot(),
      approved: true,
      approvedAt: stamp,
      versionHash: hash,
      events: nextEvents,
      lastApprovedDraft: contractDraft,
      updatedAt: stamp,
    });
  }

  async function handleExport() {
    if (!contractDraft || !approved) return;
    await downloadAgreementDocx(`${matterTitle.replaceAll(/[^\w]+/g, "-")}-v${version}`, {
      title: matterTitle,
      draft: contractDraft,
      mapping,
      approvedAt,
      versionHash,
    });
    setEvents((current) => pushEvent({ ...snapshot(), events: current }, "exported").events);
  }

  function handleRevise() {
    const nextVersion = version + 1;
    const record: MatterRecord = {
      ...snapshot(),
      id: newId(),
      title: matterTitle.replace(/ · rev \d+$/, "") + ` · rev ${nextVersion}`,
      approved: false,
      approvedAt: undefined,
      reviewed: true,
      version: nextVersion,
      versionHash: undefined,
      lastApprovedDraft: contractDraft,
      events: [...events, { at: new Date().toISOString(), type: "revised", note: `v${nextVersion}` }],
      updatedAt: new Date().toISOString(),
    };
    hydrate(record);
    void persist(record);
  }

  function handleAddNow(inputKey: string, label: string) {
    if (approved) return;
    setInput(`${label.replace(" not provided", "")}: `);
    inputRef.current?.focus();
    void inputKey;
  }

  async function handleDelete(id: string) {
    const next = deleteMatter(id);
    setMatters(next);
    try {
      await apiFetch(`/api/matters?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    } catch {
      /* local delete still applied */
    }
    if (id === matterId) {
      if (next[0]) hydrate(next[0]);
      else blankMatter();
    }
  }

  function handleExportPack() {
    const blob = new Blob([exportMatterPack(getWorkspaceId(), listMatters())], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "clausecraft-matter-pack.json";
    link.click();
    URL.revokeObjectURL(url);
  }

  async function handleImportPack(file: File) {
    try {
      const parsed = JSON.parse(await file.text()) as { matters?: MatterRecord[] };
      const incoming = Array.isArray(parsed.matters) ? parsed.matters.map(normalizeMatter) : [];
      const merged = mergeMatterLists(listMatters(), incoming);
      replaceMatters(merged);
      setMatters(merged);
      await apiFetch("/api/matters/pack", {
        method: "POST",
        body: JSON.stringify({ version: 1, workspaceId: getWorkspaceId(), matters: merged }),
      });
      if (merged[0]) hydrate(merged[0]);
    } catch {
      window.alert("Could not import that matter pack.");
    }
  }

  return (
    <div className="cc-page">
      <header className="cc-nav">
        <a className="cc-brand" href="/">
          <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true">
            <rect width="32" height="32" rx="7" fill="#EAE6DF" />
            <path d="M20.5 10.5a7 7 0 1 0 0 11" stroke="#0E2B42" strokeWidth="2.6" fill="none" strokeLinecap="round" />
            <circle cx="22" cy="16" r="2" fill="#C8602D" />
          </svg>
          <span>ClauseCraft</span>
        </a>
        <p className="cc-nav-note">Held on this workspace until you delete it. Not used to train.</p>
      </header>

      <div className="cc-body">
        <MatterRail
          matters={matters}
          activeId={matterId || null}
          onOpen={(id) => {
            const found = matters.find((item) => item.id === id);
            if (found) hydrate(found);
          }}
          onNew={() => blankMatter()}
          onDelete={handleDelete}
          onExportPack={handleExportPack}
          onImportPack={handleImportPack}
        />

        <div className="window">
          <div className="win-bar">
            <span className="lights" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span className="win-title">{matterTitle}</span>
            <button type="button" className="win-reset" onClick={() => blankMatter()}>
              ↺ New matter
            </button>
          </div>

          <nav className="stepper" aria-label="Matter steps">
            <ol>
              {STEPS.map((label, index) => (
                <li key={label}>
                  <button
                    type="button"
                    className={approved || index < stepIndex ? "is-done" : index === stepIndex ? "is-active" : ""}
                  >
                    <span>{approved || index < stepIndex ? "✓" : index + 1}</span>
                    {label}
                  </button>
                </li>
              ))}
            </ol>
            <div className="progress" aria-hidden="true">
              <i style={{ width: `${((stepIndex + 1) / STEPS.length) * 100}%` }} />
            </div>
          </nav>

          <div className="narration">
            <span className="narr-tag">
              Step {stepIndex + 1} · {STEPS[stepIndex]}
            </span>
            <p>
              {stepIndex === 0 && "Pick a template or paste a term sheet / email. Drafts autosave in this browser vault."}
              {stepIndex === 1 && "One missing fact at a time. Confirm chips for city and payment — nothing is silently injected."}
              {stepIndex === 2 && "Clauses come from the template. Each one is linked to the requirement behind it."}
              {stepIndex === 3 && "Rules-only review by default. GST, seat and Arbitration Act 1996 are checked without sending the draft to a model."}
              {stepIndex === 4 && "Approval locks this version, stores a hash, and unlocks .docx export."}
            </p>
            <HoodButton open={hoodOpen} onToggle={() => setHoodOpen((value) => !value)} />
          </div>
          <HoodLog open={hoodOpen} stepLabel={`Step ${stepIndex + 1} · ${STEPS[stepIndex]}`} lines={hoodLines} />

          <div className="app-grid">
            <ChatPanel
              contractType={contractType}
              messages={messages}
              input={input}
              onInputChange={setInput}
              onSend={handleSend}
              isLoading={isLoading}
              inputRef={inputRef}
              options={options}
              why={why}
              pickingTemplate={pickingTemplate}
              onPickTemplate={pickTemplate}
              locked={approved}
              onPasteBrief={handlePasteBrief}
            />
            <ContractViewer
              contractDraft={contractDraft}
              mapping={mapping}
              selectedClause={selectedClause}
              selectedReqId={selectedReqId}
              focusNonce={focusNonce}
              onSelectClause={focusMapping}
              contractType={contractType}
              approved={approved}
              status={status}
              comparing={comparing}
              previousDraft={lastApprovedDraft}
              redFlags={redFlags}
            />
            <MappingSidebar
              mapping={mapping}
              selectedClause={selectedClause}
              selectedReqId={selectedReqId}
              focusNonce={focusNonce}
              onSelectClause={focusMapping}
              onAddNow={handleAddNow}
              redFlags={redFlags}
              reviewed={reviewed}
              approved={approved}
              onReview={() => void runReview()}
              onApprove={handleApprove}
              onExport={() => void handleExport()}
              onRevise={handleRevise}
              isReviewing={isReviewing}
              hasDraft={Boolean(contractDraft)}
              approvedAt={approvedAt}
              versionHash={versionHash}
              events={events}
              overrideHigh={overrideHigh}
              onOverrideHigh={() => setOverrideHigh(true)}
              onCompare={() => setComparing((value) => !value)}
              canCompare={Boolean(lastApprovedDraft && contractDraft && lastApprovedDraft !== contractDraft)}
              comparing={comparing}
              templateId={templateId}
              templateVersion={templateVersion}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
