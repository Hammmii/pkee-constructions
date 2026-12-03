import type { Metadata } from "next";
import { AboutHero } from "@/components/about/AboutHero";
import { RichTextBlock } from "@/components/about/RichTextBlock";
import { ShowroomCallout } from "@/components/about/ShowroomCallout";
import { type AboutStat, StatsBand } from "@/components/about/StatsBand";
import { FinalCta } from "@/components/marketing/FinalCta";
import { getPayloadCached } from "@/lib/payload";
import { buildMetadata } from "@/lib/seo/metadata";
import type { Media, Page } from "@/payload-types";

export const metadata: Metadata = buildMetadata({
  title: "About",
  description:
    "PKEE Constructions supplies, fabricates, and installs decorative materials in Winnipeg.",
  path: "/about",
});

function toMedia(media: number | Media | null | undefined): { url: string; alt: string } | null {
  if (!media || typeof media === "number") return null;
  return media.url ? { url: media.url, alt: media.alt ?? "" } : null;
}

async function findAboutPage(): Promise<Page | null> {
  try {
    const payload = await getPayloadCached();
    const res = await payload.find({
      collection: "pages",
      where: { slug: { equals: "about" } },
      limit: 1,
      depth: 1,
      overrideAccess: false,
    });
    return res.docs[0] ?? null;
  } catch {
    return null;
  }
}

export default async function AboutPage() {
  const about = await findAboutPage();

  const heroBlock = about?.blocks?.find((block) => block.blockType === "hero");
  const statsBlock = about?.blocks?.find((block) => block.blockType === "statsBand");
  const richTextBlocks = about?.blocks?.filter((block) => block.blockType === "richText") ?? [];

  const stats: AboutStat[] =
    statsBlock?.blockType === "statsBand"
      ? (statsBlock.stats ?? []).flatMap((stat) =>
          stat.label && stat.value ? [{ label: stat.label, value: stat.value }] : [],
        )
      : [];

  return (
    <div className="flex-1 bg-background">
      <AboutHero
        heading={
          heroBlock && heroBlock.blockType === "hero" && heroBlock.heading
            ? heroBlock.heading
            : "About PKEE Constructions"
        }
        subheading={
          heroBlock && heroBlock.blockType === "hero" ? (heroBlock.subheading ?? null) : null
        }
        image={heroBlock && heroBlock.blockType === "hero" ? toMedia(heroBlock.image) : null}
      />

      {richTextBlocks.length > 0 ? (
        richTextBlocks.map((block, i) =>
          block.blockType === "richText" ? (
            <RichTextBlock key={block.id ?? i} content={block.content} kicker="Our story" />
          ) : null,
        )
      ) : (
        // Graceful empty state — no Pages doc / no richText blocks yet.
        <RichTextBlock
          kicker="Our story"
          content={{
            root: {
              children: [
                {
                  type: "paragraph",
                  text: "We supply and install PVC wall panels, flooring, and other decorative materials. We also fabricate custom pieces. Visit our Winnipeg showroom at 360 Keewatin St.",
                },
              ],
            },
          }}
        />
      )}

      <StatsBand stats={stats} />
      <ShowroomCallout />
      <FinalCta />
    </div>
  );
}
