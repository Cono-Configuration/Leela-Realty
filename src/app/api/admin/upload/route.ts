import { NextResponse } from 'next/server';
import { requireAdminSession } from '@/lib/auth';
import { deleteUploadedFile, saveUploadedImage, type UploadFolder } from '@/lib/uploads';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: 'Invalid multipart upload request.' }, { status: 400 });
  }

  const rawFolder = formData.get('folder');
  const folder: UploadFolder = rawFolder === 'qr' ? 'qr' : 'projects';

  const fileEntries = formData
    .getAll('files')
    .concat(formData.getAll('file'))
    .filter((item): item is File => item instanceof File && item.size > 0);

  if (fileEntries.length === 0) {
    return NextResponse.json({ error: 'Please select at least one image file.' }, { status: 400 });
  }

  if (fileEntries.length > 15) {
    return NextResponse.json(
      { error: 'Please upload at most 15 images at once.' },
      { status: 400 }
    );
  }

  const urls: string[] = [];
  try {
    for (const file of fileEntries) {
      const savedUrl = await saveUploadedImage(file, folder);
      urls.push(savedUrl);
    }
    return NextResponse.json({ urls }, { status: 201 });
  } catch (err) {
    // Clean up any partial files from the same request if a later file failed validation
    for (const url of urls) {
      await deleteUploadedFile(url);
    }
    const message = err instanceof Error ? err.message : 'Image upload failed.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  let body: { url?: string };
  try {
    body = (await request.json()) as { url?: string };
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  if (typeof body.url === 'string') {
    await deleteUploadedFile(body.url);
  }

  return NextResponse.json({ ok: true });
}
