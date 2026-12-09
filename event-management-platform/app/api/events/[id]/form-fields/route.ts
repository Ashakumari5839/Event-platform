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

    const fields = await prisma.formField.findMany({
      where: { eventId: params.id },
      orderBy: { order: 'asc' },
    });

    return NextResponse.json({ fields });
  } catch (error) {
    console.error('Get form fields error:', error);
    return NextResponse.json({ error: 'Failed to fetch form fields' }, { status: 500 });
  }
}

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

    const { fields } = await request.json();

    // Delete existing fields
    await prisma.formField.deleteMany({
      where: { eventId: params.id },
    });

    // Create new fields
    const createdFields = await Promise.all(
      fields.map((field: any, index: number) =>
        prisma.formField.create({
          data: {
            eventId: params.id,
            label: field.label,
            fieldType: field.fieldType,
            isRequired: field.isRequired,
            options: field.options || [],
            order: index,
          },
        })
      )
    );

    return NextResponse.json({ message: 'Form saved successfully', fields: createdFields });
  } catch (error) {
    console.error('Save form fields error:', error);
    return NextResponse.json({ error: 'Failed to save form fields' }, { status: 500 });
  }
}
