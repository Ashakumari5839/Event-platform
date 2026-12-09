import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { generateRegistrationId } from '@/lib/utils';
import { sendConfirmationEmail } from '@/lib/email';

export async function POST(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const { ticketCategoryId, formData } = await request.json();

    // Get event
    const event = await prisma.event.findUnique({
      where: { slug: params.slug },
      include: { ticketCategories: true },
    });

    if (!event) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }

    // Check if event is published
    if (!event.isPublished) {
      return NextResponse.json({ error: 'Event is not published' }, { status: 400 });
    }

    // Check if registrations are open
    if (!event.registrationOpen) {
      return NextResponse.json({ error: 'Registrations are closed' }, { status: 400 });
    }

    // Check registration dates
    const now = new Date();
    if (event.registrationStartDate && now < new Date(event.registrationStartDate)) {
      return NextResponse.json({ error: 'Registrations have not started yet' }, { status: 400 });
    }
    if (event.registrationEndDate && now > new Date(event.registrationEndDate)) {
      return NextResponse.json({ error: 'Registration period has ended' }, { status: 400 });
    }

    // Get ticket category
    const category = await prisma.ticketCategory.findUnique({
      where: { id: ticketCategoryId },
    });

    if (!category || category.eventId !== event.id) {
      return NextResponse.json({ error: 'Invalid ticket category' }, { status: 400 });
    }

    // Check availability
    if (category.remaining <= 0) {
      return NextResponse.json({ error: 'No seats available in this category' }, { status: 400 });
    }

    // Generate registration ID
    const registrationId = generateRegistrationId();

    // Extract common fields
    const name = formData['Full Name'] || formData['Name'] || formData['full name'] || formData['name'] || null;
    const email = formData['Email'] || formData['email'] || null;
    const phone = formData['Phone'] || formData['phone'] || formData['Phone Number'] || null;

    // Create registration and update ticket category in a transaction
    const registration = await prisma.$transaction(async (tx) => {
      // Update ticket category
      await tx.ticketCategory.update({
        where: { id: ticketCategoryId },
        data: { remaining: { decrement: 1 } },
      });

      // Create registration
      return tx.registration.create({
        data: {
          registrationId,
          eventId: event.id,
          ticketCategoryId,
          formData,
          name,
          email,
          phone,
        },
      });
    });

    // Send confirmation email
    if (email) {
      try {
        await sendConfirmationEmail(email, event.name, registrationId, {
          date: event.date,
          startTime: event.startTime,
          endTime: event.endTime,
          venue: event.venue,
          eventType: event.eventType,
          organizerEmail: event.organizerEmail,
        });
      } catch (emailError) {
        console.error('Error sending confirmation email:', emailError);
        // Continue even if email fails
      }
    }

    return NextResponse.json({
      message: 'Registration successful',
      registration: {
        id: registration.id,
        registrationId: registration.registrationId,
      },
    }, { status: 201 });
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json({ error: 'Failed to register' }, { status: 500 });
  }
}
