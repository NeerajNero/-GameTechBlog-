import Link from "@/components/layout/document-link";
import type { Article } from "@/lib/content/types";
import { ArticleCard } from "@/components/blog/article-card";
import { SectionHeading } from "@/components/blog/section-heading";

export function RelatedArticles({ articles }: { articles: Article[] }) {
  if (articles.length === 0) {
    return (
      <section className="rounded-xl border border-slate-200 bg-surface p-6 shadow-soft">
        <p className="text-sm font-black uppercase tracking-wide text-circuit">
          Keep reading
        </p>
        <Link className="mt-2 inline-block text-lg font-bold text-ink hover:underline" href="/articles">Browse all articles &rarr;</Link>
      </section>
    );
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-surface p-6 shadow-soft">
      <SectionHeading
        eyebrow="Keep reading"
        title="More from GameTechGuides"
        description="Related guides and opinions from the same category or nearby gaming-tech topics."
      />
      <div className="mt-6 grid gap-x-6 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
        {articles.map((article) => (
          <ArticleCard key={article.slug} article={article} />
        ))}
      </div>
    </section>
  );
}
