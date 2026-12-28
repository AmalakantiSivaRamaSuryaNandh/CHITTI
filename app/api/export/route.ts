import { keyPath, purge } from "@/lib/recovery";
import { get, init } from "@/lib/studio";
import { db } from "@/lib/db";
import { unlinkSync, existsSync } from "node:fs";
export const dynamic = "force-dynamic";
export async function GET() {
  await init();
  const tables = {
    runs: (
      await db.$queryRaw<
        { value: string }[]
      >`SELECT value FROM StudioData WHERE name LIKE 'run:%'`
    ).map((r) => JSON.parse(r.value)),
    adapter: get("adapter"),
    library: get("library"),
    user: db.user.findMany(),
    providers: db.providerConfig.findMany(),
    sessions: db.chatSession.findMany({ include: { messages: true } }),
    tasks: db.task.findMany(),
    expenses: db.expense.findMany(),
    income: db.income.findMany(),
    goals: db.goal.findMany(),
    journal: db.journalEntry.findMany(),
    subjects: db.subject.findMany({
      include: {
        topics: true,
        exams: { include: { entry: true } },
        materials: true,
        results: true,
      },
    }),
  };
  return Response.json(
    {
      exportVersion: 1,
      ...Object.fromEntries(
        await Promise.all(
          Object.entries(tables).map(async ([k, v]) => [k, await v]),
        ),
      ),
    },
    {
      headers: {
        "Content-Disposition": 'attachment; filename="chitti.json"',
        "Cache-Control": "no-store",
      },
    },
  );
}
export async function DELETE(req: Request) {
  if (req.headers.get("x-confirm") !== "erase")
    return new Response(null, { status: 400 });
  await init();
  await db.$transaction([
    db.$executeRaw`DELETE FROM StudioData`,
    db.subject.deleteMany(),
    db.chatSession.deleteMany(),
    db.providerConfig.deleteMany(),
    db.task.deleteMany(),
    db.expense.deleteMany(),
    db.income.deleteMany(),
    db.goal.deleteMany(),
    db.journalEntry.deleteMany(),
    db.user.deleteMany(),
  ]);
  purge();
  if (existsSync(keyPath)) unlinkSync(keyPath);
  return Response.json({ ok: true });
}
