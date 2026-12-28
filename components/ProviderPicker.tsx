"use client";
import type { ProviderConfig, Provider } from "@prisma/client";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetDescription,
} from "./ui/sheet";
import { useState } from "react";
import { useRouter } from "next/navigation";
const choices = {
  OLLAMA: ["Ollama", "llama3.2", "http://localhost:11434"],
  OPENAI: ["OpenAI", "gpt-4o-mini"],
  ANTHROPIC: ["Anthropic", "claude-sonnet-4-6"],
  GEMINI: ["Gemini", "gemini-2.5-flash"],
  CUSTOM: ["Custom", "local-model", "http://localhost:1234/v1"],
};
type Config = Pick<
  ProviderConfig,
  "provider" | "model" | "endpoint" | "isDefault"
>;
export default function ProviderPicker({ configs }: { configs: Config[] }) {
  return (
    <div className="grid sm:grid-cols-2 gap-4">
      {(Object.keys(choices) as Provider[]).map((provider) => (
        <Picker
          key={provider}
          provider={provider}
          saved={configs.find((c) => c.provider === provider)}
        />
      ))}
    </div>
  );
}
function Picker({ provider, saved }: { provider: Provider; saved?: Config }) {
  const [name, model, base] = choices[provider],
    router = useRouter();
  const [open, set] = useState(false),
    [status, report] = useState(""),
    [busy, wait] = useState(false),
    [models, list] = useState<string[]>([]),
    [endpoint, change] = useState(saved?.endpoint || base);
  async function run(action: string, f?: FormData) {
    if (
      (action === "default" || (action === "save" && f?.has("default"))) &&
      provider !== "OLLAMA" &&
      !confirm("Allow this provider to receive prompts, selected documents and any workspace context enabled under AI usage limits?")
    )
      return;
    wait(true);
    report("");
    try {
      const r = await fetch("/api/providers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider,
          action,
          endpoint,
          ...Object.fromEntries(f || []),
          isDefault: f?.has("default"),
        }),
      });
      const data = await r.json();
      if (data.error) report(data.error);
      else if (data.models) {
        list(data.models);
        report(
          data.models.length
            ? "Choose an installed model below."
            : "No installed models found.",
        );
      } else {
        report(data.message);
        set(false);
        router.refresh();
      }
    } catch {
      report("Could not connect.");
    } finally {
      wait(false);
    }
  }
  return (
    <Card className="panel">
      <div className="row">
        <h2>{name}</h2>
        {saved?.isDefault && <Badge>Default</Badge>}
      </div>
      <small className="block break-all">
        {saved?.model ||
          (provider === "OLLAMA"
            ? "Run models locally"
            : provider === "CUSTOM"
              ? "OpenAI-compatible endpoint"
              : "Use your own API key")}
      </small>
      <div className="row">
        <Sheet
          open={open}
          onOpenChange={(v) => {
            set(v);
            report("");
            change(saved?.endpoint || base);
          }}
        >
          <SheetTrigger asChild>
            <Button variant={saved ? "outline" : "default"}>
              {saved ? "Edit" : "Add"}
            </Button>
          </SheetTrigger>
          <SheetContent className="overflow-auto">
            <SheetHeader>
              <SheetTitle>{name}</SheetTitle>
              <SheetDescription>
                Keys are encrypted on this device. Changing the endpoint clears
                the saved key.
              </SheetDescription>
            </SheetHeader>
            <form
              className="stack mt-6"
              onSubmit={(e) => {
                e.preventDefault();
                run("save", new FormData(e.currentTarget));
              }}
            >
              {base && (
                <label>
                  Endpoint
                  <Input
                    type="url"
                    required
                    value={endpoint}
                    onChange={(e) => change(e.target.value)}
                  />
                </label>
              )}
              <label>
                API key
                <Input
                  type="password"
                  name="key"
                  autoComplete="off"
                  placeholder={
                    saved
                      ? "Blank keeps current key"
                      : base
                        ? "Optional"
                        : "Required"
                  }
                  required={!saved && !base}
                />
              </label>
              {provider === "OLLAMA" && (
                <Button
                  type="button"
                  disabled={busy}
                  variant="outline"
                  onClick={() => run("models")}
                >
                  Find installed models
                </Button>
              )}
              <label>
                Model
                <Input
                  name="model"
                  defaultValue={saved?.model || model}
                  list="models"
                  required
                />
              </label>
              {provider === "OLLAMA" && (
                <datalist id="models">
                  {models.map((m) => (
                    <option key={m}>{m}</option>
                  ))}
                </datalist>
              )}
              <label>
                <input
                  type="checkbox"
                  name="default"
                  defaultChecked={saved?.isDefault}
                />{" "}
                Make default
              </label>
              <Button disabled={busy}>Save provider</Button>
              <p role="status">{status}</p>
            </form>
          </SheetContent>
        </Sheet>
        {saved && (
          <>
            {!saved.isDefault && (
              <Button
                disabled={busy}
                variant="secondary"
                onClick={() => run("default")}
              >
                Make default
              </Button>
            )}
            <Button
              disabled={busy}
              variant="outline"
              onClick={() => run("test")}
            >
              {busy ? "Working…" : "Test connection"}
            </Button>
            <Button
              variant="ghost"
              onClick={() => confirm("Remove " + name + "?") && run("delete")}
            >
              Remove
            </Button>
          </>
        )}
      </div>
      <p role="status">{status}</p>
    </Card>
  );
}
