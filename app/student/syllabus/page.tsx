import { saveSyllabus } from "@/lib/syllabus";
import { db } from "@/lib/db";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Entry } from "@/components/Fields";
import Upload from "@/components/Upload";
import TopicCheck from "./topic";
import { revalidatePath } from "next/cache";
async function add(f: FormData) {
  "use server";
  await saveSyllabus([
    {
      subject: f.get("subject"),
      topics: String(f.get("topics"))
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean)
        .map((s) => {
          const i = s.indexOf(":");
          return i < 0
            ? { chapter: "General", name: s }
            : { chapter: s.slice(0, i).trim(), name: s.slice(i + 1) };
        }),
    },
  ]);
  revalidatePath("/student/syllabus");
}
export default async function Page() {
  const subjects = await db.subject.findMany({
    include: { topics: { orderBy: { chapter: "asc" } } },
  });
  return (
    <>
      <h1>Syllabus</h1>
      <div className="split">
        <div className="stack">
          <Card className="panel">
            <h2>Add topics</h2>
            <Entry title="Save syllabus" action={add}>
              <Input required name="subject" placeholder="Subject name" />
              <Textarea
                required
                name="topics"
                placeholder="One topic per line, e.g. Algebra: Equations"
                rows={5}
              />
            </Entry>
          </Card>
          <Card className="panel">
            <h2>Import syllabus</h2>
            <Upload />
          </Card>
        </div>
        <div className="stack">
          {!subjects.length && (
            <small>Add your first subject to track progress.</small>
          )}
          {subjects.map((s) => {
            const count = s.topics.filter((t) => t.completed).length;
            return (
              <Card className="panel" key={s.id}>
                <details open>
                  <summary className="font-semibold text-lg cursor-pointer">
                    {s.name} · {count}/{s.topics.length}
                  </summary>
                  <Progress
                    className="my-4 h-2"
                    value={(count * 100) / s.topics.length}
                  />
                  {s.topics.map((t) => (
                    <TopicCheck
                      key={t.id}
                      topic={t}
                      toggle={async () => {
                        "use server";
                        await db.syllabusTopic.update({
                          where: { id: t.id },
                          data: { completed: !t.completed },
                        });
                        revalidatePath("/student/syllabus");
                      }}
                    />
                  ))}
                </details>
              </Card>
            );
          })}
        </div>
      </div>
    </>
  );
}
