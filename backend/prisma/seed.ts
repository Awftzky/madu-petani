import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { defaultCompanyProfile } from '../src/company/default-company-profile.js';
import { PrismaClient } from '../src/generated/prisma/client.js';

const connectionString = process.env['DATABASE_URL'];
if (!connectionString) {
  throw new Error('DATABASE_URL must be set before seeding the database');
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

const products = [
  {
    name: 'Apis Dorsata Nektar Kelapa',
    slug: 'apis-dorsata-nektar-kelapa',
    nectarType: 'Kelapa',
    category: 'Madu Hutan',
    sizeMl: 250,
    priceRupiah: 95000,
    imagePath: null,
  },
  {
    name: 'Apis Mellifera Nektar Kaliandra',
    slug: 'apis-mellifera-nektar-kaliandra',
    nectarType: 'Kaliandra',
    category: 'Madu Ternak',
    sizeMl: 250,
    priceRupiah: 90000,
    imagePath: null,
  },
  {
    name: 'Apis Mellifera Nektar Karet',
    slug: 'apis-mellifera-nektar-karet',
    nectarType: 'Karet',
    category: 'Madu Ternak',
    sizeMl: 250,
    priceRupiah: 80000,
    imagePath: null,
  },
  {
    name: 'Apis Mellifera Nektar Akasia',
    slug: 'apis-mellifera-nektar-akasia',
    nectarType: 'Akasia',
    category: 'Madu Ternak',
    sizeMl: 250,
    priceRupiah: 70000,
    imagePath: null,
  },
  {
    name: 'Dorsata-Kolaka',
    slug: 'dorsata-kolaka',
    origin: 'Kolaka, Sulawesi',
    category: null,
    sizeMl: null,
    priceRupiah: null,
    imagePath: 'assets/images/products/dorsata-kolaka.jpg',
  },
];

try {
  const result = await prisma.product.createMany({
    data: products,
    skipDuplicates: true,
  });
  await prisma.companyProfile.upsert({
    where: { id: 1 },
    create: { id: 1, data: defaultCompanyProfile },
    update: {},
  });
  console.log(`Seeded ${result.count} new products.`);
} finally {
  await prisma.$disconnect();
}
