import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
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
    category: 'Madu Hutan',
    sizeMl: 250,
    priceRupiah: 95000,
    imagePath: null,
  },
  {
    name: 'Apis Mellifera Nektar Kaliandra',
    category: 'Madu Ternak',
    sizeMl: 250,
    priceRupiah: 90000,
    imagePath: null,
  },
  {
    name: 'Apis Mellifera Nektar Karet',
    category: 'Madu Ternak',
    sizeMl: 250,
    priceRupiah: 80000,
    imagePath: null,
  },
  {
    name: 'Apis Mellifera Nektar Akasia',
    category: 'Madu Ternak',
    sizeMl: 250,
    priceRupiah: 70000,
    imagePath: null,
  },
  {
    name: 'Dorsata-Kolaka',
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
  console.log(`Seeded ${result.count} new products.`);
} finally {
  await prisma.$disconnect();
}
