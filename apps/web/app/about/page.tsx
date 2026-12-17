import { StaticPage } from "@/components/layout/static-page";
import { siteConfig } from "@/lib/site/config";
import { createPageMetadata } from "@/lib/seo/metadata";

export const metadata = createPageMetadata({
  title: "About",
  description:
    "Learn what GameTechGuides covers: practical gaming guides, hardware setup advice, and tech notes for everyday players.",
  path: "/about"
});

export default function AboutPage() {
  return (
    <StaticPage
      eyebrow="About"
      title={`Hi, I’m ${siteConfig.author}`}
      description="I write about the games I play, the hardware I use and the projects I build at home.">
      <p>
        I split my gaming time between PC, PS5 and Xbox Series X. On the engineering
        side, I turned an old laptop into a private home server. You can explore
        my engineering projects and gaming skills in{" "}
        <a className="font-bold text-circuit underline underline-offset-4" href={siteConfig.portfolioUrl}>
          my portfolio at neerajnero.com
        </a>.
      </p>
      <p>
        The site is written for PC players, console owners, streamers, handheld users,
        and everyday gamers who want clear tradeoffs instead of vague recommendations.
        Topics include routers, SSDs, controllers, monitors, gaming laptops, cooling,
        cloud and remote play, and practical game setup choices.
      </p>
      <p>
        Hands-on impressions and opinion pieces are based on personal experience where
        applicable. Buying and setup advice may also consider Indian gamer realities
        such as thermals, dust, internet quality, pricing, availability, and space
        constraints.
      </p>
    </StaticPage>
  );
}
