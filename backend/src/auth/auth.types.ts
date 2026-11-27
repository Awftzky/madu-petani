import type { Request } from 'express';

export interface AuthTokenPayload {
  sub: number;
  username: string;
  role: 'OWNER';
}

export interface AuthenticatedRequest extends Request {
  user: AuthTokenPayload;
}
