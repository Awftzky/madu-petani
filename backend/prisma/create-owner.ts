import 'dotenv/config';
import bcrypt from 'bcrypt';
import { Prisma } from '../src/generated/prisma/client.js';
import { PrismaService } from '../src/prisma/prisma.service.js';

async function createOwner(username: string, password: string): Promise<boolean> {
  const prisma = new PrismaService();
  try {
    const passwordHash = await bcrypt.hash(password, 12);
    return await prisma.$transaction(
      async (transaction) => {
        const existingOwner = await transaction.user.findFirst({ select: { id: true } });
        if (existingOwner) return false;

        await transaction.user.create({
          data: { username, passwordHash, role: 'OWNER' },
        });
        return true;
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
  } finally {
    await prisma.$disconnect();
  }
}

const username = process.env.OWNER_USERNAME?.trim().toLowerCase() ?? '';
const password = process.env.OWNER_PASSWORD ?? '';

if (!/^[a-z0-9._-]{3,40}$/.test(username)) {
  console.error('OWNER_USERNAME harus terdiri dari 3–40 huruf, angka, titik, garis bawah, atau tanda hubung.');
  process.exitCode = 1;
} else if (!password.trim() || [...password].length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
  console.error('OWNER_PASSWORD harus minimal 8 karakter dan maksimal 72 byte.');
  process.exitCode = 1;
} else {
  try {
    if (await createOwner(username, password)) {
      console.log('Akun pemilik berhasil dibuat.');
    } else {
      console.error('Akun pemilik sudah tersedia.');
      process.exitCode = 1;
    }
  } catch {
    console.error('Akun pemilik gagal dibuat. Periksa koneksi, migrasi, dan status akun pada database tujuan.');
    process.exitCode = 1;
  }
}
