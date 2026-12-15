import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const hashedPassword = await bcrypt.hash('password123', 10);

  await prisma.user.upsert({
    where: { email: 'petugas@example.com' },
    update: { password: hashedPassword },
    create: {
      nama: 'Dr. Siti Aminah, S.Farm., Apt.',
      email: 'petugas@example.com',
      password: hashedPassword,
      role: 'APOTEKER',
    },
  });

  const obatData = [
    {
      kodeObat: 'OBT-001',
      namaObat: 'Paracetamol 500mg',
      kategori: 'Tablet',
      stok: 120,
      satuan: 'Strip',
      kedaluwarsa: new Date('2027-08-15'),
    },
    {
      kodeObat: 'OBT-002',
      namaObat: 'Amoxicillin 500mg',
      kategori: 'Kapsul',
      stok: 8,
      satuan: 'Strip',
      kedaluwarsa: new Date('2027-03-20'),
    },
    {
      kodeObat: 'OBT-003',
      namaObat: 'OBH Combi Batuk Sirup 100ml',
      kategori: 'Sirup',
      stok: 45,
      satuan: 'Botol',
      kedaluwarsa: new Date('2027-11-10'),
    },
    {
      kodeObat: 'OBT-004',
      namaObat: 'Betadine Salep Antiseptik 10g',
      kategori: 'Salep',
      stok: 5,
      satuan: 'Tube',
      kedaluwarsa: new Date('2027-05-01'),
    },
    {
      kodeObat: 'OBT-005',
      namaObat: 'Spuit Steril 3ml',
      kategori: 'Alkes',
      stok: 200,
      satuan: 'Box',
      kedaluwarsa: new Date('2028-01-30'),
    },
    {
      kodeObat: 'OBT-006',
      namaObat: 'Cetirizine 10mg',
      kategori: 'Tablet',
      stok: 60,
      satuan: 'Strip',
      kedaluwarsa: new Date('2027-09-12'),
    },
  ];

  for (const item of obatData) {
    await prisma.obat.upsert({
      where: { kodeObat: item.kodeObat },
      update: {},
      create: item,
    });
  }

  console.log('Seed data berhasil dimasukkan.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
