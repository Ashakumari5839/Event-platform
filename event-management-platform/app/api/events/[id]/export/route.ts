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
      include: { formFields: { orderBy: { order: 'asc' } } },
    });

    if (!event || event.organizationId !== payload.organizationId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const registrations = await prisma.registration.findMany({
      where: { eventId: params.id },
      include: { ticketCategory: true },
      orderBy: { createdAt: 'desc' },
    });

    // Build CSV
    const headers = ['Registration ID', 'Registration Date', 'Ticket Category'];
    
    // Add form field headers
    event.formFields.forEach((field: { label: string }) => {
      headers.push(field.label);
    });

    const rows = [headers.join(',')];

    registrations.forEach((reg: any) => {
      const row = [
        reg.registrationId,
        new Date(reg.createdAt).toLocaleString(),
        reg.ticketCategory.name,
      ];

      // Add form data
      const formData = reg.formData as any;
      event.formFields.forEach((field: { label: string }) => {
        const value = formData[field.label] || '';
        // Escape commas and quotes
        const escaped = typeof value === 'string' 
          ? `"${value.replace(/"/g, '""')}"` 
          : value;
        row.push(escaped);
      });

      rows.push(row.join(','));
    });

    const csv = rows.join('\n');

    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="${event.slug}-registrations.csv"`,
      },
    });
  } catch (error) {
    console.error('Export error:', error);
    return NextResponse.json({ error: 'Failed to export' }, { status: 500 });
  }
}
