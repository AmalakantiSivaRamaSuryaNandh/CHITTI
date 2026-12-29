import { db } from "@/lib/db";
import { generate } from "@/lib/llm/router";
import { formatMCQ, mcq } from "@/lib/questions";
import { text } from "@/lib/forms";
import { z } from "zod";
export async function POST(req: Request) {
  try {
    const input = await req.json();
    const data = z
      .object({
        subjectId: text,
        difficulty: z.enum(["Easy", "Medium", "Hard"]),
      })
      .parse(input);
    const s = await db.subject.findUniqueOrThrow({
      where: { id: data.subjectId },
      include: { topics: true },
    });
    const topics = s.topics.map((t) => t.name);
    if (input.result) {
      const result = z
        .object({
          score: z.number().int().min(0).max(10),
          weak: z.array(text.refine((n) => topics.includes(n))),
        })
        .parse(input.result);
      return Response.json(
        await db.practiceResult.create({ data: { ...data, ...result } }),
      );
    }
    const schema = z
      .array(mcq.extend({ topic: z.enum(topics as [string, ...string[]]) }))
      .length(10);
    const out = await generate(
      "Generate exactly 10 " +
        data.difficulty +
        " MCQs for " +
        s.name +
        ". Return only a JSON array of " +
        formatMCQ +
        '. Also include a "topic" field in each object copied exactly from this list: ' +
        JSON.stringify(topics),
      schema,
      req.signal,
    );
    return Response.json(schema.parse(out));
  } catch {
    return Response.json(
      {
        error:
          "Check your default provider and retry. Expected ten questions tagged with syllabus topics.",
      },
      { status: 400 },
    );
  }
}
