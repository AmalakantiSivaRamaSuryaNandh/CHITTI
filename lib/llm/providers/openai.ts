import { streamText } from "ai";
import { createOpenAI as create } from "@ai-sdk/openai";
import type { Message, Config } from "../router";
export async function* streamChat(messages: Message[], config: Config) {
  const provider = create({
    apiKey: config.apiKey || "local",
    fetch: (input, init) => fetch(input, { ...init, redirect: "error" }),
    baseURL: config.endpoint || undefined,
  });
  const result = streamText({
    messages,
    model: provider.chat(config.model),
    abortSignal: config.signal,
    maxRetries: 0,
    maxOutputTokens: 4096,
    onError: () => {},
  });
  for await (const part of result.fullStream) {
    if (part.type === "error") throw Error("Provider error");
    if (part.type === "text-delta") yield part.text;
  }
}
