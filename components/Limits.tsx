"use client";
import { choices, type Privacy } from "@/lib/privacy";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
export default function Limits({
  initial,
}: {
  initial: { privacy: Privacy; [key: string]: number | Privacy };
}) {
  const [msg, say] = useState("");
  return (
    <Card className="panel">
      <h2>AI usage limits</h2>
      <small>
        Cloud calls are blocked at $0. Every remote call reserves the fixed
        estimate below, even if it fails. Actual charges vary. Set hard billing
        limits with your provider. Counts reset at midnight UTC. Local Ollama
        uses call limits only.
      </small>
      <form
        className="stack"
        onSubmit={async (e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          const body = Object.fromEntries(
            Array.from(
              Array.from(form.entries()).filter(([key]) => !(key in choices)),
              ([k, v]) => [k, Number(v)],
            ),
          );
          try {
            const r = await fetch("/api/limits", {
              method: "POST",
              headers: {
                "x-chitti": "limits",
                "content-type": "application/json",
              },
              body: JSON.stringify({
                ...body,
                privacy: Object.fromEntries(
                  Object.keys(choices).map((k) => [k, form.has(k)]),
                ),
              }),
            });
            say(r.ok ? "Limits and privacy saved" : "Check limits and retry.");
          } catch {
            say("Service unavailable.");
          }
        }}
      >
        <div className="grid sm:grid-cols-2 gap-3">
          {Object.entries({
            perMinute: "Calls per minute per provider",
            daily: "Calls per day per provider",
            seconds: "Timeout in seconds (5–300)",
            budget: "Daily cloud allowance ($)",
            reservation: "Estimated maximum per call ($)",
          }).map(([k, v]) => (
            <label key={k}>
              {v}
              <Input
                required
                type="number"
                step="any"
                min="0"
                name={k}
                defaultValue={initial[k] as number}
              />
            </label>
          ))}
        </div>
        <fieldset className="stack gap-3" id="privacy">
          <legend className="font-semibold mb-2">Privacy and AI memory</legend>
          <p className="text-sm">
            These settings apply across providers in this installation. A local
            endpoint may still forward data. Masking is approximate. Review
            sensitive text before sending.
          </p>
          {(Object.keys(choices) as (keyof Privacy)[]).map((key) => (
            <div key={key}>
              {key === "history" && (
                <p className="text-sm mb-3">
                  Optional context is off by default. Your prompt, selected
                  study material, document text or research passages may still
                  be sent when using those tools. Messages already sent cannot
                  be recalled.
                </p>
              )}
              <label className="flex gap-3 items-start">
                <input
                  className="mt-1"
                  type="checkbox"
                  name={key}
                  defaultChecked={initial.privacy[key]}
                />
                {choices[key]}
              </label>
            </div>
          ))}
        </fieldset>
        <Button>Save limits and privacy</Button>
        <span role="status">{msg}</span>
      </form>
    </Card>
  );
}
