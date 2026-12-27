import request from 'supertest';
import { afterAll, describe, expect, it } from 'vitest';
import { createApp } from '../app.js';
import { prisma } from '../config/database.js';

const app = createApp();
const VALID_ACCESS_CODE = process.env.OWNER_ACCESS_CODE || 'khanh-demo-2026';

describe('Portfolio API Integration Tests', () => {
  const agent = request.agent(app);

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('blocks unauthenticated access to Admin APIs', async () => {
    const res = await request(app).get('/api/v1/admin/profile');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('rejects invalid owner access code and accepts valid access code', async () => {
    const bad = await request(app)
      .post('/api/v1/auth/login')
      .send({ access_code: 'wrong-code-999' });
    expect(bad.status).toBe(401);

    const ok = await agent
      .post('/api/v1/auth/login')
      .send({ access_code: VALID_ACCESS_CODE });
    expect(ok.status).toBe(200);
    expect(ok.body.success).toBe(true);
    expect(ok.headers['set-cookie']?.[0]).toContain('HttpOnly');
  });

  it('persists users.career_direction and enforces show_career_direction on Public API', async () => {
    const customDirection = 'Cinematographer & Colorist (Test Free Text)';

    // Hide career direction publicly
    const hideRes = await agent.patch('/api/v1/admin/profile').send({
      career_direction: customDirection,
      show_career_direction: false,
      is_public: true,
    });
    expect(hideRes.status).toBe(200);
    expect(hideRes.body.data.career_direction).toBe(customDirection);

    // Verify canonical storage directly on users table
    const userRow = await prisma.user.findUnique({ where: { id: hideRes.body.data.user_id } });
    expect(userRow?.careerDirection).toBe(customDirection);

    // Public API must hide career_direction when show_career_direction = false
    const pubHidden = await request(app).get('/api/v1/public/portfolio');
    expect(pubHidden.status).toBe(200);
    expect(pubHidden.body.data.profile.career_direction).toBeNull();

    // Enable public visibility
    const showRes = await agent.patch('/api/v1/admin/profile').send({
      show_career_direction: true,
    });
    expect(showRes.status).toBe(200);

    const pubVisible = await request(app).get('/api/v1/public/portfolio');
    expect(pubVisible.status).toBe(200);
    expect(pubVisible.body.data.profile.career_direction).toBe(customDirection);

    // Restore demo value
    await agent.patch('/api/v1/admin/profile').send({
      career_direction: 'Đạo diễn hình ảnh & Biên tập Video (Film Director / Video Editor) [DEMO]',
      show_career_direction: true,
    });
  });

  it('supports Project CRUD with multiple Tags (many-to-many) and hides Drafts from Public API', async () => {
    const tag1 = await agent.post('/api/v1/admin/project-tags').send({ name: 'Test Tag Alpha' });
    const tag2 = await agent.post('/api/v1/admin/project-tags').send({ name: 'Test Tag Beta' });
    expect(tag1.status).toBe(201);
    expect(tag2.status).toBe(201);

    // Create Draft project with 2 tags
    const created = await agent.post('/api/v1/admin/projects').send({
      title: 'Integration Test Film',
      short_description: 'Testing draft isolation and multi-tag relation',
      tools: ['DaVinci Resolve'],
      publication_status: 'draft',
      tag_ids: [tag1.body.data.id, tag2.body.data.id],
    });
    expect(created.status).toBe(201);
    expect(created.body.data.tags).toHaveLength(2);

    const slug = created.body.data.slug as string;

    // Draft must NOT be accessible on Public API
    const pubDraft = await request(app).get(`/api/v1/public/projects/${slug}`);
    expect(pubDraft.status).toBe(404);

    // Publish project -> now visible publicly
    const pubUpdate = await agent
      .patch(`/api/v1/admin/projects/${created.body.data.id}`)
      .send({ publication_status: 'published' });
    expect(pubUpdate.status).toBe(200);

    const pubLive = await request(app).get(`/api/v1/public/projects/${slug}`);
    expect(pubLive.status).toBe(200);
    expect(pubLive.body.data.tags).toHaveLength(2);

    // Cleanup test records
    await agent.delete(`/api/v1/admin/projects/${created.body.data.id}`);
    await agent.delete(`/api/v1/admin/project-tags/${tag1.body.data.id}`);
    await agent.delete(`/api/v1/admin/project-tags/${tag2.body.data.id}`);
  });

  it('supports year filtering and pagination on GET /api/v1/public/projects', async () => {
    const p2023 = await agent.post('/api/v1/admin/projects').send({
      title: 'Archive Film 2023 Test',
      short_description: 'Year filter test project 2023',
      start_date: '2023-05-10',
      publication_status: 'published',
    });
    const p2024a = await agent.post('/api/v1/admin/projects').send({
      title: 'Archive Film 2024 A Test',
      short_description: 'Year filter test project 2024 A',
      start_date: '2024-03-15',
      publication_status: 'published',
    });
    const p2024b = await agent.post('/api/v1/admin/projects').send({
      title: 'Archive Film 2024 B Test',
      short_description: 'Year filter test project 2024 B',
      start_date: '2024-09-20',
      publication_status: 'published',
    });
    expect(p2023.status).toBe(201);
    expect(p2024a.status).toBe(201);
    expect(p2024b.status).toBe(201);

    try {
      // Filter by year 2024 with limit=1 pagination
      const page1 = await request(app).get('/api/v1/public/projects?year=2024&page=1&limit=1');
      expect(page1.status).toBe(200);
      expect(page1.body.data.items).toHaveLength(1);
      expect(page1.body.data.items[0].year).toBe(2024);
      expect(page1.body.data.pagination.page).toBe(1);
      expect(page1.body.data.pagination.limit).toBe(1);
      expect(page1.body.data.pagination.total).toBeGreaterThanOrEqual(2);
      expect(page1.body.data.pagination.has_next).toBe(true);
      expect(page1.body.data.pagination.has_prev).toBe(false);
      expect(page1.body.data.filters.year).toBe(2024);
      expect(
        page1.body.data.filters.available_years.some((y: { year: number }) => y.year === 2023)
      ).toBe(true);
      expect(
        page1.body.data.filters.available_years.some((y: { year: number }) => y.year === 2024)
      ).toBe(true);

      const page2 = await request(app).get('/api/v1/public/projects?year=2024&page=2&limit=1');
      expect(page2.status).toBe(200);
      expect(page2.body.data.items).toHaveLength(1);
      expect(page2.body.data.items[0].id).not.toBe(page1.body.data.items[0].id);
      expect(page2.body.data.pagination.has_prev).toBe(true);
    } finally {
      await agent.delete(`/api/v1/admin/projects/${p2023.body.data.id}`);
      await agent.delete(`/api/v1/admin/projects/${p2024a.body.data.id}`);
      await agent.delete(`/api/v1/admin/projects/${p2024b.body.data.id}`);
    }
  });

  it('validates real image magic bytes on upload and rejects arbitrary iframe HTML for video', async () => {
    // Reject fake PNG (plain text)
    const fakeRes = await agent
      .post('/api/v1/admin/media/upload')
      .attach('file', Buffer.from('not-a-real-image'), {
        filename: 'fake.png',
        contentType: 'image/png',
      });
    expect(fakeRes.status).toBe(400);

    // Accept valid 1x1 PNG binary
    const validPng = Buffer.from(
      '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000a49444154789c63000100000500010d0a2db40000000049454e44ae426082',
      'hex'
    );
    const okUpload = await agent
      .post('/api/v1/admin/media/upload')
      .attach('file', validPng, { filename: 'pixel.png', contentType: 'image/png' });
    expect(okUpload.status).toBe(201);
    expect(okUpload.body.data.url).toMatch(/(\/uploads\/|^https:\/\/res\.cloudinary\.com\/)/);

    // Delete uploaded test media cleanly
    const delRes = await agent.delete(`/api/v1/admin/media/${okUpload.body.data.id}`);
    expect(delRes.status).toBe(200);

    // Reject iframe HTML
    const badVideo = await agent
      .post('/api/v1/admin/media/external')
      .send({ url: '<iframe src="https://youtube.com/embed/abc"></iframe>' });
    expect(badVideo.status).toBe(400);
  });

  it('revokes session on logout', async () => {
    const out = await agent.post('/api/v1/auth/logout');
    expect(out.status).toBe(200);

    const afterOut = await agent.get('/api/v1/auth/me');
    expect(afterOut.status).toBe(401);
  });
});
