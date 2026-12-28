"use client";
import { predict, type Assessment } from "@/lib/predictor";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { day } from "@/lib/dates";
export default function Forecast({
  subject: s,
}: {
  subject: {
    name: string;
    exams: (Assessment & { id: string; name: string; date: Date })[];
  };
}) {
  const [target, set] = useState("80"),
    p = predict(s.exams, +target);
  return (
    <Card className="panel">
      <h2>{s.name}</h2>
      {s.exams.map((e) => (
        <div className="row" key={e.id}>
          {e.name}
          <small>
            {day(e.date)} · {e.weight}% weight
          </small>
          <b>
            {e.entry
              ? e.entry.marksObtained + " / " + e.maxMarks
              : "Upcoming or ungraded"}
          </b>
        </div>
      ))}
      <label className="row">
        Target final grade (%)
        <Input
          className="w-24"
          type="number"
          min={0}
          max={100}
          value={target}
          onChange={(e) => set(e.target.value)}
        />
      </label>
      <div className="bg-secondary rounded-md p-4">
        {p.total > 100.00001 ? (
          "Exam weights exceed 100%. Check your exam list."
        ) : !target || +target > 100 || +target < 0 ? (
          "Enter a target from 0 to 100."
        ) : p.needed === null ? (
          "Final grade " + p.earned.toFixed(1) + "%"
        ) : (
          <>
            <b>
              To get {target}% final, you need {p.needed}% average on remaining
              exams.
            </b>
            {p.needed > 100 && " This exceeds the available marks."}
            <p>
              {p.range
                ? "Predicted final: " + p.range.join("–") + "%"
                : "Record two results for an estimated range."}
            </p>
          </>
        )}
      </div>
    </Card>
  );
}
