import { NextResponse } from "next/server";
import { assertAdmin, errorResponse } from "@/lib/api";
import { editionHref } from "@/lib/communities";
import { publishCampaign } from "@/lib/db";
import { notifyIndexNow } from "@/lib/indexnow";
import { isPlaceholderArtwork } from "@/lib/profile-appearance";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    await assertAdmin(request);
    const { id } = await context.params;
    const editor = (await publishCampaign(id));
    if (!editor) throw new Error("Campaign not found after publish.");
    const path = editionHref(editor.campaign.slug, editor.campaign.neighbourhood);
    const urls = [path, "/local", "/community-projects"];
    for (const ad of editor.placements) {
      if (ad.active && ad.name?.trim() && !isPlaceholderArtwork(ad.originalFilename)) {
        urls.push(`/local/business/${ad.id}`);
      }
    }
    void notifyIndexNow(urls);
    return NextResponse.json(editor);
  } catch (error) {
    return errorResponse(error);
  }
}
