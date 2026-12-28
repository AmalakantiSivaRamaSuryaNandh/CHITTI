import { embed } from "@/lib/embed";
import { retrieve } from "@/lib/research";
import { handle, Issue } from "@/lib/studio";
import { fuse } from "@/lib/ranking";
import { z } from "zod";
export async function POST(req: Request) {
  return handle(async () => {
    const { data } = z
      .object({ data: z.string().trim().min(1).max(12000) })
      .parse(await req.json());
    const pairs = data
      .split(/\r?\n/)
      .map((line) => line.split("|").map((s) => s.trim()));
    if (
      pairs.length < 2 ||
      pairs.length > 20 ||
      pairs.some(
        (p) =>
          p.length !== 2 ||
          !p[0] ||
          !p[1] ||
          p[1].split(/\s+/).length > 120 ||
          p[1].length > 1000 ||
          p[0].length > 500,
      )
    )
      throw new Issue(
        "Use 2–20 lines with question | matching passage, up to 120 words per passage.",
      );
    const docs = pairs.map((p) => p[1]);
    if (new Set(docs).size !== docs.length)
      throw new Issue("Use different passages.");
    const start = performance.now();
    const lexical = pairs.map(([q]) =>
      retrieve(docs.join("\n\n"), q).map((x) => x.id),
    );
    const middle = performance.now();
    const vectors = await embed(docs),
      queries = await embed(
        pairs.map((p) => p[0]),
        true,
      );
    const dense = queries.map((q) =>
      vectors
        .map((v, i) => ({
          id: i + 1,
          s: v.reduce((s, x, j) => s + x * q[j], 0),
        }))
        .sort((a, b) => b.s - a.s)
        .slice(0, 3)
        .map((v) => v.id),
    );
    const end = performance.now();
    const hybrid = lexical.map((a, i) => fuse(a, dense[i]));
    const times = [middle - start, end - middle, performance.now() - start];
    return [lexical, dense, hybrid].map((lists, i) => ({
      method: ["BM25", "Nomic embeddings", "Hybrid RRF"][i],
      ms: Math.round(times[i]),
      score:
        (100 * lists.filter((l, j) => l[0] === j + 1).length) / lists.length,
      detail:
        "Returned passage per question: " +
        lists.map((l) => l[0] ?? "none").join(", "),
    }));
  });
}
