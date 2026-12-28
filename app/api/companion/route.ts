import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { z } from "zod";

export const dynamic = "force-dynamic";

export async function GET() {
  const tasks = await db.task.findMany({
    select: { id: true, title: true, completed: true },
    orderBy: [{ completed: "asc" }, { createdAt: "desc" }],
  });
  return Response.json(tasks, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  if (request.headers.get("x-chitti") !== "desktop")
    return new Response(null, { status: 403 });
  const parsed = z
    .union([
      z.object({ title: z.string().trim().min(1).max(200) }),
      z.object({ id: z.string().min(1), completed: z.boolean() }),
    ])
    .safeParse(await request.json().catch(() => null));
  if (!parsed.success) return new Response(null, { status: 400 });
  const data = parsed.data;
  if ("title" in data) await db.task.create({ data });
  else
    await db.task.update({
      where: { id: data.id },
      data: { completed: data.completed },
    });
  revalidatePath("/tasks");
  revalidatePath("/");
  return GET();
}
