import Link from "@/components/layout/document-link";
import { AdSenseLoader } from "@/components/layout/adsense-loader";
import { getProductionAdClient } from "@/lib/site/adsense";
import { siteConfig } from "@/lib/site/config";
import { ArticleCard } from "@/components/blog/article-card";
import { ArticleList } from "@/components/blog/article-list";
import { JsonLd } from "@/components/seo/json-ld";
import { getPublishedArticles } from "@/lib/content/articles";
import { createPageMetadata } from "@/lib/seo/metadata";
import { createPersonJsonLd, createWebsiteJsonLd } from "@/lib/seo/structured-data";

const adClient = getProductionAdClient();
export const metadata = {
  ...createPageMetadata({
    title: "Gaming guides, retro games and home tech",
    description: "Neeraj's hands-on guides to PC and console gaming, handheld favorites and home tech projects.",
    path: "/"
  }),
  ...(adClient ? { other: { "google-adsense-account": adClient } } : {})
};

const leadSlug = "why-i-still-keep-my-ps-vita-in-2026";

export default function HomePage() {
  const articles = getPublishedArticles();
  const lead = articles.find(article => article.slug === leadSlug)
    ?? articles.find(article => article.featured) ?? articles[0];
  const remaining = articles.filter(article => article !== lead);
  const supporting = remaining.slice(0, 2);
  const latest = remaining.slice(2, 8);

  return (
    <>
      <JsonLd data={createWebsiteJsonLd()} />
      <JsonLd data={createPersonJsonLd()} />
      {lead && latest.length > 0 && <AdSenseLoader />}
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-9">
        <h1 className="sr-only">Gaming guides and stories from Neeraj&apos;s setup</h1>
        {lead && (
          <section aria-label="Editor's picks" className="grid gap-4 lg:grid-cols-[1.8fr_1fr]">
            <ArticleCard article={lead} variant="lead" />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
              {supporting.map(article => <ArticleCard key={article.slug} article={article} variant="support" />)}
            </div>
          </section>
        )}
        {latest.length > 0 && (
          <section className="mt-10">
            <div className="mb-6 flex items-center justify-between border-b border-slate-300 pb-4">
              <h2 className="flex items-center gap-3 text-2xl font-black tracking-tight before:h-6 before:w-1.5 before:rounded-full before:bg-circuit sm:text-3xl">More stories</h2>
              <Link className="text-sm font-bold text-circuit hover:underline" href="/articles">All articles &rarr;</Link>
            </div>
            <ArticleList articles={latest} />
          </section>
        )}
        <section className="mt-12 rounded-2xl bg-midnight p-7 text-white sm:p-10">
          <h2 className="text-2xl font-black">Hi, I&apos;m Neeraj.</h2>
          <p className="my-3 max-w-2xl leading-7 text-gray-200">I split my gaming time between a PC, a PS5 and an Xbox Series X. I still play the Vita I bought with my first salary, and my old laptop now runs a home server. This is where I write about what I play and build.</p>
          <div className="flex flex-wrap gap-x-6 gap-y-3 font-bold text-teal-300">
            <Link href="/about" className="hover:underline">About GameTechGuides &rarr;</Link>
            <a href={siteConfig.portfolioUrl} className="hover:underline">My portfolio at neerajnero.com ↗</a>
          </div>
        </section>
      </div>
    </>
  );
}
