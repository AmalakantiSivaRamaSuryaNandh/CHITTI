"use client";
import {
  PieChart,
  Pie,
  Cell,
  Legend,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
} from "recharts";
import { Card } from "@/components/ui/card";
const colors = ["#8176b7", "#64a5a1", "#cd9a77", "#8597b3", "#bc889f"];
export default function Charts({
  data,
  income,
  expense,
}: {
  data: { name: string; value: number }[];
  income: number;
  expense: number;
}) {
  return (
    <Card className="panel">
      <h2>Monthly breakdown</h2>
      <div className="grid sm:grid-cols-2 gap-4">
        {data.length ? (
          <ResponsiveContainer width="100%" height={255}>
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                innerRadius="50%"
                outerRadius="80%"
              >
                {data.map((d, i) => (
                  <Cell key={d.name} fill={colors[i]} />
                ))}
              </Pie>
              <Legend />
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <small>No expenses this month.</small>
        )}
        <ResponsiveContainer width="100%" height={255}>
          <BarChart
            data={[
              { name: "Income", amount: income },
              { name: "Expenses", amount: expense },
            ]}
          >
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="amount" radius={[6, 6, 0, 0]}>
              <Cell fill={colors[1]} />
              <Cell fill={colors[0]} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
