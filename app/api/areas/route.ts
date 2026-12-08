import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';

const createAreaSchema = z.object({
  areaName: z.string().min(2),
  city: z.string().min(2),
  state: z.string().min(2),
  pinCode: z.string().optional()
});

export async function GET() {
  try {
    await requireAuth();
    const areas = await prisma.area.findMany({
      orderBy: { areaName: 'asc' }
    });
    return NextResponse.json({ areas });
  } catch {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
}

export async function POST(request: Request) {
  try {
    await requireAuth();
    const payload = createAreaSchema.parse(await request.json());
    const area = await prisma.area.create({ data: payload });
    return NextResponse.json({ area }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error?.message ?? 'Invalid request' }, { status: 400 });
  }
}
