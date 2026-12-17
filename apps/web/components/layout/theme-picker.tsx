"use client";

import { useEffect, useState } from "react";

const key = "gtg-theme";
const options = ["system", "light", "dark"] as const;
type Theme = (typeof options)[number];

function readTheme(): Theme {
  try {
    const value = localStorage.getItem(key);
    if (value === "light" || value === "dark") return value;
  } catch {
    // Storage can be disabled in private browsing.
  }
  return "system";
}

export function ThemePicker() {
  const [preference, setTheme] = useState<Theme | null>(null);
  const theme = preference ?? "system";

  useEffect(() => {
    const sync = () => setTheme(readTheme());
    sync();
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  useEffect(() => {
    if (!preference) return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      document.documentElement.dataset.theme = theme === "system"
        ? (media.matches ? "dark" : "light") : theme;
    };
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [theme, preference]);

  function choose(value: Theme) {
    setTheme(value);
    try {
      if (value === "system") localStorage.removeItem(key);
      else localStorage.setItem(key, value);
    } catch {
      // The selected theme still works on this page.
    }
  }

  return (
    <label className="relative flex h-10 items-center gap-2 rounded-full border border-slate-200 bg-paper px-3 text-xs font-bold capitalize text-ink focus-within:ring-2 focus-within:ring-circuit">
      <svg aria-hidden="true" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        {theme === "system" ? <path d="M3 4h18v13H3zM12 17v4m-4 0h8" />
          : theme === "dark" ? <path d="M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z" />
          : <><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></>}
      </svg>
      <span className="hidden md:inline">{theme}</span>
      <svg aria-hidden="true" width="10" height="6" viewBox="0 0 10 6" fill="none"><path d="m1 1 4 4 4-4" stroke="currentColor" strokeWidth="1.5"/></svg>
      <select aria-label="Color theme" value={theme} onChange={event => choose(event.target.value as Theme)}
        className="absolute inset-0 h-full w-full cursor-pointer opacity-0">
        {options.map(option => <option key={option} value={option}>{option[0].toUpperCase() + option.slice(1)}</option>)}
      </select>
    </label>
  );
}
