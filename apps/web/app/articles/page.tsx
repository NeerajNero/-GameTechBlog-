import Link from "next/link";
import { ArticleCard } from "@/components/blog/article-card";
import { TopicBrowser } from "@/components/blog/topic-browser";
import { getPublishedArticles } from "@/lib/content/articles";
import { createPageMetadata } from "@/lib/seo/metadata";

export const metadata = createPageMetadata({
  title: "Articles",
  description: "Browse gaming guides, hands-on hardware notes, retro favorites and home tech projects.",
  path: "/articles"
});

function topicFor(category: string) {
  if (["Game Streaming", "Gaming Hardware", "Gaming Setup"].includes(category)) return "Gaming setups";
  if (["Gaming Guides", "Gaming Reviews", "Opinion", "Retro Gaming"].includes(category)) return "Games & retro";
  return category === "Tech Projects" ? "Home tech" : category;
}

export default function ArticlesPage() {
  const stories = getPublishedArticles().map(article => ({
    slug: article.slug,
    topic: topicFor(article.category),
    card: <ArticleCard article={article} />
  }));

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="mb-5 text-4xl font-black tracking-tight text-ink">Articles</h1>
      <TopicBrowser stories={stories} />
      <nav className="mt-10 flex gap-6 border-t pt-6 font-bold text-circuit" aria-label="More ways to browse">
        <Link href="/categories">All categories &rarr;</Link>
        <Link href="/tags">All tags &rarr;</Link>
      </nav>
    </div>
  );
}
