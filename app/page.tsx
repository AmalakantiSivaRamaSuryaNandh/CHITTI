import { db } from "@/lib/db";
import { requireUser, active } from "@/lib/edition";
import { month, today, day } from "@/lib/dates";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  ListChecks,
  Wallet,
  Target,
  NotebookPen,
  BookOpen,
  ChartSpline,
  Timer,
  Layers,
  ArrowUpRight,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
type Tile = [typeof Wallet, string, string, string, string, number?];
async function personal(): Promise<Tile[]> {
  const where = { date: month() };
  const net =
    ((await db.income.aggregate({ where, _sum: { amount: true } }))._sum
      .amount || 0) -
    ((await db.expense.aggregate({ where, _sum: { amount: true } }))._sum
      .amount || 0);
  const goalCount = await db.goal.count({ where: { progress: { lt: 100 } } });
  const goal = await db.goal.findFirst({
    select: { title: true, progress: true },
    where: { progress: { lt: 100 } },
    orderBy: { targetDate: "asc" },
  });
  const entry = await db.journalEntry.findFirst({ select: { date: true, mood: true }, orderBy: { date: "desc" } });
  return [
    [Wallet, "Finance", "/personal/finance", net.toFixed(2), "Net this month"],
    [
      Target,
      "Goals",
      "/personal/goals",
      goalCount + " active",
      goal?.title || "Set a new goal",
      goal?.progress,
    ],
    [
      NotebookPen,
      "Journal",
      "/personal/journal",
      entry ? "Mood " + entry.mood + "/5" : "Check in",
      entry ? "Last entry · " + day(entry.date) : "Write your first entry",
    ],
  ];
}
async function student(): Promise<Tile[]> {
  const all = await db.syllabusTopic.count(),
    count = await db.syllabusTopic.count({ where: { completed: true } });
  const next = await db.exam.findFirst({
    where: { entry: null, date: { gte: new Date(today()) } },
    orderBy: { date: "asc" },
  });
  return [
    [
      BookOpen,
      "Syllabus",
      "/student/syllabus",
      count + " / " + all,
      "Topics completed",
      (100 * count) / (all || 1),
    ],
    [
      ChartSpline,
      "Marks",
      "/student/marks",
      next?.name || "No exams due",
      next ? "Next exam · " + day(next.date) : "Add an exam",
    ],
    [
      Layers,
      "Study material",
      "/student/material",
      (await db.material.count()) + " saved",
      "Create a new study set",
    ],
    [
      Timer,
      "Practice",
      "/student/practice",
      "15 minutes",
      "Test yourself with 10 questions",
    ],
  ];
}
export default async function Home() {
  const { name, edition } = await requireUser(),
    provider = await active();
  const taskCount = await db.task.count({ where: { completed: false } });
  const task = await db.task.findFirst({
    select: { title: true },
    where: { completed: false },
    orderBy: { createdAt: "desc" },
  });
  const tiles: Tile[] = [
    [
      ListChecks,
      "Tasks",
      "/tasks",
      taskCount + " open",
      task?.title || "All caught up",
    ],
    ...(await (edition === "PERSONAL" ? personal() : student())),
  ];
  return (
    <>
      <div>
        <small>
          {new Date().toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
          })}
        </small>
        <h1 className="mt-2 break-words">Hello, {name}</h1>
      </div>
      <section className="relative isolate overflow-hidden rounded-[24px] bg-gradient-to-r from-[#272051] to-[#6650cc] text-white p-7 sm:p-9">
        <div className="absolute -z-10 right-[-35px] top-[-45px] size-72 rounded-full bg-gradient-to-tl from-violet-800 via-violet-400 to-indigo-200 opacity-30 sm:opacity-100 shadow-[0_0_0_24px_#ffffff14,0_0_0_55px_#ffffff0a]" />
        <Sparkles className="mb-4 text-violet-200" />
        <h2 className="text-2xl">
          {provider ? "What’s on your mind?" : "Meet your AI companion"}
        </h2>
        <p className="text-violet-100 mt-2 mb-5 max-w-md">
          {provider
            ? edition === "PERSONAL"
              ? "Plan your day with Chitti."
              : "Build a revision plan around your exams."
            : "Connect a local model or bring your own API key to start chatting."}
        </p>
        <Button
          className="bg-white text-indigo-950 hover:bg-violet-100"
          asChild
        >
          <Link href={provider ? "/chat" : "/settings/providers"}>
            {provider ? "Open chat" : "Set up AI"}
            <ArrowRight />
          </Link>
        </Button>
      </section>
      <h2>Overview</h2>
      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {tiles.map(([Icon, title, url, value, detail, progress], i) => (
          <Link key={url} href={url} className="min-w-0">
            <Card className="panel h-full transition hover:-translate-y-0.5 hover:shadow-md">
              <div className="row font-semibold">
                <span
                  className={
                    "p-2.5 rounded-md " +
                    [
                      "bg-violet-100 text-violet-700",
                      "bg-teal-100 text-teal-700",
                      "bg-orange-100 text-orange-700",
                      "bg-blue-100 text-blue-700",
                      "bg-pink-100 text-pink-700",
                    ][i]
                  }
                >
                  <Icon size={20} />
                </span>
                {title}
                <ArrowUpRight
                  size={17}
                  className="ml-auto text-muted-foreground"
                />
              </div>
              <div>
                <h2 className="text-2xl truncate">{value}</h2>
                <small className="block truncate">{detail}</small>
              </div>
              {progress !== undefined && (
                <Progress className="h-2" value={progress} />
              )}
            </Card>
          </Link>
        ))}
      </div>
    </>
  );
}
