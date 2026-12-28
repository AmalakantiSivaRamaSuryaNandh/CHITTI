import { db } from "@/lib/db";
import { text, date, positive, percent, number } from "@/lib/forms";
import { day } from "@/lib/dates";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Entry, Pick, DateField } from "@/components/Fields";
import { revalidatePath } from "next/cache";
import Trend from "./trend";
async function exam(f: FormData) {
  "use server";
  await db.exam.create({
    data: {
      subjectId: text.parse(f.get("subject")),
      name: text.parse(f.get("name")),
      date: date.parse(f.get("date")),
      maxMarks: positive.parse(f.get("max")),
      weight: percent.parse(f.get("weight")),
    },
  });
  revalidatePath("/student/marks");
}
async function mark(f: FormData) {
  "use server";
  const examId = text.parse(f.get("exam")),
    e = await db.exam.findUniqueOrThrow({ where: { id: examId } });
  const marksObtained = number
    .refine((n) => n <= e.maxMarks)
    .parse(f.get("marks"));
  await db.marksEntry.upsert({
    where: { examId },
    create: { examId, marksObtained },
    update: { marksObtained },
  });
  revalidatePath("/student/marks");
}
export default async function Page() {
  const subjects = await db.subject.findMany();
  const exams = await db.exam.findMany({
    include: { subject: true, entry: true },
    orderBy: { date: "asc" },
  });
  return (
    <>
      <h1>Marks</h1>
      {!subjects.length && (
        <a href="/student/syllabus">Add a subject in Syllabus first →</a>
      )}
      <div className="split">
        <div className="stack">
          <Card className="panel">
            <h2>New exam</h2>
            <Entry title="Add exam" action={exam} disabled={!subjects.length}>
              <Pick name="subject" label="Subject" items={subjects} />
              <Input required name="name" placeholder="Exam name" />
              <DateField />
              <Input
                required
                type="number"
                min=".01"
                step=".01"
                name="max"
                placeholder="Maximum marks"
              />
              <Input
                required
                type="number"
                min="0"
                max="100"
                step=".01"
                name="weight"
                placeholder="Final weight (%)"
              />
            </Entry>
          </Card>
          <Card className="panel">
            <h2>Record marks</h2>
            <Entry title="Save marks" action={mark} disabled={!exams.length}>
              <Pick
                name="exam"
                label="Exam"
                items={exams.map((e) => ({
                  id: e.id,
                  name: e.subject.name + " · " + e.name + " / " + e.maxMarks,
                }))}
              />
              <Input
                required
                type="number"
                min="0"
                step=".01"
                name="marks"
                placeholder="Marks obtained"
              />
            </Entry>
          </Card>
        </div>
        <div className="stack">
          <Card className="panel">
            <h2>Scores over time</h2>
            <Trend
              subjects={subjects}
              rows={exams.flatMap((e) =>
                e.entry
                  ? [
                      {
                        date: day(e.date),
                        [e.subjectId]: +(
                          (100 * e.entry.marksObtained) /
                          e.maxMarks
                        ).toFixed(1),
                      },
                    ]
                  : [],
              )}
            />
          </Card>
          <Card className="panel overflow-auto">
            <table className="w-full text-left whitespace-nowrap">
              <thead>
                <tr>
                  {["Exam", "Date", "Weight", "Marks", "Score"].map((n) => (
                    <th className="p-2" key={n}>
                      {n}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {exams.map((e) => (
                  <tr key={e.id} className="border-t">
                    {[
                      e.subject.name + " · " + e.name,
                      day(e.date),
                      e.weight + "%",
                      (e.entry?.marksObtained ?? "–") + " / " + e.maxMarks,
                      e.entry
                        ? ((100 * e.entry.marksObtained) / e.maxMarks).toFixed(
                            1,
                          ) + "%"
                        : "Pending",
                    ].map((v, i) => (
                      <td className="p-2" key={i}>
                        {v}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </div>
      </div>
    </>
  );
}
