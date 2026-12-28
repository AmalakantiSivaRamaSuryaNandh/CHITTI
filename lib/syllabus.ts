import { db } from "./db";
import { z } from "zod";
import { text } from "./forms";
export const syllabus = z
  .array(
    z.object({
      subject: text,
      topics: z
        .array(
          z.object({
            chapter: z.coerce.string().default("General"),
            name: text,
          }),
        )
        .min(1),
    }),
  )
  .min(1);
export async function saveSyllabus(input: unknown) {
  const items = syllabus.parse(input);
  await db.$transaction(
    async (tx) => {
      for (const item of items) {
        const { id: subjectId } = await tx.subject.upsert({
          where: { name: item.subject },
          create: { name: item.subject },
          update: {},
        });
        for (const t of item.topics) {
          const data = { subjectId, ...t };
          await tx.syllabusTopic.upsert({
            where: { subjectId_chapter_name: data },
            create: data,
            update: {},
          });
        }
      }
    },
    { timeout: 30000 },
  );
}
