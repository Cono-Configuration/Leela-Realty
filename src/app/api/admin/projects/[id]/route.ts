import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { requireAdminSession } from '@/lib/auth';
import {
  deleteProject,
  getProjectById,
  normalizeBhkOptions,
  updateProject,
  updateProjectStatus,
} from '@/lib/projects';
import type { ProjectStatus, ProjectType } from '@/types/project';

export const dynamic = 'force-dynamic';

function parseId(raw: string): number | null {
  const num = Number(raw);
  if (!Number.isInteger(num) || num <= 0) return null;
  return num;
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) {
    return NextResponse.json({ error: 'Invalid project id.' }, { status: 400 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  try {
    // Allow quick status-only toggles from the admin list
    const keys = Object.keys(body);
    if (keys.length === 1 && keys[0] === 'status') {
      const nextStatus: ProjectStatus = body.status === 'Sold Out' ? 'Sold Out' : 'Available';
      const updated = await updateProjectStatus(id, nextStatus);
      if (!updated) {
        return NextResponse.json({ error: 'Project not found.' }, { status: 404 });
      }
      revalidatePath('/projects');
      revalidatePath(`/projects/${updated.slug}`);
      return NextResponse.json({ project: updated });
    }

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
      return NextResponse.json(
        { error: 'Project name must be between 2 and 200 characters.' },
        { status: 400 }
      );
    }
    if (area.length < 2 || area.length > 255) {
      return NextResponse.json({ error: 'Area / location is required.' }, { status: 400 });
    }
    if (bhk.length === 0) {
      return NextResponse.json(
        { error: 'Select at least one BHK option or Shops.' },
        { status: 400 }
      );
    }
    if (description.length < 5) {
      return NextResponse.json({ error: 'Description is required.' }, { status: 400 });
    }

    const updated = await updateProject(id, {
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
    });

    if (!updated) {
      return NextResponse.json({ error: 'Project not found.' }, { status: 404 });
    }

    revalidatePath('/projects');
    revalidatePath(`/projects/${updated.slug}`);
    revalidatePath('/sitemap.xml');
    return NextResponse.json({ project: updated });
  } catch (err) {
    console.error('Admin PATCH /projects/[id] failed:', err);
    return NextResponse.json({ error: 'Failed to update project.' }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  const { id: rawId } = await context.params;
  const id = parseId(rawId);
  if (!id) {
    return NextResponse.json({ error: 'Invalid project id.' }, { status: 400 });
  }

  try {
    const existing = await getProjectById(id);
    if (!existing) {
      return NextResponse.json({ error: 'Project not found.' }, { status: 404 });
    }

    await deleteProject(id);
    revalidatePath('/projects');
    revalidatePath(`/projects/${existing.slug}`);
    revalidatePath('/sitemap.xml');
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Admin DELETE /projects/[id] failed:', err);
    return NextResponse.json({ error: 'Failed to delete project.' }, { status: 500 });
  }
}
