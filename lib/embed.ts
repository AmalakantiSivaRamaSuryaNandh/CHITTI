import { Issue } from "./studio";
import { z } from "zod";
export async function embed(input: string[], query = false) {
  const res = await fetch("http://127.0.0.1:11434/api/embed", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "nomic-embed-text",
      input: input.map(
        (t) => (query ? "search_query: " : "search_document: ") + t,
      ),
    }),
    signal: AbortSignal.timeout(120000),
    cache: "no-store",
    redirect: "error",
  }).catch(() => null);
  if (!res?.ok)
    throw new Issue("Start Ollama and install nomic-embed-text locally.");
  const vectors = z
    .array(z.array(z.number()).min(1))
    .length(input.length)
    .parse((await res.json()).embeddings);
  return vectors.map((v) => {
    const n = Math.hypot(...v) || 1;
    return v.map((x) => x / n);
  });
}
