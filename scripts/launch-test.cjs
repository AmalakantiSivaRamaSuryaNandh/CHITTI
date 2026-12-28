const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const { AxeBuilder } = require("@axe-core/playwright");
const offline = process.argv.includes("--offline");
const origin = "http://127.0.0.1:" + (offline ? 3276 : 3274);
(async () => {
  const browser = await chromium.launch({ channel: "msedge", headless: true });
  try {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const p = await context.newPage();
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.setDefaultTimeout(25000);
    p.on("pageerror", (e) => console.log(e.message.slice(0, 140)));
    const goto = async (path) => {
      const r = await p.goto(origin + path, { waitUntil: "networkidle" });
      if (!r.ok()) throw Error(path + " " + r.status());
    };
    const button = (name) =>
      p.getByRole("button", { name, exact: true }).click();
    const field = (name, value) =>
      p
        .locator('form [name="' + name + '"]')
        .first()
        .fill(value);
    const check = async (pred) => {
      await p.waitForFunction(async (f) => {
        let d = await (await fetch("/api/export")).json();
        return JSON.stringify(d).includes(f);
      }, pred);
    };
    const accessibility = async (label) => {
      const { violations } = await new AxeBuilder({ page: p })
        .withRules([
          "button-name",
          "link-name",
          "html-has-lang",
          "document-title",
          "image-alt",
          "aria-valid-attr",
          "aria-valid-attr-value",
        ])
        .analyze();
      assert.deepEqual(
        violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
        [],
      );
      console.log("PASS accessibility smoke", label);
    };
    const verifyStop = async (edition) => {
      let disconnected = false;
      const fixture = require("node:http").createServer((req, res) => {
        req.resume();
        res.once("close", () => { disconnected = true; });
        res.write('{"message":{"content":"Unfinished fixture"}}\n');
      });
      await new Promise((resolve) => fixture.listen(0, "127.0.0.1", resolve));
      try {
        const save = await p.request.post(origin + "/api/providers", {
          headers: { "x-chitti": "test" },
          data: {
            action: "save", provider: "OLLAMA", model: "fixture",
            endpoint: "http://127.0.0.1:" + fixture.address().port,
            isDefault: true,
          },
        });
        assert(save.ok());
        await goto("/chat");
        const prompt = "Please stop this " + edition + " answer";
        await p.getByLabel("Message", { exact: true }).fill(prompt);
        await button("Send");
        await p.getByText("Unfinished fixture", { exact: true }).first().waitFor();
        await button("Stop");
        await p.getByText("Stopped.", { exact: false }).waitFor();
        for (let i = 0; !disconnected && i < 100; i++)
          await new Promise((resolve) => setTimeout(resolve, 50));
        assert(disconnected, "Provider stream must close after Stop");
        await button("Edit and retry");
        assert.equal(await p.getByLabel("Message", { exact: true }).inputValue(), prompt);
        const data = await (await p.request.get(origin + "/api/export")).json();
        assert(!JSON.stringify(data.sessions).includes("Unfinished fixture"));
        console.log("PASS Stop, upstream cancellation and draft recovery", edition);
      } finally {
        fixture.closeAllConnections();
        fixture.close();
      }
    };
    const shared = async (edition) => {
      await goto("/");
      await accessibility(edition);
      await goto("/settings/providers");
      const box = p.locator("input[name=journal]");
      assert.equal(await box.isChecked(), false);
      await p.locator("input[name=localOnly]").check();
      await button("Save limits and privacy");
      await p.getByText("Limits and privacy saved").waitFor();
      await p.reload({ waitUntil: "networkidle" });
      assert(await p.locator("input[name=localOnly]").isChecked());
      assert.equal(await box.isChecked(), false);
      await goto("/chat");
      await p
        .getByText("Earlier messages excluded.", { exact: false })
        .waitFor();
      await verifyStop(edition);
      await goto("/settings/recovery");
      await p.getByText("Back up now", { exact: true }).waitFor();
      const health = await (
        await p.request.get(origin + "/api/v1/health")
      ).json();
      assert.equal(health.database, "connected");
      await p.setViewportSize({ width: 390, height: 844 });
      await goto("/");
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      await p.setViewportSize({ width: 1280, height: 900 });
      console.log(
        "PASS shared privacy, chat, health and mobile layout",
        edition,
      );
    };
    await goto("/");
    if (!p.url().endsWith("/onboarding")) throw Error("Requires empty fixture");
    await accessibility("onboarding");
    await field("name", "Example");
    await p.locator("label").filter({ hasText: "Personal" }).first().click();
    await button("Get started");
    await p.waitForURL(origin + "/");
    await shared("Personal");
    await goto("/tasks");
    await field("title", "Smoke test task");
    await button("Add task");
    await check("Smoke test task");
    await goto("/personal/goals");
    await field("title", "Test goal");
    await button("Add goal");
    await check("Test goal");
    await goto("/personal/finance");
    await field("amount", "42");
    await p.getByLabel("Category").click();
    await p.getByRole("option", { name: "Food" }).click();
    await field("description", "Lunch fixture");
    await button("Add expense");
    await check("Lunch fixture");
    console.log("PASS Personal onboarding, tasks, goal and expense");
    await goto("/personal/journal");
    await p.locator('label[title="Good"]').click();
    await field("content", "Sample journal reflection");
    await button("Save entry");
    await check("Sample journal reflection");
    await goto("/settings/edition");
    await p.locator("label").filter({ hasText: "Student" }).first().click();
    await button("Save changes");
    await p.waitForURL(origin + "/");
    await shared("Student");
    await goto("/student/syllabus");
    await field("subject", "Physics");
    await field("topics", "Motion: Velocity");
    await button("Save syllabus");
    await check("Velocity");
    await goto("/student/marks");
    await p.getByLabel("Subject", { exact: true }).click();
    await p.getByRole("option", { name: "Physics" }).click();
    await field("name", "Midterm");
    await field("max", "100");
    await field("weight", "50");
    await button("Add exam");
    await check("Midterm");
    await p.getByLabel("Exam", { exact: true }).click();
    await p.getByRole("option").first().click();
    await field("marks", "84");
    await button("Save marks");
    await check('marksObtained":84');
    for (const path of ["predictor", "practice", "material"])
      await goto("/student/" + path);
    console.log("PASS Student edition, syllabus, marks and learning routes");
    assert.deepEqual(errors, []);
    if (offline) return;
    const res = await p.request.post(origin + "/api/providers", {
      headers: { "x-chitti": "test" },
      data: {
        action: "save",
        provider: "OLLAMA",
        model: "llama3.2",
        endpoint: "http://127.0.0.1:11434",
        isDefault: true,
      },
    });
    if (!res.ok()) throw Error("Provider setup");
    await goto("/chat");
    await p
      .getByLabel("Message", { exact: true })
      .fill("Return just the digit 4. What is 2 plus 2?");
    await button("Send");
    await p.waitForFunction(
      async () => {
        const d = await (await fetch("/api/export")).json();
        return d.sessions.some((s) =>
          s.messages.some(
            (m) => m.role === "ASSISTANT" && m.content.includes("4"),
          ),
        );
      },
      null,
      { timeout: 120000 },
    );
    console.log("PASS streamed Ollama answer saved");
    const d = await (await p.request.get(origin + "/api/export")).json();
    const summary = await p.request.post(origin + "/api/material", {
      headers: { "x-chitti": "test" },
      data: { topicId: d.subjects[0].topics[0].id, type: "SUMMARY" },
      timeout: 125000,
    });
    if (!summary.ok() || !(await summary.json()).content?.markdown)
      throw Error("Study summary failed");
    const stored = await (await p.request.get(origin + "/api/export")).json();
    assert(
      stored.subjects[0].materials.some(
        (item) =>
          item.type === "SUMMARY" && item.content.markdown.trim().length > 0,
      ),
    );
    console.log("PASS generated study summary saved");
  } finally {
    await browser.close();
  }
})();
