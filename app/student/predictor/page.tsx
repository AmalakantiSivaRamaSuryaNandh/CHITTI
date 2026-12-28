import { db } from "@/lib/db";
import Performance from "@/components/Performance";
import { Card } from "@/components/ui/card";
import Forecast from "./forecast";
export default async function Page() {
  const subjects = await db.subject.findMany({
    include: { exams: { orderBy: { date: "asc" }, include: { entry: true } } },
  });
  return (
    <>
      <h1>Grade predictor</h1>
      <small>
        Unassigned weight counts as remaining work. The estimated range applies
        your historical average ± one standard deviation to remaining work.
      </small>
      {!subjects.length && (
        <a href="/student/syllabus">Add a subject first →</a>
      )}
      {subjects.map((s) => (
        <div key={s.id} className="stack">
          <Forecast subject={s} />
          <Card className="panel">
            <Performance
              history={s.exams
                .filter((e) => e.entry)
                .map((e) => (100 * e.entry!.marksObtained) / e.maxMarks)}
            />
          </Card>
        </div>
      ))}
    </>
  );
}
