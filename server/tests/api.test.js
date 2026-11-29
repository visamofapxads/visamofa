import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../src/app.js';
import {
  buildSafeVisaFilename,
  isValidPdfBuffer,
  maskPassportNumber,
  normalizeCredential,
} from '../src/utils/security.js';

describe('Security Utilities', () => {
  it('sanitizes Visa PDF download filenames', () => {
    const filename = buildSafeVisaFilename('Tariq Al-Mansoor / Jr.', 'VP-2026/001');
    assert.equal(filename, 'Visa_Tariq_Al-Mansoor_Jr_VP-2026_001.pdf');
    assert.equal(filename.includes('..'), false);
    assert.equal(filename.includes('/'), false);
  });

  it('masks passport numbers for privacy-safe logs', () => {
    assert.equal(maskPassportNumber('A12345678'), '*****5678');
    assert.equal(maskPassportNumber('123'), '****');
  });

  it('validates PDF magic bytes strictly', () => {
    assert.equal(isValidPdfBuffer(Buffer.from('%PDF-1.7\n...')), true);
    assert.equal(isValidPdfBuffer(Buffer.from('<html>not a pdf</html>')), false);
    assert.equal(isValidPdfBuffer(Buffer.from('MZ')), false);
  });

  it('normalizes credentials consistently', () => {
    assert.equal(normalizeCredential('  a1234b  '), 'A1234B');
  });
});

describe('API Endpoints & Access Control', () => {
  it('GET /api/health returns 200 OK', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'ok');
    assert.equal(res.body.service, 'veripass-api');
  });

  it('POST /api/verify rejects missing passport or reference number (never allows single-field lookup)', async () => {
    const res1 = await request(app).post('/api/verify').send({ passportNumber: 'A12345678' });
    assert.equal(res1.status, 400);
    assert.equal(res1.body.error, 'Validation failed');

    const res2 = await request(app).post('/api/verify').send({ referenceNumber: 'VP-2026-001' });
    assert.equal(res2.status, 400);
    assert.equal(res2.body.error, 'Validation failed');
  });

  it('POST /api/verify rejects invalid characters (SQLi/XSS payloads)', async () => {
    const res = await request(app).post('/api/verify').send({
      passportNumber: "' OR 1=1 --",
      referenceNumber: '<script>alert(1)</script>',
    });
    assert.equal(res.status, 400);
  });

  it('GET /api/admin/visas blocks unauthenticated requests with 401', async () => {
    const res = await request(app).get('/api/admin/visas');
    assert.equal(res.status, 401);
  });

  it('GET /api/admin/dashboard blocks unauthenticated requests with 401', async () => {
    const res = await request(app).get('/api/admin/dashboard');
    assert.equal(res.status, 401);
  });

  it('GET /api/admin/visas/:id/pdf blocks unauthorized PDF access with 401', async () => {
    const res = await request(app).get('/api/admin/visas/00000000-0000-0000-0000-000000000000/pdf');
    assert.equal(res.status, 401);
  });

  it('POST /api/contact blocks honeypot spam submissions', async () => {
    const res = await request(app).post('/api/contact').send({
      full_name: 'Spam Bot',
      email: 'bot@example.com',
      subject: 'Hello',
      message: 'This is a long enough spam message.',
      website: 'https://spam.example.com',
    });
    assert.equal(res.status, 400);
  });

  it('GET /api/seo/sitemap.xml and robots.txt return valid SEO documents', async () => {
    const sitemap = await request(app).get('/api/seo/sitemap.xml');
    assert.equal(sitemap.status, 200);
    assert.match(sitemap.text, /<urlset/);

    const robots = await request(app).get('/api/seo/robots.txt');
    assert.equal(robots.status, 200);
    assert.match(robots.text, /Disallow: \/admin\//);
  });
});
