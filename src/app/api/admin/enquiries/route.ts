import { NextResponse } from 'next/server';
import { requireAdminSession } from '@/lib/auth';
import { getAllEnquiries } from '@/lib/enquiries';

export const dynamic = 'force-dynamic';

export async function GET() {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  try {
    const enquiries = await getAllEnquiries();
    return NextResponse.json({ enquiries });
  } catch (err) {
    console.error('Admin GET /enquiries failed:', err);
    return NextResponse.json(
      { error: 'Failed to load enquiries from database.' },
      { status: 500 }
    );
  }
}
