import { db } from "./db";
import { spawn } from "node:child_process";
import { join } from "node:path";
import { z } from "zod";
import { generate } from "./llm/router";
export async function init() {
  await db.$executeRaw`CREATE TABLE IF NOT EXISTS StudioData (name TEXT PRIMARY KEY, value TEXT NOT NULL)`;
}
export async function put(name: string, data: unknown) {
  await init();
  const value = JSON.stringify(data);
  await db.$executeRaw`INSERT INTO StudioData (name,value) VALUES (${name},${value}) ON CONFLICT(name) DO UPDATE SET value=excluded.value`;
}
export async function get(name: string) {
  await init();
  const [row] = await db.$queryRaw<
    { value: string }[]
  >`SELECT value FROM StudioData WHERE name=${name}`;
  return row ? JSON.parse(row.value) : null;
}
export async function remove(name: string) {
  await init();
  await db.$executeRaw`DELETE FROM StudioData WHERE name=${name}`;
}
export class Issue extends Error {}
export async function handle(fn: () => Promise<unknown>) {
  try {
    return Response.json(await fn());
  } catch (e) {
    return Response.json(
      {
        error:
          e instanceof Issue
            ? e.message
            : e instanceof z.ZodError
              ? "Invalid input or model output. Check the fields and try again."
              : "Operation failed. Check the required local tools or selected AI provider.",
      },
      { status: 400 },
    );
  }
}
export function worker(
  script: "tune" | "ocr",
  input: object,
  signal: AbortSignal,
): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const p = spawn(
      process.env.CHITTI_PYTHON || "python",
      ["-X", "utf8", join(process.cwd(), "ai", script + ".py")],
      {
        windowsHide: true,
        signal,
        timeout: 180000,
        stdio: ["pipe", "pipe", "ignore"],
      },
    );
    let result = "";
    p.stdout.setEncoding("utf8").on("data", (s) => {
      result += s;
      if (result.length > 1500000) p.kill();
    });
    p.on("error", reject);
    p.stdin.on("error", () => {});
    p.on("close", (code) => {
      try {
        if (code !== 0) throw Error();
        const data = JSON.parse(result);
        if (data.error) reject(new Issue(data.error));
        else resolve(data);
      } catch {
        reject(
          new Issue(
            script === "ocr"
              ? "Could not read the file. Check Tesseract and the OCR dependencies."
              : "Training worker unavailable. Check Python, NumPy, tokenizer and local SmolLM2 weights.",
          ),
        );
      }
    });
    p.stdin.end(JSON.stringify(input));
  });
}
export async function structured<T extends z.ZodTypeAny>(
  prompt: string,
  schema: T,
): Promise<z.infer<T>> {
  if (!(await db.providerConfig.findFirst({ where: { isDefault: true } })))
    throw new Issue("Choose a default AI provider in Settings first.");
  return schema.parse(
    await generate(prompt + " Return valid JSON only.", schema),
  );
}
