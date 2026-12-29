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
async function collect(signal?: AbortSignal) {
  const parts = [];
  for await (const part of streamChat(
    [{ role: "user", content: "Example" }],
    { ...model, signal },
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

for (const [name, frame] of [
  ["interrupted", '{"message":{"content":"partial"}}'],
  ["token limit", '{"done":true,"done_reason":"length"}'],
  ["invalid content", '{"message":{"content":42},"done":true}'],
]) {
  test("reject "+name+" response", async (t) => {
    t.mock.method(globalThis, "fetch", async () => new Response(frame));
    await assert.rejects(collect());
  });
}
test("cancelled request never contacts Ollama", async (t) => {
  const call = t.mock.method(globalThis, "fetch", async () => new Response());
  await assert.rejects(collect(AbortSignal.abort()), { name: "AbortError" });
  assert.equal(call.mock.callCount(), 0);
});
