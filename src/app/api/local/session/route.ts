import { NextResponse } from "next/server";
import { nextRotatedOrder, getPublicBySlug, resolveCampaignSlug } from "@/lib/db";
import { cookieOptions } from "@/lib/http";
import { isExampleDestination } from "@/lib/communities";

export const dynamic = "force-dynamic";

const SEVEN_DAYS = 60 * 60 * 24 * 7;

export async function GET(request: Request) {
  const url = new URL(request.url);
  const community = url.searchParams.get("community") || "";
  const edition = url.searchParams.get("edition") || "";
  const next = url.searchParams.get("next") || "";
  const simulate = url.searchParams.get("simulate") === "1";

  const slug = (await resolveCampaignSlug(community, edition));
  if (!slug || !next.startsWith("/local/")) {
    return NextResponse.redirect(new URL("/local", request.url));
  }

  const result = (await getPublicBySlug(slug, false));
  if (!result || result.unavailable) {
    return NextResponse.redirect(new URL(next, request.url));
  }

  const liveAds = result.ads.filter((ad) => !ad.placeholder && !isExampleDestination(ad.destinationUrl));
  const ids = liveAds.map((ad) => ad.id);
  const unitsById = Object.fromEntries(liveAds.map((ad) => [ad.id, ad.adUnits === 2 ? 2 : 1]));
  const assigned = (await nextRotatedOrder(result.campaign.id, ids, simulate, unitsById));
  const destination = new URL(next, request.url);
  const response = NextResponse.redirect(destination);
  if (!simulate) {
    response.cookies.set(
      `lsm_rot_${result.campaign.id}`,
      JSON.stringify({ hash: assigned.rosterHash, order: assigned.order, index: assigned.sessionIndex }),
      cookieOptions(SEVEN_DAYS),
    );
  }
  return response;
}
