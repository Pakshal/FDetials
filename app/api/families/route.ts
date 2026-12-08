import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';

const memberSchema = z.object({
  fullName: z.string().min(2),
  relationshipToHead: z.string().min(1),
  gender: z.string().optional().or(z.literal('')),
  phone: z.string().optional().or(z.literal('')),
  email: z.string().optional().or(z.literal('')),
  occupationStatus: z.string().optional().or(z.literal('')),
  companyName: z.string().optional().or(z.literal('')),
  sameResidentialAddress: z.boolean().optional().default(true)
});

const familySchema = z.object({
  familyName: z.string().min(2),
  areaId: z.coerce.number(),
  head: z.object({
    fullName: z.string().min(2),
    phone: z.string().min(5),
    email: z.string().optional().or(z.literal('')),
    gender: z.string().optional().or(z.literal('')),
    occupationStatus: z.string().optional().or(z.literal('')),
    companyName: z.string().optional().or(z.literal('')),
    residence: z.string().min(2)
  }),
  members: z.array(memberSchema).default([])
});

export async function GET() {
  try {
    const user = await requireAuth();
    const families = await prisma.family.findMany({
      where: { archived: false },
      select: {
        id: true,
        familyCode: true,
        familyName: true,
        areaId: true,
        area: true,
        headPerson: { select: { fullName: true } },
        _count: { select: { persons: true } }
      },
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json({ families, canViewDetails: user.role === 'SUPER_ADMIN' });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('Failed to load families:', error);
    return NextResponse.json({ error: 'Unable to load families.' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireAuth();
    const payload = familySchema.parse(await request.json());

    const area = await prisma.area.findUnique({ where: { id: payload.areaId } });
    if (!area) {
      return NextResponse.json({ error: 'Area not found.' }, { status: 404 });
    }

    const familyCount = await prisma.family.count();
    const familyCode = `FAM-${String(familyCount + 1).padStart(6, '0')}`;

    const family = await prisma.family.create({
      data: {
        familyCode,
        familyName: payload.familyName,
        areaId: payload.areaId,
        address: payload.head.residence,
        registrationStatus: 'APPROVED',
        createdById: user.id
      }
    });

    const headPerson = await prisma.person.create({
      data: {
        fullName: payload.head.fullName,
        relationshipToHead: 'Head',
        phone: payload.head.phone,
        email: payload.head.email || null,
        gender: payload.head.gender || null,
        occupationStatus: payload.head.occupationStatus || null,
        companyName: payload.head.companyName || null,
        sameResidentialAddress: true,
        family: { connect: { id: family.id } },
        privacy: {
          create: {
            directoryOptIn: false,
            contactVisibility: false
          }
        }
      }
    });

    await prisma.family.update({
      where: { id: family.id },
      data: { headPersonId: headPerson.id }
    });

    const members = [] as Array<{ id: number; fullName: string; relationshipToHead: string }>;
    for (const member of payload.members) {
      const person = await prisma.person.create({
        data: {
          fullName: member.fullName,
          relationshipToHead: member.relationshipToHead,
          gender: member.gender || null,
          phone: member.phone || null,
          email: member.email || null,
          occupationStatus: member.occupationStatus || null,
          companyName: member.companyName || null,
          sameResidentialAddress: member.sameResidentialAddress ?? true,
          family: { connect: { id: family.id } },
          privacy: {
            create: {
              directoryOptIn: false,
              contactVisibility: false
            }
          }
        }
      });
      members.push({ id: person.id, fullName: person.fullName, relationshipToHead: person.relationshipToHead });
    }

    return NextResponse.json({ family, members, headPerson }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error?.message ?? 'Invalid request' }, { status: 400 });
  }
}
