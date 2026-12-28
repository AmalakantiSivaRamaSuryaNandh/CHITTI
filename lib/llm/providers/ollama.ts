import type { Message, Config } from "../router";
export async function* streamChat(messages: Message[], config: Config) {
  const r = await fetch(config.endpoint + "/api/chat", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(config.apiKey ? { Authorization: "Bearer " + config.apiKey } : {}),
    },
    body: JSON.stringify({
      model: config.model,
      messages,
      stream: true,
      format: config.format,
      options: { num_predict: 4096 },
      ...(config.format
        ? { think: false, options: { temperature: 0.2, num_predict: 4096 } }
        : {}),
    }),
    signal: config.signal,
    cache: "no-store",
    redirect: "error",
  });
  if (!r.ok || !r.body) throw Error();
  const reader = r.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      buffer += value || "";
      const lines = buffer.split("\n");
      buffer = done ? "" : lines.pop()!;
      for (const line of lines) {
        if (!line.trim()) continue;
        const item = JSON.parse(line);
        if (item.error) throw Error();
        if (item.message?.content) yield item.message.content as string;
        if (item.done) return;
      }
      if (done) break;
    }
  } finally {
    await reader.cancel();
  }
}
