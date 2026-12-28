export type Passage = { id: number; text: string };
export type Trial = {
  model: string;
  question: string;
  reference: string;
  answer: string;
  ms: number;
  score: number | null;
  error?: string;
  sources: Passage[];
};
const words = (s: string) =>
  s
    .normalize("NFKC")
    .toLowerCase()
    .match(/[\p{L}\p{M}\p{N}]+/gu) || [];
const common = new Set(
  "a an the in at of for how who do does did to is are was were be by what where when why which and or from this that with on it".split(
    " ",
  ),
);
export function retrieve(text: string, question: string): Passage[] {
  const terms = Array.from(
    new Set(words(question).filter((w) => !common.has(w))),
  );
  if (!terms.length) return [];
  const chunks = text.split(/\n\s*\n/).flatMap((paragraph) => {
    const parts = paragraph.trim().split(/\s+/u).filter(Boolean);
    const result: string[] = [];
    for (let i = 0; i < parts.length; i += 105) {
      result.push(
        parts
          .slice(i, i + 125)
          .join(" ")
          .slice(0, 3000),
      );
      if (i + 125 >= parts.length) break;
    }
    return result;
  });
  const docs = chunks.map((text, index) => {
    const tokens = words(text),
      counts = new Map<string, number>();
    for (const t of tokens) counts.set(t, (counts.get(t) || 0) + 1);
    return { id: index + 1, text, counts, len: tokens.length };
  });
  const avg = docs.reduce((n, d) => n + d.len, 0) / (docs.length || 1) || 1;
  const weights = terms.map((t) =>
    Math.log(
      (docs.length + 1) / (docs.filter((d) => d.counts.has(t)).length + 0.5),
    ),
  );
  return docs
    .map((d) => ({
      id: d.id,
      text: d.text,
      rank: terms.reduce((sum, t, i) => {
        const f = d.counts.get(t) || 0;
        return (
          sum +
          (weights[i] * f * 2.2) / (f + 1.2 * (0.25 + (0.75 * d.len) / avg))
        );
      }, 0),
    }))
    .filter((d) => d.rank > 0)
    .sort((a, b) => b.rank - a.rank)
    .slice(0, 3)
    .map(({ id, text }) => ({ id, text }));
}
// Multiset token F1 measures wording overlap, not factual correctness.
export function overlap(answer: string, reference: string) {
  const a = words(answer.replace(/\[S\d+\]/g, "")),
    r = words(reference);
  if (!r.length) return null;
  const remaining = new Map<string, number>();
  for (const t of r) remaining.set(t, (remaining.get(t) || 0) + 1);
  let hits = 0;
  for (const t of a) {
    const n = remaining.get(t) || 0;
    if (n) {
      hits++;
      remaining.set(t, n - 1);
    }
  }
  return Math.round((200 * hits) / (a.length + r.length));
}
export function summary(rows: Trial[]) {
  return Array.from(new Set(rows.map((r) => r.model))).map((model) => {
    const all = rows.filter((r) => r.model === model),
      ok = all.filter((r) => !r.error),
      scored = ok.filter((r) => r.score !== null);
    return {
      model,
      total: all.length,
      success: ok.length,
      scored: scored.length,
      mean: scored.length
        ? Math.round(scored.reduce((a, r) => a + r.score!, 0) / scored.length)
        : null,
      ms: ok.length
        ? Math.round(ok.reduce((a, r) => a + r.ms, 0) / ok.length)
        : null,
    };
  });
}
export function report(rows: Trial[], date: string, notes: string) {
  return [
    "# CHITTI research report",
    date,
    "Method v1 · sequential calls, up to three keyword-ranked passages per question. Latency includes model loading and generation. Token F1 measures wording overlap only. Review facts and citations manually.",
    ...summary(rows).map(
      (s) =>
        s.model +
        " — " +
        s.success +
        "/" +
        s.total +
        " successful · mean latency " +
        (s.ms === null ? "n/a" : s.ms + " ms") +
        " · mean F1 " +
        (s.mean === null ? "n/a" : s.mean + "%") +
        " (" +
        s.scored +
        " scored)",
    ),
    "## Review notes",
    notes || "Pending review",
    ...rows.flatMap((r, i) => [
      "## " + (i + 1) + ". " + r.model,
      r.question,
      "Reference — " + (r.reference || "None"),
      r.error || r.answer,
      "Time " + r.ms + " ms · F1 " + (r.score === null ? "n/a" : r.score + "%"),
      ...r.sources.map((s) => "[S" + s.id + "] " + s.text),
    ]),
  ].join("\n\n");
}
