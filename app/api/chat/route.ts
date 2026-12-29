import { chat } from "@/lib/llm/router";
import { db } from "@/lib/db";
import { active } from "@/lib/edition";
import { z } from "zod";
export async function POST(req: Request) {
  const parsed = z
    .object({
      session: z.string().uuid(),
      extra: z.string().max(300).optional(),
      messages: z
        .array(z.object({ role: z.string(), content: z.string().max(120000) }))
        .min(1),
    })
    .safeParse(await req.json().catch(() => null));
  if (!parsed.success || !(await active()))
    return new Response("Choose a provider in Settings.", { status: 400 });
  const { session: id, extra, messages } = parsed.data;
  const last = messages.at(-1)!;
  if (
    last.role !== "user" ||
    !last.content.trim() ||
    last.content.length > 20000
  )
    return new Response(null, { status: 400 });
  const data = {
    messages: { create: { role: "USER" as const, content: last.content } },
    updatedAt: new Date(),
  };
  const session = await db.chatSession.upsert({
    where: { id },
    create: { id, title: last.content.slice(0, 48), ...data },
    update: data,
    include: { messages: { orderBy: { createdAt: "desc" }, take: 40 } },
  });
  const cancelled = new AbortController();
  const signal = AbortSignal.any([req.signal, cancelled.signal]);
  const encoder = new TextEncoder();
  return new Response(
    new ReadableStream({
      cancel() { cancelled.abort(); },
      async start(controller) {
        let reply = "";
        try {
          for await (const chunk of chat(
            session.messages.reverse().map((m) => ({
              role: m.role === "USER" ? "user" : "assistant",
              content: m.content,
            })),
            { extra, signal },
          )) {
            reply += chunk;
            controller.enqueue(encoder.encode(chunk));
          }
          signal.throwIfAborted();
          if (!reply.trim()) throw Error();
          await db.chatSession.update({
            where: { id },
            data: {
              updatedAt: new Date(),
              messages: { create: { role: "ASSISTANT", content: reply } },
            },
          });
        } catch {
          if (!signal.aborted)
            controller.enqueue(
              encoder.encode(
                "\n\nUnable to finish. Check provider limits, connection and input. Retry or choose another provider in Settings.",
              ),
            );
        } finally {
          if (!signal.aborted) controller.close();
        }
      },
    }),
    {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store, no-transform",
      },
    },
  );
}
