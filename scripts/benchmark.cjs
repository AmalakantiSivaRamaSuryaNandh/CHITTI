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
    const response = await page.request.post(origin + "/api/chat", {
      headers: { "x-chitti": "benchmark" },
      data: {
        session: crypto.randomUUID(),
        messages: [{ role: "user", content: "Reply with the digit 4." }],
      },
      timeout: 130000,
    });
    if (!response.ok() || !(await response.text()).includes("4"))
      throw Error("Check Ollama and limits.");
    console.log({
      cpu: os.cpus()[0].model,
      ramGB: Math.round(os.totalmem() / 2 ** 30),
      edge: b.version(),
      firstPageMs: loadMs,
      idleJSHeapMB: Math.round(heap.usedSize / 2 ** 20),
      localReplyMs: Math.round(performance.now() - now),
      blockedExternalOrigins: external,
    });
  } finally {
    await b.close();
  }
})();
