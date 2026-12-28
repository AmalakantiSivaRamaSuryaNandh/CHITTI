"use client";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
export default function Limits({
  initial,
}: {
  initial: Record<string, number>;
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
          const body = Object.fromEntries(
            Array.from(new FormData(e.currentTarget), ([k, v]) => [
              k,
              Number(v),
            ]),
          );
          try {
            const r = await fetch("/api/limits", {
              method: "POST",
              headers: {
                "x-chitti": "limits",
                "content-type": "application/json",
              },
              body: JSON.stringify(body),
            });
            say(r.ok ? "Limits saved" : "Check limits and retry.");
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
                defaultValue={initial[k]}
              />
            </label>
          ))}
        </div>
        <Button>Save limits</Button>
        {msg}
      </form>
    </Card>
  );
}
