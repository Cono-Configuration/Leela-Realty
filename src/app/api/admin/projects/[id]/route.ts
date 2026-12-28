import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { requireAdminSession } from '@/lib/auth';
import {
  deleteProject,
  getProjectById,
  updateProject,
  updateProjectStatus,
  validateProjectPayload,
} from '@/lib/projects';
import type { ProjectStatus } from '@/types/project';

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
      if (body.status !== 'Available' && body.status !== 'Sold Out') {
        return NextResponse.json({ error: 'Project status must be Available or Sold Out.' }, { status: 400 });
      }
      const nextStatus: ProjectStatus = body.status;
      const updated = await updateProjectStatus(id, nextStatus);
      if (!updated) {
        return NextResponse.json({ error: 'Project not found.' }, { status: 404 });
      }
      revalidatePath('/projects');
      revalidatePath(`/projects/${updated.slug}`);
      return NextResponse.json({ project: updated });
    }

    const parsed = validateProjectPayload(body);
    if (!parsed.ok) {
      return NextResponse.json({ error: parsed.error }, { status: 400 });
    }

    const updated = await updateProject(id, parsed.data);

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
