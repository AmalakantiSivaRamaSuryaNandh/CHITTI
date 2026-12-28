import { db } from "@/lib/db";
import { date, text, percent } from "@/lib/forms";
import { day } from "@/lib/dates";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { DateField, Entry } from "@/components/Fields";
import Ask from "@/components/Ask";
import Slider from "./slider";
import { revalidatePath } from "next/cache";
async function save(id: string, f: FormData) {
  "use server";
  const progress = percent.refine(Number.isInteger).parse(f.get("progress"));
  if (id) await db.goal.update({ where: { id }, data: { progress } });
  else
    await db.goal.create({
      data: {
        title: text.parse(f.get("title")),
        description: String(f.get("description")),
        targetDate: date.parse(f.get("targetDate")),
        progress,
      },
    });
  revalidatePath("/personal/goals");
}
export default async function Page() {
  const goals = await db.goal.findMany({ orderBy: { targetDate: "asc" } });
  return (
    <>
      <h1>Goals</h1>
      <div className="split">
        <Card className="panel">
          <h2>New goal</h2>
          <Entry title="Add goal" action={save.bind(null, "")}>
            <Input required name="title" placeholder="Goal title" />
            <Textarea name="description" placeholder="Description" />
            <DateField name="targetDate" label="Target date" />
            <Slider />
          </Entry>
        </Card>
        <div className="stack">
          {!goals.length && (
            <small>Add a goal to begin tracking progress.</small>
          )}
          {goals.map((g) => (
            <Card className="panel" key={g.id}>
              <h2>{g.title}</h2>
              <small>
                By {day(g.targetDate)} · {g.progress}%
              </small>
              <Progress value={g.progress} />
              <p>{g.description}</p>
              <Entry action={save.bind(null, g.id)} title="Update progress">
                <Slider initial={g.progress} />
              </Entry>
              <Ask
                extra={"goal:" + g.id}
                prompt={
                  "How can I achieve my goal “" +
                  g.title +
                  "” by the target date?"
                }
              >
                Ask Chitti how to achieve this goal
              </Ask>
            </Card>
          ))}
        </div>
      </div>
    </>
  );
}
