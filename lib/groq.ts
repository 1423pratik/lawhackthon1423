import Groq from "groq-sdk";

export const GROQ_MODEL = process.env.GROQ_MODEL ?? "qwen/qwen3.8-27b";

export function getGroqClient(): Groq | null {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    console.error("GROQ_API_KEY is not set");
    return null;
  }
  return new Groq({ apiKey });
}

export async function completeChat(options: {
  system: string;
  user: string;
  json?: boolean;
  maxTokens?: number;
}): Promise<string | null> {
  const client = getGroqClient();
  if (!client) return null;

  try {
    const completion = await client.chat.completions.create({
      model: GROQ_MODEL,
      temperature: 0.2,
      max_tokens: options.maxTokens ?? 1200,
      messages: [
        { role: "system", content: options.system },
        { role: "user", content: options.user },
      ],
      ...(options.json ? { response_format: { type: "json_object" as const } } : {}),
    });
    return completion.choices[0]?.message?.content?.trim() ?? null;
  } catch (error) {
    console.error("Groq completion failed:", error);
    return null;
  }
}

export function parseJsonPayload<T>(raw: string | null): T | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = (fenced?.[1] ?? trimmed).trim();
  try {
    return JSON.parse(candidate) as T;
  } catch {
    const objectMatch = candidate.match(/\{[\s\S]*\}/);
    const arrayMatch = candidate.match(/\[[\s\S]*\]/);
    const fallback = objectMatch?.[0] ?? arrayMatch?.[0];
    if (!fallback) return null;
    try {
      return JSON.parse(fallback) as T;
    } catch (error) {
      console.error("Failed to parse model JSON:", error);
      return null;
    }
  }
}
