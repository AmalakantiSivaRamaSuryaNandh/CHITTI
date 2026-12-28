"use client";
import { useState, useRef } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
export default function Install() {
  const [model, choose] = useState("llama3.2"),
    [msg, say] = useState(""),
    [busy, wait] = useState(false),
    ref = useRef<AbortController|undefined>(undefined);
  return (
    <Card className="panel">
      <h2>Install an Ollama model</h2>
      <small>
        Requires Ollama running on this computer and internet access. Allow at
        least 4 GB of free disk for a chat model or 1 GB for embeddings. Sizes
        are estimates. Installing leaves the active provider unchanged.
      </small>
      <div className="row">
        <select
          className="rounded border p-2 bg-background"
          disabled={busy}
          aria-label="Model to download"
          value={model}
          onChange={(e) => choose(e.target.value)}
        >
          <option value="llama3.2">Llama 3.2 · ~2 GB</option>
          <option value="qwen2.5:3b">Qwen 2.5 3B · ~2 GB</option>
          <option value="nomic-embed-text">Nomic embeddings · ~275 MB</option>
        </select>
        {busy ? (
          <Button onClick={() => ref.current?.abort()}>Cancel request</Button>
        ) : (
          <Button
            variant="outline"
            onClick={async () => {
              if (
                !confirm(
                  "Download " +
                    model +
                    " from the Ollama registry to this computer?",
                )
              )
                return;
              wait(true);
              say("Downloading…");
              ref.current = new AbortController();
              try {
                const res = await fetch("/api/model", {
                  method: "POST",
                  signal: ref.current.signal,
                  headers: {
                    "content-type": "application/json",
                    "x-chitti": "download",
                  },
                  body: JSON.stringify({ model, confirm: "download" }),
                });
                say(
                  res.ok
                    ? "Installed. Refresh the installed models list."
                    : "Check local Ollama, storage and network.",
                );
              } catch {
                say("Request ended. Check Ollama for download status.");
              } finally {
                wait(false);
              }
            }}
          >
            Download model
          </Button>
        )}
      </div>
      <small role="status">{msg}</small>
    </Card>
  );
}
