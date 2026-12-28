import { spawn } from "node:child_process";
import { resolve } from "node:path";
import {
  existsSync,
  readdirSync,
  unlinkSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
export const database = resolve(
  "prisma",
  (process.env.DATABASE_URL || "file:./dev.db").slice(5),
);
export const folder = database + ".recovery";
export const keyPath = process.env.CHITTI_KEY_PATH || resolve(".chiti-key");
export function audit(event: string) {
  try {
    mkdirSync(folder, { recursive: true, mode: 0o700 });
    const path = folder + "/events.log";
    const lines = events().slice(0, 99).reverse();
    writeFileSync(
      path,
      [...lines, new Date().toISOString() + " " + event].join("\n"),
      { mode: 0o600 },
    );
  } catch {
    // A failed event write must not interrupt recovery. Never log user data.
  }
}
export function events() {
  try {
    return readFileSync(folder + "/events.log", "utf8")
      .split("\n")
      .reverse();
  } catch {
    return [];
  }
}
export function purge() {
  if (existsSync(folder))
    for (const file of readdirSync(folder))
      if (
        /^\d+-(?:auto|rollback|manual|migration)\.(?:json|db|part)$/.test(
          file,
        ) ||
        ["events.log", "limits.json", "usage.json"].includes(file)
      )
        unlinkSync(folder + "/" + file);
}
export function recover(input: object) {
  return new Promise<{ files: string[]; counts: Record<string, number> }>(
    (ok, fail) => {
      const child = spawn(
        process.env.CHITTI_PYTHON || "python",
        ["-X", "utf8", "scripts/recovery.py"],
        {
          windowsHide: true,
          timeout: 90000,
          stdio: ["pipe", "pipe", "ignore"],
        },
      );
      let out = "";
      child.stdout.on("data", (b) => (out += b));
      child.on("error", fail);
      child.stdin.on("error", fail);
      child.on("close", (code) => {
        try {
          if (code !== 0) throw Error();
          ok(JSON.parse(out));
        } catch {
          fail(Error("Recovery failed"));
        }
      });
      child.stdin.end(JSON.stringify(input));
    },
  );
}
let next = 0;
export function daily() {
  if (Date.now() < next) return;
  next = Date.now() + 3600000;
  void recover({ action: "auto" }).catch(() => {
    audit("Automatic backup failed");
    next = Date.now() + 60000;
  });
}
