import { NextResponse } from 'next/server';
import { requireAdminSession } from '@/lib/auth';
import { deleteEnquiry, updateEnquiryStatus } from '@/lib/enquiries';
import type { EnquiryStatus } from '@/types/project';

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
    return NextResponse.json({ error: 'Invalid enquiry id.' }, { status: 400 });
  }

  let body: { status?: string };
  try {
    body = (await request.json()) as { status?: string };
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const nextStatus: EnquiryStatus | null =
    body.status === 'New' || body.status === 'Contacted' ? body.status : null;
  if (!nextStatus) {
    return NextResponse.json({ error: 'Invalid enquiry status.' }, { status: 400 });
  }

  try {
    const enquiry = await updateEnquiryStatus(id, nextStatus);
    if (!enquiry) {
      return NextResponse.json({ error: 'Enquiry not found.' }, { status: 404 });
    }
    return NextResponse.json({ enquiry });
  } catch (err) {
    console.error('Admin PATCH /enquiries/[id] failed:', err);
    return NextResponse.json({ error: 'Failed to update enquiry.' }, { status: 500 });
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
    return NextResponse.json({ error: 'Invalid enquiry id.' }, { status: 400 });
  }

  try {
    const deleted = await deleteEnquiry(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Enquiry not found.' }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Admin DELETE /enquiries/[id] failed:', err);
    return NextResponse.json({ error: 'Failed to delete enquiry.' }, { status: 500 });
  }
}
