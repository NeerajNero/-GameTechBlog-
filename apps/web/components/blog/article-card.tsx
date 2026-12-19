import Image from "next/image";
import Link from "@/components/layout/document-link";
import type { Article } from "@/lib/content/types";
import { getRenderableImageSrc } from "@/lib/content/images";
import { formatDate } from "@/lib/utils/date";

export function ArticleCard({ article, variant = "standard" }: {
  article: Article;
  variant?: "standard" | "lead" | "support";
}) {
  const cover = getRenderableImageSrc(article.coverImage);
  const lead = variant === "lead";
  const overlay = variant !== "standard";
  const photo = cover && (
    <Image
      src={cover}
      alt={article.coverImageAlt ?? ""}
      fill
      priority={lead}
      sizes={lead ? "(min-width: 1024px) 720px, 100vw" : "(min-width: 768px) 380px, 100vw"}
      className="object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"
    />
  );

  return (
    <article className={overlay ? "flex" : ""}>
      <Link href={`/articles/${article.slug}`} className={overlay
        ? `group relative isolate flex w-full flex-col justify-end overflow-hidden rounded-2xl bg-midnight text-white ${lead ? "min-h-[24rem] p-6 sm:p-9 lg:min-h-[30rem]" : "min-h-56 p-5"}`
        : "group block"}>
        {overlay ? (
          <>
            {photo}
            <div className="absolute inset-0 story-shade" />
          </>
        ) : cover && (
          <div className="relative mb-4 aspect-video overflow-hidden rounded-xl bg-midnight">{photo}</div>
        )}
        <div className="relative">
          <div className={`flex flex-wrap items-center gap-2 text-xs font-extrabold ${overlay ? "text-white" : "text-slate-600"}`}>
            <span className={`uppercase tracking-wider ${overlay ? "rounded bg-teal-200 px-2 py-1 text-teal-950" : "text-circuit"}`}>{article.category}</span>
            <span aria-hidden="true">&middot;</span>
            {article.readingTime}
          </div>
          <h2 className={`mt-2 text-balance font-black leading-tight tracking-tight ${lead ? "text-[1.75rem] sm:text-[2.55rem] sm:leading-[1.12]" : "text-xl"} ${overlay ? "group-hover:underline decoration-2 underline-offset-4" : "text-ink group-hover:text-circuit"}`}>
            {article.title}
          </h2>
          {!overlay && <>
            <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600">{article.description}</p>
            <time className="mt-3 block text-xs font-semibold text-slate-500" dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time>
          </>}
        </div>
      </Link>
    </article>
  );
}
