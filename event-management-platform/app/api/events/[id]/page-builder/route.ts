import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { verifyToken } from '@/lib/auth';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const token = request.cookies.get('token')?.value;
    if (!token) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const payload = verifyToken(token);
    if (!payload) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const event = await prisma.event.findUnique({
      where: { id: params.id },
    });

    if (!event || event.organizationId !== payload.organizationId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const formData = await request.formData();
    const pageDataStr = formData.get('pageData') as string;
    const pageData = JSON.parse(pageDataStr);
    const bannerFile = formData.get('customBanner') as File | null;

    let customBannerPath = null;
    if (bannerFile) {
      const bytes = await bannerFile.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const uploadsDir = join(process.cwd(), 'public', 'uploads', 'events');
      await mkdir(uploadsDir, { recursive: true });
      const filename = `${Date.now()}-${bannerFile.name}`;
      await writeFile(join(uploadsDir, filename), buffer);
      customBannerPath = `/uploads/events/${filename}`;
      pageData.customBanner = customBannerPath;
    }

    const updatedEvent = await prisma.event.update({
      where: { id: params.id },
      data: { pageData },
    });

    return NextResponse.json({ message: 'Page saved successfully', event: updatedEvent });
  } catch (error) {
    console.error('Save page error:', error);
    return NextResponse.json({ error: 'Failed to save page' }, { status: 500 });
  }
}
