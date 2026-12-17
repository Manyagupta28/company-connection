import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import request from 'supertest';

import app from '../app.js';
import { env } from '../config/env.js';
import { User } from '../models/index.js';
import { evaluateJobEligibility, compareSkills } from '../utils/eligibility.js';
import { extractSectionsFromText } from '../services/resumeParser.js';
import { stripPII, reviewResumeWithAI, generatePlacementChatReply } from '../services/geminiService.js';

describe('Company Connection API & Security Tests', () => {
  it('GET /api/health returns 200 ok', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'ok');
    assert.equal(res.body.service, 'company-connection-api');
  });

  it('POST /api/auth/register rejects self-registration as admin', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Rogue Admin',
      email: 'rogue@example.com',
      password: 'Password123',
      role: 'admin',
    });
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
  });

  it('Protected routes reject unauthenticated requests with 401', async () => {
    const endpoints = [
      { method: 'get', path: '/api/students/profile' },
      { method: 'get', path: '/api/admin/overview' },
      { method: 'get', path: '/api/chat/conversations' },
      { method: 'post', path: '/api/applications' },
    ];

    for (const ep of endpoints) {
      const res = await request(app)[ep.method](ep.path);
      assert.equal(res.status, 401, `Expected 401 for ${ep.path}, got ${res.status}`);
    }
  });

  it('RBAC blocks student token from admin and employee routes (403)', async () => {
    const originalFindById = User.findById;
    User.findById = () => ({
      select: async () => ({
        _id: '507f1f77bcf86cd799439011',
        name: 'Test Student',
        email: 'student@test.dev',
        role: 'student',
        status: 'active',
      }),
    });

    try {
      const studentToken = jwt.sign(
        { id: '507f1f77bcf86cd799439011', role: 'student' },
        env.jwtSecret,
        { expiresIn: '1h' }
      );

      const adminRes = await request(app)
        .get('/api/admin/overview')
        .set('Authorization', `Bearer ${studentToken}`);
      assert.equal(adminRes.status, 403);

      const empRes = await request(app)
        .get('/api/employees/profile')
        .set('Authorization', `Bearer ${studentToken}`);
      assert.equal(empRes.status, 403);
    } finally {
      User.findById = originalFindById;
    }
  });

  it('Multer rejects non-PDF/DOCX file uploads on student resume route', async () => {
    const originalFindById = User.findById;
    User.findById = () => ({
      select: async () => ({
        _id: '507f1f77bcf86cd799439011',
        name: 'Test Student',
        email: 'student@test.dev',
        role: 'student',
        status: 'active',
      }),
    });

    try {
      const studentToken = jwt.sign(
        { id: '507f1f77bcf86cd799439011', role: 'student' },
        env.jwtSecret,
        { expiresIn: '1h' }
      );

      const res = await request(app)
        .post('/api/students/resume')
        .set('Authorization', `Bearer ${studentToken}`)
        .attach('resume', Buffer.from('plain text'), {
          filename: 'notes.txt',
          contentType: 'text/plain',
        });

      assert.equal(res.status, 400);
      assert.match(res.body.message, /PDF and DOCX/i);
    } finally {
      User.findById = originalFindById;
    }
  });
});

describe('Deterministic Eligibility, Skill Gap & Gemini Guardrails', () => {
  it('evaluateJobEligibility checks CGPA, graduation year, and degree accurately', () => {
    const student = { course: 'B.Tech', graduationYear: 2027, marks: { cgpa: 6.5 } };
    const job = { eligibility: { minCgpa: 7.5, graduationYears: [2027], degrees: ['B.Tech'] } };
    const result = evaluateJobEligibility(student, job);

    assert.equal(result.isEligible, false);
    assert.ok(result.reasons.some((r) => r.includes('minimum CGPA 7.5')));
  });

  it('compareSkills identifies matched and missing skills case-insensitively', () => {
    const { matchedSkills, missingSkills } = compareSkills(
      ['react', 'Node.js', 'mongodb'],
      ['React', 'MongoDB', 'Docker', 'SQL']
    );
    assert.deepEqual(matchedSkills, ['React', 'MongoDB']);
    assert.deepEqual(missingSkills, ['Docker', 'SQL']);
  });

  it('stripPII redacts emails and phone numbers before AI calls', () => {
    const cleaned = stripPII('Contact Riya at riya.sharma@college.edu or +91 98765-43210.');
    assert.ok(!cleaned.includes('riya.sharma@college.edu'));
    assert.ok(!cleaned.includes('98765-43210'));
    assert.ok(cleaned.includes('[EMAIL_REDACTED]'));
    assert.ok(cleaned.includes('[PHONE_REDACTED]'));
  });

  it('extractSectionsFromText detects technical skills cleanly', () => {
    const parsed = extractSectionsFromText('Skills\nReact, Node.js, MongoDB, SQL, DSA');
    assert.ok(parsed.skills.includes('React'));
    assert.ok(parsed.skills.includes('MongoDB'));
  });

  it('Gemini service fails gracefully with 503 when GEMINI_API_KEY is missing', async () => {
    const originalApiKey = env.geminiApiKey;
    env.geminiApiKey = '';
    try {
      await assert.rejects(
        () => reviewResumeWithAI({ resumeText: 'Sample student resume with React and Node.js' }),
        (err) => err.statusCode === 503 && /not configured/i.test(err.message)
      );
      await assert.rejects(
        () => generatePlacementChatReply({ messages: [{ sender: 'user', message: 'Hi' }] }),
        (err) => err.statusCode === 503
      );
    } finally {
      env.geminiApiKey = originalApiKey;
    }
  });
});

