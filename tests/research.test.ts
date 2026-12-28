import test from "node:test";
import assert from "node:assert/strict";
import {
  retrieve,
  overlap,
  summary,
  report,
  type Trial,
} from "../lib/research";

test("retrieval keeps original passage IDs and filters unrelated text", () => {
  const notes = "Birds fly.\n\nPlants use photosynthesis.\n\nWater freezes.";
  assert.deepEqual(retrieve(notes, "What is photosynthesis?"), [
    { id: 2, text: "Plants use photosynthesis." },
  ]);
  assert.deepEqual(retrieve(notes, "What is gravity?"), []);
  assert.equal(retrieve("తెలుగు భాష", "తెలుగు").length, 1);
});
test("retrieval limits evidence to three passages", () => {
  assert.equal(retrieve("lab notes\n\n".repeat(12), "lab").length, 3);
});
test("token overlap respects repeats, punctuation and missing references", () => {
  assert.equal(overlap("East lab. [S2]", "east lab"), 100);
  assert.equal(overlap("blue blue", "blue"), 67);
  assert.equal(overlap("red", "blue"), 0);
  assert.equal(overlap("red", ""), null);
});
test("summaries separate failures and unscored runs", () => {
  const t: Trial = {
    model: "A",
    answer: "east lab",
    reference: "east lab",
    question: "where",
    ms: 120,
    score: 100,
    sources: [],
  };
  const rows = [
    t,
    { ...t, score: null, ms: 80 },
    { ...t, error: "Failed", ms: 900 },
    { ...t, model: "B", error: "Failed" },
  ];
  assert.deepEqual(summary(rows), [
    { model: "A", total: 3, success: 2, scored: 1, ms: 100, mean: 100 },
    { model: "B", total: 1, success: 0, scored: 0, ms: null, mean: null },
  ]);
  assert.match(report(rows, "today", "Verify dates"), /Verify dates/);
});
