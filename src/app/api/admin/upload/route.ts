import { randomUUID } from "crypto";
import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";
import { assertAdmin, errorResponse } from "@/lib/api";
import { attachImage, uploadDir } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { detectImage, imageSize, safeFilename } from "@/lib/images";

export const dynamic = "force-dynamic";

const MAX_BYTES = 12 * 1024 * 1024;

export async function POST(request: Request) {
  try {
    await assertAdmin(request);
    const form = await request.formData();
    const file = form.get("file");
    const campaignId = String(form.get("campaignId") || "");
    const position = Number(form.get("position") || 0);
    const placementId = String(form.get("placementId") || "");
    if (!(file instanceof File)) throw new AppError("Choose an advertisement image.");
    if (!/^[0-9a-f-]{36}$/i.test(campaignId)) throw new AppError("Campaign not found.", 404);
    if (!Number.isInteger(position) || position < 1 || position > 16) throw new AppError("Choose a position from 1 to 16.");
    if (file.size <= 0 || file.size > MAX_BYTES) throw new AppError("Use an image or PDF under 12 MB.");
    const bytes = Buffer.from(await file.arrayBuffer());
    const detected = detectImage(bytes);
    if (!detected) throw new AppError("Upload a PNG, JPG, WEBP, or PDF advertisement.");
    const filename = `${randomUUID()}.${detected.ext}`;
    fs.mkdirSync(uploadDir(), { recursive: true });
    fs.writeFileSync(path.join(uploadDir(), filename), bytes);
    const size = imageSize(bytes, detected.mime);
    try {
      const editor = attachImage({
        campaignId,
        position,
        placementId: /^[0-9a-f-]{36}$/i.test(placementId) ? placementId : undefined,
        filename,
        mime: detected.mime,
        width: size?.width ?? null,
        height: size?.height ?? null,
        originalFilename: safeFilename(file.name) || `advertisement.${detected.ext}`,
      });
      return NextResponse.json(editor);
    } catch (error) {
      fs.rmSync(path.join(uploadDir(), filename), { force: true });
      throw error;
    }
  } catch (error) {
    return errorResponse(error);
  }
}
