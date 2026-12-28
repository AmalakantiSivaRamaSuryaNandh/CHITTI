"use client";
import { useState, useEffect } from "react";
import { useRun } from "@/components/Studio";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
export default function Tune() {
  const [pairs, edit] = useState(
      "Where is the telescope? | East lab\nWhen is astronomy club? | Friday",
    ),
    [question, ask] = useState("Where is the telescope?");
  const train = useRun<{ before: number; after: number; count: number }>(),
    test = useRun<{ answer: string }>();
  useEffect(() => {
    void train.run("tune", null, "GET");
  }, []);
  const m = train.result;
  return (
    <fieldset disabled={train.busy || test.busy} className="stack">
      <h2>Fine-tune SmolLM2</h2>
      <small>
        Train a local rank-4 adapter on the output layer of SmolLM2 135M
        Instruct. Training replaces the previous adapter. Your default chat
        model stays unchanged.
      </small>
      <label>
        2–12 examples · one question | answer per line
        <Textarea
          rows={5}
          value={pairs}
          onChange={(e) => edit(e.target.value)}
        />
      </label>
      <Button
        onClick={() => {
          test.set(undefined);
          train.run("tune", {
            pairs: pairs
              .split("\n")
              .filter((x) => x.trim())
              .map((x) => x.split("|").map((y) => y.trim())),
          });
        }}
      >
        {train.busy ? "Working…" : "Train adapter"}
      </Button>
      {train.error}
      {m && (
        <>
          <div className="bg-secondary rounded-md p-4">
            Training loss · {m.before} → {m.after} · {m.count} examples
          </div>
          <small>
            Loss measures fit to the training examples. Try an unseen question
            to check generalization.
          </small>
          <Input
            aria-label="Test prompt"
            value={question}
            onChange={(e) => ask(e.target.value)}
          />
          <div className="row">
            <Button onClick={() => test.run("tune", { question })}>
              {test.busy ? "Generating…" : "Test adapter"}
            </Button>
            <Button
              variant="outline"
              onClick={async () => {
                if (
                  confirm("Delete the saved adapter?") &&
                  (await train.run("tune", null, "DELETE"))
                ) {
                  train.set(undefined);
                  test.set(undefined);
                }
              }}
            >
              Delete adapter
            </Button>
          </div>
          {test.error}
          {test.result && <p>Adapter answer · {test.result.answer}</p>}
        </>
      )}
    </fieldset>
  );
}
