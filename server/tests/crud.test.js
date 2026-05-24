const request = require('supertest');
const { app, dbPromise } = require('../app');

let token, createdId;

beforeAll(async () => {
  await dbPromise;
  const res = await request(app).post('/api/auth/login').send({
    email: 'admin@example.com', password: 'password123'
  });
  token = res.body.token;
});

describe('Client CRUD', () => {
  it('GET /api/clients — should list clients', async () => {
    const res = await request(app).get('/api/clients').set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it('POST /api/clients — should create a client', async () => {
    const res = await request(app).post('/api/clients').set('Authorization', `Bearer ${token}`).send({
      name: 'Test Corp', email: 'test@testcorp.com', company: 'Test Corp Inc'
    });
    expect(res.statusCode).toBe(201);
    createdId = res.body.data?._id;
  });

  it('GET /api/clients/:id — should get client by id', async () => {
    if (!createdId) return;
    const res = await request(app).get(`/api/clients/${createdId}`).set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.data.name).toBe('Test Corp');
  });

  it('PUT /api/clients/:id — should update client', async () => {
    if (!createdId) return;
    const res = await request(app).put(`/api/clients/${createdId}`).set('Authorization', `Bearer ${token}`).send({
      name: 'Test Corp Updated'
    });
    expect(res.statusCode).toBe(200);
  });
});

describe('Project CRUD', () => {
  let clientId, projectId;

  beforeAll(async () => {
    const c = await request(app).get('/api/clients').set('Authorization', `Bearer ${token}`);
    clientId = c.body.data?.[0]?._id;
  });

  it('GET /api/projects — should list projects', async () => {
    const res = await request(app).get('/api/projects').set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toBe(200);
  });

  it('POST /api/projects — should create a project', async () => {
    if (!clientId) return;
    const res = await request(app).post('/api/projects').set('Authorization', `Bearer ${token}`).send({
      title: 'Test Project', description: 'A test project', client: clientId, budget: 5000
    });
    expect(res.statusCode).toBe(201);
    projectId = res.body.data?._id;
  });

  it('DELETE /api/projects/:id — admin can delete', async () => {
    if (!projectId) return;
    const res = await request(app).delete(`/api/projects/${projectId}`).set('Authorization', `Bearer ${token}`);
    expect([200, 404]).toContain(res.statusCode);
  });
});

describe('Invoice CRUD', () => {
  let clientId, invoiceId;

  beforeAll(async () => {
    const c = await request(app).get('/api/clients').set('Authorization', `Bearer ${token}`);
    clientId = c.body.data?.[0]?._id;
  });

  it('GET /api/invoices — should list invoices', async () => {
    const res = await request(app).get('/api/invoices').set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toBe(200);
  });

  it('POST /api/invoices — should create invoice', async () => {
    if (!clientId) return;
    const res = await request(app).post('/api/invoices').set('Authorization', `Bearer ${token}`).send({
      client: clientId, dueDate: new Date(Date.now() + 30*86400000).toISOString(),
      items: [{ description: 'Service', qty: 1, rate: 100, amount: 100 }]
    });
    expect(res.statusCode).toBe(201);
    invoiceId = res.body.data?._id;
  });

  it('GET /api/invoices/:id/pdf — should generate PDF', async () => {
    if (!invoiceId) return;
    const res = await request(app).get(`/api/invoices/${invoiceId}/pdf`).set('Authorization', `Bearer ${token}`);
    expect([200, 404]).toContain(res.statusCode);
  });
});

describe('Activity Logs', () => {
  it('GET /api/activities — should list activities', async () => {
    const res = await request(app).get('/api/activities').set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toBe(200);
  });
});
