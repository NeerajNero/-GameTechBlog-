import NextLink from "next/link";
import type { ComponentPropsWithoutRef } from "react";
import { getProductionAdClient } from "@/lib/site/adsense";

// A script already executed by Auto ads survives React unmounts. Use fresh
// documents for links into and out of ad pages, including back navigation.
export default function DocumentLink(props: ComponentPropsWithoutRef<"a"> & { href: string }) {
  if (getProductionAdClient()) return <a {...props} />;
  return <NextLink {...props} />;
}
