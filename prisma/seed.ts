import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  await prisma.auditLog.deleteMany();
  await prisma.registrationReview.deleteMany();
  await prisma.personProfession.deleteMany();
  await prisma.privacyPreference.deleteMany();
  await prisma.person.deleteMany();
  await prisma.family.deleteMany();
  await prisma.areaAdminAssignment.deleteMany();
  await prisma.area.deleteMany();
  await prisma.profession.deleteMany();
  await prisma.user.deleteMany();

  const password = await bcrypt.hash('Admin@123', 10);

  const superAdmin = await prisma.user.create({
    data: {
      fullName: 'Super Admin',
      email: 'admin@familyconnect.local',
      phone: '+919000000001',
      passwordHash: password,
      role: 'SUPER_ADMIN',
      status: 'ACTIVE'
    }
  });

  const area1 = await prisma.area.create({
    data: {
      areaName: 'Basavanagudi',
      city: 'Bengaluru',
      state: 'Karnataka',
      pinCode: '560004'
    }
  });

  const area2 = await prisma.area.create({
    data: {
      areaName: 'JP Nagar',
      city: 'Bengaluru',
      state: 'Karnataka',
      pinCode: '560078'
    }
  });

  const admin = await prisma.user.create({
    data: {
      fullName: 'Area Admin',
      email: 'area@familyconnect.local',
      phone: '+919000000002',
      passwordHash: password,
      role: 'AREA_ADMIN',
      status: 'ACTIVE',
      areaAdmins: {
        create: [{ areaId: area1.id }, { areaId: area2.id }]
      }
    }
  });

  const professionNames = [
    'Doctor', 'Software Engineer', 'Chartered Accountant', 'Lawyer', 'Teacher',
    'Business Owner', 'Architect', 'Civil Engineer', 'Electrician', 'Plumber',
    'Pharmacist', 'Government Employee', 'Student', 'Homemaker', 'Retired'
  ];

  for (const professionName of professionNames) {
    await prisma.profession.create({
      data: { professionName, category: 'Professional' }
    });
  }

  const family = await prisma.family.create({
    data: {
      familyCode: 'FAM-000001',
      familyName: 'Shah Family',
      areaId: area1.id,
      address: '12, Lakshmi Road, Basavanagudi',
      registrationStatus: 'APPROVED',
      createdById: admin.id
    }
  });

  const head = await prisma.person.create({
    data: {
      fullName: 'Ramesh Shah',
      relationshipToHead: 'Head',
      phone: '+919876543210',
      email: 'ramesh@example.com',
      occupationStatus: 'Business Owner',
      occupationDescription: 'Retail business owner',
      companyName: 'Shah Enterprises',
      sameResidentialAddress: true,
      family: { connect: { id: family.id } },
      privacy: {
        create: {
          directoryOptIn: true,
          contactVisibility: false
        }
      }
    }
  });

  await prisma.family.update({
    where: { id: family.id },
    data: { headPersonId: head.id }
  });

  const person2 = await prisma.person.create({
    data: {
      familyId: family.id,
      fullName: 'Meena Shah',
      relationshipToHead: 'Spouse',
      phone: '+919876543211',
      occupationStatus: 'Homemaker',
      sameResidentialAddress: true,
      privacy: { create: { directoryOptIn: true, contactVisibility: false } }
    }
  });

  const person3 = await prisma.person.create({
    data: {
      familyId: family.id,
      fullName: 'Amit Shah',
      relationshipToHead: 'Son',
      occupationStatus: 'Software Engineer',
      companyName: 'Apex Labs',
      sameResidentialAddress: true,
      privacy: { create: { directoryOptIn: true, contactVisibility: true } }
    }
  });

  const person4 = await prisma.person.create({
    data: {
      familyId: family.id,
      fullName: 'Nisha Shah',
      relationshipToHead: 'Daughter',
      occupationStatus: 'Doctor',
      companyName: 'City Hospital',
      sameResidentialAddress: true,
      privacy: { create: { directoryOptIn: true, contactVisibility: false } }
    }
  });

  const allProfessions = await prisma.profession.findMany();
  const professionMap = new Map<string, number>(allProfessions.map((entry: { professionName: string; id: number }) => [entry.professionName, entry.id]));

  const linkProfession = async (personId: number, name: string) => {
    const professionId = professionMap.get(name);
    if (!professionId) return;
    await prisma.personProfession.create({
      data: { personId, professionId, specialization: name }
    });
  };

  await linkProfession(head.id, 'Business Owner');
  await linkProfession(head.id, 'Doctor');
  await linkProfession(person2.id, 'Homemaker');
  await linkProfession(person3.id, 'Software Engineer');
  await linkProfession(person4.id, 'Doctor');

  console.log({ superAdmin, admin, head, area1, area2 });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
