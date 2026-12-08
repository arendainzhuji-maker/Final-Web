"use client";

import { useState } from "react";
import {
  IMAGE_STANDARDS,
  type ImageKind,
  proportionWarning,
  readImageDimensions,
} from "@/lib/image-standards";

export function ImageUploadHint({ kind }: { kind: ImageKind }) {
  const standard = IMAGE_STANDARDS[kind];
  return (
    <p className="mt-1 text-xs leading-relaxed text-muted">
      {standard.hint}
    </p>
  );
}

export function useProportionCheck(kind: ImageKind) {
  const [warning, setWarning] = useState<string | null>(null);

  async function checkFile(file: File | null | undefined) {
    if (!file) {
      setWarning(null);
      return null;
    }
    const size = await readImageDimensions(file);
    const message = proportionWarning(size?.width ?? null, size?.height ?? null, kind);
    setWarning(message);
    return message;
  }

  return { warning, checkFile, clearWarning: () => setWarning(null) };
}

export function ProportionWarning({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p className="mt-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-950">
      {message}
    </p>
  );
}
