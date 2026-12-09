import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { verifyToken } from '@/lib/auth';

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

    const organizationId = payload.organizationId;

    // Get total events
    const totalEvents = await prisma.event.count({
      where: { organizationId },
    });

    // Get active events (published and future)
    const activeEvents = await prisma.event.count({
      where: {
        organizationId,
        isPublished: true,
        startDate: { gte: new Date() },
      },
    });

    // Get total registrations
    const totalRegistrations = await prisma.registration.count({
      where: {
        event: { organizationId },
      },
    });

    // Get upcoming events
    const upcomingEvents = await prisma.event.findMany({
      where: {
        organizationId,
        startDate: { gte: new Date() },
      },
      include: {
        _count: {
          select: { registrations: true },
        },
      },
      orderBy: { startDate: 'asc' },
      take: 5,
    });

    // Get past events
    const pastEvents = await prisma.event.findMany({
      where: {
        organizationId,
        startDate: { lt: new Date() },
      },
      include: {
        _count: {
          select: { registrations: true },
        },
      },
      orderBy: { startDate: 'desc' },
      take: 5,
    });

    // Get recent registrations
    const recentRegistrations = await prisma.registration.findMany({
      where: {
        event: { organizationId },
      },
      include: {
        event: {
          select: { name: true },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });

    return NextResponse.json({
      totalEvents,
      activeEvents,
      totalRegistrations,
      upcomingEvents,
      pastEvents,
      recentRegistrations,
    });
  } catch (error) {
    console.error('Stats error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch stats' },
      { status: 500 }
    );
  }
}
