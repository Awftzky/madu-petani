import { CanActivate, ExecutionContext, HttpException, HttpStatus, Injectable } from '@nestjs/common';
import type { Request, Response } from 'express';

const windowMs = 15 * 60 * 1000;
const maxAttempts = 10;
const maxClients = 10_000;

@Injectable()
export class LoginRateLimitGuard implements CanActivate {
  // shortcut: one API instance, use a shared proxy limiter before adding replicas.
  private readonly clients = new Map<string, { attempts: number; expiresAt: number }>();
  private nextCleanup = 0;

  canActivate(context: ExecutionContext): boolean {
    const http = context.switchToHttp();
    const request = http.getRequest<Request>();
    const now = Date.now();
    if (now >= this.nextCleanup) {
      for (const [key, entry] of this.clients) {
        if (entry.expiresAt <= now) this.clients.delete(key);
      }
      this.nextCleanup = now + 60_000;
    }

    const key = request.ip ?? request.socket.remoteAddress ?? 'unknown';
    let entry = this.clients.get(key);
    if (!entry || entry.expiresAt <= now) {
      if (!entry && this.clients.size >= maxClients) {
        this.reject(http.getResponse<Response>(), this.nextCleanup - now);
      }
      entry = { attempts: 0, expiresAt: now + windowMs };
      this.clients.set(key, entry);
    }

    if (entry.attempts >= maxAttempts) {
      this.reject(http.getResponse<Response>(), entry.expiresAt - now);
    }
    entry.attempts++;
    return true;
  }

  private reject(response: Response, retryMs: number): never {
    response.setHeader('Retry-After', Math.ceil(retryMs / 1000));
    throw new HttpException('Terlalu banyak percobaan masuk.', HttpStatus.TOO_MANY_REQUESTS);
  }
}
