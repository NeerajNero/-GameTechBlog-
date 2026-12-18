import { readdirSync, readFileSync, existsSync } from "node:fs";
import { pathToFileURL } from "node:url";

// Only timestamps are needed here. Decryption stays in the release job.
export function upcoming(times, now) {
  const slots = new Set();
  for (const time of times) {
    const at = Date.parse(time);
    if (!Number.isFinite(at)) throw new Error("Invalid queue timestamp");
    if (at <= now + 3600000) slots.add(Math.max(now, at));
  }
  // Group overdue entries and bound parallel runners for a single queue change.
  return [...slots].sort((a, b) => a - b).slice(0, 4);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const dir = "scheduled-articles";
  const entries = existsSync(dir) ? readdirSync(dir).filter(file => file.endsWith(".json")) : [];
  const times = entries.map(file => JSON.parse(readFileSync(dir + "/" + file, "utf8")).publishAt);
  console.log(JSON.stringify(upcoming(times, Date.now())));
}
