import { configure } from "@/lib/guard";
export async function POST(req: Request) {
  if (req.headers.get("x-chitti") !== "limits")
    return new Response(null, { status: 403 });
  try {
    return Response.json(configure(await req.json()));
  } catch {
    return new Response(null, { status: 400 });
  }
}
