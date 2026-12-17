import { readFileSync } from "node:fs";
import { join } from "node:path";
import { getArticleBySlug, getArticleSlugs } from "@/lib/content/articles";
import { ogImageContentType, ogImageSize, renderOgImage } from "@/lib/seo/og-image";
import { siteConfig } from "@/lib/site/config";

export const alt = siteConfig.name;
export const size = ogImageSize;
// Next 14's OG renderer joins file URLs with backslashes on Windows.
const useDefaultImage = process.platform === "win32";
export const contentType = useDefaultImage ? "image/jpeg" : ogImageContentType;

export function generateStaticParams() {
  return getArticleSlugs().map((slug) => ({ slug }));
}

export default function ArticleOpenGraphImage({ params }: { params: { slug: string } }) {
  if (useDefaultImage) {
    const image = readFileSync(join(process.cwd(), "public", siteConfig.defaultOgImage));
    return new Response(image, { headers: { "Content-Type": contentType } });
  }

  const article = getArticleBySlug(params.slug);

  return renderOgImage({
    eyebrow: article?.category ?? siteConfig.name,
    title: article?.title ?? siteConfig.description
  });
}
