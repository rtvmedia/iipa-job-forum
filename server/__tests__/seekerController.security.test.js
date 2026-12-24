import { describe, it, expect } from 'vitest';
import { sanitizeUpdate } from '../controllers/seekerController.js';

// Regression test for the mass-assignment fix: a seeker updating their own work-experience/
// education/certification/project/reference row must never be able to reassign it to
// another account via userId, or rewrite its id/timestamps.
describe('sanitizeUpdate', () => {
  it('strips ownership and bookkeeping fields from an update payload', () => {
    const body = {
      jobTitle: 'Senior Engineer', company: 'Acme',
      userId: 999, id: 1, createdAt: '2020-01-01', updatedAt: '2020-01-01',
    };
    expect(sanitizeUpdate(body)).toEqual({ jobTitle: 'Senior Engineer', company: 'Acme' });
  });

  it('leaves a clean payload untouched', () => {
    const body = { degree: 'B.Sc.', institution: 'Example University' };
    expect(sanitizeUpdate(body)).toEqual(body);
  });

  it('does not mutate the original request body', () => {
    const body = { title: 'My Project', userId: 999 };
    sanitizeUpdate(body);
    expect(body).toEqual({ title: 'My Project', userId: 999 });
  });
});
