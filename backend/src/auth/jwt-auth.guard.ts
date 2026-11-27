import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { AuthenticatedRequest, AuthTokenPayload } from './auth.types.js';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const authorization = request.headers.authorization;
    const match = authorization?.match(/^Bearer\s+(\S+)$/i);

    if (!match) {
      throw new UnauthorizedException('A valid Bearer token is required');
    }

    try {
      const payload = await this.jwtService.verifyAsync<AuthTokenPayload>(
        match[1],
      );
      if (
        !Number.isInteger(payload.sub) ||
        typeof payload.username !== 'string' ||
        payload.role !== 'OWNER'
      ) {
        throw new UnauthorizedException('The access token is invalid');
      }
      request.user = payload;
      return true;
    } catch {
      throw new UnauthorizedException('The access token is invalid or expired');
    }
  }
}
