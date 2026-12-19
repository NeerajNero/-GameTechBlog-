import { isProductionIndexable } from "@/lib/seo/urls";

const CLIENT_ID_PATTERN = /^ca-pub-\d{6,}$/;

export function getAdSenseClientId(): string | undefined {
  const value = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID?.trim();

  if (!value) {
    return undefined;
  }

  if (!CLIENT_ID_PATTERN.test(value)) {
    throw new Error(
      `Invalid NEXT_PUBLIC_ADSENSE_CLIENT_ID "${value}": expected a value like "ca-pub-1234567890123456".`
    );
  }

  return value;
}

export function getAdSensePublisherId(): string | undefined {
  const clientId = getAdSenseClientId();

  return clientId?.replace(/^ca-/, "");
}

// ads.txt stays independent of ad placement. Only production pages can opt in.
export function getProductionAdClient(): string | undefined {
  if (!isProductionIndexable() || process.env.NODE_ENV !== "production" ||
      process.env.GTG_PREVIEW_DRAFTS === "1") return undefined;
  return getAdSenseClientId();
}
