const { chromium } = require("playwright-core");
const fs = require("fs");
(async () => {
  const b = await chromium.launch({ channel: "msedge", headless: true });
  try {
    const page = await b.newPage();
    await page.goto("http://127.0.0.1:3265/settings/recovery", {
      timeout: 100000,
    });
    await page.waitForTimeout(1800);
    await page.evaluate(fs.readFileSync("scripts/m1-ui.js", "utf8"));
    const log = await page.evaluate(() => window.log);
    console.log(log);
    if (log.length !== 6 || log.some((s) => !s.startsWith("PASS")))
      throw Error("Edge failed");
    await page.goto("http://127.0.0.1:3265/settings/providers");
    page.on("dialog", (d) => d.dismiss());
    await page.getByText("Download model", { exact: true }).click();
    const journal = page.locator('input[name="journal"]');
    if (await journal.isChecked()) throw Error("Journal consent should be off");
    await page.locator('input[name="localOnly"]').check();
    await page.getByText("Save limits and privacy", { exact: true }).click();
    await page.getByText("Limits and privacy saved").waitFor();
    await page.reload({waitUntil:"networkidle"});
    if (!await page.locator('input[name="localOnly"]').isChecked() || await journal.isChecked()) throw Error("Privacy settings did not persist");
    console.log("PASS limits UI and cancelled download");
    const original = await (
      await page.request.get("http://127.0.0.1:3265/api/export")
    ).json();
    if (original.user[0]?.id !== "m1-fixture")
      throw Error("Unexpected profile");
    const result = await page.request.delete(
      "http://127.0.0.1:3265/api/export",
      { headers: { "x-confirm": "erase" } },
    );
    if (
      !result.ok() ||
      (
        await (
          await page.request.get("http://127.0.0.1:3265/api/export")
        ).json()
      ).user.length
    )
      throw Error("Fixture reset");
    const restore = await page.request.post(
      "http://127.0.0.1:3265/api/recovery",
      {
        headers: { "x-chitti": "recovery" },
        data: {
          action: "restore",
          confirm: "RESTORE",
          upload: JSON.stringify(original),
        },
      },
    );
    if (!restore.ok()) throw Error("Fixture reimport");
    const provider = await page.request.post(
      "http://127.0.0.1:3265/api/providers",
      {
        data: {
          action: "save",
          provider: "OLLAMA",
          model: "llama3.2",
          endpoint: "http://127.0.0.1:11434",
          isDefault: true,
        },
        headers: { "x-chitti": "test" },
      },
    );
    if (!provider.ok()) throw Error("Fixture provider");
    console.log("PASS disposable reset and reimport");
  } finally {
    await b.close();
  }
})();
