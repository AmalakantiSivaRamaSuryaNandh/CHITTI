import { handle, Issue } from "@/lib/studio";
import { extractScan } from "@/lib/ocr";
export async function POST(req: Request) {
  return handle(async () => {
    const file = (await req.formData()).get("file");
    if (!(file instanceof File)) throw new Issue("Choose a file.");
    return extractScan(file, req.signal);
  });
}
