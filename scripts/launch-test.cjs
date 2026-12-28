const { chromium } = require("playwright-core");
const origin = "http://127.0.0.1:3274";
(async () => {
  const browser = await chromium.launch({ channel: "msedge", headless: true });
  try {
    const p = await browser.newPage();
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
    await goto("/");
    if (!p.url().endsWith("/onboarding")) throw Error("Requires empty fixture");
    await field("name", "Example");
    await p.locator("label").filter({ hasText: "Personal" }).first().click();
    await button("Get started");
    await p.waitForURL(origin + "/");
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
    await goto("/settings/edition");
    await p.locator("label").filter({ hasText: "Student" }).first().click();
    await button("Save changes");
    await p.waitForURL(origin + "/");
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
    console.log("PASS generated study summary");
  } finally {
    await browser.close();
  }
})();
