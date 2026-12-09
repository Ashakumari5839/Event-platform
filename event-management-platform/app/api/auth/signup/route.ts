import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { hashPassword, generateToken } from '@/lib/auth';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    
    const name = formData.get('name') as string;
    const email = formData.get('email') as string;
    const phone = formData.get('phone') as string;
    const password = formData.get('password') as string;
    const description = formData.get('description') as string;
    const logoFile = formData.get('logo') as File | null;

    // Check if organization already exists
    const existing = await prisma.organization.findUnique({
      where: { email },
    });

    if (existing) {
      return NextResponse.json(
        { error: 'Organization with this email already exists' },
        { status: 400 }
      );
    }

    // Handle logo upload
    let logoPath = null;
    if (logoFile) {
      const bytes = await logoFile.arrayBuffer();
      const buffer = Buffer.from(bytes);
      
      const uploadsDir = join(process.cwd(), 'public', 'uploads', 'logos');
      await mkdir(uploadsDir, { recursive: true });
      
      const filename = `${Date.now()}-${logoFile.name}`;
      const filepath = join(uploadsDir, filename);
      await writeFile(filepath, buffer);
      
      logoPath = `/uploads/logos/${filename}`;
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Create organization
    const organization = await prisma.organization.create({
      data: {
        name,
        email,
        phone,
        password: hashedPassword,
        logo: logoPath,
        description: description || null,
      },
    });

    // Generate JWT token
    const token = generateToken({
      organizationId: organization.id,
      email: organization.email,
    });

    // Set cookie
    const response = NextResponse.json(
      {
        message: 'Organization created successfully',
        organization: {
          id: organization.id,
          name: organization.name,
          email: organization.email,
        },
      },
      { status: 201 }
    );

    response.cookies.set('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return response;
  } catch (error) {
    console.error('Signup error:', error);
    return NextResponse.json(
      { error: 'Failed to create organization' },
      { status: 500 }
    );
  }
}
