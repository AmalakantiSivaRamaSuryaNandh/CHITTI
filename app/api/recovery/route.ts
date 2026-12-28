import { audit, events, recover } from "@/lib/recovery";
import { z } from "zod";
import { revalidatePath } from "next/cache";
export const dynamic = "force-dynamic";
const action = z.discriminatedUnion("action", [
  z.object({ action: z.literal("list") }),
  z.object({ action: z.literal("backup") }),
  z.object({
    action: z.literal("restore"),
    confirm: z.literal("RESTORE"),
    file: z.string().optional(),
    upload: z.string().max(25000000).optional(),
  }),
]);
export async function POST(req: Request) {
  if (req.headers.get("x-chitti") !== "recovery")
    return new Response(null, { status: 403 });
  const parsed = action.safeParse(await req.json().catch(() => null));
  if (!parsed.success)
    return Response.json(
      { error: "Confirm the action first." },
      { status: 400 },
    );
  const a = parsed.data;
  try {
    const data = await recover(a);
    if (a.action !== "list")
      audit(a.action === "backup" ? "Backup created" : "Snapshot restored");
    if (a.action === "restore") revalidatePath("/", "layout");
    return Response.json({ ...data, events: events() });
  } catch {
    audit("Recovery operation failed");
    return Response.json(
      {
        error:
          "Action failed. Check the backup format, available space and Python installation.",
      },
      { status: 400 },
    );
  }
}
