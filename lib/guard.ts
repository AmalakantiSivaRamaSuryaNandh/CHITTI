import {
  readFileSync,
  writeFileSync,
  existsSync,
  mkdirSync,
  renameSync,
} from "node:fs";
import { folder, audit } from "./recovery";
import { z } from "zod";
import { privacy } from "./privacy";
export const limits = z.object({
  privacy: privacy.default(privacy.parse({})),
  perMinute: z.number().int().min(1).max(120),
  daily: z.number().int().min(1).max(10000),
  seconds: z.number().int().min(5).max(300),
  budget: z.number().min(0).max(10000),
  reservation: z.number().min(0.001).max(100),
});
const defaults = {
  privacy: privacy.parse({}),
  perMinute: 12,
  daily: 100,
  seconds: 120,
  budget: 0,
  reservation: 0.1,
};
function store(name: string, data: unknown) {
  mkdirSync(folder, { recursive: true, mode: 0o700 });
  const file = folder + "/" + name + ".json";
  writeFileSync(file + ".tmp", JSON.stringify(data), { mode: 0o600 });
  renameSync(file + ".tmp", file);
}
export function settings() {
  const path = folder + "/limits.json";
  return existsSync(path)
    ? limits.parse(JSON.parse(readFileSync(path, "utf8")))
    : defaults;
}
export function configure(data: unknown) {
  const v = limits.parse(data);
  store("limits", v);
  audit("AI limits changed");
  return v;
}
export function localURL(url: string) {
  const u = new URL(url);
  return (
    ["http:", "https:"].includes(u.protocol) &&
    ["127.0.0.1", "localhost", "[::1]"].includes(u.hostname) &&
    !u.username &&
    !u.password
  );
}
export function reserve(provider: string, endpoint: string | null) {
  const cfg = settings();
  const local =
    (provider === "OLLAMA" || provider === "CUSTOM") &&
    endpoint &&
    localURL(endpoint);
  if (!local && cfg.privacy.localOnly)
    throw Error("Local-only mode is enabled");
  if (provider === "OLLAMA" && !local) throw Error("Use local Ollama");
  if (provider === "CUSTOM" && !local && !endpoint?.startsWith("https://"))
    throw Error("Use HTTPS");
  const now = Date.now(),
    day = new Date(now).toISOString().slice(0, 10);
  const file = folder + "/usage.json";
  const data: {
    day: string;
    spent: number;
    providers: Record<string, { count: number; starts: number[] }>;
  } = existsSync(file)
    ? JSON.parse(readFileSync(file, "utf8"))
    : { day, spent: 0, providers: {} };
  if (data.day !== day) {
    data.day = day;
    data.spent = 0;
    data.providers = {};
  }
  const item = (data.providers[provider] ??= { count: 0, starts: [] });
  item.starts = item.starts.filter((t) => now - t < 60000);
  if (
    item.starts.length >= cfg.perMinute ||
    item.count >= cfg.daily ||
    (!local && data.spent + cfg.reservation > cfg.budget + 1e-9)
  ) {
    audit("AI limit blocked request");
    throw Error("AI limit reached");
  }
  item.count++;
  item.starts.push(now);
  if (!local) data.spent += cfg.reservation;
  store("usage", data);
  return cfg.seconds * 1000;
}
