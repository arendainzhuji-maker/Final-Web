import { notFound, permanentRedirect } from "next/navigation";
import { resolveCampaignSlug } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function LegacyEditionRedirect({
  params,
  searchParams,
}: {
  params: Promise<{ community: string; edition: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { community, edition } = await params;
  const query = await searchParams;
  if (!(await resolveCampaignSlug(community, edition))) notFound();
  const destination = new URL(`/local/${community}/${edition}`, "http://localhost");
  for (const [key, value] of Object.entries(query)) {
    if (typeof value === "string") destination.searchParams.set(key, value);
  }
  permanentRedirect(`${destination.pathname}${destination.search}`);
}
