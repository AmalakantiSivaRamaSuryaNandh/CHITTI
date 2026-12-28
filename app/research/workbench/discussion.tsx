import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { compare, type Packet } from "@/lib/workbench";
export default function Discussion({
  tab,
  name,
  history,
  save,
  act,
}: {
  tab: number;
  name: string;
  history: Packet[];
  save: (p: Packet) => Promise<void>;
  act: (f: () => Promise<string>) => Promise<void>;
}) {
  const current = history[0],
    run = current.run;
  const [author, set] = useState(name),
    [body, edit] = useState(""),
    [decision, pick] = useState<Packet["notes"][number]["kind"]>("Comment"),
    [target, assign] = useState(""),
    [base, select] = useState(0),
    [other, choose] = useState(1),
    [threshold, goal] = useState(0);
  const choices = history
    .filter((x) => x.run.metric === run.metric && x.run.dataset === run.dataset)
    .flatMap(({ run: r }) =>
      r.results.map((v, i) => ({
        r,
        i,
        title:
          r.title +
          " · " +
          v.method +
          " · " +
          new Date(r.date).toLocaleString(),
      })),
    );
  const a = choices[base],
    b = choices[other];
  const delta = a && b && a !== b ? compare(a.r, b.r, a.i, b.i) : null;
  const verdict = delta
    ? "Score change " +
      delta.points.toFixed(2) +
      " pp · " +
      delta.ms +
      " ms change · " +
      (delta.points >= threshold ? "Target met" : "Below target")
    : "Choose two different results with matching data.";
  const actions = [
    "",
    "",
    "",
    "Assign work",
    "Save review",
    "Record comparison",
  ];
  return (
    <>
      <label>
        Your name
        <Input value={author} onChange={(e) => set(e.target.value)} />
      </label>
      {tab === 3 && (
        <label>
          Assigned to
          <Input
            aria-label="Owner"
            value={target}
            onChange={(e) => assign(e.target.value)}
          />
        </label>
      )}
      {tab === 4 && (
        <label>
          Decision
          <select
            className="block w-full rounded-md border p-2 bg-background"
            value={decision}
            onChange={(e) => pick(e.target.value as typeof decision)}
          >
            {["Comment", "Request changes", "Approve"].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
      )}
      {tab === 5 && (
        <>
          <small>
            Only experiments with the same dataset and metric are listed. A
            positive time change means the candidate took longer.
          </small>
          {["Baseline", "Candidate"].map((v, i) => (
            <label key={v}>
              {v}
              <select
                className="block w-full rounded-md border p-2 bg-background"
                value={i ? other : base}
                onChange={(e) => (i ? choose : select)(+e.target.value)}
              >
                {choices.map((c, j) => (
                  <option key={j} value={j}>
                    {c.title}
                  </option>
                ))}
              </select>
            </label>
          ))}
          <label>
            Minimum gain in percentage points
            <Input
              type="number"
              value={threshold}
              onChange={(e) => goal(+e.target.value)}
            />
          </label>
          <b>{verdict}</b>
        </>
      )}
      <Textarea
        aria-label="Activity note"
        maxLength={1200}
        placeholder={
          tab === 3
            ? "Action and due date"
            : tab === 4
              ? "Design or code reference, evidence and recommendation"
              : "What changed and what to test next"
        }
        value={body}
        onChange={(e) => edit(e.target.value)}
      />
      <Button
        disabled={
          !body.trim() ||
          !author.trim() ||
          (tab === 3 && !target.trim()) ||
          (tab === 5 && !delta)
        }
        onClick={() =>
          act(async () => {
            const prefix =
              tab === 3
                ? "For " + target + ": "
                : tab === 5
                  ? a.title +
                    " [" +
                    a.r.id +
                    "] → " +
                    b.title +
                    " [" +
                    b.r.id +
                    "] · target " +
                    threshold +
                    " pp · " +
                    verdict +
                    "\n"
                  : "";
            await save({
              ...current,
              notes: [
                ...current.notes,
                {
                  id: crypto.randomUUID(),
                  date: new Date().toISOString(),
                  author,
                  kind:
                    tab === 3
                      ? "Assignment"
                      : tab === 5
                        ? "Improvement"
                        : decision,
                  body: prefix + body,
                },
              ],
            });
            edit("");
            return "Activity saved";
          })
        }
      >
        {actions[tab]}
      </Button>
    </>
  );
}
