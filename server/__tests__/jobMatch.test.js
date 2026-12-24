import { describe, it, expect } from 'vitest';
import { computeMatchScore } from '../utils/jobMatch.js';

const job = {
  title: 'Senior Full Stack Developer',
  category: 'IT, Digital, AI & Cybersecurity',
  description: 'We need someone skilled in React and Node.js with strong SQL knowledge.',
  requirements: 'Must know AWS and Docker.',
};

describe('computeMatchScore', () => {
  it('returns null when the seeker has no skills listed', () => {
    expect(computeMatchScore('', job)).toBeNull();
    expect(computeMatchScore(null, job)).toBeNull();
    expect(computeMatchScore(undefined, job)).toBeNull();
  });

  it('scores a full match at 100%', () => {
    const result = computeMatchScore('React, Node.js, SQL, AWS', job);
    expect(result.percent).toBe(100);
    expect(result.matched).toEqual(['React', 'Node.js', 'SQL', 'AWS']);
    expect(result.missing).toEqual([]);
  });

  it('scores a partial match correctly', () => {
    const result = computeMatchScore('React, SQL, Python, Excel', job);
    expect(result.percent).toBe(50);
    expect(result.matched).toEqual(['React', 'SQL']);
    expect(result.missing).toEqual(['Python', 'Excel']);
  });

  it('scores a complete mismatch at 0%', () => {
    const result = computeMatchScore('Photography, Welding', job);
    expect(result.percent).toBe(0);
    expect(result.matched).toEqual([]);
  });

  it('is case-insensitive and trims whitespace around skills', () => {
    const result = computeMatchScore('  react ,  sql  ', job);
    expect(result.percent).toBe(100);
  });
});
