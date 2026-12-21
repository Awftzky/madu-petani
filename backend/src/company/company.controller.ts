import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import type { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CompanyProfileDto } from './company-profile.dto.js';
import { defaultCompanyProfile } from './default-company-profile.js';

@Controller('company-profile')
export class CompanyController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async findOne() {
    const profile = await this.prisma.companyProfile.findUnique({
      where: { id: 1 },
    });
    return profile?.data ?? defaultCompanyProfile;
  }

  @Patch()
  @UseGuards(JwtAuthGuard)
  async update(@Body() input: CompanyProfileDto) {
    return saveCompanyProfile(this.prisma, input);
  }
}

export async function saveCompanyProfile(db: Prisma.TransactionClient, input: CompanyProfileDto) {
  const changes = Object.fromEntries(
    Object.entries(input).filter(
      ([key, value]) =>
        value !== undefined &&
        (value !== null || key === 'whatsappNumber' || key === 'whatsappTemplate'),
    ),
  ) as Prisma.InputJsonObject;
  // Merge into the current document in one write so disjoint updates can coexist.
  const [profile] = await db.$queryRaw<{ data: Prisma.JsonValue }[]>`
    INSERT INTO "CompanyProfile" ("id", "data")
    VALUES (1, ${JSON.stringify({ ...defaultCompanyProfile, ...changes })}::jsonb)
    ON CONFLICT ("id") DO UPDATE
    SET "data" = "CompanyProfile"."data" || ${JSON.stringify(changes)}::jsonb
    RETURNING "data"
  `;
  return profile.data;
}
