"use client";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useRun } from "@/components/Studio";
export default function Library() {
  const [text, set] = useState(""),
    [query, ask] = useState("How do plants make food from sunlight?"),
    [saved, keep] = useState("");
  const index = useRun<{ count: number; text?: string }>(),
    search = useRun<{
      hits: { id: string; text: string; similarity: number }[];
      answer?: string;
    }>();
  useEffect(() => {
    index.run("library", null, "GET").then((v) => {
      if (v?.text) {
        set(v.text);
        keep(v.text);
      } else
        set(
          "Photosynthesis converts light energy into chemical energy stored in sugars.\\n\\nThe moon orbits Earth every 27 days.".replaceAll(
            "\\n",
            "\n",
          ),
        );
    });
  }, []);
  return (
    <fieldset disabled={index.busy || search.busy} className="stack">
      <h2>Semantic library</h2>
      <small>
        Local Ollama · nomic-embed-text. Separate passages with blank lines.
        Indexing replaces your saved collection. Similarity ranks passages by
        meaning.
      </small>
      <Textarea
        aria-label="Library notes"
        rows={6}
        value={text}
        maxLength={40000}
        onChange={(e) => set(e.target.value)}
      />
      <div className="row">
        <Button
          onClick={async () => {
            search.set(undefined);
            if (await index.run("library", { action: "index", text }))
              keep(text);
          }}
        >
          {index.busy ? "Working…" : "Index notes"}
        </Button>
        {saved && (
          <Button
            variant="outline"
            onClick={async () => {
              if (
                confirm("Delete the saved collection?") &&
                (await index.run("library", null, "DELETE"))
              ) {
                keep("");
                set("");
                search.set(undefined);
              }
            }}
          >
            Delete collection
          </Button>
        )}
      </div>
      {index.error}
      {saved && (
        <small>
          Indexed passages · {index.result?.count}{" "}
          {text !== saved && " · Reindex to search edited notes"}
        </small>
      )}
      <Input
        aria-label="Search question"
        value={query}
        onChange={(e) => ask(e.target.value)}
      />
      <div className="row">
        {["search", "answer"].map((action) => (
          <Button
            key={action}
            variant={action === "search" ? "default" : "outline"}
            disabled={!saved || text !== saved || !query.trim()}
            onClick={() => {
              search.set(undefined);
              search.run("library", { action, question: query });
            }}
          >
            {action === "search" ? "Search passages" : "Ask with sources"}
          </Button>
        ))}
      </div>
      <small>
        Ask with sources sends the question and top matches to your default
        model.
      </small>
      {search.busy && "Retrieving…"}
      {search.error}
      {search.result?.answer && <p>{search.result.answer}</p>}
      {search.result?.hits.map((h) => (
        <div key={h.id} className="border-t pt-3">
          <small>
            [{h.id}] Cosine similarity · {h.similarity.toFixed(3)}
          </small>
          <p className="break-words">{h.text}</p>
        </div>
      ))}
    </fieldset>
  );
}
