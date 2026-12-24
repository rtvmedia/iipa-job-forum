import { describe, it, expect } from 'vitest';
import { isValidLinkedIn, normalizeLinkedIn } from '../utils/validators.js';

describe('isValidLinkedIn', () => {
  it('accepts valid LinkedIn profile URLs in several forms', () => {
    expect(isValidLinkedIn('https://www.linkedin.com/in/johndoe')).toBe(true);
    expect(isValidLinkedIn('linkedin.com/in/johndoe')).toBe(true);
    expect(isValidLinkedIn('www.linkedin.com/in/john-doe-123')).toBe(true);
    expect(isValidLinkedIn('http://linkedin.com/in/john.doe')).toBe(true);
  });

  it('rejects non-LinkedIn or malformed URLs', () => {
    expect(isValidLinkedIn('https://facebook.com/in/johndoe')).toBe(false);
    expect(isValidLinkedIn('not a url')).toBe(false);
    expect(isValidLinkedIn('')).toBe(false);
    expect(isValidLinkedIn(null)).toBe(false);
    expect(isValidLinkedIn(undefined)).toBe(false);
  });
});

describe('normalizeLinkedIn', () => {
  it('adds https:// when no protocol is present', () => {
    expect(normalizeLinkedIn('linkedin.com/in/johndoe')).toBe('https://linkedin.com/in/johndoe');
  });

  it('leaves an existing protocol untouched', () => {
    expect(normalizeLinkedIn('http://linkedin.com/in/johndoe')).toBe('http://linkedin.com/in/johndoe');
    expect(normalizeLinkedIn('https://linkedin.com/in/johndoe')).toBe('https://linkedin.com/in/johndoe');
  });
});
