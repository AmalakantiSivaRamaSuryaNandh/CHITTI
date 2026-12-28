import { localURL } from "@/lib/guard";
import { audit } from "@/lib/recovery";
import { db } from "@/lib/db";
import { z } from "zod";
import { seal } from "@/lib/secrets";
import { streamProvider } from "@/lib/llm/router";
const url = z
  .string()
  .url()
  .refine((s) => {
    const u = new URL(s);
    return (
      ["https:", "http:"].includes(u.protocol) &&
      !u.username &&
      !u.password &&
      !u.search &&
      !u.hash
    );
  })
  .transform((s) => s.replace(/\/+$/, ""));
export async function POST(req: Request) {
  try {
    const { action, provider, endpoint, model, key, isDefault } = z
      .object({
        action: z.enum(["save", "delete", "default", "test", "models"]),
        provider: z.enum(["OPENAI", "GEMINI", "ANTHROPIC", "OLLAMA", "CUSTOM"]),
        endpoint: z.string().optional(),
        model: z.string().optional(),
        key: z.string().optional(),
        isDefault: z.boolean().optional(),
      })
      .parse(await req.json());
    const where = { provider },
      old = await db.providerConfig.findUnique({ where });
    if (action === "models") {
      if (!localURL(url.parse(endpoint))) throw Error();
      const res = await fetch(url.parse(endpoint) + "/api/tags", {
        signal: AbortSignal.timeout(5000),
        redirect: "error",
        cache: "no-store",
      });
      return Response.json({
        models: z
          .array(z.object({ name: z.string() }))
          .parse((await res.json()).models)
          .map((m) => m.name),
      });
    }
    if (action === "test" && old) {
      let reply = "";
      for await (const text of streamProvider(
        [{ role: "user", content: "Reply OK" }],
        old,
        AbortSignal.timeout(60000),
      ))
        reply += text;
      if (!reply.trim()) throw Error();
      return Response.json({ message: "Connection successful" });
    }
    if (action === "delete") await db.providerConfig.delete({ where });
    else if (action === "default")
      await db.$transaction([
        db.providerConfig.updateMany({ data: { isDefault: false } }),
        db.providerConfig.update({ where, data: { isDefault: true } }),
      ]);
    else if (action === "save") {
      const base = ["CUSTOM", "OLLAMA"].includes(provider)
        ? url.parse(endpoint)
        : null;
      if (
        base &&
        !localURL(base) &&
        (provider === "OLLAMA" || !base.startsWith("https://"))
      )
        throw Error();
      const apiKey = key?.trim()
        ? seal(key.trim())
        : old?.endpoint === base
          ? old.apiKey
          : null;
      if (!apiKey && !base)
        return Response.json({ error: "Enter an API key." }, { status: 400 });
      const data = {
        provider,
        model: z.string().trim().min(1).max(200).parse(model),
        apiKey,
        endpoint: base,
        isDefault: !!isDefault,
      };
      await db.$transaction(async (tx) => {
        if (isDefault)
          await tx.providerConfig.updateMany({ data: { isDefault: false } });
        await tx.providerConfig.upsert({ where, create: data, update: data });
      });
    } else throw Error();
    audit("Provider " + action);
    return Response.json({ message: "Provider updated" });
  } catch {
    return Response.json(
      { error: "Check the endpoint, credentials and model, then retry." },
      { status: 400 },
    );
  }
}
