"use client";
import { useState, useRef, useMemo } from "react";
import { createRun, request } from "./workbench/api";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  FileText,
  Play,
  Download,
  Copy,
  Plus,
  FlaskConical,
} from "lucide-react";
import { report, retrieve, summary, type Trial } from "@/lib/research";

type Model = {
  id: string;
  provider: string;
  model: string;
  isDefault: boolean;
};
const blank = { question: "", reference: "" };
export default function Lab({ models }: { models: Model[] }) {
  const [source, write] = useState(""),
    [cases, edit] = useState([blank]),
    [chosen, choose] = useState<string[]>([]),
    [extra, tag] = useState("");
  const [rows, save] = useState<Trial[]>([]),
    [notes, review] = useState(""),
    [date, stamp] = useState(""),
    [total, count] = useState(0);
  const [busy, wait] = useState(false),
    [loading, load] = useState(false),
    [message, tell] = useState(""),
    [copied, copy] = useState("");
  const control = useRef<AbortController|undefined>(undefined);
  const selected = models.filter((m) => chosen.includes(m.id));
  const local = selected.find((m) => m.provider === "OLLAMA");
  if (local && extra.trim() && extra.trim() !== local.model)
    selected.push({ ...local, model: extra.trim() });
  const valid =
    selected.length >= 1 &&
    selected.length <= 2 &&
    cases.every((c) => c.question.trim()) &&
    source.length <= 120000;
  const preview = useMemo(
    () =>
      source.trim() && cases[0].question.trim()
        ? retrieve(source, cases[0].question)
        : [],
    [source, cases[0].question],
  );
  async function upload(file: File) {
    load(true);
    tell("");
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/research/source", {
        method: "POST",
        body: form,
      });
      const data = await res.json();
      if (!res.ok) tell(data.error);
      else write(data.text);
    } catch {
      tell("Unable to load this document.");
    } finally {
      load(false);
    }
  }
  async function run() {
    if (!valid || busy) return;
    if (
      rows.length &&
      !confirm(
        "Replace these results and review notes? Save a report first if you need them.",
      )
    )
      return;
    const controller = new AbortController();
    control.current = controller;
    wait(true);
    save([]);
    review("");
    tell("");
    copy("");
    stamp(new Date().toISOString());
    count(selected.length * cases.length);
    try {
      for (const c of cases)
        for (const m of selected) {
          const response = await fetch("/api/research", {
            method: "POST",
            signal: controller.signal,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              ...c,
              source,
              configId: m.id,
              model: m.model,
            }),
          });
          const row = await response.json();
          if (!response.ok) {
            tell(row.error);
            return;
          }
          save((old) => [...old, row]);
        }
    } catch {
      tell(
        controller.signal.aborted
          ? "Stopped. Completed results are below."
          : "Request failed. Check the local server.",
      );
    } finally {
      wait(false);
    }
  }
  function download() {
    const href = URL.createObjectURL(
      new Blob([report(rows, date, notes)], { type: "text/markdown" }),
    );
    const a = document.createElement("a");
    a.href = href;
    a.download = "CHITTI-research-" + date.slice(0, 10) + ".md";
    a.click();
    setTimeout(() => URL.revokeObjectURL(href), 10000);
  }
  return (
    <div className="stack gap-5">
      <fieldset
        disabled={busy || loading}
        className="grid gap-5 min-w-0 lg:grid-cols-[1.35fr_1fr]"
      >
        <Card className="panel">
          <div className="row justify-between">
            <h2>Test questions</h2>
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                if (
                  (source || cases.some((c) => c.question || c.reference)) &&
                  !confirm(
                    "Replace the current notes and questions with a sample?",
                  )
                )
                  return;
                write(
                  "The school telescope has a 120 mm lens. It is stored in the east lab.\\n\\nThe astronomy club meets every Friday at 4 pm.".replaceAll(
                    "\\n",
                    "\n",
                  ),
                );
                edit([
                  {
                    question: "Where is the telescope stored?",
                    reference: "East lab",
                  },
                  {
                    question: "When does the astronomy club meet?",
                    reference: "Friday at 4 pm",
                  },
                ]);
              }}
            >
              Load example
            </Button>
          </div>
          {cases.map((c, i) => (
            <div className="stack gap-2" key={i}>
              <div className="row justify-between">
                <b>Question {i + 1}</b>
                {cases.length > 1 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => edit(cases.filter((_, j) => j !== i))}
                  >
                    Remove
                  </Button>
                )}
              </div>
              <Textarea
                maxLength={1200}
                aria-label={"Question " + (i + 1)}
                placeholder="What should the model answer?"
                value={c.question}
                onChange={(e) =>
                  edit(
                    cases.map((x, j) =>
                      i === j ? { ...x, question: e.target.value } : x,
                    ),
                  )
                }
              />
              <Input
                maxLength={2000}
                aria-label={"Reference " + (i + 1)}
                placeholder="Reference answer (optional)"
                value={c.reference}
                onChange={(e) =>
                  edit(
                    cases.map((x, j) =>
                      i === j ? { ...x, reference: e.target.value } : x,
                    ),
                  )
                }
              />
            </div>
          ))}
          <Button
            variant="outline"
            disabled={cases.length >= 5}
            onClick={() => edit([...cases, blank])}
          >
            <Plus />
            Add question
          </Button>
          <div className="border-t pt-4 stack">
            <h2>Course notes</h2>
            <small>
              Optional. Add notes for retrieval-based answers. Leave blank for
              general questions.
            </small>
            <label className="stack gap-2">
              <span className="row">
                <FileText size={16} />
                Import a text PDF
              </span>
              <Input
                type="file"
                accept="application/pdf"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (
                    file &&
                    (!source || confirm("Replace the notes with this PDF?"))
                  )
                    upload(file);
                  e.target.value = "";
                }}
              />
            </label>
            <Textarea
              rows={5}
              maxLength={120000}
              value={source}
              onChange={(e) => write(e.target.value)}
              placeholder="Paste your course material here…"
              aria-label="Course notes"
            />
            {source && (
              <details>
                <summary className="cursor-pointer">
                  Preview evidence for question 1 · {preview.length} matches
                </summary>
                {preview.length ? (
                  preview.map((p) => (
                    <p className="my-2 break-words" key={p.id}>
                      [S{p.id}] {p.text}
                    </p>
                  ))
                ) : (
                  <small>Use words from your notes in the question.</small>
                )}
              </details>
            )}
          </div>
        </Card>
        <Card className="panel self-start">
          <div className="row">
            <FlaskConical className="text-primary" />
            <h2>Choose models</h2>
          </div>
          <small>
            Choose one or two models. Each gets the same questions and retrieved
            passages. Reference answers stay local.
          </small>
          {models.map((m) => (
            <label
              key={m.id}
              className="row cursor-pointer border rounded-md p-3"
            >
              <input
                type="checkbox"
                checked={chosen.includes(m.id)}
                onChange={(e) =>
                  choose(
                    e.target.checked
                      ? [...chosen, m.id]
                      : chosen.filter((x) => x !== m.id),
                  )
                }
              />
              <span className="break-all">
                {m.provider} · {m.model}
              </span>
              {m.isDefault && <Badge variant="secondary">Default</Badge>}
            </label>
          ))}
          {local && (
            <label className="stack gap-2">
              Second installed Ollama model
              <Input
                value={extra}
                maxLength={200}
                placeholder="Optional model tag"
                onChange={(e) => tag(e.target.value)}
              />
            </label>
          )}
          <Link
            className="block text-secondary-foreground underline"
            href="/settings/providers"
          >
            {models.length
              ? "Manage providers"
              : "Add a provider to run experiments"}
          </Link>
          <div className="border-t pt-4 stack">
            <small>
              Cloud calls may cost money. Select only providers you trust with
              this material. Results stay on this page until you save a report.
            </small>
            <Button disabled={!valid} onClick={run}>
              <Play />
              {loading
                ? "Reading PDF…"
                : busy
                  ? "Running…"
                  : "Run experiment · " +
                    selected.length * cases.length +
                    " calls"}
            </Button>
            {selected.length > 2 && <p>Choose at most two models.</p>}
          </div>
        </Card>
      </fieldset>
      {busy && (
        <div className="row">
          <Progress
            className="h-2 flex-1"
            value={(100 * rows.length) / total}
          />
          <span>
            {rows.length}/{total}
          </span>
          <Button variant="outline" onClick={() => control.current?.abort()}>
            Stop
          </Button>
        </div>
      )}
      {message && <p role="alert">{message}</p>}
      {!!rows.length && (
        <Card className="panel">
          <h2>Results</h2>
          <Button
            variant="outline"
            disabled={
              busy ||
              rows.some((r) => r.error || r.score === null) ||
              rows.length !== total
            }
            onClick={async () => {
              const groups = summary(rows);
              const data = JSON.stringify(
                rows
                  .filter((r) => r.model === groups[0].model)
                  .map((r) => [r.question, r.reference]),
              );
              if (data.length > 40000) {
                copy("Use a smaller test set.");
                return;
              }
              try {
                await request(
                  "runs",
                  createRun(
                    "LLM comparison",
                    "Token F1",
                    data,
                    groups.map((g) => ({
                      method: g.model,
                      score: g.mean!,
                      ms: g.ms!,
                      detail: g.total + " responses · average time per answer",
                    })),
                  ),
                );
                copy("Saved to Research Workbench");
              } catch {
                copy("Unable to save experiment.");
              }
            }}
          >
            Save scores to Workbench
          </Button>
          <small>
            Requires complete results with references. Saves questions,
            references and scores. Use the same source for comparable runs.
          </small>
          <div className="grid gap-3 sm:grid-cols-2">
            {summary(rows).map((s) => (
              <div
                key={s.model}
                className="bg-muted rounded-lg p-4 stack gap-2"
              >
                <b className="break-all">{s.model}</b>
                <p>
                  {s.success}/{s.total} successful ·{" "}
                  {s.ms === null ? "—" : s.ms + " ms mean"}
                </p>
                <p>
                  Token F1 ·{" "}
                  {s.mean === null
                    ? "Unscored"
                    : s.mean + "% across " + s.scored + " answers"}
                </p>
              </div>
            ))}
          </div>
          <small>
            Token F1 measures word overlap. A high score can still be wrong.
            Check answers against the passages below.
          </small>
          {rows.map((r, i) => (
            <section key={i} className="stack gap-2 border-t pt-4 break-words">
              <b>{r.question}</b>
              <small>
                {r.model} · {r.ms} ms{" "}
                {r.score !== null && " · F1 " + r.score + "%"}
              </small>
              <p className="whitespace-pre-wrap">{r.error || r.answer}</p>
              {r.reference && <small>Reference · {r.reference}</small>}
              {r.sources.map((p) => (
                <details key={p.id}>
                  <summary className="cursor-pointer text-secondary-foreground">
                    [S{p.id}] View passage
                  </summary>
                  {p.text}
                </details>
              ))}
            </section>
          ))}
          <Textarea
            value={notes}
            onChange={(e) => review(e.target.value)}
            aria-label="Review notes"
            placeholder="Review notes, factual errors and next experiment…"
          />
          <div className="row">
            <Button disabled={busy} onClick={download}>
              <Download />
              Save report
            </Button>
            <Button
              variant="outline"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(
                    report(rows, date, notes),
                  );
                  copy("Copied");
                } catch {
                  copy("Use Save report instead.");
                }
              }}
            >
              <Copy />
              Copy report
            </Button>
            {copied}
          </div>
          <small>
            Reports include questions, answers, source excerpts and review
            notes.
          </small>
        </Card>
      )}
    </div>
  );
}
