import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { assertAdmin, errorResponse } from "@/lib/api";
import { attachContentImage, attachContentMetaImage, deleteContent, saveContent } from "@/lib/content";
import { contentMeta, contentSchema } from "@/lib/content-schema";
import { AppError } from "@/lib/errors";
import { detectImage } from "@/lib/images";
import { firstZodError } from "@/lib/validators";
import { saveUploadBytes } from "@/lib/storage";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    await assertAdmin(request);
    const { id } = await context.params;
    const body = await request.json().catch(() => null);
    const parsed = contentSchema.safeParse({ ...(body || {}), id });
    if (!parsed.success) return NextResponse.json({ error: firstZodError(parsed.error) }, { status: 400 });
    await saveContent({ ...parsed.data, id, meta: contentMeta(parsed.data) });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    await assertAdmin(request);
    const { id } = await context.params;
    await deleteContent(id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    await assertAdmin(request);
    const { id } = await context.params;
    const form = await request.formData();
    const file = form.get("file");
    const role = String(form.get("role") || "front");
    if (!(file instanceof File)) throw new AppError("Choose an image.");
    if (file.size <= 0 || file.size > 8 * 1024 * 1024) throw new AppError("Use an image under 8 MB.");
    const bytes = Buffer.from(await file.arrayBuffer());
    const detected = detectImage(bytes);
    if (!detected || detected.mime === "application/pdf") throw new AppError("Upload a PNG, JPG, or WEBP image.");
    const filename = `${randomUUID()}.${detected.ext}`;
    const { urlOrPath } = await saveUploadBytes(bytes, filename, detected.mime);
    try {
      if (role === "back" || role === "photo") {
        await attachContentMetaImage(id, role, urlOrPath);
      } else {
        await attachContentImage(id, urlOrPath, detected.mime);
      }
    } catch (error) {
      throw error;
    }
    return NextResponse.json({ ok: true, filename: urlOrPath });
  } catch (error) {
    return errorResponse(error);
  }
}
