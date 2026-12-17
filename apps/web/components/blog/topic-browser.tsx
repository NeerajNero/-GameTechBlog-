"use client";

import { useState, type ReactNode } from "react";

export function TopicBrowser({ stories }: {
  stories: { slug: string; topic: string; card: ReactNode }[];
}) {
  const [active, setActive] = useState("All");
  const topics = ["All", ...new Set(stories.map(story => story.topic))];
  const visible = stories.filter(story => active === "All" || story.topic === active);

  return (
    <>
      <div role="group" aria-label="Filter articles by topic" className="mb-7 flex flex-wrap gap-2">
        {topics.map(topic => (
          <button key={topic} type="button" onClick={() => setActive(topic)}
            aria-pressed={active === topic}
            className="rounded-full border border-slate-300 bg-surface px-4 py-2.5 text-sm font-bold text-slate-700 hover:border-circuit aria-pressed:border-teal-800 aria-pressed:bg-teal-800 aria-pressed:text-white">
            {topic}
          </button>
        ))}
      </div>
      <p role="status" className="sr-only">{visible.length} articles</p>
      <div className="grid gap-x-6 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
        {visible.map(story => <div key={story.slug}>{story.card}</div>)}
      </div>
    </>
  );
}
