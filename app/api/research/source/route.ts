import { extractScan } from "@/lib/ocr";
const pdf: typeof import("pdf-parse") = require("pdf-parse/lib/pdf-parse.js");
export async function POST(req: Request) {
  const fail = (error: string) => Response.json({ error }, { status: 400 });
  try {
    const file = (await req.formData()).get("file");
    if (
      !(file instanceof File) ||
      file.type !== "application/pdf" ||
      file.size > 10000000
    )
      return fail("Choose a text PDF up to 10 MB.");
    const bytes = Buffer.from(await file.arrayBuffer());
    if (bytes.subarray(0, 5).toString() !== "%PDF-")
      return fail("Invalid PDF.");
    const parsed = await pdf(bytes, {
      max: 200,
    });
    if (parsed.numpages > 200) return fail("Please split PDFs over 200 pages.");
    const text =
      parsed.text.trim() || (await extractScan(file, req.signal)).text;
    if (!text) return fail("No readable text. Try a clearer scan.");
    if (text.length > 120000)
      return fail("Please split this document into smaller files.");
    return Response.json({ text });
  } catch {
    return fail("Could not read this PDF. Try pasting the text.");
  }
}
