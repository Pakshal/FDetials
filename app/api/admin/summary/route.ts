import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await requireAuth();

    const [families, persons, heads, areas, pending] = await Promise.all([
      prisma.family.count({ where: { archived: false } }),
      prisma.person.count(),
      prisma.family.count({ where: { archived: false, headPersonId: { not: null } } }),
      prisma.area.count(),
      prisma.family.count({ where: { registrationStatus: 'PENDING' } })
    ]);

    const professionBreakdown = await prisma.profession.findMany({
      select: { professionName: true, _count: { select: { personLinks: true } } }
    });

    const thisMonth = await prisma.family.count({
      where: {
        createdAt: {
          gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1)
        }
      }
    });

    const areaBreakdown = await prisma.area.findMany({
      select: {
        areaName: true,
        _count: { select: { families: true } }
      }
    });

    return NextResponse.json({
      metrics: {
        totalFamilies: families,
        totalIndividuals: persons,
        totalFamilyHeads: heads,
        totalAreas: areas,
        totalWorkingProfessionals: professionBreakdown.reduce((total: number, item: { _count: { personLinks: number } }) => total + item._count.personLinks, 0),
        newFamiliesThisMonth: thisMonth,
        pendingRegistrations: pending
      },
      professionBreakdown: professionBreakdown
        .filter((entry: { _count: { personLinks: number } }) => entry._count.personLinks > 0)
        .map((entry: { professionName: string; _count: { personLinks: number } }) => ({ name: entry.professionName, count: entry._count.personLinks })),
      areaBreakdown: areaBreakdown.map((entry: { areaName: string; _count: { families: number } }) => ({ areaName: entry.areaName, families: entry._count.families }))
    });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    console.error('Failed to load dashboard summary:', error);
    return NextResponse.json({ error: 'Unable to load dashboard data.' }, { status: 500 });
  }
}
