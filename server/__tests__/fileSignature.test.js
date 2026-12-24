import { describe, it, expect } from 'vitest';
import { matchesSignature } from '../utils/fileSignature.js';

describe('matchesSignature', () => {
  it('accepts a real PDF (starts with %PDF)', () => {
    const buf = Buffer.from('%PDF-1.4\n%âãÏÓ\n', 'binary');
    expect(matchesSignature(buf, 'application/pdf')).toBe(true);
  });

  it('rejects a text file renamed/relabeled as a PDF', () => {
    const buf = Buffer.from('just some plain text, not a real pdf', 'utf8');
    expect(matchesSignature(buf, 'application/pdf')).toBe(false);
  });

  it('accepts a real PNG (magic bytes) and rejects a fake one', () => {
    const realPng = Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0, 0]);
    expect(matchesSignature(realPng, 'image/png')).toBe(true);
    const fakePng = Buffer.from('<script>alert(1)</script>', 'utf8');
    expect(matchesSignature(fakePng, 'image/png')).toBe(false);
  });

  it('accepts a real JPEG and a real GIF', () => {
    expect(matchesSignature(Buffer.from([0xFF, 0xD8, 0xFF, 0xE0]), 'image/jpeg')).toBe(true);
    expect(matchesSignature(Buffer.from('GIF89a', 'ascii'), 'image/gif')).toBe(true);
  });

  it('accepts a real WEBP (RIFF....WEBP) and rejects a RIFF file that is not WEBP', () => {
    const webp = Buffer.concat([Buffer.from('RIFF', 'ascii'), Buffer.from([0, 0, 0, 0]), Buffer.from('WEBP', 'ascii')]);
    expect(matchesSignature(webp, 'image/webp')).toBe(true);
    const riffButNotWebp = Buffer.concat([Buffer.from('RIFF', 'ascii'), Buffer.from([0, 0, 0, 0]), Buffer.from('WAVE', 'ascii')]);
    expect(matchesSignature(riffButNotWebp, 'image/webp')).toBe(false);
  });

  it('accepts a real DOCX (zip header) and a legacy DOC (OLE header)', () => {
    expect(matchesSignature(Buffer.from([0x50, 0x4B, 0x03, 0x04]), 'application/vnd.openxmlformats-officedocument.wordprocessingml.document')).toBe(true);
    expect(matchesSignature(Buffer.from([0xD0, 0xCF, 0x11, 0xE0, 0xA1, 0xB1, 0x1A, 0xE1]), 'application/msword')).toBe(true);
  });

  it('accepts a real SVG by its text content and rejects non-SVG text', () => {
    expect(matchesSignature(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"></svg>'), 'image/svg+xml')).toBe(true);
    expect(matchesSignature(Buffer.from('<?xml version="1.0"?><svg></svg>'), 'image/svg+xml')).toBe(true);
    expect(matchesSignature(Buffer.from('<html><body>not svg</body></html>'), 'image/svg+xml')).toBe(false);
  });

  it('rejects an unknown/unsupported mimetype outright', () => {
    expect(matchesSignature(Buffer.from([0xFF, 0xD8, 0xFF]), 'application/x-msdownload')).toBe(false);
  });

  it('rejects empty or too-short buffers', () => {
    expect(matchesSignature(Buffer.alloc(0), 'image/png')).toBe(false);
    expect(matchesSignature(null, 'image/png')).toBe(false);
  });
});
