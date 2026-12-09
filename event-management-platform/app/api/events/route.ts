import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { verifyToken } from '@/lib/auth';
import { generateSlug } from '@/lib/utils';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get('token')?.value;
    if (!token) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const payload = verifyToken(token);
    if (!payload) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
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

    // Generate unique slug
    let slug = generateSlug(name);
    let slugExists = await prisma.event.findUnique({ where: { slug } });
    let counter = 1;
    while (slugExists) {
      slug = `${generateSlug(name)}-${counter}`;
      slugExists = await prisma.event.findUnique({ where: { slug } });
      counter++;
    }

    // Handle file uploads
    let bannerPath = null;
    let logoPath = null;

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

    // Create event
    const event = await prisma.event.create({
      data: {
        slug,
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
        organizationId: payload.organizationId,
        pageData: {
          sections: [],
          colors: { primary: '#7c3aed', secondary: '#3b82f6' },
          fonts: { heading: 'Inter', body: 'Inter' },
        },
      },
    });

    return NextResponse.json({ message: 'Event created successfully', event }, { status: 201 });
  } catch (error) {
    console.error('Create event error:', error);
    return NextResponse.json({ error: 'Failed to create event' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('token')?.value;
    if (!token) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const payload = verifyToken(token);
    if (!payload) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const events = await prisma.event.findMany({
      where: { organizationId: payload.organizationId },
      include: {
        _count: {
          select: { registrations: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ events });
  } catch (error) {
    console.error('Get events error:', error);
    return NextResponse.json({ error: 'Failed to fetch events' }, { status: 500 });
  }
}
