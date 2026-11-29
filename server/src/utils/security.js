import crypto from 'crypto';

/**
 * Sanitize a string for safe use in Content-Disposition download filenames.
 * Produces Visa_[ApplicantName]_[ReferenceNumber].pdf
 */
export function buildSafeVisaFilename(applicantName, referenceNumber) {
  const cleanPart = (val, fallback) =>
    String(val || fallback)
      .trim()
      .replace(/[^a-zA-Z0-9_-]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 60) || fallback;

  const safeName = cleanPart(applicantName, 'Applicant');
  const safeRef = cleanPart(referenceNumber, 'Reference');
  return `Visa_${safeName}_${safeRef}.pdf`;
}

/**
 * Mask passport number for privacy-safe verification logging.
 * Example: "A12345678" -> "*****5678"
 */
export function maskPassportNumber(passportNumber) {
  const cleaned = String(passportNumber || '').trim();
  if (cleaned.length <= 4) return '****';
  return '*'.repeat(cleaned.length - 4) + cleaned.slice(-4);
}

/**
 * One-way SHA-256 hash for IP addresses in logs (avoids storing raw PII).
 */
export function hashIp(ip) {
  if (!ip) return null;
  return crypto.createHash('sha256').update(String(ip)).digest('hex').slice(0, 24);
}

/**
 * Verify PDF magic bytes (%PDF-) so non-PDF files cannot be disguised as PDFs.
 */
export function isValidPdfBuffer(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 5) return false;
  const header = buffer.subarray(0, 5).toString('ascii');
  return header === '%PDF-';
}

/**
 * Compute SHA-256 checksum of an uploaded original file without modifying its bytes.
 */
export function computeSha256(buffer) {
  return crypto.createHash('sha256').update(buffer).digest('hex');
}

/**
 * Normalize passport or reference number for exact, case-insensitive matching.
 */
export function normalizeCredential(value) {
  return String(value || '').trim().toUpperCase();
}
