import 'dotenv/config';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

describe('ProductsController (e2e)', () => {
  let app: INestApplication<App>;
  let accessToken: string;
  let createdProductId: number | null = null;

  beforeEach(async () => {
    process.env.JWT_SECRET ??= 'test-only-jwt-secret-with-at-least-32-characters';
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, transform: true }),
    );
    await app.init();
    accessToken = await app.get(JwtService).signAsync({
      sub: 1,
      username: 'test-owner',
      role: 'OWNER',
    });
  });

  afterEach(async () => {
    if (app && createdProductId !== null) {
      await request(app.getHttpServer())
        .delete(`/products/${createdProductId}`)
        .set('Authorization', `Bearer ${accessToken}`);
    }
    if (app) await app.close();
    createdProductId = null;
  });

  it('supports create, list, find, update, and remove', async () => {
    const existingProducts = await request(app.getHttpServer())
      .get('/products')
      .expect(200);
    const productName = `Produk Uji Task 09 ${Date.now()}`;
    const updatedProductName = `${productName} diperbarui`;
    const created = await request(app.getHttpServer())
      .post('/products')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ name: productName })
      .expect(201);
    createdProductId = created.body.id as number;

    expect(created.body).toMatchObject({
      name: productName,
      category: null,
      sizeMl: null,
      priceRupiah: null,
      imagePath: null,
    });
    expect(created.body.id).toEqual(expect.any(Number));

    const listed = await request(app.getHttpServer())
      .get('/products')
      .expect(200);
    expect(listed.body).toHaveLength(existingProducts.body.length + 1);

    const found = await request(app.getHttpServer())
      .get(`/products/${created.body.id}`)
      .expect(200);
    expect(found.body.name).toBe(productName);

    const updated = await request(app.getHttpServer())
      .patch(`/products/${created.body.id}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ name: updatedProductName })
      .expect(200);
    expect(updated.body.name).toBe(updatedProductName);

    const removed = await request(app.getHttpServer())
      .delete(`/products/${created.body.id}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);
    expect(removed.body.id).toBe(created.body.id);
    createdProductId = null;

    await request(app.getHttpServer())
      .get(`/products/${created.body.id}`)
      .expect(404);
  });

  it('rejects product mutations without a valid bearer token', async () => {
    await request(app.getHttpServer())
      .post('/products')
      .send({ name: 'Produk Tanpa Token' })
      .expect(401);

    await request(app.getHttpServer())
      .patch('/products/1')
      .set('Authorization', 'Bearer invalid-token')
      .send({ name: 'Produk Tanpa Token' })
      .expect(401);

    await request(app.getHttpServer())
      .delete('/products/1')
      .expect(401);
  });

  it('rejects invalid product data', async () => {
    await request(app.getHttpServer())
      .post('/products')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ name: 'x', priceRupiah: -1 })
      .expect(400);
  });

  it('rejects invalid product updates', async () => {
    await request(app.getHttpServer())
      .patch('/products/1')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ priceRupiah: -1 })
      .expect(400);
  });

  it('rejects duplicate product names', async () => {
    await request(app.getHttpServer())
      .post('/products')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ name: 'Apis Dorsata Nektar Kelapa' })
      .expect(409);
  });

  it('returns not found for an unknown product id', async () => {
    await request(app.getHttpServer()).get('/products/999999').expect(404);
  });
});
