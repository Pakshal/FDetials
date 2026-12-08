import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';

export async function GET(request: Request) {
  try {
    await requireAuth();
    const { searchParams } = new URL(request.url);
    const profession = searchParams.get('profession') || '';

    const results = await prisma.person.findMany({
      where: profession ? {
        OR: [
          { occupationStatus: { contains: profession } },
          { professions: { some: { profession: { professionName: { contains: profession } } } } }
        ]
      } : undefined,
      include: {
        family: { include: { area: true } },
        professions: { include: { profession: true } }
      },
      take: 20
    });

    return NextResponse.json({
      results: results.map((person: any) => ({
        id: person.id,
        personName: person.fullName,
        profession: person.professions[0]?.profession.professionName || person.occupationStatus || 'N/A',
        area: person.family.area.areaName,
        familyCode: person.family.familyCode
      }))
    });
  } catch {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
}
