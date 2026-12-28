import { db } from "@/lib/db";
import Session from "./session";
import { Card } from "@/components/ui/card";
import { day } from "@/lib/dates";
export default async function Page() {
  const history = await db.practiceResult.findMany({
    include: { subject: true },
    orderBy: { createdAt: "desc" },
  });
  return (
    <>
      <h1>Exam practice</h1>
      <Session subjects={await db.subject.findMany()} />
      <Card className="panel">
        <h2>Practice history</h2>
        {history.map((r) => (
          <div key={r.id} className="row border-t pt-3">
            {day(r.createdAt)} · {r.subject.name} · {r.difficulty}
            <strong>{r.score}/10</strong>
            <small>Review {(r.weak as string[]).join(", ") || "—"}</small>
          </div>
        ))}
      </Card>
    </>
  );
}
