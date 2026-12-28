import { get, put, remove, worker, Issue, handle } from "@/lib/studio";
import { z } from "zod";
const text = z.string().trim().min(1).max(500);
const schema = z.object({
  count: z.number(),
  before: z.number(),
  after: z.number(),
  adapter: z.string(),
});
export const dynamic = "force-dynamic";
export async function GET() {
  const m = await get("adapter");
  return Response.json(
    m ? { count: m.count, before: m.before, after: m.after } : null,
  );
}
export async function POST(req: Request) {
  return handle(async () => {
    const data = z
      .union([
        z.object({
          pairs: z
            .array(z.tuple([text, text]))
            .min(2)
            .max(12),
        }),
        z.object({ question: text }),
      ])
      .parse(await req.json());
    if ("pairs" in data) {
      const m = schema.parse(await worker("tune", data, req.signal));
      await put("adapter", m);
      return { count: m.count, before: m.before, after: m.after };
    }
    const m = await get("adapter");
    if (!m) throw new Issue("Train an adapter first.");
    return worker(
      "tune",
      { adapter: m.adapter, question: data.question },
      req.signal,
    );
  });
}
export async function DELETE(req: Request) {
  return handle(async () => {
    if (req.headers.get("x-chitti") !== "studio")
      throw new Issue("Confirmation required.");
    await remove("adapter");
    return { removed: true };
  });
}
