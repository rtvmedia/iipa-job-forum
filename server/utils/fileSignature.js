// A browser sets `file.mimetype` from the file picker/drag-drop — it's just a client-supplied
// string, trivially spoofed by renaming a file or crafting a raw multipart request. This checks
// the actual file bytes (magic numbers) against what was claimed, for the upload types a
// regular (non-admin) user can hit: resumes and avatars.
const SIGNATURES = {
  'image/jpeg': [[0xFF, 0xD8, 0xFF]],
  'image/png':  [[0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]],
  'image/gif':  [[0x47, 0x49, 0x46, 0x38]],
  'image/webp': [[0x52, 0x49, 0x46, 0x46]], // 'RIFF' header; byte 8-11 'WEBP' checked separately below
  'application/pdf': [[0x25, 0x50, 0x44, 0x46]], // '%PDF'
  // .docx (and modern .xlsx/.pptx) are zip archives — 'PK\x03\x04' (or the empty-archive variant PK\x05\x06)
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': [[0x50, 0x4B, 0x03, 0x04], [0x50, 0x4B, 0x05, 0x06]],
  // Legacy .doc — OLE2 compound file header
  'application/msword': [[0xD0, 0xCF, 0x11, 0xE0, 0xA1, 0xB1, 0x1A, 0xE1]],
};

const matchesBytes = (buffer, sig) => sig.every((byte, i) => buffer[i] === byte);

const matchesSignature = (buffer, mimetype) => {
  if (!buffer || buffer.length < 4) return false;

  // SVG is plain-text XML, not a binary format with magic bytes — a loose textual check
  // is the best available signal here.
  if (mimetype === 'image/svg+xml') {
    const head = buffer.slice(0, 1024).toString('utf8').trimStart();
    return (head.startsWith('<?xml') || head.startsWith('<svg')) && /<svg[\s>]/i.test(head);
  }

  const candidates = SIGNATURES[mimetype];
  if (!candidates) return false; // unknown/unsupported mimetype — caller's fileFilter should have excluded it already
  const matches = candidates.some(sig => matchesBytes(buffer, sig));
  if (!matches) return false;
  if (mimetype === 'image/webp') {
    return buffer.length >= 12 && buffer.slice(8, 12).toString('ascii') === 'WEBP';
  }
  return true;
};

module.exports = { matchesSignature };
