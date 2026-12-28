"use client";
import { useState, useRef } from "react";
export function useRun<T>() {
  const [result, set] = useState<T>(),
    [busy, wait] = useState(false),
    [error, fail] = useState("");
  const lock = useRef(false);
  async function run(path: string, data: unknown, method = "POST") {
    if (lock.current) return;
    lock.current = true;
    wait(true);
    fail("");
    try {
      const form = data instanceof FormData;
      const r = await fetch("/api/studio/" + path, {
        method,
        headers: form
          ? {}
          : { "Content-Type": "application/json", "x-chitti": "studio" },
        body: form
          ? data
          : method === "POST"
            ? JSON.stringify(data)
            : undefined,
      });
      const value = await r.json();
      if (!r.ok) {
        fail(value.error);
        return;
      }
      set(value);
      return value as T;
    } catch {
      fail("Check that the local CHITTI server is running.");
    } finally {
      lock.current = false;
      wait(false);
    }
  }
  return {
    result,
    set,
    busy,
    run,
    error: error ? (
      <p role="alert" className="text-destructive">
        {error}
      </p>
    ) : null,
  };
}
