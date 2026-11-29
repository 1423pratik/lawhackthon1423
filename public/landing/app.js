(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const T = (ms) => (reduce ? 0 : ms);

  /* ---------- scroll reveal ---------- */
  const io = "IntersectionObserver" in window ? new IntersectionObserver((es) => {
    es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }) : null;
  $$(".reveal").forEach((el, i) => {
    el.style.transitionDelay = (i % 4) * 70 + "ms";
    io ? io.observe(el) : el.classList.add("in");
  });

  /* ---------- statutory references (verified against the Indian Contract Act, 1872 & DPDP Act, 2023) ---------- */
  const LAW = {
    s10: { label: "ICA 1872 · s.10", note: "<b>Indian Contract Act, 1872, s.10</b> — agreements are contracts if made by the free consent of parties competent to contract, for a lawful consideration and with a lawful object. Check authority of signatories and recitals of consideration." },
    s55: { label: "ICA 1872 · s.55", note: "<b>Indian Contract Act, 1872, s.55</b> — effect of failure to perform at a fixed time where time is of the essence. State expressly whether delivery dates are of the essence." },
    s39: { label: "ICA 1872 · s.39", note: "<b>Indian Contract Act, 1872, s.39</b> — where a party refuses to perform, or disables itself from performing, its promise in its entirety, the other party may put an end to the contract. Express termination rights should sit alongside this." },
    s27: { label: "ICA 1872 · s.27", note: "<b>Indian Contract Act, 1872, s.27</b> — agreements in restraint of a lawful profession, trade or business are void to that extent. The restriction is therefore drafted to apply only during the term." },
    s73: { label: "ICA 1872 · s.73", note: "<b>Indian Contract Act, 1872, s.73</b> — compensation for loss or damage caused by breach; no compensation for remote and indirect loss or damage. The cap and exclusions should be read with this." },
    s74: { label: "ICA 1872 · s.74", note: "<b>Indian Contract Act, 1872, s.74</b> — where a sum is named in the contract for breach, the injured party may receive reasonable compensation not exceeding that sum. Delay damages should be a genuine pre-estimate." },
    s28: { label: "ICA 1872 · s.28", note: "<b>Indian Contract Act, 1872, s.28</b> — agreements absolutely restraining a party from enforcing its rights through legal proceedings are void; Exception 1 saves agreements to refer disputes to arbitration. Choosing one competent forum is generally permissible." },
    dpdp: { label: "DPDP Act 2023 · s.8(2)", note: "<b>Digital Personal Data Protection Act, 2023, s.8(2)</b> — a Data Fiduciary may engage a Data Processor to process personal data on its behalf only under a valid contract. Borrower data handled by the vendor triggers this." }
  };

  /* ---------- synthetic matter ---------- */
  const BRIEF_REQS = [
    ["R1", "Parties: Kaveri Fintech Pvt. Ltd. (Bengaluru), client; Sahyadri Software Solutions LLP (Pune), service provider", "Deal brief"],
    ["R2", "Scope: design, build and 3-month hypercare of a loan-servicing web portal", "Deal brief"],
    ["R3", "Fee ₹48,00,000 + GST, fixed. Client finance wants the final instalment paid by 31 Jan 2027", "Deal brief"],
    ["R7", "Delivery: Phase 1 by 15 Jan 2027; UAT sign-off by 28 Feb 2027", "Vendor proposal"],
    ["R8", "Vendor will process borrower personal data", "Client email, 18 Nov"],
    ["R9", "No poaching of each other's staff", "Client email, 18 Nov"]
  ];

  const QUESTIONS = [
    {
      id: "R4", short: "Payment structure",
      ask: "The brief fixes the fee but not how it's paid. <b>What payment structure did the parties agree?</b>",
      why: "I won't assume a split or credit period.",
      options: [
        { label: "3 milestones · 20 / 50 / 30", sub: "Net 15", req: "Payment: 20% on signing, 50% on Phase 1, 30% final; Net 15", split: "twenty per cent (20%) on execution, fifty per cent (50%) on delivery of Phase 1 and thirty per cent (30%) as the final instalment", net: "fifteen (15)" },
        { label: "2 milestones · 30 / 70", sub: "Net 30", req: "Payment: 30% advance, 70% final; Net 30", split: "thirty per cent (30%) as an advance on execution and seventy per cent (70%) as the final instalment", net: "thirty (30)" },
        { label: "40 / 40 / 20 milestones", sub: "Net 30", req: "Payment: 40% on signing, 40% on Phase 1, 20% final; Net 30", split: "forty per cent (40%) on execution, forty per cent (40%) on delivery of Phase 1 and twenty per cent (20%) as the final instalment", net: "thirty (30)" }
      ]
    },
    {
      id: "R5", short: "Term",
      ask: "<b>How long should the agreement run, and how should it end?</b>",
      why: "Term affects hypercare, renewal and exit rights.",
      options: [
        { label: "Until UAT + 3-month hypercare", sub: "Fixed end", req: "Term: until end of 3-month hypercare after UAT sign-off", text: "until the expiry of the three (3) month hypercare period following UAT sign-off" },
        { label: "12 months, renews yearly", sub: "Auto-renewal", req: "Term: 12 months, auto-renews for 12-month periods", text: "for an initial period of twelve (12) months and shall renew automatically for successive twelve (12) month periods" },
        { label: "24 months fixed", sub: "No renewal", req: "Term: 24 months fixed", text: "for a fixed period of twenty-four (24) months" }
      ]
    },
    {
      id: "R6", short: "Governing law",
      ask: "<b>Which law governs, and where are disputes resolved?</b>",
      why: "The parties are in different states, so I need the forum stated.",
      options: [
        { label: "Arbitration seated in Bengaluru", sub: "Sole arbitrator", req: "Law: India; arbitration seated at Bengaluru, sole arbitrator", text: "shall be referred to and finally resolved by arbitration by a sole arbitrator under the Arbitration and Conciliation Act, 1996. The seat of arbitration shall be Bengaluru", courts: "Bengaluru" },
        { label: "Courts at Bengaluru", sub: "Exclusive", req: "Law: India; exclusive jurisdiction of courts at Bengaluru", text: "shall be subject to the exclusive jurisdiction of the competent courts at Bengaluru", courts: "Bengaluru" },
        { label: "Arbitration seated in Pune", sub: "Sole arbitrator", req: "Law: India; arbitration seated at Pune, sole arbitrator", text: "shall be referred to and finally resolved by arbitration by a sole arbitrator under the Arbitration and Conciliation Act, 1996. The seat of arbitration shall be Pune", courts: "Pune" }
      ]
    }
  ];

  function lawChips(keys) {
    return keys.map((k) => `<button type="button" class="chip chip-law" data-law="${k}" aria-expanded="false">${LAW[k].label}</button>`).join("");
  }
  function reqChips(ids, label) {
    return ids.map((id) => `<button type="button" class="chip chip-req" data-req="${id}">↳ ${id} · ${label[id] || ""}</button>`).join("");
  }

  function clauses() {
    const a = state.answers;
    const L = { R1: "Parties", R2: "Scope", R3: "Fee", R4: "Payment", R5: "Term", R6: "Forum", R7: "Delivery", R8: "Personal data", R9: "No poaching" };
    return [
      { n: 1, id: "c1", title: "Parties and Consideration", reqs: ["R1", "R3"], law: ["s10"],
        body: `This Agreement is made between <b>Kaveri Fintech Private Limited</b>, a company having its registered office at Koramangala, Bengaluru 560034 (the “Client”), and <b>Sahyadri Software Solutions LLP</b>, a limited liability partnership having its office at Baner, Pune 411045 (the “Service Provider”), in consideration of the mutual promises set out below.` },
      { n: 2, id: "c2", title: "Scope of Services", reqs: ["R2"], law: [],
        body: `The Service Provider shall design, develop, deploy and provide hypercare support for a loan-servicing web portal for a period of three (3) months following UAT sign-off, as described in Schedule A (the “Services”).` },
      { n: 3, id: "c3", title: "Fees and Payment", reqs: ["R3", "R4"], law: [], conflict: true,
        body: `The Client shall pay a fixed fee of <b>₹48,00,000</b> (Rupees Forty-Eight Lakh) plus applicable GST, payable as ${a.R4.split}. Each invoice is payable within ${a.R4.net} days of receipt. The final instalment shall fall due <span class="cf-a">on UAT sign-off and in any event no later than 31 January 2027</span>.` },
      { n: 4, id: "c4", title: "Delivery and Acceptance", reqs: ["R7"], law: ["s55"],
        body: `The Service Provider shall deliver Phase 1 by 15 January 2027. The Client shall conduct user acceptance testing (“UAT”) and the parties target <span class="cf-b">UAT sign-off by 28 February 2027</span>. Time for delivery of Phase 1 shall be of the essence.` },
      { n: 5, id: "c5", title: "Term and Termination", reqs: ["R5"], law: ["s39"], missing: true,
        body: `This Agreement commences on the Effective Date and continues ${a.R5.text}. Either party may terminate this Agreement <span class="ms-a">by written notice</span> to the other party.` },
      { n: 6, id: "c6", title: "Confidentiality and Data Protection", reqs: ["R8"], law: ["dpdp"],
        body: `The Service Provider shall process borrower personal data solely as a Data Processor on the documented instructions of the Client, implement reasonable security safeguards, notify the Client of any personal data breach without delay, and erase such data on completion of the Services, in accordance with the Digital Personal Data Protection Act, 2023.` },
      { n: 7, id: "c7", title: "Non-Solicitation", reqs: ["R9"], law: ["s27"],
        body: `During the term of this Agreement, neither party shall directly solicit for employment any employee of the other party engaged in the Services, without the other party's prior written consent.` },
      { n: 8, id: "c8", title: "Liability and Delay Damages", reqs: ["R3", "R7"], law: ["s73", "s74"],
        body: `Each party's aggregate liability shall not exceed the fees paid in the twelve (12) months preceding the claim, excluding liability for breach of Clause 6 or fraud. Neither party is liable for indirect or remote loss. For delay in Phase 1 attributable to the Service Provider, the Client may recover liquidated damages of 0.5% of the fee per week, capped at 5% of the fee.` },
      { n: 9, id: "c9", title: "Governing Law and Dispute Resolution", reqs: ["R6"], law: ["s28"],
        body: `This Agreement is governed by the laws of India. Any dispute arising out of or in connection with it ${a.R6.text}${a.R6.text.includes("arbitration") ? ", and the language of arbitration shall be English" : ""}.` }
    ].map((c) => ({ ...c, chips: reqChips(c.reqs, L) + lawChips(c.law) }));
  }

  /* ---------- elements ---------- */
  const chat = $("#chat"), actions = $("#chatActions"), doc = $("#doc"), reqList = $("#reqList"),
    flagsEl = $("#flags"), approveBtn = $("#approveBtn"), exportBtn = $("#exportBtn"), pill = $("#statusPill"),
    docMeta = $("#docMeta"), toast = $("#toast"), appTitle = $("#appTitle"), note = $("#signoffNote"),
    app = $("#app"), playBtn = $("#playBtn"), modeText = $("#modeText"), narrTag = $("#narrTag"), narrText = $("#narrText"),
    hoodBtn = $("#hoodBtn"), hood = $("#hood"), hoodLog = $("#hoodLog"), hoodTitle = $("#hoodTitle"),
    progressBar = $("#progressBar"), cursor = $("#fakeCursor"), reviewBody = $(".review-body");

  const STEPS = ["Template", "Clarify", "Draft", "Review", "Approve", "Done"];
  const NARR = [
    "The lawyer picks the agreement type. The agent only drafts from the firm's approved templates.",
    "The agent reads the deal documents, lists the requirements, and asks the lawyer instead of inventing terms.",
    "Each clause is assembled from the approved template and linked to the requirement it came from.",
    "A rule check flags missing and conflicting terms. The lawyer applies each fix as a tracked change.",
    "Only the lawyer can approve. Approval locks this version and unlocks export.",
    "An editable .docx is ready for the firm's own process. The agent never signs or sends anything."
  ];

  /* ---------- playback control ---------- */
  const ctl = { auto: false, paused: false, speed: 1, ff: false, ffTarget: -1, finished: false };
  let run = 0, state, pending = null, curStep = 0, logs = [];
  const CANCEL = Symbol("cancel");
  const PACE = 1.35; // 1x is tuned to be readable; 2x halves it
  const tick = (ms) => new Promise((r) => setTimeout(r, ms));

  async function sleep(ms, myRun) {
    if (myRun !== run) throw CANCEL;
    if (ctl.ff) { await tick(0); if (myRun !== run) throw CANCEL; return; }
    let left = reduce && !ctl.auto ? Math.min(ms, 120) : ms * PACE;
    while (left > 0) {
      await tick(40);
      if (myRun !== run) throw CANCEL;
      if (!ctl.paused) left -= 40 * ctl.speed;
    }
  }

  function updatePlayUI() {
    const pi = $(".pi", playBtn), pl = $(".pl", playBtn);
    playBtn.classList.toggle("is-playing", ctl.auto && !ctl.paused);
    if (ctl.finished && !ctl.auto) { pi.textContent = "↻"; pl.textContent = "Replay"; }
    else if (!ctl.auto) { pi.textContent = "▶"; pl.textContent = "Watch it work"; }
    else if (ctl.paused) { pi.textContent = "▶"; pl.textContent = "Resume"; }
    else { pi.textContent = "❚❚"; pl.textContent = "Pause"; }
    playBtn.setAttribute("aria-label", pl.textContent);
    modeText.innerHTML = ctl.auto
      ? (ctl.paused ? "<b>Paused.</b> Resume, change speed or jump to a step." : `<b>Autoplay · ${ctl.speed}x.</b> Sit back, or jump to any step.`)
      : "Click through yourself, or let it play hands-free.";
  }

  function startAuto() {
    if (ctl.finished) { ctl.auto = true; ctl.paused = false; updatePlayUI(); reset(); return; }
    ctl.auto = true; ctl.paused = false; updatePlayUI();
    if (pending && !pending.isDone()) pending.autoPick();
  }
  function togglePlay() {
    if (!ctl.auto || ctl.finished) startAuto();
    else { ctl.paused = !ctl.paused; updatePlayUI(); }
  }

  /* wait for the user to click one of the buttons, or press one automatically */
  function choose(buttons, defIdx, myRun, delay = 1500) {
    return new Promise((resolve) => {
      let done = false;
      const handlers = [];
      const finish = (i) => {
        if (done || myRun !== run) return;
        done = true;
        buttons.forEach((b, k) => b.removeEventListener("click", handlers[k]));
        pending = null; hideCursor();
        resolve(i);
      };
      buttons.forEach((b, k) => { handlers[k] = () => finish(k); b.addEventListener("click", handlers[k]); });
      const autoPick = async () => {
        try {
          const b = buttons[defIdx];
          await sleep(delay, myRun); if (done) return;
          await moveCursorTo(b, myRun); if (done) return;
          b.classList.add("is-picking"); cursor.classList.add("click");
          await sleep(550, myRun); if (done) return;
          b.classList.remove("is-picking"); cursor.classList.remove("click");
          finish(defIdx);
        } catch (e) { if (e !== CANCEL) throw e; }
      };
      pending = { autoPick, isDone: () => done };
      if (ctl.ff) finish(defIdx);
      else if (ctl.auto) autoPick();
    });
  }

  function scrollIntoContainer(el) {
    const c = el.closest(".review-body, .chat, .doc");
    if (!c) return;
    const cr = c.getBoundingClientRect(), er = el.getBoundingClientRect();
    if (er.top < cr.top || er.bottom > cr.bottom) c.scrollTop += er.top - cr.top - 24;
  }
  async function moveCursorTo(el, myRun) {
    scrollIntoContainer(el);
    const ar = app.getBoundingClientRect(), r = el.getBoundingClientRect();
    const x = r.left - ar.left + Math.min(r.width * 0.5, 120), y = r.top - ar.top + r.height * 0.55;
    if (!cursor.classList.contains("show")) {
      cursor.style.transition = "none";
      cursor.style.transform = `translate(${x + 60}px, ${y + 50}px)`;
      void cursor.offsetWidth; cursor.style.transition = "";
      cursor.classList.add("show");
    }
    cursor.style.transform = `translate(${x}px, ${y}px)`;
    await sleep(650, myRun);
  }
  function hideCursor() { cursor.classList.remove("show", "click"); }

  /* ---------- steps, narration, progress, under-the-hood ---------- */
  function setStep(n) {
    curStep = n;
    $$(".stepper button").forEach((b) => {
      const s = +b.dataset.step;
      b.classList.toggle("is-active", s === n);
      b.classList.toggle("is-done", s < n);
      if (s === n) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current");
    });
    const st = $(".stepper"), a = $(".stepper button.is-active");
    if (st && a && st.scrollWidth > st.clientWidth) st.scrollLeft = a.offsetLeft - st.clientWidth / 2 + a.offsetWidth / 2;
    narrTag.textContent = n < 5 ? `Step ${n + 1} · ${STEPS[n]}` : "Done";
    narrText.textContent = NARR[n];
    narrText.classList.remove("swap"); void narrText.offsetWidth; narrText.classList.add("swap");
    renderHood();
    setProgress(0);
    if (ctl.ff && n >= ctl.ffTarget) ctl.ff = false;
  }
  function setProgress(frac) {
    const p = Math.min(1, (Math.min(curStep, 5) + frac) / 5);
    progressBar.style.width = (p * 100).toFixed(1) + "%";
  }
  function stamp() {
    const s = (Date.now() - state.t0) / 1000;
    return "+" + s.toFixed(1).padStart(4, "0") + "s";
  }
  const ICON = { ok: "✓", warn: "!", err: "✗", info: "›" };
  function log(kind, text) {
    logs.push({ step: curStep, kind, text, t: stamp() });
    if (!hood.hidden) renderHood();
  }
  function renderHood() {
    const s = Math.min(curStep, 5);
    hoodTitle.textContent = `Under the hood · ${s < 5 ? "Step " + (s + 1) + " · " + STEPS[s] : "Done"}`;
    const items = logs.filter((l) => l.step === s);
    hoodLog.innerHTML = items.length
      ? items.map((l) => `<li><time>${l.t}</time><span class="k-${l.kind}">${ICON[l.kind]}</span><span>${l.text}</span></li>`).join("")
      : `<li><span class="empty">Waiting for the agent…</span></li>`;
    hood.scrollTop = hood.scrollHeight;
  }

  /* ---------- chat + panels ---------- */
  function scrollEnd(el) { el.scrollTop = el.scrollHeight; }
  async function agentSay(html, why, myRun, q) {
    const t = document.createElement("div");
    t.className = "msg msg-agent typing"; t.setAttribute("aria-hidden", "true");
    t.innerHTML = "<i></i><i></i><i></i>";
    chat.appendChild(t); scrollEnd(chat);
    try { await sleep(850, myRun); } finally { t.remove(); }
    const m = document.createElement("div");
    m.className = "msg msg-agent";
    m.innerHTML = (q ? `<span class="msg-q">${q}</span>` : "") + html + (why ? `<span class="why">${why}</span>` : "");
    chat.appendChild(m); scrollEnd(chat);
  }
  function userSay(text) {
    const m = document.createElement("div");
    m.className = "msg msg-user"; m.textContent = text;
    chat.appendChild(m); scrollEnd(chat);
  }
  function addReq(id, text, src) {
    const empty = reqList.querySelector(".req-empty"); if (empty) empty.remove();
    const li = document.createElement("li");
    li.id = "req-" + id;
    li.innerHTML = `<b>${id}</b><span>${text}<small>${src}</small></span>`;
    const after = $$("li", reqList).find((x) => +x.id.slice(5) > +id.slice(1));
    reqList.insertBefore(li, after || null);
    $("#reqCount").textContent = $$("li", reqList).length;
  }
  function showToast(msg) {
    toast.textContent = msg; toast.classList.add("show");
    clearTimeout(showToast.t); showToast.t = setTimeout(() => toast.classList.remove("show"), 4200);
  }
  function makeAnswers(opts) {
    actions.innerHTML = "";
    return opts.map((o) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "answer" + (o.primary ? " answer-primary" : "");
      b.innerHTML = `<span>${o.label}</span>` + (o.soon ? `<span class="soon">Coming soon</span>` : `<small>${o.sub}</small>`);
      if (o.soon) { b.disabled = true; b.setAttribute("aria-disabled", "true"); }
      if (o.href) {
        b.addEventListener("click", (event) => {
          event.preventDefault();
          window.location.href = o.href;
        });
      }
      actions.appendChild(b);
      return b;
    });
  }

  /* ---------- reset / jump ---------- */
  function reset(target = -1) {
    run++;
    pending = null; hideCursor();
    ctl.finished = false;
    ctl.ff = target > 0; ctl.ffTarget = target;
    state = { answers: {}, fixed: { conflict: false, missing: false }, approved: false, t0: Date.now() };
    logs = [];
    chat.innerHTML = ""; actions.innerHTML = "";
    doc.innerHTML = `<div class="doc-empty"><svg width="44" height="44" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 3h7l5 5v13H7z" stroke="currentColor" stroke-width="1.3"/><path d="M14 3v5h5M10 12h6M10 15h6M10 18h4" stroke="currentColor" stroke-width="1.3"/></svg><p>Pick a template on the left to begin.<br>The draft will assemble here, clause by clause.</p></div>`;
    reqList.innerHTML = `<li class="req-empty">Requirements appear as the agent gathers them.</li>`;
    flagsEl.innerHTML = `<p class="req-empty">No flags yet.</p>`;
    $("#reqCount").textContent = "0"; $("#flagCount").textContent = "0";
    toast.classList.remove("show");
    approveBtn.disabled = true; approveBtn.classList.remove("done", "is-picking"); approveBtn.textContent = "Lawyer approves";
    exportBtn.disabled = true; exportBtn.classList.remove("is-picking");
    note.textContent = "Approval unlocks once every flag is resolved. The agent never signs or sends.";
    pill.className = "status-pill"; pill.textContent = "Not started";
    docMeta.textContent = "Waiting for a template";
    appTitle.textContent = "ClauseCraft · New matter";
    reviewBody.scrollTop = 0;
    setStep(0);
    updatePlayUI();
    const myRun = run;
    flow(myRun).catch((e) => { if (e !== CANCEL) console.error(e); });
  }

  /* ---------- the workflow ---------- */
  async function flow(myRun) {
    log("info", "Matter KF/2026/114 opened · access limited to the matter team");
    log("info", "Deployment: drafts assembled on the workspace · model is not the source of clauses");
    log("ok", "Template library: NDA · Freelancer · Service Agreement · MSA — all live");
    await agentSay("Hello. I'm attached to matter <b>KF/2026/114</b>: Kaveri Fintech and Sahyadri Software. <b>Which agreement should I prepare?</b>", "I only draft from your firm's approved templates. NDA and MSA open the live workspace.", myRun);
    const tb = makeAnswers([
      { label: "Service Agreement", sub: "Template SA-2026.2 · this demo", primary: true },
      { label: "Non-Disclosure Agreement", sub: "Open live workspace", href: "/app?template=nda" },
      { label: "Master Services Agreement", sub: "Open live workspace", href: "/app?template=msa" }
    ]);
    await choose([tb[0]], 0, myRun);
    actions.innerHTML = ""; userSay("Service Agreement");

    /* Clarify */
    setStep(1);
    appTitle.textContent = "ClauseCraft · KF/2026/114 · Service Agreement";
    docMeta.textContent = "Template SA-2026.2 · approved by Knowledge Management";
    pill.textContent = "Gathering requirements";
    log("ok", "Loaded template SA-2026.2 · 9 clause slots · 3 inputs required");
    log("info", "Parsing 3 documents: deal brief, vendor proposal, client email (18 Nov)");
    await agentSay("I've read the deal brief, the vendor proposal and the client's email of 18 Nov, and extracted <b>6 requirements</b>. Three points aren't settled, so I'll ask rather than assume.", null, myRun);
    for (const r of BRIEF_REQS) {
      await sleep(260, myRun); addReq(...r);
      log("ok", `Extracted ${r[0]} from ${r[2].toLowerCase()}`);
      setProgress(BRIEF_REQS.indexOf(r) / BRIEF_REQS.length * 0.3);
    }
    log("warn", "Gap check: payment structure, term and forum not found → ask the lawyer, don't default");
    await sleep(500, myRun);
    for (let i = 0; i < QUESTIONS.length; i++) {
      const q = QUESTIONS[i];
      await agentSay(q.ask, q.why, myRun, `Question ${i + 1} of 3 · ${q.short}`);
      const btns = makeAnswers(q.options);
      const k = await choose(btns, i === 1 ? 1 : 0, myRun, 1900);
      const o = q.options[k];
      actions.innerHTML = ""; userSay(o.label);
      state.answers[q.id] = o;
      addReq(q.id, o.req, "Answered by lawyer");
      log("ok", `${q.id} recorded from the lawyer's answer: ${o.label}`);
      setProgress(0.3 + (i + 1) / 3 * 0.7);
      await sleep(350, myRun);
    }

    /* Draft */
    setStep(2);
    pill.textContent = "Drafting…";
    log("info", "Mapping 9 requirements to 9 clause slots in SA-2026.2");
    await agentSay("Thanks. Drafting from <b>Template SA-2026.2</b> now. Every clause will show the requirement it came from.", null, myRun);
    doc.innerHTML = `<div class="doc-title"><h4>Service Agreement</h4><p>Draft v1 · prepared for lawyer review · ${new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p></div>`;
    const list = clauses();
    for (const c of list) {
      await sleep(650, myRun);
      const el = document.createElement("article");
      el.className = "clause"; el.id = c.id;
      el.innerHTML = `<h5><span>${String(c.n).padStart(2, "0")}</span>${c.title}</h5><p>${c.body}</p><div class="chips">${c.chips}</div><div class="law-note"></div>`;
      doc.appendChild(el);
      doc.scrollTo({ top: doc.scrollHeight, behavior: reduce || ctl.ff ? "auto" : "smooth" });
      log("ok", `Clause ${c.n} ${c.title} ← ${c.reqs.join(", ")}${c.law.length ? " · ref " + c.law.map((k) => LAW[k].label).join(", ") : ""}`);
      setProgress(c.n / list.length);
    }
    await sleep(400, myRun);
    const sig = document.createElement("div");
    sig.className = "sigblock";
    sig.innerHTML = `<span>For Kaveri Fintech Pvt. Ltd.<div>Authorised signatory</div></span><span>For Sahyadri Software Solutions LLP<div>Designated partner</div></span>`;
    doc.appendChild(sig);
    log("ok", "Traceability: 9 of 9 clauses linked to a requirement");
    log("info", "Signature blocks left blank · the agent has no signing permission");
    docMeta.textContent = "9 clauses · 9 of 9 traced to a requirement";
    await sleep(700, myRun);

    /* Review */
    setStep(3);
    log("info", "Running playbook rule check SA-2026.2 (6 rules)");
    log("err", "PAY-03 · final payment falls before acceptance → conflict (R3 vs R7)");
    log("err", "TERM-02 · termination notice and cure period missing → ask, don't invent");
    log("ok", "DATA-01 · processor clause present (DPDP Act 2023, s.8(2))");
    log("ok", "NC-01 · non-solicit limited to the term (ICA s.27)");
    log("ok", "LD-01 · delay damages capped at 5% of the fee (ICA s.74)");
    log("ok", "LAW-01 · forum stated for a cross-state contract");
    pill.textContent = "2 issues to review"; pill.className = "status-pill is-review";
    $("#c3").classList.add("is-conflict"); $("#c4").classList.add("is-conflict"); $("#c5").classList.add("is-missing");
    flagsEl.innerHTML = `
      <div class="flag flag-conflict" id="flag-conflict"><b>Conflict · Clauses 3 &amp; 4</b>Final instalment is due by <strong>31 Jan 2027</strong>, but UAT sign-off is only targeted for <strong>28 Feb 2027</strong>. The client would pay in full before acceptance.<span class="flag-meta">Source: R3 (deal brief) vs R7 (vendor proposal)</span><button type="button" class="fix" data-fix="conflict">Fix: tie final instalment to UAT</button></div>
      <div class="flag flag-missing" id="flag-missing"><b>Missing · Clause 5</b>No termination notice period or cure period. Neither the brief nor your answers set one, so I haven't invented one.<span class="flag-meta">Firm playbook default: 30 days' notice, 15-day cure</span><button type="button" class="fix" data-fix="missing">Fix: insert firm default</button></div>`;
    $("#flagCount").textContent = "2";
    reviewBody.scrollTop = 0;
    await agentSay("Draft ready. I found <b>1 conflict</b> and <b>1 missing term</b> that need your decision. They're flagged in the review panel, each with a suggested fix.", "Approval stays locked until both are resolved.", myRun);
    while (!state.fixed.conflict || !state.fixed.missing) {
      const open = $$("[data-fix]", flagsEl);
      const k = await choose(open, 0, myRun, 1700);
      fix(open[k].dataset.fix);
      setProgress((+state.fixed.conflict + +state.fixed.missing) / 2);
      await sleep(900, myRun);
    }

    /* Approve */
    setStep(4);
    pill.textContent = "Ready for approval"; pill.className = "status-pill is-ok";
    approveBtn.disabled = false;
    note.textContent = "All flags resolved. Approval records the reviewing lawyer and locks this version.";
    log("ok", "All flags resolved · approval enabled for role: Advocate");
    log("info", "Agent permissions: draft and suggest only · cannot approve, sign or send");
    await agentSay("Both issues are resolved. <b>Over to you for approval.</b> I won't sign, send or share the agreement.", null, myRun);
    await choose([approveBtn], 0, myRun, 1500);
    approve();
    setProgress(0.6);
    await agentSay("Approved and locked as v1. You can export the editable .docx. Signing and sending stay with your team.", null, myRun);
    await choose([exportBtn], 0, myRun, 1300);
    showToast("Mock export: KF-2026-114_Service-Agreement_v1.docx prepared on this device. Nothing was signed or sent.");
    setStep(5);
    log("ok", "Exported KF-2026-114_Service-Agreement_v1.docx on this device (mock)");
    log("info", "No email, e-signature or upload performed · audit trail saved");
    setProgress(0);
    ctl.finished = true; ctl.auto = false; ctl.paused = false;
    updatePlayUI();
  }

  function fix(kind) {
    if (state.fixed[kind]) return;
    state.fixed[kind] = true;
    const fl = $("#flag-" + kind);
    if (kind === "conflict") {
      $("#c3 .cf-a").outerHTML = `<span class="del">on UAT sign-off and in any event no later than 31 January 2027</span> <span class="ins">within fifteen (15) days of written UAT sign-off by the Client</span>`;
      ["#c3", "#c4"].forEach((s) => { $(s).classList.remove("is-conflict"); $(s).classList.add("is-fixed"); });
      fl.innerHTML = `<b>Resolved · Clauses 3 &amp; 4</b>Final instalment now follows UAT sign-off. Client's 31 Jan budget note kept in the matter file for the lawyer.<span class="flag-meta">Revised by lawyer · tracked change</span>`;
      log("ok", "Tracked change on clause 3: final instalment due 15 days after UAT sign-off");
    } else {
      $("#c5 .ms-a").outerHTML = `<span class="del">by written notice</span> <span class="ins">for convenience on thirty (30) days' prior written notice, or immediately by written notice if the other party commits a material breach that remains uncured fifteen (15) days after notice of it</span>`;
      $("#c5").classList.remove("is-missing"); $("#c5").classList.add("is-fixed");
      fl.innerHTML = `<b>Resolved · Clause 5</b>30-day convenience notice and 15-day cure period inserted from the firm playbook.<span class="flag-meta">Revised by lawyer · tracked change</span>`;
      log("ok", "Tracked change on clause 5: 30-day notice and 15-day cure inserted from the playbook");
    }
    fl.className = "flag resolved";
    const target = kind === "conflict" ? "#c3" : "#c5";
    if (!ctl.ff) doc.scrollTo({ top: $(target).offsetTop - 20, behavior: reduce ? "auto" : "smooth" });
    const left = 2 - Object.values(state.fixed).filter(Boolean).length;
    pill.textContent = left ? `${left} issue to review` : "Ready for approval";
  }

  function approve() {
    if (state.approved) return;
    state.approved = true;
    $$(".clause").forEach((c) => { c.classList.remove("is-fixed", "is-missing", "is-conflict"); c.classList.add("is-approved"); });
    $$(".chip-req").forEach((c) => c.classList.replace("chip-req", "chip-ok"));
    $$(".ins").forEach((s) => s.classList.replace("ins", "ins-accepted"));
    $$(".del").forEach((s) => s.remove());
    const st = document.createElement("div");
    st.className = "approved-stamp";
    st.innerHTML = `✓ Approved · Adv. Meera Iyer · ${new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}`;
    doc.appendChild(st);
    doc.scrollTo({ top: doc.scrollHeight, behavior: reduce ? "auto" : "smooth" });
    flagsEl.insertAdjacentHTML("afterbegin", `<div class="flag flag-ok"><b>Approved</b>9 of 9 clauses traced and approved. Version v1 locked.</div>`);
    reviewBody.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    approveBtn.disabled = true; approveBtn.classList.add("done"); approveBtn.textContent = "✓ Approved by lawyer";
    exportBtn.disabled = false;
    pill.textContent = "Approved"; pill.className = "status-pill is-ok";
    docMeta.textContent = "9 clauses · approved · version v1 locked";
    note.textContent = "Export creates an editable file for your own process. Nothing is signed or sent.";
    log("ok", "Approved by Adv. Meera Iyer · version v1 locked · hash 7f3a…c21e");
  }

  /* ---------- events ---------- */
  app.addEventListener("click", (e) => {
    const law = e.target.closest("[data-law]");
    if (law) {
      const box = law.closest(".clause").querySelector(".law-note");
      const open = law.getAttribute("aria-expanded") === "true";
      $$("[data-law]", law.closest(".clause")).forEach((b) => b.setAttribute("aria-expanded", "false"));
      if (open) box.classList.remove("open");
      else { box.innerHTML = LAW[law.dataset.law].note; box.classList.add("open"); law.setAttribute("aria-expanded", "true"); }
      return;
    }
    const rq = e.target.closest("[data-req]");
    if (rq) {
      const li = $("#req-" + rq.dataset.req);
      if (li) { li.classList.remove("flash"); void li.offsetWidth; li.classList.add("flash"); scrollIntoContainer(li); }
    }
  });
  exportBtn.addEventListener("click", () => {
    if (ctl.finished) showToast("Mock export: KF-2026-114_Service-Agreement_v1.docx prepared on this device. Nothing was signed or sent.");
  });
  playBtn.addEventListener("click", togglePlay);
  $("#watchCta").addEventListener("click", () => {
    app.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    if (ctl.finished) startAuto();
    else if (!ctl.auto) { reset(); startAuto(); }
    else if (ctl.paused) togglePlay();
  });
  $$(".speed button").forEach((b) => b.addEventListener("click", () => {
    ctl.speed = +b.dataset.speed;
    $$(".speed button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    updatePlayUI();
  }));
  $$(".stepper button").forEach((b) => b.addEventListener("click", () => {
    ctl.paused = false;
    reset(+b.dataset.step);
  }));
  hoodBtn.addEventListener("click", () => {
    const open = hood.hidden;
    hood.hidden = !open;
    hoodBtn.setAttribute("aria-expanded", String(open));
    if (open) renderHood();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && ctl.auto && !ctl.paused) { ctl.paused = true; updatePlayUI(); }
  });
  $("#resetBtn").addEventListener("click", () => { ctl.auto = false; ctl.paused = false; reset(); });

  reset();
})();
