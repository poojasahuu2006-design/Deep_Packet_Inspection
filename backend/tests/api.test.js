import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import request from 'supertest';

process.env.NODE_ENV = 'test';

const { createApp } = await import('../src/app.js');
const app = createApp();

describe('API Middleware & Validation', () => {
  it('GET /api/health returns service status JSON', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'ok');
    assert.equal(res.body.service, 'deep-packet-inspection-backend');
  });

  it('GET /api/rules/meta returns supported types, directions, actions, protocols, and apps', async () => {
    const res = await request(app).get('/api/rules/meta');
    assert.equal(res.status, 200);
    assert.ok(res.body.types.includes('DOMAIN'));
    assert.ok(res.body.apps.includes('YouTube'));
    assert.ok(res.body.protocols.includes('TCP'));
  });

  it('POST /api/rules rejects invalid rule payload via Zod', async () => {
    const res = await request(app).post('/api/rules').send({ type: 'INVALID', value: '' });
    assert.equal(res.status, 400);
    assert.equal(res.body.error, 'Validation failed');
    assert.ok(Array.isArray(res.body.details));
  });

  it('POST /api/scans/upload rejects non-PCAP file extensions', async () => {
    const res = await request(app)
      .post('/api/scans/upload')
      .attach('file', Buffer.from('hello world'), 'notes.txt');
    assert.equal(res.status, 400);
    assert.match(res.body.error, /\.pcap/i);
  });

  it('POST /api/scans/upload rejects forged .pcap files with invalid magic bytes', async () => {
    const res = await request(app)
      .post('/api/scans/upload')
      .attach('file', Buffer.alloc(64, 0x41), 'fake.pcap');
    assert.equal(res.status, 400);
    assert.match(res.body.error, /magic number/i);
  });

  it('returns 404 JSON for unknown routes', async () => {
    const res = await request(app).get('/api/does-not-exist');
    assert.equal(res.status, 404);
    assert.match(res.body.error, /Route not found/i);
  });
});
