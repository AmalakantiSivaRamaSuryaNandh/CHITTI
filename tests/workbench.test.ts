import test from "node:test";
import assert from "node:assert/strict";
import { train } from "../lib/learning";
import { fuse } from "../lib/ranking";
import { marks } from "../app/research/workbench/samples";
import { packet, merge, compare } from "../lib/workbench";
import { randomUUID } from "node:crypto";
const date = new Date().toISOString();
const p = packet.parse({
  version: 1,
  run: {
    title: "Test",
    id: randomUUID(),
    date,
    metric: "Accuracy",
    dataset: marks,
    results: train(marks, 80),
  },
  notes: [],
});
test("both classifiers reserve the final quarter for testing", () => {
  const flipped = marks
    .split("\n")
    .map((s, i) => (i < 12 ? s : s.slice(0, -1) + (1 - Number(s.at(-1)))))
    .join("\n");
  const other = train(flipped, 80);
  p.run.results.forEach((r, i) => {
    assert.equal(r.score + other[i].score, 100);
    assert.ok(r.score >= 75);
  });
  assert.throws(() => train("bad", 80));
});
test("hybrid ranking rewards shared evidence and handles no lexical matches", () => {
  assert.deepEqual(fuse([1, 2], [3, 2]), [2, 1, 3]);
  assert.deepEqual(fuse([], [3, 1]), [3, 1]);
});
test("packet merge is idempotent and rejects changed evidence", () => {
  const q = packet.parse({
    ...p,
    notes: [
      { id: randomUUID(), date, kind: "Comment", author: "A", body: "Check" },
    ],
  });
  assert.deepEqual(merge(merge(p, q), q), q);
  assert.throws(() => merge(p, { ...p, run: { ...p.run, title: "changed" } }));
  assert.equal(packet.safeParse({ version: 2 }).success, false);
});
test("comparison rejects unrelated tests and measures signed deltas", () => {
  const r = p.run;
  assert.throws(() => compare(r, { ...r, dataset: "another" }, 0, 1));
  assert.throws(() => compare(r, { ...r, metric: "Top-1" }, 0, 1));
  assert.deepEqual(compare(r, r, 0, 0), { points: 0, ms: 0 });
});
