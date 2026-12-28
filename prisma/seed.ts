import { db } from "../lib/db";
import { addDays, format } from "date-fns";
const date = (n = 0) => new Date(format(addDays(new Date(), n), "yyyy-MM-dd"));
async function main() {
  if (await db.user.count()) throw Error("Use an empty database for the demo.");
  await db.$transaction(async (tx) => {
    await tx.user.create({
      data: { id: "local", name: "Alex", edition: "STUDENT" },
    });
    await tx.task.createMany({
      data: [
        { title: "Review calculus notes", dueDate: date(1) },
        { title: "Plan the week", completed: true },
      ],
    });
    await tx.income.create({
      data: { source: "Tutoring", amount: 900, date: date() },
    });
    await tx.expense.createMany({
      data: [
        { category: "Food", amount: 72, date: date() },
        { category: "Transport", amount: 38, date: date() },
      ],
    });
    await tx.goal.create({
      data: { title: "Run 5 km", progress: 40, targetDate: date(60) },
    });
    await tx.journalEntry.create({
      data: {
        content: "An early walk helped me focus.",
        mood: 4,
        date: date(),
      },
    });
    await tx.subject.create({
      data: {
        name: "Mathematics",
        topics: {
          create: ["Limits", "Derivatives", "Integrals"].map((name, i) => ({
            name,
            chapter: "Calculus",
            completed: i === 0,
          })),
        },
        exams: {
          create: [
            {
              name: "Quiz",
              date: date(-20),
              maxMarks: 20,
              weight: 20,
              entry: { create: { marksObtained: 15 } },
            },
            {
              name: "Midterm",
              date: date(-7),
              maxMarks: 50,
              weight: 30,
              entry: { create: { marksObtained: 42 } },
            },
            { name: "Final", date: date(14), maxMarks: 100, weight: 50 },
          ],
        },
      },
    });
    await tx.subject.create({
      data: {
        name: "Physics",
        topics: { create: { chapter: "Mechanics", name: "Momentum" } },
      },
    });
  });
}
main().finally(() => db.$disconnect());
