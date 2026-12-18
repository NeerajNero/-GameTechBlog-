import { readdirSync, readFileSync, existsSync } from "node:fs";
import { pathToFileURL } from "node:url";

// Only timestamps are needed here. Decryption stays in the release job.
export function upcoming(times, now) {
  const slots = new Set();
  for (const time of times) {
    const at = Date.parse(time);
    if (!Number.isFinite(at)) throw new Error("Invalid queue timestamp");
    if (at <= now + 7 * 86400000) slots.add(Math.max(now, at));
  }
  // Group overdue entries and bound parallel runners for a single queue change.
  return [...slots].sort((a, b) => a - b).slice(0, 4).map(time => {
    // Static GitHub environment timers cover whole days, six-hour blocks
    // and hours. The runner waits only for the remainder on the UTC clock.
    const minutes = Math.floor((time - now) / 60000);
    return {
      time,
      days: Math.floor(minutes / 1440) * 1440,
      blocks: Math.floor((minutes % 1440) / 360) * 360,
      hours: Math.floor((minutes % 360) / 60) * 60 || (minutes % 360 >= 1 ? 1 : 0),
    };
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const dir = "scheduled-articles";
  const entries = existsSync(dir) ? readdirSync(dir).filter(file => file.endsWith(".json")) : [];
  const times = entries.map(file => JSON.parse(readFileSync(dir + "/" + file, "utf8")).publishAt);
  const now = Date.now();
  if (process.argv.includes("--probe") && !entries.length) {
    times.push(new Date(now + 75000).toISOString());
  }
  const slots = upcoming(times, now);
  const distinct = new Set(times.map(time => Math.max(now, Date.parse(time))));
  const uncovered = distinct.size - slots.length;
  if (uncovered > 0) {
    console.error(`::warning::${uncovered} release slot(s) outside backup coverage. Check Article clock or arrange a follow-up.`);
  }
  console.log(JSON.stringify(slots));
}
