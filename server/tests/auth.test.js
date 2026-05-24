const request = require('supertest');
const { app, dbPromise } = require('../app');

beforeAll(async () => {
  await dbPromise;
});

describe('Auth Routes', () => {
  describe('POST /api/auth/register', () => {
    it('should register a new user', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Test User', email: `test${Date.now()}@example.com`, password: 'password123'
      });
      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.token).toBeDefined();
    });

    it('should fail without required fields', async () => {
      const res = await request(app).post('/api/auth/register').send({ email: 'bad@example.com' });
      expect(res.statusCode).toBe(400);
    });
  });

  describe('POST /api/auth/login', () => {
    it('should login with valid credentials', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'alex@example.com', password: 'password123'
      });
      expect(res.statusCode).toBe(200);
      expect(res.body.token).toBeDefined();
    });

    it('should fail with wrong password', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'alex@example.com', password: 'wrongpassword'
      });
      expect(res.statusCode).toBe(401);
    });
  });
});
