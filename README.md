# ClauseCraft

Lawyer-facing Indian contract workspace. Drafts are assembled from approved templates — the model does not write clauses from scratch. Every clause traces back to an intake fact or a hardcoded Indian-law mandate. The agent never signs or sends.

Live paths: `/` landing with the **Watch it work** demo · `/app` workspace.

## What it does

- Four live templates: Mutual NDA, Freelancer Agreement, Service Agreement, Master Services Agreement
- Paste a term sheet or answer one question at a time — nothing is silently defaulted
- GST, ICA 1872, Arbitration and Conciliation Act 1996, DPDP 2023, and Indian-city seat are injected from the template
- Rules-only compliance review by default; HIGH flags block approve
- Lawyer approve → version hash → `.docx` export
- Matters persist in this browser (localStorage + IndexedDB). Not used to train.

## How a draft is built

The model does not write clauses. Templates inject `[PLACEHOLDERS]` from intake; Indian-law mandates are hardcoded.

```mermaid
flowchart LR
  A[Brief / Q&A] --> B[Intake]
  B --> C[Approved template]
  C --> D[Clause mapping]
  D --> E[Rules review]
  E --> F{HIGH flags?}
  F -->|yes| G[Lawyer fixes]
  G --> E
  F -->|no| H[Lawyer approves]
  H --> I[".docx export"]
```

Click a review requirement (R1–R6) to jump to its mapped clause. Approve is blocked until HIGH flags are clear.

## Where data lives

No login. The lawyer's browser is the source of truth. Groq is optional and used only when review is asked to call the model.

```mermaid
flowchart TB
  subgraph Device["Lawyer's device"]
    L[Landing /]
    W[Workspace /app]
    V[(localStorage + IndexedDB)]
    W --- V
  end
  subgraph Server["Netlify"]
    API["draft · mapping · review · matters"]
  end
  subgraph Optional["Only if lawyer asks"]
    G[Groq · Qwen]
  end
  L --> W
  W --> API
  API -->|"template inject, no LLM"| W
  API -.->|"optional review"| G
```

Drafts are not used to train. Server vault writes on Netlify are best-effort; the browser vault is what the demo relies on.

## Setup

```bash
npm install
copy .env.example .env.local
```

`.env.local`:

```
GROQ_API_KEY=your_key_here
GROQ_MODEL=qwen/qwen3.8-27b
```

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) then [http://localhost:3000/app](http://localhost:3000/app).

`.env.local` is gitignored. Do not commit keys.

```bash
npm test
```

## Deploy (Netlify)

1. Import this repository (repo root is the Next.js app).
2. Build command: `npm run build` (see `netlify.toml`).
3. Environment variables: `GROQ_API_KEY`, `GROQ_MODEL=qwen/qwen3.8-27b`.
4. Deploy. Landing is `/`. Workspace is `/app`.

Drafts stay on the lawyer's device. Server-side vault writes are best-effort on serverless.

## Indian law in the templates

| Clause | Authority |
| --- | --- |
| GST invoice / GSTIN | CGST / IGST 2017 |
| Seat and venue in an Indian city | Arbitration and Conciliation Act, 1996 |
| Courts in `[CITY]`, India | ICA 1872 · s.28 |
| Governing law | Indian Contract Act, 1872 |
| Personal data of Indian data principals | DPDP Act, 2023 |
| Post-term non-compete disclaimed | ICA 1872 · s.27 |
| Work-for-hire assignment | Copyright Act, 1957 |

## Layout

```text
public/landing/     Landing + Watch it work simulation
src/app/page.tsx    Serves the landing
src/app/app/        Workspace
src/app/api/        draft, review, mapping, matters, health
lib/                Templates, intake, compliance rules, vault
components/         Chat, draft viewer, review rail, matters
```

## Demo (about two minutes)

1. Landing → **Watch it work** (or click the five steps).
2. **Try the live demo** → pick Freelancer (or paste a brief).
3. Show GST, seat, DPDP on the draft; click a requirement to jump to its clause.
4. Run compliance review → lawyer approves → export `.docx`.
