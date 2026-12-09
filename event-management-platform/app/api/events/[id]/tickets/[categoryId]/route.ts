import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { verifyToken } from '@/lib/auth';

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string; categoryId: string } }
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

    const { name, description, quantity } = await request.json();

    const category = await prisma.ticketCategory.findUnique({
      where: { id: params.categoryId },
      include: { event: true },
    });

    if (!category || category.event.organizationId !== payload.organizationId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const diff = quantity - category.quantity;
    const updatedCategory = await prisma.ticketCategory.update({
      where: { id: params.categoryId },
      data: {
        name,
        description,
        quantity,
        remaining: category.remaining + diff,
      },
    });

    return NextResponse.json({ message: 'Category updated', category: updatedCategory });
  } catch (error) {
    console.error('Update ticket category error:', error);
    return NextResponse.json({ error: 'Failed to update category' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string; categoryId: string } }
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

    const category = await prisma.ticketCategory.findUnique({
      where: { id: params.categoryId },
      include: { event: true },
    });

    if (!category || category.event.organizationId !== payload.organizationId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    await prisma.ticketCategory.delete({
      where: { id: params.categoryId },
    });

    return NextResponse.json({ message: 'Category deleted' });
  } catch (error) {
    console.error('Delete ticket category error:', error);
    return NextResponse.json({ error: 'Failed to delete category' }, { status: 500 });
  }
}
