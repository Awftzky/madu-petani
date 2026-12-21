import 'dotenv/config';
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    process.env.JWT_SECRET ??= 'test-only-jwt-secret-with-at-least-32-characters';
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/ (GET)', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Hello World!');
  });

  it('does not expose owner registration over HTTP', async () => {
    await request(app.getHttpServer())
      .post('/auth/register')
      .send({ username: 'test-owner', password: 'test-password-123' })
      .expect(404);

    await request(app.getHttpServer())
      .get('/auth/registration-status')
      .expect(404);
  });

  afterEach(async () => {
    if (app) await app.close();
  });

  it('limits repeated login attempts without blocking public reads', async () => {
    const api = request(app.getHttpServer());
    for (let attempt = 0; attempt < 10; attempt++) {
      await api.post('/auth/login').send({ username: 'missing-owner', password: 'test-password' }).expect(401);
    }
    await api.post('/auth/login').send({ username: 'missing-owner', password: 'test-password' })
      .expect(429)
      .expect('Retry-After', /^\d+$/);
    await api.get('/').expect(200);
  });
});
