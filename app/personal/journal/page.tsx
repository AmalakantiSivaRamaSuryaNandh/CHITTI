import { db } from "@/lib/db";
import { text, date } from "@/lib/forms";
import { day } from "@/lib/dates";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Entry, DateField } from "@/components/Fields";
import Ask from "@/components/Ask";
import { z } from "zod";
import { revalidatePath } from "next/cache";
const moods = ["Very low", "Low", "Okay", "Good", "Great"];
async function add(f: FormData) {
  "use server";
  await db.journalEntry.create({
    data: {
      date: date.parse(f.get("date")),
      content: text.parse(f.get("content")),
      mood: z.coerce.number().int().min(1).max(5).parse(f.get("mood")),
    },
  });
  revalidatePath("/personal/journal");
}
export default async function Page() {
  const entries = await db.journalEntry.findMany({
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
  });
  return (
    <>
      <div className="row justify-between">
        <h1>Journal</h1>
        <Ask
          extra="journal"
          prompt="Reflect on my last seven days of journal entries. What patterns stand out?"
        >
          Ask Chitti to reflect on this week
        </Ask>
      </div>
      <div className="split">
        <Card className="panel">
          <h2>Daily check-in</h2>
          <Entry action={add} title="Save entry">
            <DateField />
            <fieldset>
              <legend>Mood · very low to great</legend>
              <div className="row mt-2">
                {moods.map((m, i) => (
                  <label key={m} title={m} className="cursor-pointer">
                    <input
                      className="sr-only peer"
                      type="radio"
                      name="mood"
                      required
                      value={i + 1}
                    />
                    <span className="grid place-items-center size-9 border rounded-full peer-checked:bg-primary peer-checked:text-white peer-focus:ring">
                      {i + 1}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
            <Textarea
              name="content"
              rows={6}
              required
              placeholder="What happened today?"
            />
          </Entry>
        </Card>
        <div className="stack">
          <h2>Past entries</h2>
          {entries.map((e) => (
            <Card className="panel" key={e.id}>
              <small>
                {day(e.date)} · {moods[e.mood - 1]} ({e.mood}/5)
              </small>
              <p className="whitespace-pre-wrap">{e.content}</p>
            </Card>
          ))}
        </div>
      </div>
    </>
  );
}
