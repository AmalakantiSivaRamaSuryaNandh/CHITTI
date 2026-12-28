"use client";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
export default function Recovery() {
  const [data, set] = useState<{
      files: string[];
      counts: Record<string, number>;
      events: string[];
    }>(),
    [busy, wait] = useState(false),
    [msg, say] = useState(""),
    [file, pick] = useState(""),
    [upload, select] = useState<File>(),
    [confirm, type] = useState("");
  async function run(action: string) {
    wait(true);
    say("");
    try {
      const body =
        action === "restore"
          ? {
              action,
              confirm,
              ...(upload ? { upload: await upload.text() } : { file }),
            }
          : { action };
      const res = await fetch("/api/recovery", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-chitti": "recovery" },
        body: JSON.stringify(body),
      });
      const d = await res.json();
      if (!res.ok) {
        say(d.error);
        return;
      }
      set(d);
      type("");
      pick(d.files[0] || "");
      say(
        action === "restore"
          ? "Restore complete. Reopen Home and refresh other windows."
          : action === "backup"
            ? "Backup saved"
            : "",
      );
    } catch {
      say("Local service unavailable. Retry.");
    } finally {
      wait(false);
    }
  }
  useEffect(() => {
    void run("list");
  }, []);
  return (
    <div className="stack">
      <h1>Backup & recovery</h1>
      <Card className="panel">
        <h2>Local history</h2>
        <small>
          Daily on use. The newest seven daily, manual and rollback copies of
          each kind are retained. Keep these private. Reset removes local
          copies.
        </small>
        <div className="row">
          <Button disabled={busy} onClick={() => run("backup")}>
            Back up now
          </Button>
          <a href="/api/export">Export JSON</a>
          <Button variant="outline" disabled={busy} onClick={() => run("list")}>
            Refresh
          </Button>
        </div>
        {data && (
          <details>
            <summary>
              {data.counts.Task} tasks · {data.counts.ChatMessage} messages ·{" "}
              {data.counts.User} profiles
            </summary>
            {Object.entries(data.counts).map(([k, v]) => (
              <p key={k}>
                {k} · {v}
              </p>
            ))}
          </details>
        )}
      </Card>
      <Card className="panel">
        <h2>Replace both editions</h2>
        <fieldset className="stack" disabled={busy}>
          <label>
            Local snapshot
            <select
              className="block w-full rounded border p-2 bg-background"
              disabled={!!upload}
              value={file}
              onChange={(e) => pick(e.target.value)}
            >
              {data?.files.map((f) => (
                <option key={f} value={f}>
                  {new Date(Number(f.split("-")[0]) / 1e6).toLocaleString()} ·{" "}
                  {f.split("-")[1].split(".")[0]}
                </option>
              ))}
            </select>
          </label>
          <label>
            Or import trusted JSON (25 MB maximum)
            <Input
              type="file"
              accept=".json"
              onChange={(e) => {
                select(e.target.files?.[0]);
                type("");
              }}
            />
          </label>
          <small>
            File import overrides snapshot selection. Imported providers are
            disabled and require fresh keys and endpoints. Local snapshots need
            your original Windows key. A rollback copy is saved before
            replacement. Close other editing windows first.
          </small>
          <Input
            aria-label="Restore confirmation"
            placeholder="Type RESTORE to replace data"
            value={confirm}
            onChange={(e) => type(e.target.value)}
          />
          <Button
            variant="destructive"
            disabled={
              confirm !== "RESTORE" ||
              (!upload && !file) ||
              (upload?.size || 0) > 25000000
            }
            onClick={() => run("restore")}
          >
            Restore data
          </Button>
        </fieldset>
      </Card>
      <p role="status">{busy ? "Working…" : msg}</p>
      <Card className="panel">
        <h2>Recent local events</h2>
        {data?.events.slice(0, 12).map((v, i) => (
          <p className="text-sm" key={i}>
            {v}
          </p>
        ))}
      </Card>
    </div>
  );
}
