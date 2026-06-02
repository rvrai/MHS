import crypto from 'crypto';
import { config } from '../../config/env';

/**
 * Encryption utility for field-level data protection.
 *
 * Uses two strategies:
 * 1. SHA-256 one-way hash (for searchable fields like email hash, phone hash)
 *    - Formula: SHA-256(orgSalt + fieldValue)
 *    - Irreversible — used for lookup matching only
 *
 * 2. AES-256-GCM symmetric encryption (for decryptable fields like email, phone, notes)
 *    - Key derived from orgSalt via scrypt
 *    - Used when the original value needs to be recovered (OTP sending, display)
 */

/**
 * Generates a cryptographically secure random salt for a new organization.
 * 256-bit (32 bytes) random value, encoded as hex.
 */
export function generateOrgSalt(): string {
  return crypto.randomBytes(config.encryption.saltBytes).toString('hex');
}

/**
 * One-way hash for searchable fields (email, phone).
 * Same input + same salt always produces the same hash, enabling exact-match lookups.
 */
export function hashField(orgSalt: string, value: string): string {
  return crypto
    .createHash('sha256')
    .update(orgSalt + value.toLowerCase().trim())
    .digest('hex');
}

/**
 * Encrypts a field value using AES-256-GCM.
 * Returns format: "iv:authTag:ciphertext" (all hex-encoded).
 */
export function encryptField(orgSalt: string, value: string): string {
  // Derive 32-byte key from org salt using scrypt (key derivation function)
  const key = crypto.scryptSync(orgSalt, 'mhs-field-encryption', 32);

  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);

  let encrypted = cipher.update(value, 'utf8', 'hex');
  encrypted += cipher.final('hex');

  const authTag = cipher.getAuthTag();

  // Format: iv:authTag:ciphertext
  return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted}`;
}

/**
 * Decrypts a field value encrypted with encryptField().
 * Returns the original plaintext value.
 */
export function decryptField(orgSalt: string, encryptedValue: string): string {
  const parts = encryptedValue.split(':');
  if (parts.length !== 3) {
    throw new Error('Invalid encrypted value format');
  }

  const [ivHex, authTagHex, ciphertext] = parts;
  const key = crypto.scryptSync(orgSalt, 'mhs-field-encryption', 32);

  const decipher = crypto.createDecipheriv(
    'aes-256-gcm',
    key,
    Buffer.from(ivHex, 'hex')
  );
  decipher.setAuthTag(Buffer.from(authTagHex, 'hex'));

  let decrypted = decipher.update(ciphertext, 'hex', 'utf8');
  decrypted += decipher.final('utf8');

  return decrypted;
}

/**
 * Encrypts the organization salt itself with the master key for secure storage.
 * The salt must be recoverable because it's used to encrypt/decrypt all org data.
 */
export function encryptSaltWithMasterKey(salt: string): string {
  const key = crypto.scryptSync(config.encryption.masterKey, 'mhs-salt-key', 32);
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);

  let encrypted = cipher.update(salt, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  const authTag = cipher.getAuthTag();

  return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted}`;
}

/**
 * Decrypts the organization salt using the master key.
 * Called at request time to retrieve the org salt for field encryption/decryption.
 * The decrypted salt is kept in-memory only and never logged or exposed in API responses.
 */
export function decryptSaltWithMasterKey(encryptedSalt: string): string {
  const parts = encryptedSalt.split(':');
  if (parts.length !== 3) {
    throw new Error('Invalid encrypted salt format');
  }

  const [ivHex, authTagHex, ciphertext] = parts;
  const key = crypto.scryptSync(config.encryption.masterKey, 'mhs-salt-key', 32);

  const decipher = crypto.createDecipheriv(
    'aes-256-gcm',
    key,
    Buffer.from(ivHex, 'hex')
  );
  decipher.setAuthTag(Buffer.from(authTagHex, 'hex'));

  let decrypted = decipher.update(ciphertext, 'hex', 'utf8');
  decrypted += decipher.final('utf8');

  return decrypted;
}
