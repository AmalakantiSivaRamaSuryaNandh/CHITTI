import { test } from "node:test";
import assert from "node:assert/strict";
import { readDocument } from "../lib/document";
const signal = new AbortController().signal;
const file = (text: string) =>
  new File([text], "sample.pdf", { type: "application/pdf" });
const input = file("%PDF-1.4");
const parser =
  (text: string, numpages = 1) =>
  async () => ({
    text,
    numpages,
    numrender: 1,
    info: {},
    metadata: {},
    version: "default" as const,
  });
test("both PDF workflows reject missing, invalid and oversized documents before OCR", async () => {
  await assert.rejects(readDocument(null, signal, 80_000), /Choose a PDF/);
  await assert.rejects(
    readDocument(file("plain text"), signal, 80_000),
    /Invalid PDF/,
  );
  await assert.rejects(
    readDocument(input, signal, 120_000, parser("", 201)),
    /200 pages/,
  );
  const parse = parser("a".repeat(80_001));
  await assert.rejects(
    readDocument(input, signal, 80_000, parse),
    /smaller files/,
  );
  assert.equal(
    (await readDocument(input, signal, 120_000, parse)).length,
    80001,
  );
});
test("PDF extraction trims Unicode and honors cancellation", async () => {
  assert.equal(
    await readDocument(input, signal, 80_000, parser("  విజ్ఞానం  ")),
    "విజ్ఞానం",
  );
  await assert.rejects(
    readDocument(input, AbortSignal.abort(), 80_000, parser("test")),
    { name: "AbortError" },
  );
});

test("OCR runs only when the text layer is empty", async () => {
  let calls = 0;
  const scan = async () => {
    calls++;
    return { text: "  scanned chapter " };
  };
  assert.equal(
    await readDocument(input, signal, 50, parser("text"), scan),
    "text",
  );
  assert.equal(calls, 0);
  assert.equal(
    await readDocument(input, signal, 50, parser(" "), scan),
    "scanned chapter",
  );
  assert.equal(calls, 1);
});
