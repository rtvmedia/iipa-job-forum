import { describe, it, expect } from 'vitest';
import { parseResumeFields } from '../utils/resumeParser.js';

describe('parseResumeFields', () => {
  it('returns null for empty/whitespace-only text', () => {
    expect(parseResumeFields('')).toBeNull();
    expect(parseResumeFields('   ')).toBeNull();
    expect(parseResumeFields(undefined)).toBeNull();
  });

  it('extracts email, phone, years of experience and skills', () => {
    const text = 'John Doe john.doe@example.com +91 98765 43210 5 years of experience in React and Node.js development. Skilled in AWS, Docker, SQL.';
    const result = parseResumeFields(text);
    expect(result.email).toBe('john.doe@example.com');
    expect(result.phone).toBe('91 98765 43210');
    expect(result.yearsOfExperience).toBe('5');
    expect(result.skills).toEqual(expect.arrayContaining(['React', 'Node.js', 'SQL', 'AWS', 'Docker']));
  });

  it('does not let a trailing "N years" swallow into the phone match', () => {
    const text = 'Contact: +1 (415) 555-0100. I have 8 years of professional experience.';
    const result = parseResumeFields(text);
    expect(result.phone).not.toMatch(/8$/);
    expect(result.yearsOfExperience).toBe('8');
  });

  it('returns null fields (not throw) when nothing matches', () => {
    const result = parseResumeFields('This resume mentions nothing extractable at all.');
    expect(result.email).toBeNull();
    expect(result.phone).toBeNull();
    expect(result.yearsOfExperience).toBeNull();
    expect(result.skills).toEqual([]);
  });
});
