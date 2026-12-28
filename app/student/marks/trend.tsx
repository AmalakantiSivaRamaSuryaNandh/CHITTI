"use client";
import {
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Legend,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
export default function Trend({
  subjects,
  rows,
}: {
  subjects: { id: string; name: string }[];
  rows: object[];
}) {
  return rows.length ? (
    <ResponsiveContainer width="100%" height={245}>
      <LineChart data={rows}>
        <CartesianGrid strokeDasharray="4 5" opacity={0.3} />
        <XAxis dataKey="date" />
        <YAxis domain={[0, 100]} width={36} />
        <Tooltip />
        <Legend />
        {subjects.map((s, i) => (
          <Line
            key={s.id}
            name={s.name}
            strokeWidth={2}
            stroke={["#8875e8", "#559b99", "#a18268", "#8295ae"][i % 4]}
            dataKey={s.id}
            connectNulls
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  ) : (
    <small>Record marks to see trends.</small>
  );
}
