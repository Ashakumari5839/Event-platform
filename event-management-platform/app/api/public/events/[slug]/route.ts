import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const event = await prisma.event.findUnique({
      where: { slug: params.slug },
      include: {
        organization: {
          select: {
            name: true,
            logo: true,
          },
        },
        formFields: {
          orderBy: { order: 'asc' },
        },
        ticketCategories: {
          where: { remaining: { gt: 0 } },
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!event) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }

    // Include all ticket categories (even sold out) for display
    const allCategories = await prisma.ticketCategory.findMany({
      where: { eventId: event.id },
      orderBy: { createdAt: 'asc' },
    });

    return NextResponse.json({
      event,
      formFields: event.formFields,
      ticketCategories: allCategories,
    });
  } catch (error) {
    console.error('Get public event error:', error);
    return NextResponse.json({ error: 'Failed to fetch event' }, { status: 500 });
  }
}
