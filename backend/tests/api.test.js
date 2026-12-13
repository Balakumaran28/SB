import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from '../src/app.js';
import { connectDB } from '../src/config/db.js';
import { env } from '../src/config/env.js';

const app = createApp();
let dbConnected = false;

describe('SB (SchoolBridge) Backend API Integration Tests', () => {
  let schoolToken = '';
  let collegeToken = '';
  let requestId = '';
  let offeringId = '';
  let proposalId = '';
  let sessionId = '';

  beforeAll(async () => {
    try {
      await mongoose.connect(env.mongoUri, { serverSelectionTimeoutMS: 4000 });
      dbConnected = true;
    } catch {
      dbConnected = false;
    }
  }, 15000);

  afterAll(async () => {
    if (dbConnected) {
      await mongoose.disconnect();
    }
  });

  it('GET /health returns service status', async () => {
    const res = await request(app).get('/health');
    expect([200, 503]).toContain(res.status);
    expect(res.body.service).toBe('sb-backend');
  });

  it('rejects self-registration as government_oversight or platform_admin', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      name: 'Unauthorized Gov',
      email: `gov_${Date.now()}@example.com`,
      password: 'Password123!',
      role: 'government_oversight',
    });
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('ROLE_RESTRICTED');
  });

  it('rejects unauthenticated access to protected routes', async () => {
    const res = await request(app).get('/api/v1/schools/me');
    expect(res.status).toBe(401);
  });

  it('executes full end-to-end API workflow when MongoDB Atlas is reachable', async () => {
    if (!dbConnected) {
      console.warn('Skipping DB-dependent integration tests: MongoDB Atlas IP not whitelisted');
      return;
    }

    const ts = Date.now();
    // 1. Register School & College
    const schoolReg = await request(app).post('/api/v1/auth/register').send({
      name: 'Test School Rep',
      email: `test_school_${ts}@schoolbridge.demo`,
      password: 'Password123!',
      role: 'school_management',
    });
    expect(schoolReg.status).toBe(201);
    schoolToken = schoolReg.body.data.token;

    const collegeReg = await request(app).post('/api/v1/auth/register').send({
      name: 'Test College Coord',
      email: `test_college_${ts}@schoolbridge.demo`,
      password: 'Password123!',
      role: 'college_management',
    });
    expect(collegeReg.status).toBe(201);
    collegeToken = collegeReg.body.data.token;

    // Negative: duplicate email
    const dupReg = await request(app).post('/api/v1/auth/register').send({
      name: 'Dup',
      email: `test_school_${ts}@schoolbridge.demo`,
      password: 'Password123!',
      role: 'school_management',
    });
    expect(dupReg.status).toBe(409);

    // Negative: RBAC cross-role access
    const adminAccess = await request(app)
      .get('/api/v1/admin/users')
      .set('Authorization', `Bearer ${schoolToken}`);
    expect(adminAccess.status).toBe(403);

    // 2. Complete School & College Profiles
    const schoolProfile = await request(app)
      .put('/api/v1/schools/me')
      .set('Authorization', `Bearer ${schoolToken}`)
      .send({
        name: `Test Govt High School ${ts}`,
        category: 'High School',
        address: '100 Avinashi Rd, Coimbatore',
        district: 'Coimbatore',
        studentStrength: 400,
      });
    expect(schoolProfile.status).toBe(200);

    const collegeProfile = await request(app)
      .put('/api/v1/institutions/me')
      .set('Authorization', `Bearer ${collegeToken}`)
      .send({
        name: `Test Engineering College ${ts}`,
        address: '200 Neelambur, Coimbatore',
        district: 'Coimbatore',
        facultyCoordinator: { name: 'Dr. Test' },
        volunteerCapacity: 30,
      });
    expect(collegeProfile.status).toBe(200);

    // 3. Create Programme Request & Offering
    const reqRes = await request(app)
      .post('/api/v1/requests')
      .set('Authorization', `Bearer ${schoolToken}`)
      .send({
        title: `AI Awareness Workshop ${ts}`,
        category: 'AI & Digital Literacy',
        description: 'Interactive AI workshop for Class 10 students.',
        targetClasses: 'Class 10',
        expectedStudentCount: 60,
        durationHours: 2,
        preferredDateRange: {
          startDate: new Date(Date.now() + 86400000).toISOString(),
          endDate: new Date(Date.now() + 14 * 86400000).toISOString(),
        },
      });
    expect(reqRes.status).toBe(201);
    requestId = reqRes.body.data.request._id;

    const offRes = await request(app)
      .post('/api/v1/offerings')
      .set('Authorization', `Bearer ${collegeToken}`)
      .send({
        title: `Robotics Intro ${ts}`,
        category: 'Science & STEM Experiments',
        description: 'Hands-on robotics kit demonstration.',
        targetClasses: 'Classes 8-10',
        teamCapacity: 5,
        durationHours: 2,
      });
    expect(offRes.status).toBe(201);
    offeringId = offRes.body.data.offering._id;
    expect(offeringId).toBeTruthy();

    // 4. College submits proposal
    const propRes = await request(app)
      .post(`/api/v1/proposals/for-request/${requestId}`)
      .set('Authorization', `Bearer ${collegeToken}`)
      .send({
        programmeOutline: '2-hour AI and Python hands-on session.',
        sessionStructure: '30m theory, 90m lab',
        volunteerCapacity: 5,
        durationHours: 2,
        proposedDates: [new Date(Date.now() + 5 * 86400000).toISOString()],
      });
    expect(propRes.status).toBe(201);
    proposalId = propRes.body.data.proposal._id;

    // 5. Mutual negotiation confirmation
    const schoolAcc = await request(app)
      .post(`/api/v1/negotiations/${proposalId}/actions`)
      .set('Authorization', `Bearer ${schoolToken}`)
      .send({ actionType: 'accept_terms' });
    expect(schoolAcc.status).toBe(200);

    const confirmRes = await request(app)
      .post(`/api/v1/negotiations/${proposalId}/actions`)
      .set('Authorization', `Bearer ${collegeToken}`)
      .send({ actionType: 'accept_terms' });
    expect(confirmRes.status).toBe(200);
    expect(confirmRes.body.data.negotiation.status).toBe('mutually_confirmed');

    // 6. Permission Gate: scheduling MUST fail while permission is pending_submission
    const blockedSession = await request(app)
      .post('/api/v1/sessions')
      .set('Authorization', `Bearer ${schoolToken}`)
      .send({ proposalId });
    expect(blockedSession.status).toBe(400);
    expect(blockedSession.body.error.code).toBe('PERMISSION_UNRESOLVED');

    // Update permission to approved
    const permRes = await request(app)
      .patch(`/api/v1/permissions/${proposalId}`)
      .set('Authorization', `Bearer ${schoolToken}`)
      .send({ status: 'approved', externalReferenceNumber: 'CEO-TEST-001' });
    expect(permRes.status).toBe(200);

    // Now scheduling succeeds
    const sessRes = await request(app)
      .post('/api/v1/sessions')
      .set('Authorization', `Bearer ${schoolToken}`)
      .send({ proposalId });
    expect(sessRes.status).toBe(201);
    sessionId = sessRes.body.data.session._id;

    // 7. Execution: attendance, report, school confirm, feedback
    const attRes = await request(app)
      .post(`/api/v1/execution/${sessionId}/attendance`)
      .set('Authorization', `Bearer ${schoolToken}`)
      .send({ approximateStudentCount: 58, volunteersPresentCount: 5 });
    expect(attRes.status).toBe(200);

    const repRes = await request(app)
      .post(`/api/v1/execution/${sessionId}/completion-report`)
      .set('Authorization', `Bearer ${collegeToken}`)
      .send({ summary: 'Completed AI workshop successfully with 58 students.' });
    expect(repRes.status).toBe(200);

    const schoolConf = await request(app)
      .post(`/api/v1/execution/${sessionId}/confirm-completion`)
      .set('Authorization', `Bearer ${schoolToken}`);
    expect(schoolConf.status).toBe(200);
    expect(schoolConf.body.data.session.schoolCompletionConfirmed).toBe(true);

    const fbRes = await request(app)
      .post(`/api/v1/execution/${sessionId}/feedback`)
      .set('Authorization', `Bearer ${schoolToken}`)
      .send({ rating: 5, comments: 'Excellent session for our students!' });
    expect(fbRes.status).toBe(200);
  }, 30000);
});
