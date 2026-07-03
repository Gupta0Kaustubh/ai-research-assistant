import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';

describe('GraphQL ReportsResolver (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe());
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  const gql = '/graphql';
  const validKey = 'secret123';

  // ── Test 1 ──────────────────────────────────────────────
  it('rejects createReport mutation without API key (401)', () => {
    return request(app.getHttpServer())
      .post(gql)
      .send({
        query: `
          mutation {
            createReport(input: { topic: "AI safety" }) {
              id
              topic
              status
            }
          }
        `,
      })
      .expect(200) // GraphQL always returns 200 at HTTP level
      .then((res) => {
        const error = res.body.errors[0];
        expect(error.extensions.code).toBe('UNAUTHORIZED');
      });
  });

  // ── Test 2 ──────────────────────────────────────────────
  it('creates a report and returns correct shape with valid API key', () => {
    return request(app.getHttpServer())
      .post(gql)
      .set('x-api-key', validKey)
      .send({
        query: `
          mutation {
            createReport(input: { topic: "AI safety" }) {
              id
              topic
              status
              createdAt
            }
          }
        `,
      })
      .expect(200)
      .then((res) => {
        const report = res.body.data.createReport;
        expect(report.topic).toBe('AI safety');
        expect(report.status).toBe('PENDING');
        expect(report.id).toBeDefined();
        expect(report.createdAt).toBeDefined();
      });
  });

  // ── Test 3 ──────────────────────────────────────────────
  it('returns paginated reports with correct ReportConnection shape', () => {
    return request(app.getHttpServer())
      .post(gql)
      .set('x-api-key', validKey)
      .send({
        query: `
          query {
            reportsPaginated(first: 5) {
              edges {
                cursor
                node {
                  id
                  topic
                }
              }
              pageInfo {
                hasNextPage
                endCursor
              }
            }
          }
        `,
      })
      .expect(200)
      .then((res) => {
        const connection = res.body.data.reportsPaginated;
        expect(connection).toHaveProperty('edges');
        expect(connection).toHaveProperty('pageInfo');
        expect(Array.isArray(connection.edges)).toBe(true);
        expect(typeof connection.pageInfo.hasNextPage).toBe('boolean');
      });
  });
});