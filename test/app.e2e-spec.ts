import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { LifecycleValidationPipe } from '../src/common/lifecycle-validation.pipe.js';

describe('FixFlow API (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(new LifecycleValidationPipe());
    await app.init();
  });

  it('returns the wrapped hello response and request ID', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/hello')
      .expect(200);

    expect(response.body).toMatchObject({
      success: true,
      data: { message: 'FixFlow API is running' },
    });
    expect(response.headers['x-request-id']).toBeTruthy();
  });

  afterEach(async () => {
    await app.close();
  });
});
