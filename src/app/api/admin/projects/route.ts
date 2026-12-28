import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { requireAdminSession } from '@/lib/auth';
import {
  createProject,
  getAllProjects,
  validateProjectPayload,
} from '@/lib/projects';

export const dynamic = 'force-dynamic';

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
