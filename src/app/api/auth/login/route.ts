import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { signJwt } from '@/lib/jwt';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, role } = body;

    // Find user in MySQL DB or create demo user for role
    let user = await prisma.user.findFirst({
      where: {
        OR: [
          { email: email || 'admin@circulariq.io' },
          { role: role || 'SUPER_ADMIN' }
        ]
      }
    });

    if (!user) {
      user = await prisma.user.create({
        data: {
          name: email ? email.split('@')[0] : 'Enterprise User',
          email: email || 'user@circulariq.io',
          role: role || 'SUPER_ADMIN',
        }
      });
    }

    // Sign JWT token containing user ID, email, role
    const token = signJwt({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    // Create Audit log
    await prisma.auditLog.create({
      data: {
        action: 'USER_LOGIN_JWT',
        performedBy: user.email,
        role: user.role,
        details: `User ${user.email} authenticated via Hostinger MySQL JWT Auth`,
      }
    });

    const response = NextResponse.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      token,
    });

    // Set HTTP-only cookie
    response.cookies.set('auth_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 86400, // 24 hours
      path: '/',
    });

    return response;
  } catch (error: any) {
    return NextResponse.json(
      { error: 'Authentication failed', details: error.message },
      { status: 500 }
    );
  }
}
