"use client";

import { useEffect, useState } from "react";

const key = "gtg-theme";
type Preference = "light" | "dark" | "system";

function readTheme(): Preference {
  try {
    const value = localStorage.getItem(key);
    if (value === "light" || value === "dark") return value;
  } catch {
    // Storage can be disabled in private browsing.
  }
  return "system";
}

export function ThemePicker() {
  const [preference, setPreference] = useState<Preference | null>(null);

  useEffect(() => {
    setPreference(readTheme());
    function sync(event: StorageEvent) {
      if (event.key === key || event.key === null) setPreference(readTheme());
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  useEffect(() => {
    if (!preference) return;
    const root = document.documentElement;
    if (preference !== "system") {
      root.dataset.theme = preference;
      return;
    }

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      root.dataset.theme = media.matches ? "dark" : "light";
    };
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [preference]);

  function toggleTheme() {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    setPreference(next);
    try {
      localStorage.setItem(key, next);
    } catch {
      // Keep the selection for this session even when storage is unavailable.
    }
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-slate-200 bg-paper text-circuit transition-colors hover:border-circuit/40 hover:bg-circuit/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-circuit"
    >
      <span className="[html[data-theme=dark]_&]:hidden" title="Switch to dark mode">
        <span className="sr-only">Switch to dark mode</span>
        <svg aria-hidden="true" viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
          <path d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z" />
        </svg>
      </span>
      <span className="hidden [html[data-theme=dark]_&]:block" title="Switch to light mode">
        <span className="sr-only">Switch to light mode</span>
        <svg aria-hidden="true" viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" />
        </svg>
      </span>
    </button>
  );
}
