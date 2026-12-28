import { db } from "@/lib/db";
import { month, day } from "@/lib/dates";
import { date, positive, text } from "@/lib/forms";
import { revalidatePath } from "next/cache";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Entry, DateField, Pick } from "@/components/Fields";
import Ask from "@/components/Ask";
import Charts from "./charts";
import { z } from "zod";
const categories = ["Food", "Transport", "Bills", "Fun", "Other"] as const;
async function add(income: boolean, f: FormData) {
  "use server";
  const data = {
    amount: positive.parse(f.get("amount")),
    date: date.parse(f.get("date")),
    description: String(f.get("description")),
  };
  if (income)
    await db.income.create({
      data: { ...data, source: text.parse(f.get("source")) },
    });
  else
    await db.expense.create({
      data: { ...data, category: z.enum(categories).parse(f.get("category")) },
    });
  revalidatePath("/personal/finance");
}
export default async function Page() {
  const expenses = await db.expense.findMany(),
    incomes = await db.income.findMany();
  const { gte, lt } = month();
  const sum = (items: { date: Date; amount: number }[]) =>
    items
      .filter((i) => i.date >= gte && i.date < lt)
      .reduce((s, i) => s + i.amount, 0);
  const income = sum(incomes),
    expense = sum(expenses);
  return (
    <>
      <div className="row justify-between">
        <h1>Finance</h1>
        <Ask
          extra="finance"
          prompt="Review my finances this month and suggest practical changes."
        >
          Ask Chitti about my finances this month
        </Ask>
      </div>
      <div className="grid sm:grid-cols-3 gap-4">
        {Object.entries({
          Income: income,
          Expenses: expense,
          Net: income - expense,
        }).map(([k, v]) => (
          <Card key={k} className="panel">
            <small>{k} · this month</small>
            <h2 className="text-2xl">{v.toFixed(2)}</h2>
          </Card>
        ))}
      </div>
      <div className="split">
        <Card className="panel">
          <Tabs defaultValue="Expense">
            <TabsList>
              {["Expense", "Income"].map((t) => (
                <TabsTrigger key={t} value={t}>
                  {t}
                </TabsTrigger>
              ))}
            </TabsList>
            {["Expense", "Income"].map((t) => (
              <TabsContent className="pt-3" key={t} value={t}>
                <Entry
                  title={"Add " + t.toLowerCase()}
                  action={add.bind(null, t === "Income")}
                >
                  <Input
                    type="number"
                    min=".01"
                    required
                    step=".01"
                    name="amount"
                    placeholder="Amount"
                  />
                  {t === "Income" ? (
                    <Input required name="source" placeholder="Source" />
                  ) : (
                    <Pick
                      name="category"
                      label="Category"
                      items={categories.map((id) => ({ id, name: id }))}
                    />
                  )}
                  <Input name="description" placeholder="Description" />
                  <DateField />
                </Entry>
              </TabsContent>
            ))}
          </Tabs>
        </Card>
        <Charts
          income={income}
          expense={expense}
          data={categories
            .map((name) => ({
              name,
              value: sum(expenses.filter((e) => e.category === name)),
            }))
            .filter((d) => d.value)}
        />
      </div>
      <Card className="panel">
        <h2>Transactions</h2>
        {[...expenses, ...incomes]
          .sort((a, b) => +b.date - +a.date)
          .map((t) => (
            <div key={t.id} className="row border-t pt-3">
              <small>{day(t.date)}</small>
              {"source" in t ? t.source : t.category} · {t.description}
              <b className="ml-auto">
                {"source" in t ? "+" : "−"}
                {t.amount.toFixed(2)}
              </b>
            </div>
          ))}
      </Card>
    </>
  );
}
