import { notFound, permanentRedirect } from "next/navigation";
import { editionHref } from "@/lib/communities";
import { getPublicBySlug } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function LegacyOfferRedirect({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  const query = await searchParams;
  const edition = (await getPublicBySlug(slug, false));
  if (!edition) notFound();
  const destination = new URL(editionHref(slug, edition.campaign.neighbourhood), "http://localhost");
  for (const [key, value] of Object.entries(query)) {
    if (typeof value === "string") destination.searchParams.set(key, value);
  }
  permanentRedirect(`${destination.pathname}${destination.search}`);
}
