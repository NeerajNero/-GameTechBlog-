import { TagList } from "@/components/blog/tag-list";
import { getRenderableImageSrc } from "@/lib/content/images";
import { siteConfig } from "@/lib/site/config";
import Link from "@/components/layout/document-link";
import { AdSenseLoader } from "@/components/layout/adsense-loader";
import { notFound } from "next/navigation";
import { ArticleHeader } from "@/components/blog/article-header";
import { ArticleQuickTake } from "@/components/blog/article-quick-take";
import { RemotePlayTroubleshooter } from "@/components/blog/remote-play-troubleshooter";
import { StorageCalculator } from "@/components/blog/storage-calculator";
import { MdxContent } from "@/components/blog/mdx-content";
import { RelatedArticles } from "@/components/blog/related-articles";
import { JsonLd } from "@/components/seo/json-ld";
import { getArticleBySlug, getArticleSlugs } from "@/lib/content/articles";
import { getRelatedArticles } from "@/lib/content/taxonomy";
import { createArticleMetadata } from "@/lib/seo/metadata";
import {
  createArticleJsonLd,
  createBreadcrumbJsonLd
} from "@/lib/seo/structured-data";
import { slugify } from "@/lib/utils/slug";

type ArticlePageProps = {
  params: {
    slug: string;
  };
};

const guideTools = new Map([
  ["best-router-setup-ps-remote-play-steam-link", { title: "Remote Play troubleshooter", Component: RemotePlayTroubleshooter }],
  ["best-ssd-setup-large-gaming-libraries", { title: "SSD storage calculator", Component: StorageCalculator }]
]);

export function generateStaticParams() {
  return getArticleSlugs().map((slug) => ({ slug }));
}

export function generateMetadata({ params }: ArticlePageProps) {
  const article = getArticleBySlug(params.slug);

  if (!article) {
    return {
      title: "Article not found"
    };
  }

  return createArticleMetadata(article);
}

export default function ArticlePage({ params }: ArticlePageProps) {
  const article = getArticleBySlug(params.slug);

  if (!article) {
    notFound();
  }

  const sections = article.content.split(/^```/m)
    .filter((_, index) => index % 2 === 0)
    .flatMap(block => block.split("\n"))
    .filter(line => line.startsWith("## "))
    .map(line => line.slice(3).trim())
    .filter(title => !/[*_[<]/.test(title) && slugify(title));
  const tool = guideTools.get(article.slug);
  const contents = (
    <nav aria-label="Article sections" className="mt-3 grid gap-2 text-sm leading-6 text-slate-700">
      {tool && <a className="font-bold text-circuit hover:underline" href={`#${slugify(tool.title)}`}>{tool.title}</a>}
      {sections.map(title => (
        <a key={title} href={`#${slugify(title)}`} className="hover:text-circuit hover:underline">
          {title}
        </a>
      ))}
    </nav>
  );
  const relatedArticles = getRelatedArticles(article);
  const cover = getRenderableImageSrc(article.coverImage);
  const categoryHref = `/categories/${slugify(article.category)}`;
  const hasInlineQuickTake = article.content.includes("<ArticleQuickTake");

  return (
    <article className="bg-paper">
      {!article.draft && article.content.trim() && <AdSenseLoader />}
      <JsonLd data={createArticleJsonLd(article)} />
      <JsonLd
        data={createBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Articles", path: "/articles" },
          { name: article.title, path: `/articles/${article.slug}` }
        ])}
      />
      <div className="border-b border-slate-200 article-intro">
        <div className="mx-auto max-w-5xl px-4 py-5 sm:px-6 sm:py-8 lg:px-8">
          <nav className="mb-4 flex flex-wrap gap-3 text-sm font-bold" aria-label="Article links">
            <Link href="/articles" className="text-circuit transition hover:text-ink">
              Articles
            </Link>
            <span className="text-slate-300" aria-hidden="true">
              /
            </span>
            <Link href={categoryHref} className="text-circuit transition hover:text-ink">
              {article.category}
            </Link>
          </nav>
          {article.draft && (
            <details className="mb-5 rounded-xl border border-circuit/40 bg-surface p-4 text-sm text-ink">
              <summary className="cursor-pointer font-bold text-circuit">
                Local draft preview &middot; Review SEO and cover
              </summary>
              <div className="mt-4 max-w-2xl space-y-2 break-words">
                <p className="text-slate-600">/articles/{article.slug}</p>
                <p className="text-lg font-bold">{article.seoTitle} | {siteConfig.name}</p>
                <p>{article.seoDescription}</p>
                <p className="border-t pt-3">
                  <strong>Cover image </strong>
                  {cover ? article.coverImageAlt : article.coverImage ? "Image unavailable" : "No cover selected"}
                </p>
                {article.coverImageCredit && <p>Credit &middot; {article.coverImageCredit}</p>}
                <p>This draft is hidden from listings. Send feedback or publication approval in chat.</p>
              </div>
            </details>
          )}
          <ArticleHeader article={article} />
        </div>
      </div>
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[minmax(0,1fr)_18rem] lg:px-8">
        <div className="min-w-0">
          {sections.length > 0 && (
            <details className="mb-5 rounded-xl border bg-surface p-4 lg:hidden">
              <summary className="cursor-pointer font-bold">In this article</summary>
              {contents}
            </details>
          )}
          {tool ? (
            <section
              aria-labelledby={slugify(tool.title)}
              className="mx-auto max-w-3xl rounded-2xl border border-circuit/30 bg-surface p-4 shadow-soft sm:p-6"
            >
              <h2 id={slugify(tool.title)} className="scroll-mt-20 text-2xl font-black tracking-tight">
                {tool.title}
              </h2>
              <tool.Component />
            </section>
          ) : hasInlineQuickTake ? null : <ArticleQuickTake article={article} />}
          <div className="mx-auto mt-8 max-w-3xl">
            <MdxContent source={article.content} />
            <div className="mt-10 border-t pt-5">
              <TagList tags={article.tags} getHref={(tag) => `/tags/${slugify(tag)}`} />
            </div>
          </div>
        </div>
        {sections.length > 0 && (
          <aside className="hidden lg:block">
            <div className="sticky top-6 max-h-[85vh] overflow-y-auto rounded-xl border bg-surface p-5">
              <p className="text-xs font-black uppercase tracking-wide text-circuit">In this article</p>
              {contents}
            </div>
          </aside>
        )}
      </div>
      <div className="border-t border-slate-200 bg-surface/70">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <RelatedArticles articles={relatedArticles} />
        </div>
      </div>
    </article>
  );
}
