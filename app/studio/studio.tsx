"use client";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  BrainCircuit,
  ListChecks,
  LibraryBig,
  ChartNoAxesCombined,
  ClipboardCheck,
  ScanText,
} from "lucide-react";
import Tune from "./tune";
import Agent from "./agent";
import Library from "./library";
import Performance from "@/components/Performance";
import Review from "./review";
import Scan from "./scan";
const names = [
  "Fine-tuning",
  "Study agent",
  "Semantic library",
  "Performance",
  "Answer review",
  "Scan OCR",
];
const icons = [
  BrainCircuit,
  ListChecks,
  LibraryBig,
  ChartNoAxesCombined,
  ClipboardCheck,
  ScanText,
];
export default function Studio() {
  const [active, set] = useState(0),
    [version, bump] = useState(0);
  return (
    <div className="grid items-start gap-5 lg:grid-cols-[205px_minmax(0,1fr)]">
      <div className="grid grid-cols-2 gap-2 lg:grid-cols-1">
        {names.map((name, i) => {
          const Icon = icons[i];
          return (
            <Button
              key={name}
              aria-pressed={active === i}
              className="justify-start h-auto py-3 whitespace-normal text-left"
              onClick={() => set(i)}
              variant={active === i ? "default" : "outline"}
            >
              <Icon />
              {name}
            </Button>
          );
        })}
      </div>
      <Card className="panel max-w-3xl">
        {[
          <Tune key="t" />,
          <Agent key="a" />,
          <Library key={version} />,
          <Performance key="p" />,
          <Review key="r" />,
          <Scan
            key="s"
            index={() => {
              bump((v) => v + 1);
              set(2);
            }}
          />,
        ].map((tool, i) => (
          <div key={i} hidden={i !== active}>
            {tool}
          </div>
        ))}
      </Card>
    </div>
  );
}
