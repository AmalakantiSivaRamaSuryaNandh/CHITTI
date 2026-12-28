"use client";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useRun } from "@/components/Studio";
export default function Scan({ index }: { index: () => void }) {
  const scan = useRun<{ text: string }>(),
    library = useRun<{ count: number }>();
  const [text, set] = useState("");
  return (
    <div className="stack">
      <h2>Read a scanned document</h2>
      <small>
        English · PNG, JPEG or PDF · 10 MB, up to 10 pages. Tesseract runs
        locally. Review the text before using it.
      </small>
      <form
        className="stack"
        onSubmit={async (e) => {
          e.preventDefault();
          const data = await scan.run("ocr", new FormData(e.currentTarget));
          if (data) set(data.text);
        }}
      >
        <Input
          aria-label="Scanned file"
          required
          type="file"
          name="file"
          accept="application/pdf,image/png,image/jpeg"
        />
        <Button disabled={scan.busy}>
          {scan.busy ? "Reading…" : "Extract text"}
        </Button>
      </form>
      {scan.error}
      {text && (
        <>
          <Textarea
            rows={10}
            aria-label="Extracted text"
            value={text}
            onChange={(e) => set(e.target.value)}
          />
          <Button
            variant="outline"
            disabled={library.busy}
            onClick={async () => {
              if (
                confirm(
                  "Replace your semantic library with the reviewed text?",
                ) &&
                (await library.run("library", { action: "index", text }))
              )
                index();
            }}
          >
            Index reviewed text
          </Button>
          {library.error}
        </>
      )}
    </div>
  );
}
