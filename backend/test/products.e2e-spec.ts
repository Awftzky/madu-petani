import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

describe('ProductsController (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, transform: true }),
    );
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('supports create, list, find, update, and remove', async () => {
    const created = await request(app.getHttpServer())
      .post('/products')
      .send({ name: 'Produk Uji Task 09' })
      .expect(201);

    expect(created.body).toMatchObject({
      id: 6,
      name: 'Produk Uji Task 09',
      category: null,
      sizeMl: null,
      priceRupiah: null,
      imagePath: null,
    });

    const listed = await request(app.getHttpServer())
      .get('/products')
      .expect(200);
    expect(listed.body).toHaveLength(6);

    const found = await request(app.getHttpServer())
      .get(`/products/${created.body.id}`)
      .expect(200);
    expect(found.body.name).toBe('Produk Uji Task 09');

    const updated = await request(app.getHttpServer())
      .patch(`/products/${created.body.id}`)
      .send({ name: 'Produk Uji Task 09 diperbarui' })
      .expect(200);
    expect(updated.body.name).toBe('Produk Uji Task 09 diperbarui');

    const removed = await request(app.getHttpServer())
      .delete(`/products/${created.body.id}`)
      .expect(200);
    expect(removed.body.id).toBe(created.body.id);

    await request(app.getHttpServer())
      .get(`/products/${created.body.id}`)
      .expect(404);
  });

  it('rejects invalid product data', async () => {
    await request(app.getHttpServer())
      .post('/products')
      .send({ name: 'x', priceRupiah: -1 })
      .expect(400);
  });

  it('rejects invalid product updates', async () => {
    await request(app.getHttpServer())
      .patch('/products/1')
      .send({ priceRupiah: -1 })
      .expect(400);
  });

  it('rejects duplicate product names', async () => {
    await request(app.getHttpServer())
      .post('/products')
      .send({ name: 'Apis Dorsata Nektar Kelapa' })
      .expect(409);
  });

  it('returns not found for an unknown product id', async () => {
    await request(app.getHttpServer()).get('/products/999999').expect(404);
  });
});
