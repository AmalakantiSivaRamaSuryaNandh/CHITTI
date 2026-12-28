import { z } from "zod";
const text = z.string().trim().min(1).max(2400);
export const result = z.object({
  method: text,
  score: z.number().min(0).max(100),
  ms: z.number().nonnegative().finite(),
  detail: text,
});
export const run = z.object({
  id: z.string().uuid(),
  date: z.string().datetime(),
  title: text,
  metric: z.enum(["Accuracy", "Top-1", "Token F1"]),
  dataset: z.string().min(1).max(40000),
  results: z.array(result).min(1).max(4),
});
export const note = z.object({
  id: z.string().uuid(),
  date: z.string().datetime(),
  author: text,
  kind: z.enum([
    "Assignment",
    "Comment",
    "Request changes",
    "Approve",
    "Improvement",
  ]),
  body: text,
});
export const packet = z.object({
  version: z.literal(1),
  run,
  notes: z.array(note).max(100),
});
export type Packet = z.infer<typeof packet>;
export type Run = Packet["run"];
export function compare(a: Run, b: Run, i: number, j: number) {
  if (a.metric !== b.metric || a.dataset !== b.dataset)
    throw Error("Choose runs with identical evaluation data and metric.");
  const x = a.results[i],
    y = b.results[j];
  return { points: y.score - x.score, ms: y.ms - x.ms };
}
export function merge(old: Packet, incoming: Packet) {
  if (JSON.stringify(old.run) !== JSON.stringify(incoming.run))
    throw Error("Conflicting run");
  const notes = new Map(old.notes.map((n) => [n.id, n]));
  for (const n of incoming.notes) {
    if (
      notes.has(n.id) &&
      JSON.stringify(notes.get(n.id)) !== JSON.stringify(n)
    )
      throw Error("Conflicting note");
    notes.set(n.id, n);
  }
  return packet.parse({ ...old, notes: [...notes.values()] });
}
