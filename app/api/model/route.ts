import { z } from "zod";
import { audit } from "@/lib/recovery";
export async function POST(req: Request) {
  const body = z
    .object({
      model: z.enum(["llama3.2", "qwen2.5:3b", "nomic-embed-text"]),
      confirm: z.literal("download"),
    })
    .safeParse(await req.json().catch(() => null));
  if (!body.success || req.headers.get("x-chitti") !== "download")
    return new Response(null, { status: 403 });
  try {
    const res = await fetch("http://127.0.0.1:11434/api/pull", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model: body.data.model, stream: false }),
      redirect: "error",
      signal: AbortSignal.any([req.signal, AbortSignal.timeout(1800000)]),
    });
    if (!res.ok || (await res.json()).status !== "success") throw Error();
    audit("Local model installed");
    return Response.json({ ok: true });
  } catch {
    return Response.json(
      { error: "Download failed. Check Ollama, storage and network." },
      { status: 502 },
    );
  }
}
