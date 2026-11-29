# ClauseCraft

Traceable Indian Legal Drafting Engine — a lawyer-facing dashboard that fills vetted Indian contract templates, never free-writes clauses, and shows which user input produced each clause.

## Why this exists

Most drafting tools hide the model. ClauseCraft is a **glass box**: every clause is mapped to a captured input or a hardcoded Indian-law mandate (GST, Arbitration and Conciliation Act, 1996, Indian Contract Act, 1872, DPDP Act, 2023). Jurisdiction defaults to **courts in an Indian city** (for example, Bengaluru). There are no US or UK fallbacks.

## Architecture

```text
User intake  →  one clarifying question
        ↓
Template retrieval (in-process store + optional Chroma)
        ↓
Placeholder injection  ([PARTY_A], [CITY], …)
        ↓
Optional Groq fill of leftover tags (rejected if Indian clauses drop)
        ↓
requirementMapping[]  +  COMPLIANCE_RULES
        ↓
Dashboard: Chat | Draft | Glass-box map
```

```mermaid
flowchart LR
  A[Chat intake] --> B[Draft API]
  B --> C{Fields complete?}
  C -->|no| D[One clarifying question]
  C -->|yes| E[Retrieve Indian template]
  E --> F[Inject variables]
  F --> G[requirementMapping]
  G --> H[Contract viewer]
  H --> I[Review API]
  I --> J[Hardcoded rules + LLM checklist]
```

**Template injection > generation.** `lib/legal-templates.ts` is the source of truth. Groq only replaces `[PLACEHOLDERS]`. If the model output loses GST, arbitration, or Indian courts, the injected template is returned instead.

## Design

| Token | Hex |
| --- | --- |
| Deep Teal | `#122443` |
| Teal Light | `#1A335C` |
| Stone | `#EAE8D4` |
| Burnt Orange | `#B95C26` |

Font: Inter.

## Setup

```bash
cd clausecraft-app
npm install
cp .env.example .env.local   # Windows: copy .env.example .env.local
```

Set in `.env.local`:

```
GROQ_API_KEY=your_key_here
GROQ_MODEL=qwen/qwen3.8-27b
```

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

`.env.local` is gitignored. Do not commit keys.

Optional: `CHROMA_URL` points at a Chroma server. If unset, templates are retrieved from an in-process lexical store so Vercel and local `npm run dev` both work without Docker.

## API

All routes return JSON and never block the UI. Failures log to the server console and send a graceful payload.

### `POST /api/draft`

Clarifying questions **or** template fill + requirement mapping.

Request:

```json
{
  "messages": [{ "role": "user", "content": "Party A: TechCorp Pvt Ltd, Party B: Innovate Solutions, Scope: Software dev, Jurisdiction: Bengaluru" }],
  "contractType": "Indian Mutual NDA",
  "userInputs": { "parties": true, "scope": true, "jurisdiction": true }
}
```

Incomplete intake:

```json
{
  "chatMessage": "What is the legal name of Party A (first company or person)?",
  "contractDraft": null,
  "mapping": [],
  "requirementMapping": []
}
```

Complete intake returns `contractDraft` (markdown) and `requirementMapping`: `{ id, inputKey, userInput, clauseNumber, clauseTitle, status }`.

### `POST /api/review`

Hardcoded `COMPLIANCE_RULES` plus a short review prompt.

Request:

```json
{
  "contractText": "Non-compete: 5 years post-termination. No GST mentioned.",
  "contractType": "Indian Freelancer Agreement"
}
```

Response:

```json
{
  "redFlags": [
    { "clause": "GST / Consideration", "riskLevel": "HIGH", "suggestion": "Commercial agreements must include GST clause", "ruleId": "GST_MISSING" }
  ]
}
```

### `POST /api/mapping`

Rebuilds the glass-box map from a draft and structured inputs.

## Indian law baked into templates

| Clause | Why it exists |
| --- | --- |
| GST (CGST / IGST) | Taxable supplies must be invoiced under Indian GST law. |
| Arbitration and Conciliation Act, 1996 | Seat in an Indian city; no ICC/LCIA defaults. |
| Courts in `[CITY]`, India | Exclusive jurisdiction for Indian commercial parties. |
| Indian Contract Act, 1872 | Governing law; s.27 voids post-term non-competes. |
| DPDP Act, 2023 | Personal data of Indian data principals. |
| Work-for-hire + Copyright Act, 1957 | Freelancer IP assignment for India. |
| Independent contractor | Avoids accidental employment / PF-ESI characterisation. |

## Project layout

```text
clausecraft-app/
├── lib/                 Legal templates, rules, prompts, retrieval
├── components/          ChatPanel, ContractViewer, MappingSidebar
└── src/app/
    ├── page.tsx         Lawyer dashboard
    └── api/draft|review|mapping
```

## Deploy (Vercel)

1. Push this folder to GitHub (you own git; this tree does not push itself).
2. Import the repo in Vercel.
3. Add `GROQ_API_KEY` (and optional `GROQ_MODEL`) in project environment variables.
4. Deploy. Smoke-test Chat → Draft → Map → Review on the live URL.

## Demo script (about two minutes)

1. Open the dashboard. Confirm Deep Teal / Stone / Burnt Orange and the tagline **Traceable. Indian. Sovereign.**
2. Leave **Indian Mutual NDA**. Show the single clarifying question.
3. Paste: `Party A: TechCorp Pvt Ltd, Party B: Innovate Solutions, Scope: Software dev, Jurisdiction: Bengaluru`.
4. Point at GST, Arbitration and Conciliation Act, 1996, and `courts in Bengaluru, India`.
5. Click clause headings; the right rail highlights the triggering input.
6. Click **Review Contract**.
7. Switch to **Indian Freelancer Agreement** and show a fresh intake.
