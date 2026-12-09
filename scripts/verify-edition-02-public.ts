import { getPublicBySlug } from "../src/lib/db";
import { profileActions } from "../src/lib/profile-appearance";
import { editionHref } from "../src/lib/communities";

const pub = (await getPublicBySlug("edmonton-edition-02", false));
if (!pub || pub.unavailable) {
  console.error("Edition unavailable");
  process.exit(1);
}

const rows = pub.ads.map((ad) => {
  const actions = profileActions(ad);
  return {
    name: ad.name,
    adUnits: ad.adUnits,
    profile: `/local/business/${ad.id}`,
    primary: actions.primary ? { label: actions.primary.label, href: actions.primary.href } : null,
    secondary: actions.secondary ? { label: actions.secondary.label, href: actions.secondary.href } : null,
    phone: ad.phone,
    destinationUrl: ad.destinationUrl,
  };
});

console.log(
  JSON.stringify(
    {
      path: editionHref(pub.campaign.slug, pub.campaign.neighbourhood),
      count: rows.length,
      unique: new Set(rows.map((row) => row.name)).size,
      doubles: rows.filter((row) => row.adUnits === 2).map((row) => row.name),
      rows,
    },
    null,
    2,
  ),
);
