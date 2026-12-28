"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useRun } from "@/components/Studio";
type Task = { title: string; description: string };
export default function Agent() {
  const [goal, set] = useState("Prepare for a short astronomy quiz this week"),
    [chosen, pick] = useState<Task[]>([]);
  const plan = useRun<{ steps: string[]; tasks: Task[] }>(),
    save = useRun<{ added: number }>();
  return (
    <fieldset className="stack" disabled={plan.busy || save.busy}>
      <h2>Study agent</h2>
      <small>
        Checks your open tasks and unfinished student topics, asks your default
        model for a plan, then filters duplicate titles. Only checked
        suggestions are saved after your approval.
      </small>
      <Textarea
        aria-label="Study goal"
        value={goal}
        onChange={(e) => set(e.target.value)}
      />
      <Button
        onClick={async () => {
          save.set(undefined);
          plan.set(undefined);
          pick([]);
          await plan.run("agent", { goal });
        }}
      >
        {plan.busy ? "Planning…" : "Draft plan"}
      </Button>
      {plan.error}
      {plan.result && (
        <>
          <small>{plan.result.steps.join(" · ")}</small>
          {!plan.result.tasks.length && <p>No new tasks suggested.</p>}
          {plan.result.tasks.map((t) => (
            <label
              className="flex items-start gap-3 rounded-lg border p-4"
              key={t.title}
            >
              <input
                className="mt-1"
                type="checkbox"
                checked={chosen.includes(t)}
                onChange={(e) =>
                  pick(
                    e.target.checked
                      ? [...chosen, t]
                      : chosen.filter((v) => v !== t),
                  )
                }
              />
              <span>
                <b>{t.title}</b>
                <small className="block">{t.description}</small>
              </span>
            </label>
          ))}
          <Button
            disabled={!chosen.length}
            onClick={async () => {
              if (await save.run("agent", { action: "save", tasks: chosen }))
                plan.set(undefined);
            }}
          >
            Save selected tasks
          </Button>
        </>
      )}
      {save.error}
      {save.result && <p>Tasks added · {save.result.added}</p>}
    </fieldset>
  );
}
