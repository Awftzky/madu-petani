import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service.js';
import type { LoginAdminDto } from './dto/login-admin.dto.js';
import type { AuthTokenPayload } from './auth.types.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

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
}
