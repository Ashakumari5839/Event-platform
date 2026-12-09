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
    
    const name = formData.get('name') as string;
    const description = formData.get('description') as string;
    const category = formData.get('category') as string;
    const date = formData.get('date') as string;
    const startTime = formData.get('startTime') as string;
    const endTime = formData.get('endTime') as string;
    const venue = formData.get('venue') as string;
    const eventType = formData.get('eventType') as string;
    const organizerName = formData.get('organizerName') as string;
    const organizerEmail = formData.get('organizerEmail') as string;
    const organizerPhone = formData.get('organizerPhone') as string;
    const bannerFile = formData.get('banner') as File | null;
    const logoFile = formData.get('logo') as File | null;

    // Handle file uploads
    let bannerPath = event.banner;
    let logoPath = event.logo;

    if (bannerFile) {
      const bytes = await bannerFile.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const uploadsDir = join(process.cwd(), 'public', 'uploads', 'events');
      await mkdir(uploadsDir, { recursive: true });
      const filename = `${Date.now()}-${bannerFile.name}`;
      await writeFile(join(uploadsDir, filename), buffer);
      bannerPath = `/uploads/events/${filename}`;
    }

    if (logoFile) {
      const bytes = await logoFile.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const uploadsDir = join(process.cwd(), 'public', 'uploads', 'events');
      await mkdir(uploadsDir, { recursive: true });
      const filename = `${Date.now()}-${logoFile.name}`;
      await writeFile(join(uploadsDir, filename), buffer);
      logoPath = `/uploads/events/${filename}`;
    }

    // Update event
    const updatedEvent = await prisma.event.update({
      where: { id: params.id },
      data: {
        name,
        description,
        category,
        date: new Date(date),
        startTime,
        endTime,
        venue,
        eventType,
        organizerName,
        organizerEmail,
        organizerPhone,
        banner: bannerPath,
        logo: logoPath,
      },
    });

    return NextResponse.json({ message: 'Event updated successfully', event: updatedEvent });
  } catch (error) {
    console.error('Update event error:', error);
    return NextResponse.json({ error: 'Failed to update event' }, { status: 500 });
  }
}
