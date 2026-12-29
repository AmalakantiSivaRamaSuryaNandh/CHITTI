const { chromium } = require("playwright-core");
const os = require("node:os");
(async () => {
  const b = await chromium.launch({ channel: "msedge", headless: true });
  const origin = "http://127.0.0.1:3265";
  try {
    const page = await b.newPage();
    const external = [];
    await page.route("**/*", (r) => {
      const url = new URL(r.request().url());
      if (url.origin === origin) return r.continue();
      external.push(url.origin);
      return r.abort();
    });
    const start = performance.now();
    await page.goto(origin, { timeout: 120000 });
    await page.locator("main").first().waitFor();
    const loadMs = Math.round(performance.now() - start);
    const data = await (await page.request.get(origin + "/api/export")).json();
    if (data.user[0]?.id !== "m1-fixture")
      throw Error("Start the test fixture first");
    await page.waitForTimeout(2500);
    const cdp = await page.context().newCDPSession(page);
    const heap = await cdp.send("Runtime.getHeapUsage");
    const now = performance.now();
    const session = crypto.randomUUID();
    const response = await page.request.post(origin + "/api/chat", {
      headers: { "x-chitti": "benchmark" },
      data: {
        session,
        messages: [{ role: "user", content: "What is 2 plus 2? Answer with a single digit on the first line." }],
      },
      timeout: 130000,
    });
    const reply = (await response.text()).trim();
    const localReplyMs = Math.round(performance.now() - now);
    if (!response.ok()) throw Error("Chat HTTP status " + response.status());
    const saved = await (await page.request.get(origin + "/api/export")).json();
    const finished = saved.sessions.find((s) => s.id === session)?.messages
      .some((m) => m.role === "ASSISTANT" && m.content.trim() === reply);
    if (!reply || !finished) throw Error("AI reply did not finish and persist");
    const expectedAnswer = /^4[.!]?$/.test(reply.split(/\r?\n/, 1)[0].trim());
    const singleDigitOnly = reply === "4";
    console.log({
      cpu: os.cpus()[0].model,
      ramGB: Math.round(os.totalmem() / 2 ** 30),
      edge: b.version(),
      firstPageMs: loadMs,
      idleJSHeapMB: Math.round(heap.usedSize / 2 ** 20),
      edition: data.user[0].edition,
      localReplyMs,
      expectedAnswer,
      singleDigitOnly,
      blockedExternalOrigins: external,
    });
    if (!expectedAnswer) process.exitCode = 2;
  } finally {
    await b.close();
  }
})();
