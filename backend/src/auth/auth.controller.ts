import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from './auth.service.js';
import type { AuthenticatedRequest } from './auth.types.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';
import { LoginAdminDto } from './dto/login-admin.dto.js';
import { LoginRateLimitGuard } from './login-rate-limit.guard.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @UseGuards(LoginRateLimitGuard)
  login(@Body() loginAdminDto: LoginAdminDto) {
    return this.authService.login(loginAdminDto);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  getCurrentAdmin(@Req() request: AuthenticatedRequest) {
    return { admin: { username: request.user.username, role: request.user.role } };
  }
}
