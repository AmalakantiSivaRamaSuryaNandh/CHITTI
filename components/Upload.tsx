"use client";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { useState } from "react";
import { useRouter } from "next/navigation";
export default function Upload() {
  const [message, set] = useState(""),
    router = useRouter();
  return (
    <form
      className="stack"
      onSubmit={async (e) => {
        e.preventDefault();
        set("Reading…");
        try {
          const r = await fetch("/api/syllabus", {
            method: "POST",
            body: new FormData(e.currentTarget),
          });
          set((await r.json()).error || "Imported");
          router.refresh();
        } catch {
          set("Upload failed");
        }
      }}
    >
      <small>Text from this PDF goes to your default provider.</small>
      <Input required name="pdf" type="file" accept="application/pdf" />
      <Button disabled={message === "Reading…"} variant="secondary">
        Upload PDF
      </Button>
      <p role="status">{message}</p>
    </form>
  );
}
