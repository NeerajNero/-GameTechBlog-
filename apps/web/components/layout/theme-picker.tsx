"use client";

import { useEffect, useId, useRef, useState } from "react";

const key = "gtg-theme";
const options = ["system", "light", "dark"] as const;
type Theme = (typeof options)[number];

function ThemeIcon({ theme }: { theme: Theme }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {theme === "system" ? <path d="M3 4h18v13H3zM12 17v4m-4 0h8" />
        : theme === "dark" ? <path d="M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z" />
        : <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" /></>}
    </svg>
  );
}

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
  const [open, setOpen] = useState(false);
  const pickerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const theme = preference ?? "system";

  useEffect(() => {
    if (!open) return;
    function closeOnOutsidePress(event: PointerEvent) {
      if (event.target instanceof Node && !pickerRef.current?.contains(event.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("pointerdown", closeOnOutsidePress);
    return () => document.removeEventListener("pointerdown", closeOnOutsidePress);
  }, [open]);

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
    <div
      ref={pickerRef}
      className="relative shrink-0"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          event.preventDefault();
          setOpen(false);
          triggerRef.current?.focus();
        }
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-label={`Color theme: ${theme}`}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen(!open)}
        className="flex h-10 items-center gap-2 rounded-md border border-slate-200 bg-paper px-2.5 text-xs font-bold capitalize text-ink transition hover:border-circuit/40 hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-circuit aria-expanded:border-circuit/40 aria-expanded:bg-circuit/10"
      >
        <span className="text-circuit"><ThemeIcon theme={theme} /></span>
        <span className="hidden md:inline">{theme}</span>
        <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" fill="none" className={open ? "rotate-180 text-slate-500" : "text-slate-500"}>
          <path d="m2.5 4.5 3.5 3.5 3.5-3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <div id={panelId} hidden={!open} className="absolute right-0 top-full mt-2 w-40 rounded-xl border border-slate-200 bg-surface p-1.5 shadow-soft">
        <fieldset>
          <legend className="sr-only">Color theme</legend>
          {options.map((option) => (
            <label key={option} className="block cursor-pointer">
              <input
                type="radio"
                name={panelId}
                value={option}
                checked={theme === option}
                onChange={() => choose(option)}
                className="peer sr-only"
              />
              <span className="flex min-h-10 items-center gap-2.5 rounded-lg px-2.5 text-sm font-semibold capitalize text-slate-700 hover:bg-slate-100 peer-checked:bg-circuit/10 peer-checked:text-circuit peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:-outline-offset-2 peer-focus-visible:outline-circuit">
                <ThemeIcon theme={option} />
                {option}
                {theme === option && (
                  <svg aria-hidden="true" className="ml-auto" width="15" height="15" viewBox="0 0 16 16" fill="none">
                    <path d="m3.5 8 3 3 6-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </span>
            </label>
          ))}
        </fieldset>
      </div>
    </div>
  );
}
