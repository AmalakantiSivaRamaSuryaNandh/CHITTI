import parse from "pdf-parse/lib/pdf-parse.js";
import { extractScan } from "./ocr";

export class DocumentError extends Error {}

export async function readDocument(
  file: FormDataEntryValue | null,
  signal: AbortSignal,
  maxChars: number,
  parsePDF: typeof parse = parse,
  scan: typeof extractScan = extractScan,
): Promise<string> {
  if (
    !(file instanceof File) ||
    file.type !== "application/pdf" ||
    !file.size ||
    file.size > 10_000_000
  )
    throw new DocumentError("Choose a PDF up to 10 MB.");
  signal.throwIfAborted();
  const bytes = Buffer.from(await file.arrayBuffer());
  if (bytes.subarray(0, 5).toString() !== "%PDF-")
    throw new DocumentError("Invalid PDF.");
  const result = await parsePDF(bytes, { max: 200 });
  signal.throwIfAborted();
  if (result.numpages > 200)
    throw new DocumentError("Please split PDFs over 200 pages.");
  const text = result.text.trim() || (await scan(file, signal)).text.trim();
  if (!text) throw new DocumentError("No readable text. Try a clearer scan.");
  if (text.length > maxChars)
    throw new DocumentError("Please split this document into smaller files.");
  return text;
}
