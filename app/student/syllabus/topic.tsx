"use client";
import { useTransition } from "react";
import type { SyllabusTopic } from "@prisma/client";
export default function TopicCheck({
  topic,
  toggle,
}: {
  topic: SyllabusTopic;
  toggle: () => Promise<void>;
}) {
  const [pending, start] = useTransition();
  return (
    <label className="row py-2 cursor-pointer">
      <input
        type="checkbox"
        checked={topic.completed}
        disabled={pending}
        onChange={() =>
          start(() => {
            void toggle();
          })
        }
      />
      <small>{topic.chapter}</small>
      {topic.name}
    </label>
  );
}
