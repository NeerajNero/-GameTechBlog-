import Image from "next/image";
import type { Article } from "@/lib/content/types";
import { ArticleMeta } from "@/components/blog/article-meta";
import { getRenderableImageSrc } from "@/lib/content/images";

export function ArticleHeader({ article }: { article: Article }) {
  const coverImage = getRenderableImageSrc(article.coverImage);

  return (
    <header className="space-y-5">
      <div className="space-y-3">
        <h1 className="max-w-5xl text-balance text-3xl font-black leading-tight tracking-tight text-ink sm:text-4xl lg:text-5xl">
          {article.title}
        </h1>
        <p className="max-w-3xl text-lg leading-8 text-slate-600 sm:text-xl sm:leading-9">
          {article.description}
        </p>
      </div>
      <ArticleMeta
        author={article.author}
        publishedAt={article.publishedAt}
        updatedAt={article.updatedAt}
        readingTime={article.readingTime}
      />
      {coverImage ? (
        <figure className="overflow-hidden rounded-2xl border border-slate-200 bg-midnight shadow-soft ring-1 ring-surface">
          <div className="relative aspect-[16/9]">
            <Image
              src={coverImage}
              alt={article.coverImageAlt ?? article.title}
              fill
              priority
              sizes="(min-width: 1024px) 896px, 100vw"
              className="object-contain"
            />
          </div>
          {article.coverImageCredit ? (
            <figcaption className="border-t border-white/10 bg-surface px-4 py-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
              {article.coverImageCredit}
            </figcaption>
          ) : null}
        </figure>
      ) : null}
    </header>
  );
}
