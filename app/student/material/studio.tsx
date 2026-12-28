"use client";
import { useState } from "react";
import type { Material, Subject, SyllabusTopic } from "@prisma/client";
import { Pick } from "@/components/Fields";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { Question } from "@/lib/questions";
import Markdown from "react-markdown";
import { day } from "@/lib/dates";
const names = {
  SUMMARY: "Summary",
  QA: "Q&A",
  FLASHCARDS: "Flashcards",
  QUIZ: "Quiz",
};
export default function Studio({
  subjects,
  history,
}: {
  subjects: (Subject & { topics: SyllabusTopic[] })[];
  history: Material[];
}) {
  const [subject, select] = useState(""),
    [topicId, pick] = useState(""),
    [items, set] = useState(history),
    [current, show] = useState<Material>(),
    [busy, wait] = useState(""),
    [error, report] = useState("");
  const topics = subjects.find((s) => s.id === subject)?.topics || [];
  async function generate(type: string) {
    wait(type);
    report("");
    try {
      const res = await fetch("/api/material", {
          method: "POST",
          body: JSON.stringify({ topicId, type }),
        }),
        data = await res.json();
      if (!res.ok) report(data.error);
      else {
        set([data, ...items]);
        show(data);
      }
    } catch {
      report("Generation failed.");
    } finally {
      wait("");
    }
  }
  return (
    <>
      <Card className="panel">
        {!subjects.length && (
          <a href="/student/syllabus">Add syllabus topics first →</a>
        )}
        <div className="grid sm:grid-cols-2 gap-3">
          <Pick
            name="subject"
            items={subjects}
            label="Select subject"
            value={subject}
            onChange={(id) => {
              select(id);
              pick("");
              show(undefined);
            }}
          />
          <Pick
            name="topic"
            items={topics.map((t) => ({
              ...t,
              name: t.chapter + " · " + t.name,
            }))}
            label="Select topic"
            value={topicId}
            onChange={(id) => {
              pick(id);
              show(undefined);
            }}
          />
        </div>
        <div className="row">
          {Object.entries(names).map(([type, label]) => (
            <Button
              key={type}
              disabled={!topicId || !!busy}
              onClick={() => generate(type)}
            >
              {busy === type ? "Generating…" : "Generate " + label}
            </Button>
          ))}
        </div>
        {error && <p role="alert">{error}</p>}
      </Card>
      <div className="split">
        <Card className="panel">
          <h2>Saved material</h2>
          {items
            .filter((m) => m.topicId === topicId)
            .map((m) => (
              <Button
                variant="outline"
                className="w-full"
                key={m.id}
                onClick={() => show(m)}
              >
                {names[m.type]} · {day(new Date(m.createdAt))}
              </Button>
            ))}
        </Card>
        {current && <Output key={current.id} item={current} />}
      </div>
    </>
  );
}
function Output({ item }: { item: Material }) {
  return (
    <Card className="panel">
      <h2>{names[item.type]}</h2>
      {item.type === "SUMMARY" ? (
        <div className="rich">
          <Markdown skipHtml disallowedElements={["img"]}>
            {(item.content as { markdown: string }).markdown}
          </Markdown>
        </div>
      ) : (
        (item.content as unknown as (Question & { answer: string })[]).map(
          (q, i) =>
            item.type === "FLASHCARDS" ? (
              <Flip key={i} q={q} />
            ) : (
              <div key={i} className="stack border-t pt-4">
                <b>
                  {i + 1}. {q.question}
                </b>
                {q.options?.map((o, j) => (
                  <label key={j}>
                    <input type="radio" name={"q" + i} /> {o}
                  </label>
                ))}
                <details open={item.type === "QA"}>
                  <summary className="cursor-pointer text-primary">
                    Reveal answer
                  </summary>
                  {q.answer || q.options[q.correct] + " — " + q.explanation}
                </details>
              </div>
            ),
        )
      )}
    </Card>
  );
}
function Flip({ q }: { q: { question: string; answer: string } }) {
  const [back, flip] = useState(false);
  return (
    <button
      onClick={() => flip(!back)}
      className={
        "block rounded-lg p-6 min-h-32 w-full transition-transform " +
        (back ? "bg-secondary [transform:rotateY(180deg)]" : "bg-muted")
      }
    >
      <span className={"block " + (back ? "[transform:rotateY(180deg)]" : "")}>
        <small className="block">{back ? "Answer" : "Tap to flip"}</small>
        {back ? q.answer : q.question}
      </span>
    </button>
  );
}
