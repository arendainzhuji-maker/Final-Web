import { randomUUID } from "crypto";
import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";
import { assertAdmin, errorResponse } from "@/lib/api";
import { attachCover, uploadDir } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { detectImage, imageSize } from "@/lib/images";

export const dynamic = "force-dynamic";

const MAX_BYTES = 12 * 1024 * 1024;

export async function POST(request: Request) {
  try {
    await assertAdmin(request);
    const form = await request.formData();
    const file = form.get("file");
    const campaignId = String(form.get("campaignId") || "");
    if (!(file instanceof File)) throw new AppError("Choose a cover image.");
    if (!/^[0-9a-f-]{36}$/i.test(campaignId)) throw new AppError("Campaign not found.", 404);
    if (file.size <= 0 || file.size > MAX_BYTES) throw new AppError("Use an image under 12 MB.");
    const bytes = Buffer.from(await file.arrayBuffer());
    const detected = detectImage(bytes);
    if (!detected || detected.mime === "application/pdf") throw new AppError("Upload a PNG, JPG, or WEBP cover.");
    const filename = `${randomUUID()}.${detected.ext}`;
    fs.mkdirSync(uploadDir(), { recursive: true });
    fs.writeFileSync(path.join(uploadDir(), filename), bytes);
    const size = imageSize(bytes, detected.mime);
    try {
      return NextResponse.json(
        attachCover({
          campaignId,
          filename,
          mime: detected.mime,
          width: size?.width ?? null,
          height: size?.height ?? null,
        }),
      );
    } catch (error) {
      fs.rmSync(path.join(uploadDir(), filename), { force: true });
      throw error;
    }
  } catch (error) {
    return errorResponse(error);
  }
}
