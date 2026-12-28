"use client";
import { useState } from "react";
import { useRun } from "@/components/Studio";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
export default function Review() {
  const [question, set] = useState("Explain photosynthesis."),
    [rubric, criteria] = useState(
      "Identifies sunlight as the energy source\nMentions water and carbon dioxide as inputs\nIdentifies sugar and oxygen as products",
    ),
    [answer, write] = useState("Plants use sunlight and water to make sugar.");
  const { result, run, busy, error } = useRun<{
    score: number;
    rubric: string[];
    criteria: { points: number; feedback: string }[];
    suggestion: string;
  }>();
  return (
    <fieldset disabled={busy} className="stack">
      <h2>Descriptive answer feedback</h2>
      <label>
        Question
        <Textarea value={question} onChange={(e) => set(e.target.value)} />
      </label>
      <label>
        Rubric · one criterion per line, up to six
        <Textarea
          rows={4}
          value={rubric}
          onChange={(e) => criteria(e.target.value)}
        />
      </label>
      <label>
        Student answer
        <Textarea
          value={answer}
          rows={4}
          onChange={(e) => write(e.target.value)}
        />
      </label>
      <small>
        Remove identifying details before sending to your default model. Check
        the feedback yourself. No grades are saved.
      </small>
      <Button
        onClick={() =>
          run("review", {
            question,
            answer,
            rubric: rubric
              .split("\n")
              .map((s) => s.trim())
              .filter(Boolean),
          })
        }
      >
        {busy ? "Reviewing…" : "Evaluate answer"}
      </Button>
      {error}
      {result && (
        <>
          <h2>
            Suggested score · {result.score}/{result.criteria.length * 2}
          </h2>
          {result.criteria.map((c, i) => (
            <div key={i}>
              <b>
                {c.points}/2 · {result.rubric[i]}
              </b>
              <p>{c.feedback}</p>
            </div>
          ))}
          <p className="bg-secondary p-4 rounded-lg">{result.suggestion}</p>
        </>
      )}
    </fieldset>
  );
}
