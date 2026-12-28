import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { requireAdminSession } from '@/lib/auth';
import {
  createProject,
  getAllProjects,
  normalizeBhkOptions,
  type ProjectInput,
} from '@/lib/projects';
import type { ProjectStatus, ProjectType } from '@/types/project';

export const dynamic = 'force-dynamic';

function validateProjectPayload(body: Record<string, unknown>): {
  ok: true;
  data: ProjectInput;
} | {
  ok: false;
  error: string;
} {
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const area = typeof body.area === 'string' ? body.area.trim() : '';
  const description = typeof body.description === 'string' ? body.description.trim() : '';
  const builder = typeof body.builder === 'string' ? body.builder.trim() : '';
  const homes = typeof body.homes === 'string' ? body.homes.trim() : '';
  const rera = typeof body.rera === 'string' ? body.rera.trim() : '';
  const qrImage = typeof body.qrImage === 'string' ? body.qrImage.trim() : '';
  const coverPhoto = typeof body.coverPhoto === 'string' ? body.coverPhoto.trim() : '';
  const tag = typeof body.tag === 'string' ? body.tag.trim() : '';
  const type: ProjectType = body.type === 'Commercial' ? 'Commercial' : 'Residential';
  const status: ProjectStatus = body.status === 'Sold Out' ? 'Sold Out' : 'Available';
  const bhk = normalizeBhkOptions(body.bhk);
  const photos = Array.isArray(body.photos)
    ? body.photos.filter((p): p is string => typeof p === 'string' && p.trim().length > 0)
    : [];

  if (name.length < 2 || name.length > 200) {
    return { ok: false, error: 'Project name must be between 2 and 200 characters.' };
  }
  if (area.length < 2 || area.length > 255) {
    return { ok: false, error: 'Area / location is required.' };
  }
  if (bhk.length === 0) {
    return { ok: false, error: 'Select at least one BHK option or Shops.' };
  }
  if (description.length < 5) {
    return { ok: false, error: 'Description is required.' };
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

export async function GET() {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  try {
    const projects = await getAllProjects();
    return NextResponse.json({ projects });
  } catch (err) {
    console.error('Admin GET /projects failed:', err);
    return NextResponse.json({ error: 'Failed to load projects from database.' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const parsed = validateProjectPayload(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  try {
    const project = await createProject(parsed.data);
    revalidatePath('/projects');
    revalidatePath(`/projects/${project.slug}`);
    revalidatePath('/sitemap.xml');
    return NextResponse.json({ project }, { status: 201 });
  } catch (err) {
    console.error('Admin POST /projects failed:', err);
    return NextResponse.json({ error: 'Failed to save project.' }, { status: 500 });
  }
}
