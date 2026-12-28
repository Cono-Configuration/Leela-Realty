import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB per image
const ALLOWED_SHARP_FORMATS = new Set(['jpeg', 'png', 'webp', 'avif', 'gif', 'tiff']);
const VALID_FOLDERS = new Set(['projects', 'qr']);
const SAFE_FILENAME_RE = /^[a-zA-Z0-9_-]+\.webp$/;
const UPLOAD_URL_RE = /^\/api\/uploads\/(projects|qr)\/([a-zA-Z0-9_-]+\.webp)$/;

export type UploadFolder = 'projects' | 'qr';

export function getUploadRoot(): string {
  const configured = process.env.UPLOAD_DIR?.trim() || '../leela-uploads';
  return path.resolve(/*turbopackIgnore: true*/ process.cwd(), configured);
}

export async function saveUploadedImage(file: File, folder: UploadFolder): Promise<string> {
  if (!VALID_FOLDERS.has(folder)) {
    throw new Error('Invalid upload folder.');
  }

  if (!file || file.size === 0) {
    throw new Error('No image file provided.');
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error('Image exceeds the 10 MB file size limit.');
  }

  const inputBuffer = Buffer.from(await file.arrayBuffer());

  let format: string | undefined;
  try {
    const metadata = await sharp(inputBuffer).metadata();
    format = metadata.format;
  } catch {
    throw new Error('Uploaded file is not a valid image.');
  }

  if (!format || !ALLOWED_SHARP_FORMATS.has(format)) {
    throw new Error('Only JPEG, PNG, WebP, AVIF, GIF, or TIFF images are allowed.');
  }

  const maxWidth = folder === 'qr' ? 800 : 1920;
  const quality = folder === 'qr' ? 90 : 82;

  const processed = await sharp(inputBuffer)
    .rotate()
    .resize({ width: maxWidth, withoutEnlargement: true })
    .webp({ quality })
    .toBuffer();

  const uploadRoot = getUploadRoot();
  const targetDir = path.join(/*turbopackIgnore: true*/ uploadRoot, folder);
  await fs.mkdir(targetDir, { recursive: true });

  const filename = `${crypto.randomUUID()}.webp`;
  const targetPath = path.join(/*turbopackIgnore: true*/ targetDir, filename);

  await fs.writeFile(targetPath, processed);
  return `/api/uploads/${folder}/${filename}`;
}

export function resolveSafeUploadPath(segments: string[]): string | null {
  if (segments.length !== 2) {
    return null;
  }

  const [folder, filename] = segments;
  if (!VALID_FOLDERS.has(folder) || !SAFE_FILENAME_RE.test(filename)) {
    return null;
  }

  const uploadRoot = getUploadRoot();
  const resolved = path.resolve(/*turbopackIgnore: true*/ uploadRoot, folder, filename);
  const expectedPrefix = uploadRoot.endsWith(path.sep) ? uploadRoot : `${uploadRoot}${path.sep}`;

  if (!resolved.startsWith(expectedPrefix)) {
    return null;
  }

  return resolved;
}

export async function deleteUploadedFile(url: string | null | undefined): Promise<void> {
  if (!url) return;
  const match = UPLOAD_URL_RE.exec(url.trim());
  if (!match) return;

  const safePath = resolveSafeUploadPath([match[1], match[2]]);
  if (!safePath) return;

  try {
    await fs.unlink(safePath);
  } catch (err) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code !== 'ENOENT') {
      console.warn(`Failed to delete uploaded file "${safePath}":`, err);
    }
  }
}
