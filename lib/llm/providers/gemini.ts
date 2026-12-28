import { streamText } from "ai";
import { createGoogleGenerativeAI as create } from "@ai-sdk/google";
import type { Message, Config } from "../router";
export async function* streamChat(messages: Message[], config: Config) {
  const provider = create({ apiKey: config.apiKey || "local" });
  const result = streamText({
    messages,
    model: provider(config.model),
    abortSignal: config.signal,
    maxRetries: 0,
    maxOutputTokens: 4096,
    onError: () => {},
  });
  let finished = false;
  for await (const part of result.fullStream) {
    if (part.type === "error" || part.type === "abort") throw Error("Provider error");
    if (part.type === "finish") finished = part.finishReason === "stop";
    if (part.type === "text-delta") yield part.text;
  }
  if (!finished) throw Error("Incomplete response");
}
