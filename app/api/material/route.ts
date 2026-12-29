import { db } from "@/lib/db";
import { generate } from "@/lib/llm/router";
import { mcq, pair, formatMCQ } from "@/lib/questions";
import { text } from "@/lib/forms";
import { z } from "zod";
export async function POST(req: Request) {
  try {
    const { topicId, type } = z
      .object({
        topicId: text,
        type: z.enum(["SUMMARY", "QA", "FLASHCARDS", "QUIZ"]),
      })
      .parse(await req.json());
    const topic = await db.syllabusTopic.findUniqueOrThrow({
      where: { id: topicId },
      include: { subject: true },
    });
    const instructions = {
      SUMMARY:
        "Return a JSON object with one markdown field. Write a three-sentence study summary with one concrete example. Use one short paragraph without line breaks or LaTeX",
      QA: 'Write an array of 5 explanatory {"question":"...","answer":"..."} objects',
      FLASHCARDS:
        'Write an array of 8 short recall flashcards as {"question":"...","answer":"..."} objects',
      QUIZ:
        "Write an array of exactly 5 multiple choice questions as " + formatMCQ,
    };
    const schema =
      type === "SUMMARY"
        ? z.object({ markdown: text })
        : type === "QUIZ"
          ? z.array(mcq).length(5)
          : z.array(pair).min(1);
    const output = await generate(
      instructions[type] +
        ". Return only valid JSON. Subject, chapter, topic: " +
        JSON.stringify([topic.subject.name, topic.chapter, topic.name]),
      schema,
      req.signal,
    );
    const content = schema.parse(output);
    return Response.json(
      await db.material.create({
        data: { topicId, subjectId: topic.subjectId, type, content },
      }),
    );
  } catch {
    return Response.json(
      {
        error:
          "Check your default provider and retry. Expected structured study material.",
      },
      { status: 400 },
    );
  }
}
