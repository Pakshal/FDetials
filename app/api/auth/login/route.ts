import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import { prisma } from '@/lib/prisma';
import { generateSessionToken } from '@/lib/auth';

export async function POST(request: Request) {
  const body = await request.json();
  const login = String(body.login ?? '');
  const password = String(body.password ?? '');

  if (!login || !password) {
    return NextResponse.json({ error: 'Email/mobile and password are required.' }, { status: 400 });
  }

  const user = await prisma.user.findFirst({
    where: {
      OR: [{ email: login }, { phone: login }]
    }
  });

  if (!user || !user.passwordHash) {
    return NextResponse.json({ error: 'Invalid credentials.' }, { status: 401 });
  }

  const matches = await bcrypt.compare(password, user.passwordHash);
  if (!matches) {
    return NextResponse.json({ error: 'Invalid credentials.' }, { status: 401 });
  }

  const token = generateSessionToken({
    id: user.id,
    fullName: user.fullName,
    role: user.role,
    email: user.email,
    phone: user.phone
  });

  const cookieStore = await cookies();
  cookieStore.set('fc_session', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 8
  });

  return NextResponse.json({ success: true, user: { id: user.id, fullName: user.fullName, role: user.role } });
}
