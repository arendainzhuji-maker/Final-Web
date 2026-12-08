import fs from "fs";
import path from "path";
import sharp from "sharp";

const pending = new Map<string, Promise<Buffer | null>>();

function variantPath(sourcePath: string, width: number) {
  const base = path.basename(sourcePath).replace(/\.[^.]+$/, "");
  return path.join(process.cwd(), "data", "variants", `${base}-${width}.webp`);
}

/** Drop cached responsive variants when a source upload is replaced. */
export function clearVariantsFor(filename: string | null | undefined) {
  if (!filename) return;
  const base = path.basename(filename).replace(/\.[^.]+$/, "");
  const dir = path.join(process.cwd(), "data", "variants");
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir)) {
    if (entry.startsWith(`${base}-`) && entry.endsWith(".webp")) {
      fs.rmSync(path.join(dir, entry), { force: true });
    }
  }
}

async function createVariant(sourcePath: string, width: number) {
  const dest = variantPath(sourcePath, width);
  if (fs.existsSync(dest) && fs.statSync(dest).size > 0) return fs.readFileSync(dest);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  const temporary = `${dest}.${process.pid}.tmp`;
  try {
    await sharp(sourcePath, { density: 216, limitInputPixels: 60_000_000, animated: false })
      .resize({ width, withoutEnlargement: true, fit: "inside" })
      .webp({ quality: 90, effort: 4, smartSubsample: false, alphaQuality: 100 })
      .toFile(temporary);
    if (fs.existsSync(dest)) fs.rmSync(temporary, { force: true });
    else fs.renameSync(temporary, dest);
    return fs.readFileSync(dest);
  } catch {
    if (fs.existsSync(temporary)) fs.rmSync(temporary, { force: true });
    if (fs.existsSync(dest) && fs.statSync(dest).size > 0) return fs.readFileSync(dest);
    return null;
  }
}

export function readWebpVariant(sourcePath: string, width: number) {
  if (!Number.isInteger(width) || width < 200 || width > 1600) return Promise.resolve(null);
  const key = `${sourcePath}:${width}`;
  const current = pending.get(key);
  if (current) return current;
  const job = createVariant(sourcePath, width).finally(() => pending.delete(key));
  pending.set(key, job);
  return job;
}
