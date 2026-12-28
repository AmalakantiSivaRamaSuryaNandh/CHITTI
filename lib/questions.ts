import { z } from "zod";
import { text } from "./forms";
export const pair = z.object({ question: text, answer: text });
export const mcq = z.object({
  question: text,
  options: z.array(text).length(4),
  correct: z.number().int().min(0).max(3),
  explanation: text,
});
export type Question = z.infer<typeof mcq> & { topic?: string };
export const formatMCQ =
  '{"question":"...","options":["...","...","...","..."],"correct":0,"explanation":"..."} where correct is the zero-based index of the right option';
