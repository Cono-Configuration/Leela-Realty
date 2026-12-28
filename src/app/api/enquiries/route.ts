import { NextResponse } from 'next/server';
import { getClientIp } from '@/lib/auth';
import { checkEnquiryRateLimit, createEnquiry } from '@/lib/enquiries';
import { sendEnquiryNotification } from '@/lib/email';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const ip = getClientIp(request);
  if (!checkEnquiryRateLimit(ip)) {
    return NextResponse.json(
      { error: 'Too many enquiries submitted. Please wait a few minutes and try again.' },
      { status: 429 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'Invalid request payload.' }, { status: 400 });
  }

  // Honeypot anti-spam trap (hidden field should remain empty)
  if (typeof body.website === 'string' && body.website.trim().length > 0) {
    return NextResponse.json({ error: 'Unable to submit enquiry.' }, { status: 400 });
  }

  if (
    typeof body.startedAt !== 'number' ||
    !Number.isFinite(body.startedAt) ||
    body.startedAt <= 0 ||
    Date.now() - body.startedAt < 600
  ) {
    return NextResponse.json({ error: 'Please take a moment before submitting.' }, { status: 400 });
  }

  const rawName = typeof body.name === 'string' ? body.name.trim() : '';
  const rawPhone = typeof body.phone === 'string' ? body.phone.trim() : '';
  const rawProject = typeof body.projectName === 'string' ? body.projectName.trim() : '';

  if (rawName.length < 2 || rawName.length > 120) {
    return NextResponse.json(
      { error: 'Please enter a valid name (at least 2 characters).' },
      { status: 400 }
    );
  }

  const phoneDigits = rawPhone.replace(/\D/g, '');
  if (!/^[\d\s+\-().]{7,25}$/.test(rawPhone) || phoneDigits.length < 7 || phoneDigits.length > 15) {
    return NextResponse.json(
      { error: 'Please enter a valid phone number.' },
      { status: 400 }
    );
  }

  if (rawProject.length > 200) {
    return NextResponse.json({ error: 'Invalid project name.' }, { status: 400 });
  }

  try {
    const enquiry = await createEnquiry({
      name: rawName,
      phone: rawPhone,
      projectName: rawProject || null,
    });

    const emailResult = await sendEnquiryNotification({
      name: enquiry.name,
      phone: enquiry.phone,
      projectName: enquiry.projectName,
      createdAt: enquiry.createdAt,
    });

    return NextResponse.json(
      {
        ok: true,
        emailSent: emailResult.sent,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('Failed to save enquiry:', err);
    return NextResponse.json(
      { error: 'Could not save your enquiry right now. Please try again shortly.' },
      { status: 500 }
    );
  }
}
