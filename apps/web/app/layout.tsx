import type { Metadata } from "next";
import type { ReactNode } from "react";
import Script from "next/script";
import "@fontsource-variable/manrope";
import "./globals.css";
import { SiteShell } from "@/components/layout/site-shell";
import { siteConfig } from "@/lib/site/config";
import { getAdSenseClientId } from "@/lib/site/adsense";
import { isProductionIndexable, siteUrl } from "@/lib/seo/urls";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.name,
    template: `%s | ${siteConfig.name}`
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/icon.png", type: "image/png", sizes: "1254x1254" }
    ],
    shortcut: "/favicon.ico",
    apple: "/apple-icon.png"
  },
  alternates: {
    canonical: siteUrl
  },
  robots: isProductionIndexable()
    ? { index: true, follow: true }
    : { index: false, follow: false }
};

export default function RootLayout({ children }: { children: ReactNode }) {
  const adSenseClientId = getAdSenseClientId();

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Set the palette before the first paint, including on static pages. */}
        <script dangerouslySetInnerHTML={{ __html: `
          (function () {
            var theme;
            try { theme = localStorage.getItem("gtg-theme"); } catch {}
            if (theme !== "light" && theme !== "dark") {
              theme = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
            }
            document.documentElement.dataset.theme = theme;
          })();
        ` }} />
        {adSenseClientId ? (
          <Script
            id="adsense-loader"
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adSenseClientId}`}
            crossOrigin="anonymous"
            strategy="afterInteractive"
          />
        ) : null}
      </head>
      <body>
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
