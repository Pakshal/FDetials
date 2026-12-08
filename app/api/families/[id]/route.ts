import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';

const personSchema = z.object({
  id: z.number().int().positive().optional(),
  fullName: z.string().trim().min(2),
  relationshipToHead: z.string().trim().min(1),
  gender: z.string().optional().nullable(),
  phone: z.string().optional().nullable(),
  email: z.string().email().optional().or(z.literal('')).nullable(),
  occupationStatus: z.string().optional().nullable(),
  companyName: z.string().optional().nullable(),
  sameResidentialAddress: z.boolean().nullable().optional()
});

const familySchema = z.object({
  familyName: z.string().trim().min(2),
  areaId: z.number().int().positive(),
  address: z.string().trim().min(2),
  head: personSchema,
  members: z.array(personSchema)
});

type RouteContext = { params: { id: string } };

export async function GET(_request: Request, { params }: RouteContext) {
  try {
    const user = await requireAuth();
    if (user.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Only super admins can view full family details.' }, { status: 403 });
    }

    const id = Number(params.id);
    if (!Number.isInteger(id) || id < 1) {
      return NextResponse.json({ error: 'Invalid family ID.' }, { status: 400 });
    }

    const family = await prisma.family.findFirst({
      where: { id, archived: false },
      include: {
        area: true,
        headPerson: true,
        persons: { orderBy: { id: 'asc' } }
      }
    });

    if (!family) return NextResponse.json({ error: 'Family not found.' }, { status: 404 });

    return NextResponse.json({ family, canEdit: true });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('Failed to load family details:', error);
    return NextResponse.json({ error: 'Unable to load family details.' }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: RouteContext) {
  try {
    const user = await requireAuth();
    if (user.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Only super admins can edit family details.' }, { status: 403 });
    }

    const id = Number(params.id);
    if (!Number.isInteger(id) || id < 1) {
      return NextResponse.json({ error: 'Invalid family ID.' }, { status: 400 });
    }

    const parsed = familySchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Invalid family details.' }, { status: 400 });
    }
    const payload = parsed.data;

    const [existingFamily, area] = await Promise.all([
      prisma.family.findFirst({
        where: { id, archived: false },
        include: { persons: true }
      }),
      prisma.area.findUnique({ where: { id: payload.areaId } })
    ]);

    if (!existingFamily) return NextResponse.json({ error: 'Family not found.' }, { status: 404 });
    if (!area) return NextResponse.json({ error: 'Area not found.' }, { status: 404 });

    const existingPersonIds = new Set(existingFamily.persons.map((person) => person.id));
    const submittedIds = [payload.head.id, ...payload.members.map((member) => member.id)]
      .filter((personId): personId is number => personId !== undefined);
    if (new Set(submittedIds).size !== submittedIds.length || submittedIds.some((personId) => !existingPersonIds.has(personId))) {
      return NextResponse.json({ error: 'Submitted member records do not belong to this family.' }, { status: 400 });
    }
    if (payload.head.id && payload.head.id !== existingFamily.headPersonId) {
      return NextResponse.json({ error: 'The submitted head does not match this family.' }, { status: 400 });
    }

    const personData = (person: z.infer<typeof personSchema>) => ({
      fullName: person.fullName,
      relationshipToHead: person.relationshipToHead,
      gender: person.gender || null,
      phone: person.phone || null,
      email: person.email || null,
      occupationStatus: person.occupationStatus || null,
      companyName: person.companyName || null,
      sameResidentialAddress: person.sameResidentialAddress ?? true
    });

    await prisma.$transaction(async (transaction) => {
      await transaction.family.update({
        where: { id },
        data: { familyName: payload.familyName, areaId: payload.areaId, address: payload.address }
      });

      let headId = existingFamily.headPersonId;
      if (payload.head.id) {
        await transaction.person.update({
          where: { id: payload.head.id },
          data: personData(payload.head)
        });
        headId = payload.head.id;
      } else {
        const head = await transaction.person.create({
          data: {
            ...personData({ ...payload.head, relationshipToHead: 'Head' }),
            familyId: id,
            privacy: { create: { directoryOptIn: false, contactVisibility: false } }
          }
        });
        headId = head.id;
      }

      await transaction.family.update({ where: { id }, data: { headPersonId: headId } });

      const currentMemberIds = existingFamily.persons
        .filter((person) => person.id !== existingFamily.headPersonId)
        .map((person) => person.id);
      const submittedMemberIds = payload.members
        .map((member) => member.id)
        .filter((personId): personId is number => personId !== undefined);
      const deletedMemberIds = currentMemberIds.filter((personId) => !submittedMemberIds.includes(personId));
      if (deletedMemberIds.length) {
        await transaction.person.deleteMany({ where: { id: { in: deletedMemberIds }, familyId: id } });
      }

      for (const member of payload.members) {
        if (member.id) {
          await transaction.person.update({
            where: { id: member.id },
            data: personData(member)
          });
        } else {
          await transaction.person.create({
            data: {
              ...personData(member),
              familyId: id,
              privacy: { create: { directoryOptIn: false, contactVisibility: false } }
            }
          });
        }
      }
    });

    const family = await prisma.family.findUnique({
      where: { id },
      include: { area: true, headPerson: true, persons: { orderBy: { id: 'asc' } } }
    });

    return NextResponse.json({ family });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('Failed to update family details:', error);
    return NextResponse.json({ error: 'Unable to update family details.' }, { status: 500 });
  }
}
