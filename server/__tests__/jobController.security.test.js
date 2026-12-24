import { describe, it, expect } from 'vitest';
import { containsPayToApplyLanguage, RECRUITER_EDITABLE_FIELDS } from '../controllers/jobController.js';

describe('containsPayToApplyLanguage', () => {
  it('flags obvious pay-to-apply phrasing', () => {
    expect(containsPayToApplyLanguage('Pay a registration fee to apply')).toBe(true);
    expect(containsPayToApplyLanguage('A refundable security deposit is required')).toBe(true);
  });

  it('does not flag an honest no-fee disclosure', () => {
    expect(containsPayToApplyLanguage('IIPA Jobs never charges a registration fee')).toBe(false);
    expect(containsPayToApplyLanguage('No processing fee is ever required')).toBe(false);
  });

  it('ignores clean job descriptions', () => {
    expect(containsPayToApplyLanguage('We are hiring a senior electrical engineer', 'Acme Co')).toBe(false);
  });
});

// Regression test for the mass-assignment fix: a recruiter's own job-update endpoint
// must never let moderation/ownership fields through, no matter what the client sends.
describe('RECRUITER_EDITABLE_FIELDS whitelist', () => {
  const FORBIDDEN_FIELDS = ['approvalStatus', 'isActive', 'recruiterId', 'coordinatorId', 'id', 'createdAt', 'updatedAt'];

  it('excludes every moderation/ownership field', () => {
    for (const field of FORBIDDEN_FIELDS) {
      expect(RECRUITER_EDITABLE_FIELDS).not.toContain(field);
    }
  });

  it('still includes the legitimate content fields a recruiter needs to edit', () => {
    for (const field of ['title', 'company', 'description', 'requirements', 'salaryMin', 'salaryMax']) {
      expect(RECRUITER_EDITABLE_FIELDS).toContain(field);
    }
  });

  it('simulated whitelist-filter drops a malicious payload\'s extra fields', () => {
    const maliciousBody = { title: 'Updated Title', approvalStatus: 'approved', isActive: true, recruiterId: 999 };
    const updates = {};
    for (const field of RECRUITER_EDITABLE_FIELDS) {
      if (maliciousBody[field] !== undefined) updates[field] = maliciousBody[field];
    }
    expect(updates).toEqual({ title: 'Updated Title' });
  });
});
