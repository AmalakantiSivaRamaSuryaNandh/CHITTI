import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { conversation, mask, privacy, selectedExtra } from "../lib/privacy";

test("legacy preferences never grant optional sharing", () => {
  const defaults = privacy.parse({});
  assert.deepEqual(conversation(["previous", "current"], defaults), [
    "current",
  ]);
  for (const extra of ["journal", "finance", "goal:one"])
    assert.equal(selectedExtra(extra, defaults), undefined);
  assert.equal(
    selectedExtra("journal", { ...defaults, journal: true }),
    "journal",
  );
  assert.equal(
    selectedExtra("finance", { ...defaults, journal: true }),
    undefined,
  );
  assert.equal(privacy.safeParse({ journal: "false" }).success, false);
});
test("contact masking preserves dates and educational values", () => {
  assert.equal(
    mask("a.test+home@example.org +919876543210 2026-01-25 82/100"),
    "[email] [phone] 2026-01-25 82/100",
  );
});
const fixture = join(mkdtempSync(join(tmpdir(), "chitti-prefs-")), "test.db");
process.env.DATABASE_URL = "file:" + fixture;
test("workspace context respects individual choices", async (t) => {
  const { execFileSync } = await import("node:child_process");
  execFileSync("python", [
    "-c",
    `import sys,sqlite3,pathlib
with sqlite3.connect(sys.argv[1]) as con:
 for migration in sorted(pathlib.Path("prisma/migrations").glob("*/migration.sql")):
  con.executescript(migration.read_text(encoding="utf-8-sig"))`,
    fixture,
  ]);
  const { db } = await import("../lib/db");
  t.after(async () => {
    await db.$disconnect();
  });
  const { context } = await import("../lib/llm/context");
  const { today } = await import("../lib/dates");
  await db.user.create({
    data: { id: "fixture", name: "Fixture Name", edition: "PERSONAL" },
  });
  await db.journalEntry.create({
    data: { content: "Fixture journal", date: new Date(today()), mood: 3 },
  });
  const defaults = privacy.parse({});
  assert.doesNotMatch(await context(defaults, "journal"), /Fixture/);

  const p = { ...defaults, journal: true };
  assert.doesNotMatch(await context(p), /Fixture/);
  const shared = await context(p, "journal");
  assert.match(shared, /Fixture journal/);
  assert.doesNotMatch(shared, /Fixture Name/);
  await db.user.update({
    where: { id: "fixture" },
    data: { edition: "STUDENT" },
  });
  await db.subject.create({ data: { name: "Fixture Subject" } });
  assert.doesNotMatch(await context(defaults), /Fixture/);
  assert.match(await context({ ...defaults, study: true }), /Fixture Subject/);
});
test("loopback-only preference overrides a positive cloud allowance", async () => {
  const { configure, settings, reserve } = await import("../lib/guard");
  const { purge } = await import("../lib/recovery");
  const initial = settings();
  configure({ ...initial, budget: 5, privacy: { localOnly: true } });
  assert.throws(() => reserve("OPENAI", null), /Local-only/);
  assert.throws(() => reserve("CUSTOM", "https://example.org"), /Local-only/);
  assert.equal(reserve("OLLAMA", "http://127.0.0.1:11434"), 120000);
  purge();
  assert.deepEqual(settings(), initial);
});
