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

function baseSlugify(name: string): string {
  const clean = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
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
    candidate = `${base}-${suffix}`;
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
