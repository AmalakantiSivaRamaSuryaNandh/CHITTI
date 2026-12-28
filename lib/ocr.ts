import { worker, Issue } from "./studio";
import { z } from "zod";
export async function extractScan(file: File, signal: AbortSignal) {
  if (
    !file.size ||
    file.size > 10000000 ||
    !["image/png", "image/jpeg", "application/pdf"].includes(file.type)
  )
    throw new Issue("Use a PNG, JPEG or PDF under 10 MB.");
  const content = Buffer.from(await file.arrayBuffer()).toString("base64");
  return z
    .object({ text: z.string().trim().min(1).max(120000) })
    .parse(await worker("ocr", { content }, signal));
}
