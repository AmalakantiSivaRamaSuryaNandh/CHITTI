import { mask, conversation } from "../privacy";
import { reserve, settings } from "../guard";
import { hostile, support } from "../safety";
import { audit } from "../recovery";
import { db } from "../db";
import { zodSchema } from "ai";
import type { ZodTypeAny } from "zod";
import { unseal } from "../secrets";
import { context } from "./context";
import type { ProviderConfig } from "@prisma/client";
import * as openai from "./providers/openai";
import * as anthropic from "./providers/anthropic";
import * as gemini from "./providers/gemini";
import * as ollama from "./providers/ollama";
export type Message = {
  role: "system" | "user" | "assistant";
  content: string;
};
export type Config = ProviderConfig & { signal?: AbortSignal; format?: object };
export async function* streamProvider(
  messages: Message[],
  config: ProviderConfig,
  signal?: AbortSignal,
  format?: object,
) {
  signal?.throwIfAborted();
  const last = messages.at(-1)?.content || "";
  const help = support(last);
  if (help && !format) {
    yield help;
    return;
  }
  if (hostile(last)) {
    audit("Suspicious instruction blocked");
    throw Error("Untrusted instruction");
  }
  const timeout = AbortSignal.timeout(
    reserve(config.provider, config.endpoint),
  );
  signal = signal ? AbortSignal.any([signal, timeout]) : timeout;
  const adapter = {
    OPENAI: openai,
    CUSTOM: openai,
    OLLAMA: ollama,
    GEMINI: gemini,
    ANTHROPIC: anthropic,
  }[config.provider];
  const key = config.apiKey ? unseal(config.apiKey) : null;
  let tail = "",
    size = 0;
  const outgoing = settings().privacy.redact
    ? messages.map((m) => ({ ...m, content: mask(m.content) }))
    : messages;
  for await (const chunk of adapter.streamChat(outgoing, {
    ...config,
    format,
    signal,
    apiKey: key,
  })) {
    signal.throwIfAborted();
    size += chunk.length;
    tail += chunk;
    if (size > 120000 || (key && tail.includes(key)))
      throw Error("Output rejected");
    const keep = key ? key.length - 1 : 0;
    if (tail.length > keep) {
      yield tail.slice(0, tail.length - keep);
      tail = tail.slice(tail.length - keep);
    }
  }
  signal.throwIfAborted();
  if (tail) yield tail;
}
export async function* chat(
  messages: Message[],
  options: { extra?: string; signal?: AbortSignal; format?: object } = {},
): AsyncIterable<string> {
  const config = await db.providerConfig.findFirst({
    where: { isDefault: true },
  });
  if (!config) throw Error("Choose a default provider");
  const prefs = settings().privacy;
  yield* streamProvider(
    [
      { role: "system", content: await context(prefs, options.extra) },
      ...conversation(messages, prefs),
    ],
    config,
    options.signal,
    options.format,
  );
}
export async function generate(prompt: string, schema: ZodTypeAny, signal?: AbortSignal) {
  let output = "";
  for await (const part of chat([{ role: "user", content: prompt }], {
    signal: signal ?? AbortSignal.timeout(300000),
    format: await zodSchema(schema).jsonSchema,
  }))
    output += part;
  signal?.throwIfAborted();
  return schema.parse(
    JSON.parse(
      output
        .trim()
        .replace(/^```(?:json)?\s*/i, "")
        .replace(/\s*```$/, ""),
    ),
  );
}
