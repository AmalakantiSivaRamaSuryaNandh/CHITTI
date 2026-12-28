import type { Packet, Run } from "@/lib/workbench";
export async function request(path: string, body?: unknown) {
  const res = await fetch(
    "/api/v1/" + path,
    body === undefined
      ? { cache: "no-store" }
      : {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-chitti": "workbench",
          },
          body: JSON.stringify(body),
        },
  );
  const data = await res.json();
  if (!res.ok) throw Error(data.error || "Service unavailable");
  return data;
}
export function createRun(
  title: string,
  metric: Run["metric"],
  dataset: string,
  results: Run["results"],
): Packet {
  return {
    version: 1,
    run: {
      title,
      metric,
      dataset,
      results,
      id: crypto.randomUUID(),
      date: new Date().toISOString(),
    },
    notes: [],
  };
}
