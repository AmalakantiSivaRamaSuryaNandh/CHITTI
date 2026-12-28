import { requireUser } from "@/lib/edition";
import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { text, date } from "@/lib/forms";
import { day } from "@/lib/dates";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Entry, DateField } from "@/components/Fields";
import { Circle, CircleCheck, Trash2 } from "lucide-react";
async function add(f: FormData) {
  "use server";
  await db.task.create({
    data: {
      title: text.parse(f.get("title")),
      description: String(f.get("description")),
      dueDate: f.get("dueDate") ? date.parse(f.get("dueDate")) : null,
    },
  });
  revalidatePath("/tasks");
}
export default async function Page() {
  await requireUser();
  const tasks = await db.task.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <>
      <h1>Tasks</h1>
      <div className="split">
        <Card className="panel">
          <h2>New task</h2>
          <Entry action={add} title="Add task">
            <Input required name="title" placeholder="Task title" />
            <Textarea name="description" placeholder="Description" />
            <DateField label="Due date" name="dueDate" optional />
          </Entry>
        </Card>
        <div className="stack">
          {[false, true].map((done) => {
            const list = tasks.filter((t) => t.completed === done);
            return (
              <Card key={String(done)} className="panel">
                <h2>
                  {done ? "Completed" : "Active"} · {list.length}
                </h2>
                {list.map((t) => (
                  <form
                    className="flex items-center gap-3 border-t pt-3"
                    key={t.id}
                    action={async (f) => {
                      "use server";
                      const where = { id: t.id };
                      if (f.has("remove")) await db.task.delete({ where });
                      else
                        await db.task.update({
                          where,
                          data: { completed: !t.completed },
                        });
                      revalidatePath("/tasks");
                    }}
                  >
                    <Button
                      size="icon"
                      variant="ghost"
                      aria-label={done ? "Reopen" : "Complete"}
                    >
                      {done ? <CircleCheck /> : <Circle />}
                    </Button>
                    <div className="flex-1 break-words">
                      <strong className={done ? "line-through" : ""}>
                        {t.title}
                      </strong>
                      <small className="block">
                        {t.description} {t.dueDate && " · " + day(t.dueDate)}
                      </small>
                    </div>
                    <Button
                      name="remove"
                      variant="ghost"
                      size="icon"
                      aria-label="Delete"
                    >
                      <Trash2 />
                    </Button>
                  </form>
                ))}
              </Card>
            );
          })}
        </div>
      </div>
    </>
  );
}
