import { TEMPLATE_CATALOG } from "./legal-templates";

export type RetrievedTemplate = {
  id: string;
  type: string;
  title: string;
  content: string;
  score: number;
  version: string;
};

type TemplateRecord = (typeof TEMPLATE_CATALOG)[number] & { vector: number[] };

type TemplateStore = {
  query: (contractType: string) => Promise<RetrievedTemplate>;
  documents: TemplateRecord[];
};

const VOCAB = buildVocab(TEMPLATE_CATALOG.map((item) => `${item.type} ${item.title} ${item.content}`).join(" "));

let store: TemplateStore | null = null;

function tokenize(text: string): string[] {
  return text.toLowerCase().match(/[a-z0-9]{3,}/g) ?? [];
}

function buildVocab(corpus: string): string[] {
  return Array.from(new Set(tokenize(corpus))).sort();
}

function hashToken(token: string): number {
  let hash = 0;
  for (let i = 0; i < token.length; i += 1) {
    hash = (hash * 31 + token.charCodeAt(i)) >>> 0;
  }
  return hash;
}

function embed(text: string): number[] {
  const vector = new Array(VOCAB.length).fill(0);
  const tokens = tokenize(text);
  for (const token of tokens) {
    const index = VOCAB.indexOf(token);
    if (index >= 0) vector[index] += 1;
    vector[hashToken(token) % VOCAB.length] += 0.15;
  }
  const norm = Math.sqrt(vector.reduce((sum, value) => sum + value * value, 0)) || 1;
  return vector.map((value) => value / norm);
}

function cosine(a: number[], b: number[]): number {
  let sum = 0;
  for (let i = 0; i < a.length; i += 1) sum += a[i] * b[i];
  return sum;
}

async function tryChromaUpsert(documents: TemplateRecord[]): Promise<void> {
  const url = process.env.CHROMA_URL;
  if (!url) return;
  try {
    const chroma = await import("chromadb");
    const client = new chroma.ChromaClient({ path: url });
    const collection = await client.getOrCreateCollection({ name: "clausecraft-templates" });
    await collection.upsert({
      ids: documents.map((doc) => doc.id),
      documents: documents.map((doc) => doc.content),
      metadatas: documents.map((doc) => ({ type: doc.type, title: doc.title })),
      embeddings: documents.map((doc) => doc.vector),
    });
  } catch (error) {
    console.error("ChromaDB unavailable; continuing with in-process template store:", error);
  }
}

export async function getStore(): Promise<TemplateStore> {
  if (store) return store;

  const documents: TemplateRecord[] = TEMPLATE_CATALOG.map((item) => ({
    ...item,
    vector: embed(`${item.type} ${item.title} ${item.content}`),
  }));

  await tryChromaUpsert(documents);

  store = {
    documents,
    query: async (contractType: string) => retrieveTemplate(contractType),
  };

  return store;
}

export async function retrieveTemplate(contractType: string): Promise<RetrievedTemplate> {
  const ready = await getStore();
  const query = contractType || "Indian Mutual NDA";
  const queryVector = embed(query);
  const ranked = ready.documents
    .map((doc) => {
      let score = cosine(queryVector, doc.vector);
      if (/nda|non-disclosure|mutual/i.test(query) && doc.id === "indian-mutual-nda") score += 0.5;
      if (/freelance|consultant|independent/i.test(query) && doc.id === "indian-freelancer") score += 0.5;
      if (/service|msa|vendor/i.test(query) && doc.id === "indian-service-agreement") score += 0.5;
      return { ...doc, score };
    })
    .sort((a, b) => b.score - a.score);

  const best = ranked[0];
  return {
    id: best.id,
    type: best.type,
    title: best.title,
    content: best.content,
    score: best.score,
    version: best.version,
  };
}
