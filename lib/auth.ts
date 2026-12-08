import { cookies } from 'next/headers';
import { createHmac, timingSafeEqual } from 'node:crypto';

export type UserRole = 'SUPER_ADMIN' | 'AREA_ADMIN' | 'FAMILY_HEAD';

export type SessionUser = {
  id: number;
  fullName: string;
  role: string;
  email?: string | null;
  phone?: string | null;
};

const secret = 'family-connect-demo-secret';

function signPayload(payload: string) {
  return createHmac('sha256', secret).update(payload).digest('base64url');
}

export function generateSessionToken(user: SessionUser) {
  const payload = JSON.stringify({
    id: user.id,
    fullName: user.fullName,
    role: user.role,
    email: user.email ?? null,
    phone: user.phone ?? null,
    exp: Date.now() + 1000 * 60 * 60 * 8
  });

  const payloadSegment = Buffer.from(payload, 'utf8').toString('base64url');
  const signed = signPayload(payloadSegment);
  return `${payloadSegment}.${signed}`;
}

export function verifySessionToken(token: string | undefined): SessionUser | null {
  if (!token) return null;

  try {
    const [payloadSegment, signature] = token.split('.');
    if (!payloadSegment || !signature) return null;

    const expected = signPayload(payloadSegment);
    const a = Buffer.from(signature, 'base64url');
    const b = Buffer.from(expected, 'base64url');

    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;

    const payload = JSON.parse(Buffer.from(payloadSegment, 'base64url').toString('utf8')) as {
      id: number;
      fullName: string;
      role: string;
      email?: string | null;
      phone?: string | null;
      exp: number;
    };

    if (payload.exp < Date.now()) return null;

    return {
      id: payload.id,
      fullName: payload.fullName,
      role: payload.role,
      email: payload.email,
      phone: payload.phone
    };
  } catch {
    return null;
  }
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  const cookieStore = cookies();
  const token = cookieStore.get('fc_session')?.value;
  return verifySessionToken(token);
}

export async function requireAuth() {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error('Unauthorized');
  }
  return user;
}

export function canAccessArea(user: SessionUser, _areaId: number) {
  if (user.role === 'SUPER_ADMIN') return true;
  return user.role === 'AREA_ADMIN';
}
