import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcrypt';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { LoginAdminDto } from './dto/login-admin.dto.js';
import type { RegisterAdminDto } from './dto/register-admin.dto.js';
import type { AuthTokenPayload } from './auth.types.js';

const BCRYPT_ROUNDS = 12;

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async getRegistrationStatus(): Promise<{ registrationOpen: boolean }> {
    const existingAdmin = await this.prisma.user.findFirst({
      select: { id: true },
    });
    return { registrationOpen: existingAdmin === null };
  }

  async registerAdmin(
    registerAdminDto: RegisterAdminDto,
  ): Promise<{ message: string; username: string }> {
    if (Buffer.byteLength(registerAdminDto.password, 'utf8') > 72) {
      throw new BadRequestException('Password must be 72 bytes or fewer');
    }

    const username = registerAdminDto.username.trim().toLowerCase();
    const passwordHash = await bcrypt.hash(
      registerAdminDto.password,
      BCRYPT_ROUNDS,
    );

    try {
      await this.prisma.$transaction(
        async (transaction) => {
          const existingAdmin = await transaction.user.findFirst({
            select: { id: true },
          });
          if (existingAdmin) {
            throw new ConflictException(
              'An admin account has already been registered',
            );
          }

          await transaction.user.create({
            data: { username, passwordHash, role: 'OWNER' },
          });
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
      );
    } catch (error: unknown) {
      if (error instanceof ConflictException) throw error;
      if (
        this.hasPrismaErrorCode(error, 'P2002') ||
        this.hasPrismaErrorCode(error, 'P2034')
      ) {
        throw new ConflictException(
          'An admin account has already been registered',
        );
      }
      throw error;
    }

    return { message: 'Admin account created', username };
  }

  async login(
    loginAdminDto: LoginAdminDto,
  ): Promise<{
    accessToken: string;
    admin: { username: string; role: 'OWNER' };
  }> {
    if (Buffer.byteLength(loginAdminDto.password, 'utf8') > 72) {
      throw new UnauthorizedException('Invalid username or password');
    }

    const username = loginAdminDto.username.trim().toLowerCase();
    const admin = await this.prisma.user.findUnique({ where: { username } });
    if (!admin || !(await bcrypt.compare(loginAdminDto.password, admin.passwordHash))) {
      throw new UnauthorizedException('Invalid username or password');
    }

    const payload: AuthTokenPayload = {
      sub: admin.id,
      username: admin.username,
      role: 'OWNER',
    };
    return {
      accessToken: await this.jwtService.signAsync(payload),
      admin: { username: admin.username, role: 'OWNER' },
    };
  }

  private hasPrismaErrorCode(error: unknown, code: string): boolean {
    return (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === code
    );
  }
}
