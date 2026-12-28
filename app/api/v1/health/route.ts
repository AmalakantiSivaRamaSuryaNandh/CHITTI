import { db } from "@/lib/db";
export const dynamic = "force-dynamic";
export async function GET() {
  const start = performance.now();
  try {
    const configured = !!(await db.providerConfig.findFirst({
      where: { isDefault: true },
      select: { id: true },
    }));
    return Response.json(
      {
        version: 1,
        status: "ready",
        instance: process.env.CHITTI_INSTANCE,
        database: "connected",
        configured,
        ms: Math.round(performance.now() - start),
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return Response.json(
      { version: 1, status: "unavailable" },
      { status: 503 },
    );
  }
}
