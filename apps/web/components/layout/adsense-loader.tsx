import Script from "next/script";
import { getProductionAdClient } from "@/lib/site/adsense";

// Render only inside an eligible page, after its content has been resolved.
export function AdSenseLoader() {
  const client = getProductionAdClient();
  if (!client) return null;

  return (
    <Script
      id="adsense-loader"
      async
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${client}`}
      crossOrigin="anonymous"
      strategy="afterInteractive"
    />
  );
}
