import { db } from "@/lib/db";
import { init } from "@/lib/studio";
import { packet, merge } from "@/lib/workbench";
export const dynamic = "force-dynamic";
function fail(error: string, status: number) {
  return Response.json({ error }, { status });
}
export async function GET() {
  try {
    await init();
    const rows = await db.$queryRaw<
      { value: string }[]
    >`SELECT value FROM StudioData WHERE name LIKE 'run:%' ORDER BY rowid DESC LIMIT 60`;
    return Response.json(
      rows.map((row) => packet.parse(JSON.parse(row.value))),
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return fail("History unavailable", 503);
  }
}
export async function POST(req: Request) {
  if (
    req.headers.get("x-chitti") !== "workbench" ||
    !req.headers.get("content-type")?.includes("application/json")
  )
    return fail("Expected a workbench JSON request", 415);
  if (Number(req.headers.get("content-length")) > 500000)
    return fail("Packet too large", 413);
  const raw = await req.text();
  if (new TextEncoder().encode(raw).length > 500000)
    return fail("Packet too large", 413);
  let parsed;
  try {
    parsed = packet.parse(JSON.parse(raw));
  } catch {
    return fail("Invalid version 1 packet", 400);
  }
  const name = "run:" + parsed.run.id;
  try {
    await init();
    return await db.$transaction(async (tx) => {
      const [row] = await tx.$queryRaw<
        { value: string }[]
      >`SELECT value FROM StudioData WHERE name=${name}`;
      let value = parsed;
      if (row) {
        try {
          value = merge(packet.parse(JSON.parse(row.value)), parsed);
        } catch {
          return fail("Run conflict or review limit reached", 409);
        }
      }
      const data = JSON.stringify(value);
      if (Buffer.byteLength(data) > 500000)
        return fail("Packet too large", 413);
      await tx.$executeRaw`INSERT INTO StudioData(name,value) VALUES (${name},${data}) ON CONFLICT(name) DO UPDATE SET value=excluded.value`;
      return Response.json(value, { status: row ? 200 : 201 });
    });
  } catch {
    return fail("Could not store this run. Retry shortly.", 503);
  }
}
