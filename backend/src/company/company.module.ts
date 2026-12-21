import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { CompanyController } from './company.controller.js';

@Module({
  imports: [AuthModule, PrismaModule],
  controllers: [CompanyController],
})
export class CompanyModule {}
