"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "next-themes";

type DesktopWindow = Window & { chittiDesktopTheme?: string };
const valid = (mode: unknown): mode is string =>
  mode === "system" || mode === "dark" || mode === "light";

// Only a user action in the web UI should notify the native panel.
export function useChittiTheme() {
  const state = useTheme();
  function choose(mode: string) {
    if (!valid(mode)) return;
    const desktop = window as DesktopWindow;
    if (desktop.chittiDesktopTheme && desktop.chittiDesktopTheme !== mode) {
      desktop.chittiDesktopTheme = mode;
      console.info("chitti:" + mode);
    }
    state.setTheme(mode);
  }
  return { ...state, setTheme: choose };
}

export function DesktopTheme() {
  const { setTheme } = useTheme();
  const setter = useRef(setTheme);
  useEffect(() => {
    setter.current = setTheme;
  }, [setTheme]);

  // next-themes replaces its setter on each change. Bind once so switching
  // themes never reapplies the old desktop value or echoes a native event.
  useEffect(() => {
    const desktop = window as DesktopWindow;
    function receive(mode: unknown) {
      if (!valid(mode)) return;
      desktop.chittiDesktopTheme = mode;
      setter.current(mode);
    }
    function apply(event: Event) {
      receive((event as CustomEvent).detail);
    }
    window.addEventListener("chitti-theme", apply);
    receive(desktop.chittiDesktopTheme);
    return () => window.removeEventListener("chitti-theme", apply);
  }, []);
  return null;
}
