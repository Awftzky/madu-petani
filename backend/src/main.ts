import 'dotenv/config';
import { constants } from 'node:fs';
import { access, mkdir } from 'node:fs/promises';
import { isAbsolute } from 'node:path';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import helmet from 'helmet';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const production = process.env.NODE_ENV === 'production';
  const host = process.env.HOST ?? (production ? '127.0.0.1' : '0.0.0.0');
  const trustLocalProxy = process.env.TRUST_LOCAL_PROXY === 'true';
  if (trustLocalProxy && host !== '127.0.0.1' && host !== '::1') {
    throw new Error('TRUST_LOCAL_PROXY memerlukan HOST loopback.');
  }
  const origin = process.env.FRONTEND_ORIGIN?.trim();
  if (origin && (!/^https?:\/\//.test(origin) || URL.parse(origin)?.origin !== origin)) {
    throw new Error('FRONTEND_ORIGIN harus berupa origin tanpa path.');
  }
  if (production) {
    const mediaDirectory = process.env.MEDIA_DIRECTORY;
    if (!mediaDirectory || !isAbsolute(mediaDirectory)) {
      throw new Error('Atur MEDIA_DIRECTORY ke path absolut pada volume persisten.');
    }
    if (origin && !origin.startsWith('https://')) {
      throw new Error('FRONTEND_ORIGIN production harus menggunakan HTTPS.');
    }
    await mkdir(mediaDirectory, { recursive: true });
    await access(mediaDirectory, constants.R_OK | constants.W_OK);
  }

  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  if (trustLocalProxy) app.set('trust proxy', 'loopback');
  app.enableCors({
    origin: origin ? [origin] : production ? [] : ['http://localhost:5173', 'http://127.0.0.1:5173'],
  });
  app.enableShutdownHooks();
  app.use(helmet());

  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  await app.listen(process.env.PORT ?? 3001, host);
}
await bootstrap();
