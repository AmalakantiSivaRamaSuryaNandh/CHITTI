import { randomBytes, createCipheriv, createDecipheriv } from "node:crypto";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { keyPath as path } from "./recovery";
import { execFileSync } from "node:child_process";
import { renameSync } from "node:fs";

function protect(key: Buffer, op: "Protect" | "Unprotect") {
  const script =
    "Add-Type -AssemblyName System.Security; $v=[Convert]::FromBase64String([Console]::In.ReadToEnd()); [Convert]::ToBase64String([Security.Cryptography.ProtectedData]::" +
    op +
    "($v,$null,[Security.Cryptography.DataProtectionScope]::CurrentUser))";
  return Buffer.from(
    execFileSync(
      "powershell.exe",
      ["-NoProfile", "-NonInteractive", "-Command", script],
      {
        windowsHide: true,
        input: key.toString("base64"),
        encoding: "utf8",
        stdio: ["pipe", "pipe", "ignore"],
      },
    ).trim(),
    "base64",
  );
}
function master() {
  const raw = readFileSync(path);
  if (process.platform !== "win32") return raw;
  if (raw.length === 32) {
    const wrapped = protect(raw, "Protect");
    if (!protect(wrapped, "Unprotect").equals(raw))
      throw Error("Key verification failed");
    writeFileSync(path + ".new", wrapped, { mode: 0o600 });
    renameSync(path + ".new", path);
    return raw;
  }
  return protect(raw, "Unprotect");
}
export function seal(value: string) {
  if (!existsSync(path)) {
    const fresh = randomBytes(32);
    const stored =
      process.platform === "win32" ? protect(fresh, "Protect") : fresh;
    if (
      process.platform === "win32" &&
      !protect(stored, "Unprotect").equals(fresh)
    )
      throw Error("Key verification failed");
    writeFileSync(path, stored, { mode: 0o600, flag: "wx" });
  }
  const iv = randomBytes(12),
    cipher = createCipheriv("aes-256-gcm", master(), iv);
  const data = Buffer.concat([cipher.update(value, "utf8"), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), data]).toString("base64");
}
export function unseal(value: string) {
  const data = Buffer.from(value, "base64"),
    cipher = createDecipheriv("aes-256-gcm", master(), data.subarray(0, 12));
  cipher.setAuthTag(data.subarray(12, 28));
  return Buffer.concat([
    cipher.update(data.subarray(28)),
    cipher.final(),
  ]).toString("utf8");
}
