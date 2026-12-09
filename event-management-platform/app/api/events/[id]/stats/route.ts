import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { verifyToken } from '@/lib/auth';

export async function GET(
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

    const totalRegistrations = await prisma.registration.count({
      where: { eventId: params.id },
    });

    const categories = await prisma.ticketCategory.findMany({
      where: { eventId: params.id },
      include: {
        _count: {
          select: { registrations: true },
        },
      },
    });

    const totalCapacity = categories.reduce((sum: number, cat: any) => sum + cat.quantity, 0);
    const remainingSeats = categories.reduce((sum: number, cat: any) => sum + cat.remaining, 0);

    const categoryStats = categories.map((cat: any) => ({
      name: cat.name,
      total: cat.quantity,
      registered: cat._count.registrations,
      remaining: cat.remaining,
    }));

    return NextResponse.json({
      totalRegistrations,
      totalCapacity,
      remainingSeats,
      categoryStats,
    });
  } catch (error) {
    console.error('Get stats error:', error);
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 });
  }
}
