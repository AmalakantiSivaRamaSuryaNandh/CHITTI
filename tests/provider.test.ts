import test from "node:test";
import assert from "node:assert/strict";
import { streamChat } from "../lib/llm/providers/ollama";
import type { Config } from "../lib/llm/router";

const model: Config = {
  id: "fixture",
  provider: "OLLAMA",
  apiKey: null,
  endpoint: "http://127.0.0.1:11434",
  model: "fixture",
  isDefault: true,
  createdAt: new Date(),
};
async function collect() {
  const parts = [];
  for await (const part of streamChat(
    [{ role: "user", content: "Example" }],
    model,
  ))
    parts.push(part);
  return parts.join("");
}
test("provider outages fail without silent retries", async (t) => {
  const call = t.mock.method(
    globalThis,
    "fetch",
    async () => new Response(null, { status: 503 }),
  );
  await assert.rejects(collect());
  assert.equal(call.mock.callCount(), 1);
});
test("Ollama emits complete text across split chunks", async (t) => {
  const stream = new ReadableStream({
    start(c) {
      for (const chunk of [
        '{"message":{"content":"నీ',
        'రు"}}\n{"message":{"content":"!"},"done":true}',
      ]) {
        c.enqueue(new TextEncoder().encode(chunk));
      }
      c.close();
    },
  });
  t.mock.method(globalThis, "fetch", async () => new Response(stream));
  assert.equal(await collect(), "నీరు!");
});
test("provider error frames fail generation", async (t) => {
  t.mock.method(
    globalThis,
    "fetch",
    async () => new Response('{"error":"model not loaded"}'),
  );
  await assert.rejects(collect());
});
