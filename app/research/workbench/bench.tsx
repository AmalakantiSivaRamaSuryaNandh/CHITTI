"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { train } from "@/lib/learning";
import { type Packet, packet } from "@/lib/workbench";
import { request, createRun } from "./api";
import { marks, examples } from "./samples";
import Discussion from "./discussion";
const tabs = [
  "Model training",
  "API checks",
  "Retrieval",
  "Team handoff",
  "Technical review",
  "Improvement",
];
export default function Bench({ name }: { name: string }) {
  const [tab, show] = useState(0),
    [history, set] = useState<Packet[]>([]),
    [busy, wait] = useState(false),
    [message, say] = useState(""),
    [error, fail] = useState(""),
    [csv, edit] = useState(marks),
    [epochs, count] = useState(80),
    [pairs, write] = useState(examples),
    [title, label] = useState("Study experiment"),
    [transfer, paste] = useState("");
  const current = history[0];
  async function act(fn: () => Promise<string>) {
    wait(true);
    say("");
    fail("");
    try {
      say(await fn());
    } catch (e) {
      fail(e instanceof Error ? e.message : "Check local service");
    } finally {
      wait(false);
    }
  }
  useEffect(() => {
    void act(async () => {
      set(await request("runs"));
      return "";
    });
  }, []);
  async function save(p: Packet) {
    const stored = await request("runs", p);
    set((list) => [stored, ...list.filter((x) => x.run.id !== stored.run.id)]);
    paste("");
  }
  return (
    <div className="stack">
      <Link href="/research" className="text-sm text-primary">
        ← Research Lab
      </Link>
      <h1>Research Workbench</h1>
      <small>
        Train a model, compare retrieval methods and review saved experiments.
        Sample data is synthetic.
      </small>
      <div className="row">
        {tabs.map((s, i) => (
          <Button
            key={s}
            variant={tab === i ? "default" : "outline"}
            disabled={busy}
            aria-pressed={tab === i}
            onClick={() => {
              show(i);
              say("");
              fail("");
            }}
          >
            {s}
          </Button>
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <Card className="panel">
          <h2>{tabs[tab]}</h2>
          <fieldset className="stack" disabled={busy}>
            {(tab === 0 || tab === 2) && (
              <label>
                Experiment name
                <Input
                  maxLength={120}
                  value={title}
                  onChange={(e) => label(e.target.value)}
                />
              </label>
            )}
            {tab === 0 && (
              <>
                <small>
                  Compare logistic regression with a two-hidden-layer network.
                  Each row contains attendance %, quiz %, and pass (1) or fail
                  (0). The last quarter is reserved for testing. Use anonymized
                  rows.
                </small>
                <Textarea
                  aria-label="Training rows"
                  rows={8}
                  className="font-mono"
                  value={csv}
                  onChange={(e) => edit(e.target.value)}
                  maxLength={30000}
                />
                <label>
                  Training epochs
                  <Input
                    type="number"
                    min={1}
                    max={500}
                    value={epochs}
                    onChange={(e) => count(+e.target.value)}
                  />
                </label>
                <Button
                  disabled={!title.trim()}
                  onClick={() =>
                    act(async () => {
                      await save(
                        createRun(
                          title,
                          "Accuracy",
                          csv.trim(),
                          train(csv, epochs),
                        ),
                      );
                      return "Training saved";
                    })
                  }
                >
                  Train and compare
                </Button>
              </>
            )}
            {tab === 1 && (
              <>
                <small>
                  Check database access, provider selection and history reads. A
                  configured provider may still be offline.
                </small>
                <code>GET /api/v1/health</code>
                <code>GET /api/v1/runs</code>
                <Button
                  onClick={() =>
                    act(async () => {
                      const h = await request("health"),
                        runs = await request("runs");
                      set(runs);
                      return (
                        "Database connected · " +
                        h.ms +
                        " ms · " +
                        runs.length +
                        " recent runs · " +
                        (h.configured
                          ? "Provider configured"
                          : "No default provider")
                      );
                    })
                  }
                >
                  Check API
                </Button>
              </>
            )}
            {tab === 2 && (
              <>
                <small>
                  Enter one question | correct passage per line. Compare top-1
                  accuracy across keyword, embedding and hybrid rankings. Times
                  include indexing. Requires local Ollama with nomic-embed-text.
                </small>
                <Textarea
                  aria-label="Evaluation pairs"
                  rows={9}
                  value={pairs}
                  maxLength={12000}
                  onChange={(e) => write(e.target.value)}
                />
                <Button
                  disabled={!title.trim()}
                  onClick={() =>
                    act(async () => {
                      await save(
                        createRun(
                          title,
                          "Top-1",
                          pairs.trim(),
                          await request("retrieval", { data: pairs }),
                        ),
                      );
                      return "Benchmark saved";
                    })
                  }
                >
                  Benchmark retrieval
                </Button>
              </>
            )}
            {tab === 3 && (
              <>
                <small>
                  Share only with trusted teammates. A packet contains
                  evaluation data, results and comments. Names are
                  self-reported. Paste a returned packet to merge new notes.
                </small>
                <div className="row">
                  <Button
                    variant="outline"
                    disabled={!current}
                    onClick={() => paste(JSON.stringify(current, null, 2))}
                  >
                    Prepare packet
                  </Button>
                  <Button
                    disabled={!transfer}
                    onClick={() =>
                      act(async () => {
                        const parsed = packet.safeParse(JSON.parse(transfer));
                        if (!parsed.success) throw Error("Invalid packet");
                        await save(parsed.data);
                        return "Packet merged";
                      })
                    }
                  >
                    Import packet
                  </Button>
                </div>
                <Textarea
                  rows={4}
                  aria-label="Share packet"
                  placeholder="Copy or paste packet JSON"
                  value={transfer}
                  onChange={(e) => paste(e.target.value)}
                />
              </>
            )}
            {tab >= 3 &&
              (current ? (
                <Discussion
                  key={tab + current.run.id}
                  {...{ tab, name, history, save, act }}
                />
              ) : (
                <small>Train a model or import a team packet to begin.</small>
              ))}
          </fieldset>
          {busy && <p role="status">Working…</p>}
          {message && (
            <p role="status" className="text-primary">
              {message}
            </p>
          )}
          {error && (
            <p role="alert" className="text-destructive">
              {error}
            </p>
          )}
        </Card>
        <Card className="panel break-words">
          <h2>Experiment history</h2>
          {!current ? (
            <small>Saved experiments will appear here.</small>
          ) : (
            <>
              <select
                className="w-full rounded-md border bg-background p-2"
                aria-label="Selected run"
                disabled={busy}
                value={current.run.id}
                onChange={(e) => {
                  const p = history.find((x) => x.run.id === e.target.value)!;
                  set([p, ...history.filter((x) => x !== p)]);
                  say("");
                  fail("");
                  paste("");
                }}
              >
                {history.map(({ run: r }) => (
                  <option key={r.id} value={r.id}>
                    {r.title} · {r.metric} · {new Date(r.date).toLocaleString()}
                  </option>
                ))}
              </select>
              {current.run.results.map((r, i) => (
                <div key={i} className="rounded-xl bg-secondary p-4">
                  <b>{r.method}</b>
                  <p>
                    {current.run.metric} {r.score.toFixed(1)}% · {r.ms} ms
                  </p>
                  <small>{r.detail}</small>
                </div>
              ))}
              <details>
                <summary>Evaluation data</summary>
                <pre className="whitespace-pre-wrap text-xs">
                  {current.run.dataset}
                </pre>
              </details>
              <h2>Activity</h2>
              {current.notes.map((n) => (
                <div key={n.id} className="border-t pt-3">
                  <b>
                    {n.kind} · {n.author}
                  </b>
                  <p className="whitespace-pre-wrap">{n.body}</p>
                  <small>{new Date(n.date).toLocaleString()}</small>
                </div>
              ))}
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
