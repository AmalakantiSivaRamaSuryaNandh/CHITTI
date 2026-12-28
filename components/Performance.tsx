"use client";
import { useState } from "react";
import { Input } from "./ui/input";
import { predictNext } from "@/lib/performance";
export default function Performance({ history }: { history?: number[] }) {
  const [raw, write] = useState("61, 69, 66, 72, 75, 79, 80, 84");
  const scores =
    history ?? raw.split(",").map((v) => (v.trim() ? Number(v) : NaN));
  const result = predictNext(scores);
  return (
    <div className="stack">
      <h2>Next exam estimate</h2>
      {!history && (
        <label>
          Sample scores in chronological order (%)
          <Input
            aria-label="Exam history"
            value={raw}
            onChange={(e) => write(e.target.value)}
          />
        </label>
      )}
      {result ? (
        <>
          <div className="bg-secondary p-4 rounded-lg">
            <strong className="text-2xl">{result.score.toFixed(1)}%</strong>{" "}
            estimated next score
          </div>
          <p>
            Mean absolute error over {result.tests} past predictions ·{" "}
            {result.mae.toFixed(1)} percentage points. Reusing the last score
            gave {result.baseline.toFixed(1)} points.
          </p>
          {result.mae >= result.baseline && (
            <p>
              The previous score was at least as reliable in this comparison.
            </p>
          )}
        </>
      ) : (
        <small>Use at least five completed scores between 0 and 100.</small>
      )}
      <small>
        Ridge regression learns the relationship between consecutive exam
        percentages. Small samples can be misleading. Exam weights only affect
        the final-grade calculator.
      </small>
    </div>
  );
}
