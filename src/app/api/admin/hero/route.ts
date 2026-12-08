import { randomUUID } from "crypto";
import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";
import { assertAdmin, errorResponse } from "@/lib/api";
import { attachHeroImage, uploadDir } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { detectImage } from "@/lib/images";

export const dynamic = "force-dynamic";

const MAX_BYTES = 10 * 1024 * 1024;

export async function POST(request: Request) {
  try {
    await assertAdmin(request);
    const form = await request.formData();
    const file = form.get("file");
    const placementId = String(form.get("placementId") || "");
    if (!(file instanceof File)) throw new AppError("Choose a cover photograph.");
    if (!/^[0-9a-f-]{36}$/i.test(placementId)) throw new AppError("Business not found.", 404);
    if (file.size <= 0 || file.size > MAX_BYTES) throw new AppError("Use a cover photograph under 10 MB.");
    const bytes = Buffer.from(await file.arrayBuffer());
    const detected = detectImage(bytes);
    if (!detected || detected.mime === "application/pdf" || detected.mime === "image/svg+xml") {
      throw new AppError("Upload a PNG, JPG, or WEBP photograph.");
    }
    const filename = `${randomUUID()}.${detected.ext}`;
    fs.mkdirSync(uploadDir(), { recursive: true });
    fs.writeFileSync(path.join(uploadDir(), filename), bytes);
    try {
      const editor = attachHeroImage(placementId, filename, detected.mime);
      return NextResponse.json(editor);
    } catch (error) {
      fs.rmSync(path.join(uploadDir(), filename), { force: true });
      throw error;
    }
  } catch (error) {
    return errorResponse(error);
  }
}
