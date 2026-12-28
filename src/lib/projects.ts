import type { ResultSetHeader, RowDataPacket } from 'mysql2';
import { getDbPool } from './db';
import { deleteUploadedFile } from './uploads';
import type { BhkOption, Project, ProjectStatus, ProjectType } from '@/types/project';

interface ProjectRow extends RowDataPacket {
  id: number;
  slug: string;
  name: string;
  type: ProjectType;
  area: string;
  homes: string;
  bhk: string;
  builder: string;
  description: string;
  rera: string | null;
  qr_image: string | null;
  photos: string;
  cover_photo: string | null;
  status: ProjectStatus;
  tag: string;
  sort_order: number;
}

const VALID_BHK = new Set<BhkOption>(['1', '2', '3', 'shop']);

function parseJsonStringArray(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === 'string' && item.trim().length > 0);
  } catch {
    return [];
  }
}

export function normalizeBhkOptions(input: unknown): BhkOption[] {
  if (!Array.isArray(input)) return [];
  const seen = new Set<BhkOption>();
  const ordered: BhkOption[] = ['1', '2', '3', 'shop'];
  for (const val of input) {
    if (typeof val === 'string' && VALID_BHK.has(val as BhkOption)) {
      seen.add(val as BhkOption);
    }
  }
  return ordered.filter((opt) => seen.has(opt));
}

export function formatHomesSummary(bhk: BhkOption[], customHomes?: string): string {
  const trimmed = customHomes?.trim();
  if (trimmed) return trimmed;

  const flats = bhk.filter((b) => b !== 'shop');
  const hasShop = bhk.includes('shop');

  if (flats.length === 0 && hasShop) {
    return 'Spaces for your business';
  }

  let flatPart = '';
  if (flats.length === 1) {
    flatPart = `${flats[0]} BHK homes`;
  } else if (flats.length === 2) {
    flatPart = `${flats[0]} and ${flats[1]} BHK homes`;
  } else if (flats.length === 3) {
    flatPart = `${flats[0]}, ${flats[1]} and ${flats[2]} BHK homes`;
  }

  if (flatPart && hasShop) {
    return `${flatPart}, shops`;
  }
  return flatPart || 'Spaces for your business';
}

function rowToProject(row: ProjectRow): Project {
  const bhk = normalizeBhkOptions(parseJsonStringArray(row.bhk));
  const photos = parseJsonStringArray(row.photos);
  const coverPhoto =
    row.cover_photo && photos.includes(row.cover_photo)
      ? row.cover_photo
      : photos[0] ?? row.cover_photo ?? null;

  return {
    id: Number(row.id),
    slug: row.slug,
    name: row.name,
    type: row.type === 'Commercial' ? 'Commercial' : 'Residential',
    area: row.area,
    homes: row.homes,
    bhk,
    builder: row.builder ?? '',
    description: row.description,
    rera: row.rera || null,
    qrImage: row.qr_image || null,
    photos,
    coverPhoto,
    status: row.status === 'Sold Out' ? 'Sold Out' : 'Available',
    tag: row.tag || (row.type === 'Commercial' ? 'Commercial' : 'Residential'),
    sortOrder: Number(row.sort_order ?? 0),
  };
}

export async function getAllProjects(): Promise<Project[]> {
  const pool = getDbPool();
  const [rows] = await pool.query<ProjectRow[]>(
    'SELECT * FROM projects ORDER BY sort_order ASC, id DESC'
  );
  return rows.map(rowToProject);
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  const pool = getDbPool();
  const [rows] = await pool.execute<ProjectRow[]>(
    'SELECT * FROM projects WHERE slug = ? LIMIT 1',
    [slug]
  );
  if (!rows[0]) return null;
  return rowToProject(rows[0]);
}

export async function getProjectById(id: number): Promise<Project | null> {
  const pool = getDbPool();
  const [rows] = await pool.execute<ProjectRow[]>(
    'SELECT * FROM projects WHERE id = ? LIMIT 1',
    [id]
  );
  if (!rows[0]) return null;
  return rowToProject(rows[0]);
}

const PROJECT_SLUG_MAX_LENGTH = 160;
const PROJECT_NAME_MAX_LENGTH = 200;
const PROJECT_AREA_MAX_LENGTH = 255;
const PROJECT_HOMES_MAX_LENGTH = 255;
const PROJECT_BUILDER_MAX_LENGTH = 200;
const PROJECT_RERA_MAX_LENGTH = 64;
const PROJECT_IMAGE_URL_MAX_LENGTH = 500;
const PROJECT_TAG_MAX_LENGTH = 80;
const PROJECT_TEXT_MAX_BYTES = 65535;

function baseSlugify(name: string): string {
  const clean = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, PROJECT_SLUG_MAX_LENGTH)
    .replace(/-+$/g, '');
  return clean || 'project';
}

async function ensureUniqueSlug(name: string, excludeId?: number): Promise<string> {
  const pool = getDbPool();
  const base = baseSlugify(name);
  let candidate = base;
  let suffix = 2;

  while (true) {
    const [rows] = await pool.execute<RowDataPacket[]>(
      excludeId
        ? 'SELECT id FROM projects WHERE slug = ? AND id <> ? LIMIT 1'
        : 'SELECT id FROM projects WHERE slug = ? LIMIT 1',
      excludeId ? [candidate, excludeId] : [candidate]
    );
    if (rows.length === 0) {
      return candidate;
    }
    const suffixPart = `-${suffix}`;
    const prefix = base
      .slice(0, PROJECT_SLUG_MAX_LENGTH - suffixPart.length)
      .replace(/-+$/g, '') || 'project';
    candidate = `${prefix}${suffixPart}`;
    suffix += 1;
  }
}

export interface ProjectInput {
  name: string;
  type: ProjectType;
  area: string;
  homes?: string;
  bhk: BhkOption[];
  builder?: string;
  description: string;
  rera?: string | null;
  qrImage?: string | null;
  photos: string[];
  coverPhoto?: string | null;
  status: ProjectStatus;
  tag?: string;
}

export function validateProjectPayload(
  body: Record<string, unknown>
): { ok: true; data: ProjectInput } | { ok: false; error: string } {
  const slug = typeof body.slug === 'string' ? body.slug.trim() : '';
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const area = typeof body.area === 'string' ? body.area.trim() : '';
  const description = typeof body.description === 'string' ? body.description.trim() : '';
  const builder = typeof body.builder === 'string' ? body.builder.trim() : '';
  const homes = typeof body.homes === 'string' ? body.homes.trim() : '';
  const rera = typeof body.rera === 'string' ? body.rera.trim() : '';
  const qrImage = typeof body.qrImage === 'string' ? body.qrImage.trim() : '';
  const coverPhoto = typeof body.coverPhoto === 'string' ? body.coverPhoto.trim() : '';
  const tag = typeof body.tag === 'string' ? body.tag.trim() : '';

  if (
    body.type !== undefined &&
    body.type !== null &&
    body.type !== '' &&
    body.type !== 'Residential' &&
    body.type !== 'Commercial'
  ) {
    return { ok: false, error: 'Project type must be Residential or Commercial.' };
  }
  const type: ProjectType = body.type === 'Commercial' ? 'Commercial' : 'Residential';

  if (
    body.status !== undefined &&
    body.status !== null &&
    body.status !== '' &&
    body.status !== 'Available' &&
    body.status !== 'Sold Out'
  ) {
    return { ok: false, error: 'Project status must be Available or Sold Out.' };
  }
  const status: ProjectStatus = body.status === 'Sold Out' ? 'Sold Out' : 'Available';

  const bhk = normalizeBhkOptions(body.bhk);
  const photos = Array.isArray(body.photos)
    ? body.photos
        .filter((p): p is string => typeof p === 'string')
        .map((p) => p.trim())
        .filter((p) => p.length > 0)
    : [];

  if (slug.length > PROJECT_SLUG_MAX_LENGTH) {
    return { ok: false, error: `Project slug must be ${PROJECT_SLUG_MAX_LENGTH} characters or fewer.` };
  }
  if (name.length < 2 || name.length > PROJECT_NAME_MAX_LENGTH) {
    return { ok: false, error: `Project name must be between 2 and ${PROJECT_NAME_MAX_LENGTH} characters.` };
  }
  if (area.length < 2 || area.length > PROJECT_AREA_MAX_LENGTH) {
    return { ok: false, error: `Area / location must be between 2 and ${PROJECT_AREA_MAX_LENGTH} characters.` };
  }
  if (homes.length > PROJECT_HOMES_MAX_LENGTH) {
    return { ok: false, error: `Homes summary must be ${PROJECT_HOMES_MAX_LENGTH} characters or fewer.` };
  }
  if (bhk.length === 0) {
    return { ok: false, error: 'Select at least one BHK option or Shops.' };
  }
  if (Buffer.byteLength(JSON.stringify(bhk), 'utf8') > PROJECT_TEXT_MAX_BYTES) {
    return { ok: false, error: 'BHK configuration exceeds maximum length.' };
  }
  if (builder.length > PROJECT_BUILDER_MAX_LENGTH) {
    return { ok: false, error: `Builder name must be ${PROJECT_BUILDER_MAX_LENGTH} characters or fewer.` };
  }
  if (description.length < 5) {
    return { ok: false, error: 'Description must be at least 5 characters.' };
  }
  if (Buffer.byteLength(description, 'utf8') > PROJECT_TEXT_MAX_BYTES) {
    return { ok: false, error: 'Description exceeds the maximum allowed length.' };
  }
  if (rera.length > PROJECT_RERA_MAX_LENGTH) {
    return { ok: false, error: `RERA number must be ${PROJECT_RERA_MAX_LENGTH} characters or fewer.` };
  }
  if (qrImage.length > PROJECT_IMAGE_URL_MAX_LENGTH) {
    return { ok: false, error: `QR image URL must be ${PROJECT_IMAGE_URL_MAX_LENGTH} characters or fewer.` };
  }
  if (coverPhoto.length > PROJECT_IMAGE_URL_MAX_LENGTH) {
    return { ok: false, error: `Cover photo URL must be ${PROJECT_IMAGE_URL_MAX_LENGTH} characters or fewer.` };
  }
  if (photos.some((p) => p.length > PROJECT_IMAGE_URL_MAX_LENGTH)) {
    return { ok: false, error: `Each photo URL must be ${PROJECT_IMAGE_URL_MAX_LENGTH} characters or fewer.` };
  }
  if (Buffer.byteLength(JSON.stringify(photos), 'utf8') > PROJECT_TEXT_MAX_BYTES) {
    return { ok: false, error: 'Photos list exceeds the maximum allowed length.' };
  }
  if (tag.length > PROJECT_TAG_MAX_LENGTH) {
    return { ok: false, error: `Tag must be ${PROJECT_TAG_MAX_LENGTH} characters or fewer.` };
  }

  return {
    ok: true,
    data: {
      name,
      type,
      area,
      homes,
      bhk,
      builder,
      description,
      rera: rera || null,
      qrImage: qrImage || null,
      photos,
      coverPhoto: coverPhoto || null,
      status,
      tag,
    },
  };
}

export async function createProject(input: ProjectInput): Promise<Project> {
  const pool = getDbPool();
  const slug = await ensureUniqueSlug(input.name);
  const bhk = normalizeBhkOptions(input.bhk);
  const photos = input.photos.filter((p) => typeof p === 'string' && p.trim().length > 0);
  const coverPhoto =
    input.coverPhoto && photos.includes(input.coverPhoto)
      ? input.coverPhoto
      : photos[0] ?? null;

  const [maxRows] = await pool.query<RowDataPacket[]>(
    'SELECT COALESCE(MAX(sort_order), 0) AS maxOrder FROM projects'
  );
  const nextOrder = Number(maxRows[0]?.maxOrder ?? 0) + 1;

  const homes = formatHomesSummary(bhk, input.homes);
  const tag = input.tag?.trim() || (input.type === 'Commercial' ? 'Commercial' : 'Residential');

  const [result] = await pool.execute<ResultSetHeader>(
    `INSERT INTO projects
      (slug, name, type, area, homes, bhk, builder, description, rera, qr_image, photos, cover_photo, status, tag, sort_order)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      slug,
      input.name.trim(),
      input.type,
      input.area.trim(),
      homes,
      JSON.stringify(bhk),
      (input.builder ?? '').trim(),
      input.description.trim(),
      input.rera?.trim() || null,
      input.qrImage?.trim() || null,
      JSON.stringify(photos),
      coverPhoto,
      input.status,
      tag,
      nextOrder,
    ]
  );

  const created = await getProjectById(result.insertId);
  if (!created) {
    throw new Error('Failed to load created project.');
  }
  return created;
}

export async function updateProject(id: number, input: ProjectInput): Promise<Project | null> {
  const existing = await getProjectById(id);
  if (!existing) {
    return null;
  }

  const pool = getDbPool();
  const bhk = normalizeBhkOptions(input.bhk);
  const photos = input.photos.filter((p) => typeof p === 'string' && p.trim().length > 0);
  const coverPhoto =
    input.coverPhoto && photos.includes(input.coverPhoto)
      ? input.coverPhoto
      : photos[0] ?? null;
  const homes = formatHomesSummary(bhk, input.homes);
  const tag = input.tag?.trim() || existing.tag || (input.type === 'Commercial' ? 'Commercial' : 'Residential');
  const nextQr = input.qrImage?.trim() || null;

  await pool.execute(
    `UPDATE projects
     SET name = ?, type = ?, area = ?, homes = ?, bhk = ?, builder = ?, description = ?,
         rera = ?, qr_image = ?, photos = ?, cover_photo = ?, status = ?, tag = ?
     WHERE id = ?`,
    [
      input.name.trim(),
      input.type,
      input.area.trim(),
      homes,
      JSON.stringify(bhk),
      (input.builder ?? '').trim(),
      input.description.trim(),
      input.rera?.trim() || null,
      nextQr,
      JSON.stringify(photos),
      coverPhoto,
      input.status,
      tag,
      id,
    ]
  );

  // Clean up any uploaded files removed during edit
  const keptPhotos = new Set(photos);
  for (const oldPhoto of existing.photos) {
    if (!keptPhotos.has(oldPhoto)) {
      await deleteUploadedFile(oldPhoto);
    }
  }
  if (existing.qrImage && existing.qrImage !== nextQr) {
    await deleteUploadedFile(existing.qrImage);
  }

  return getProjectById(id);
}

export async function updateProjectStatus(id: number, status: ProjectStatus): Promise<Project | null> {
  const pool = getDbPool();
  const [result] = await pool.execute<ResultSetHeader>(
    'UPDATE projects SET status = ? WHERE id = ?',
    [status, id]
  );
  if (result.affectedRows === 0) {
    return null;
  }
  return getProjectById(id);
}

export async function deleteProject(id: number): Promise<boolean> {
  const existing = await getProjectById(id);
  if (!existing) {
    return false;
  }

  const pool = getDbPool();
  await pool.execute('DELETE FROM projects WHERE id = ?', [id]);

  const filesToDelete = new Set<string>([
    ...existing.photos,
    ...(existing.coverPhoto ? [existing.coverPhoto] : []),
    ...(existing.qrImage ? [existing.qrImage] : []),
  ]);

  for (const fileUrl of filesToDelete) {
    await deleteUploadedFile(fileUrl);
  }

  return true;
}
