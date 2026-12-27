import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { HomeHero } from "./HomeHero";

const legacySubtext =
  "PVC wall panels, stone, and custom fabrication — supplied, fabricated, and installed by one team at 360 Keewatin St.";

describe("HomeHero", () => {
  it.each([null, " ", legacySubtext])("uses the updated description for %s", (subtext) => {
    const html = renderToStaticMarkup(<HomeHero image={null} subtext={subtext} hasPvcCategory />);

    expect(html).toContain("PKEE Constructions supplies, fabricates, and installs");
    expect(html).toContain("led by PVC wall panels");
    expect(html).toContain("Our signature range: PVC wall panels");
    expect(html).not.toContain(legacySubtext);
    expect(html).toContain('href="/products/pvc-wall-panels"');
    expect(html).toContain('href="/quote"');
  });

  it("keeps a description written by a CMS editor", () => {
    const subtext = "See PVC wall panels and stone at our showroom.";
    const html = renderToStaticMarkup(
      <HomeHero image={null} subtext={subtext} hasPvcCategory={false} />,
    );

    expect(html).toContain(subtext);
    expect(html).toContain('href="/products"');
  });
});
