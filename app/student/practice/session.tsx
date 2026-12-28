"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Pick } from "@/components/Fields";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { Question } from "@/lib/questions";
type Q = Required<Question>;
export default function Session({
  subjects,
}: {
  subjects: { id: string; name: string }[];
}) {
  const [subjectId, select] = useState(""),
    [difficulty, level] = useState("Medium"),
    [questions, set] = useState<Q[]>([]),
    [answers, answer] = useState<number[]>([]),
    [left, tick] = useState(900),
    [end, start] = useState(0),
    [busy, wait] = useState(false),
    [error, report] = useState(""),
    [done, finish] = useState(false),
    lock = useRef(false),
    router = useRouter();
  const missed = questions.filter((q, i) => answers[i] !== q.correct),
    weak = Array.from(new Set(missed.map((q) => q.topic))),
    score = 10 - missed.length;
  async function send(save = false) {
    if (lock.current) return;
    lock.current = true;
    wait(true);
    report("");
    if (save) {
      finish(true);
      start(0);
    }
    try {
      const r = await fetch("/api/practice", {
        method: "POST",
        body: JSON.stringify({
          subjectId,
          difficulty,
          result: save ? { score, weak } : undefined,
        }),
      });
      if (!r.ok) throw Error();
      if (save) router.refresh();
      else {
        set(await r.json());
        answer([]);
        tick(900);
        finish(false);
        start(Date.now() + 900000);
      }
    } catch {
      report(
        save
          ? "History could not be saved."
          : "Generation failed. Check the provider and retry.",
      );
    } finally {
      wait(false);
      lock.current = false;
    }
  }
  useEffect(() => {
    if (!end) return;
    const timer = setInterval(() => {
      const n = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      tick(n);
      if (!n) void send(true);
    }, 300);
    return () => clearInterval(timer);
  }, [end, answers]);
  return (
    <div className="stack">
      {error && <p role="alert">{error}</p>}
      {!questions.length ? (
        <Card className="panel">
          <h2>10 questions · 15 minutes</h2>
          {!subjects.length && (
            <a href="/student/syllabus">Add subjects first →</a>
          )}
          <Pick
            name="subject"
            label="Select subject"
            items={subjects}
            value={subjectId}
            onChange={select}
          />
          <Pick
            name="level"
            label="Difficulty"
            items={["Easy", "Medium", "Hard"].map((id) => ({ id, name: id }))}
            value={difficulty}
            onChange={level}
          />
          <Button disabled={!subjectId || busy} onClick={() => send()}>
            {busy ? "Generating…" : "Start practice"}
          </Button>
        </Card>
      ) : (
        <>
          <Card className="panel sticky top-0 z-10">
            {done ? (
              <>
                <h2>Score {score}/10</h2>
                <p>Review {weak.join(", ") || "— perfect score!"}</p>
                <Button
                  disabled={busy}
                  onClick={() => {
                    set([]);
                    finish(false);
                  }}
                >
                  Practice again
                </Button>
                {error && (
                  <Button onClick={() => send(true)}>Retry save</Button>
                )}
              </>
            ) : (
              <div className="row justify-between">
                <h2>
                  {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}{" "}
                  remaining
                </h2>
                <Button onClick={() => send(true)}>Finish test</Button>
              </div>
            )}
          </Card>
          {questions.map((q, i) => (
            <Card className="panel" key={i}>
              <strong>
                {i + 1}. {q.question}
              </strong>
              {q.options.map((o, j) => (
                <label
                  className={
                    "row " +
                    (done && q.correct === j
                      ? "font-bold text-emerald-600"
                      : "")
                  }
                  key={j}
                >
                  <input
                    type="radio"
                    disabled={done}
                    checked={answers[i] === j}
                    onChange={() => {
                      const next = [...answers];
                      next[i] = j;
                      answer(next);
                    }}
                  />
                  {o}
                </label>
              ))}
              {done && (
                <p>
                  {q.correct === answers[i] ? "Correct" : "Review " + q.topic} ·{" "}
                  {q.explanation}
                </p>
              )}
            </Card>
          ))}
        </>
      )}
    </div>
  );
}
