import { DocumentError, readDocument } from "@/lib/document";
export async function POST(req: Request) {
  const fail = (error: string) => Response.json({ error }, { status: 400 });
  try {
    const file = (await req.formData()).get("file");
    const text = await readDocument(file, req.signal, 120_000);
    return Response.json({ text });
  } catch (error) {
    if (error instanceof DocumentError) return fail(error.message);
    return fail("Could not read this PDF. Try pasting the text.");
  }
}
