import test from "node:test";
import assert from "node:assert/strict";
import { predictNext } from "../lib/performance";

test("forecast requires at least five valid percentages", () => {
  for (const x of [[], [1,2,3,4], [0,0,0,0,101], [0,1,2,3,NaN]]) {
    assert.equal(predictNext(x), null);
  }
});
test("walk-forward evaluation holds the last two results out in sequence", () => {
  assert.deepEqual(predictNext([70,70,70,70,70]), {score:70, tests:2, mae:0, baseline:0});
  const result = predictNext([70,70,70,70,90])!;
  assert.equal(result.mae, 10);
  assert.equal(result.baseline, 10);
  assert.equal(result.score, 75);
});
