"use client";

import { useState } from "react";
import { planStorage } from "@/lib/storage";

const fields = [
  ["capacity", "Drive capacity (GB)", 1, 1000000],
  ["used", "Other files and apps (GB)", 0, 1000000],
  ["games", "Games to install", 1, 10000],
  ["size", "Average game size (GB)", 1, 1000000],
  ["reserve", "Leave free (%)", 0, 99]
] as const;
const example = { capacity: "1000", used: "150", games: "6", size: "100", reserve: "15" };
const format = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });

export function StorageCalculator() {
  const [values, setValues] = useState(example);
  const invalid = fields.find(([key, , min, max]) => {
    const n = Number(values[key]);
    return !values[key] || !Number.isInteger(n) || n < min || n > max;
  });
  const { capacity, used, games, size, reserve } = values;
  const plan = invalid ? null : planStorage(+capacity, +used, +games, +size, +reserve);

  return (
    <>
      <p className="mt-2 text-sm leading-6 text-slate-600">
        Start with the example or enter your own whole numbers. Use the same units throughout.
        For a 1 TB drive, start with 1,000 GB or use the capacity your system reports.
        Exclude the games you’re planning from other files.
      </p>
      <div className="my-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
        {fields.map(([key, label, min, max]) => (
          <label key={key} className="flex min-w-0 flex-col justify-between gap-2 text-sm font-bold">
            {label}
            <input type="number" value={values[key]} inputMode="numeric" min={min} max={max}
              aria-invalid={invalid?.[0] === key} aria-describedby="ssd-plan"
              onChange={event => setValues({ ...values, [key]: event.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-paper px-3 py-2.5 text-base tabular-nums focus:outline-circuit" />
          </label>
        ))}
        <button type="button" className="min-h-11 self-end text-sm font-bold text-circuit underline" onClick={() => setValues(example)}>Reset example</button>
      </div>
      <div id="ssd-plan" role="status" className="space-y-3 rounded-xl bg-circuit/5 p-4 text-sm leading-6">
        {invalid ? (
          <p>Enter a whole number from {format.format(invalid[2])} to {format.format(invalid[3])} for {invalid[1].toLowerCase()}.</p>
        ) : plan && (
          <>
            <p className="text-xs font-bold uppercase tracking-wider text-circuit">Estimated storage</p>
            <p className="text-xl font-black">
              {plan.margin >= 0
                ? `${format.format(plan.margin)} GB spare after the reserve`
                : `Free up ${format.format(-plan.margin)} GB to meet your target`}
            </p>
            <div aria-hidden="true" className="flex h-3 overflow-hidden rounded-full bg-slate-200">
              <div className="bg-slate-500" style={{ width: `${plan.usedPercent}%` }} />
              <div className="bg-circuit" style={{ width: `${plan.gamePercent}%` }} />
              <div className="bg-amber-500" style={{ width: `${plan.reservePercent}%` }} />
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-bold">
              <span>Other files · {format.format(+used)} GB</span>
              <span className="text-circuit">Games · {format.format(plan.library)} GB</span>
              <span><span aria-hidden="true" className="inline-block size-2 rounded-full bg-amber-500" /> Reserved · {format.format(plan.buffer)} GB</span>
            </div>
            <p>
              {format.format(plan.slots)} {plan.slots === 1 ? "game fits" : "games fit"} at {size} GB each with your reserve.
              {" "}For the full library and other files, plan for at least <strong>{format.format(plan.minimum)} GB</strong> of total capacity.
            </p>
            {plan.margin < 0 && <p>The bar shows your planned files, games and reserve. Your drive covers only part of that total.</p>}
          </>
        )}
      </div>
      <details className="mt-4 text-sm leading-6 text-slate-600">
        <summary className="cursor-pointer font-bold text-circuit">How the estimate works</summary>
        <p className="mt-2">The reserve is a percentage of the entire drive. Subtract it and other files, then divide by average game size and round down. Minimum capacity includes the same percentage on the new drive, rounded up to a whole GB. Actual installs and temporary patch files vary. The 15% example is a planning choice.</p>
      </details>
    </>
  );
}
