/**
 * Unit tests for the encryption engine.
 * Validates SHA-256 hashing, AES-256-GCM encrypt/decrypt, salt generation,
 * and master key salt protection.
 */
import {
  hashField,
  encryptField,
  decryptField,
  generateOrgSalt,
  encryptSaltWithMasterKey,
  decryptSaltWithMasterKey,
} from '../../shared/utils/encryption';

describe('Encryption Engine', () => {
  const testSalt = 'a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2';
  const testValue = 'test@example.com';

  // === Salt Generation ===
  describe('generateOrgSalt()', () => {
    it('should generate a 64-character hex string (256-bit)', () => {
      const salt = generateOrgSalt();
      expect(salt).toHaveLength(64);
      expect(/^[0-9a-f]+$/.test(salt)).toBe(true);
    });

    it('should generate unique salts on each call', () => {
      const salt1 = generateOrgSalt();
      const salt2 = generateOrgSalt();
      const salt3 = generateOrgSalt();
      expect(salt1).not.toBe(salt2);
      expect(salt1).not.toBe(salt3);
      expect(salt2).not.toBe(salt3);
    });
  });

  // === SHA-256 Hashing ===
  describe('hashField()', () => {
    it('should produce consistent hashes for same input', () => {
      const hash1 = hashField(testSalt, testValue);
      const hash2 = hashField(testSalt, testValue);
      expect(hash1).toBe(hash2);
    });

    it('should produce different hashes for different salts', () => {
      const salt2 = generateOrgSalt();
      const hash1 = hashField(testSalt, testValue);
      const hash2 = hashField(salt2, testValue);
      expect(hash1).not.toBe(hash2);
    });

    it('should be case-insensitive (lowercases input)', () => {
      const hash1 = hashField(testSalt, 'TEST@EXAMPLE.COM');
      const hash2 = hashField(testSalt, 'test@example.com');
      expect(hash1).toBe(hash2);
    });

    it('should trim whitespace from input', () => {
      const hash1 = hashField(testSalt, '  test@example.com  ');
      const hash2 = hashField(testSalt, 'test@example.com');
      expect(hash1).toBe(hash2);
    });

    it('should produce 64-character hex output', () => {
      const hash = hashField(testSalt, testValue);
      expect(hash).toHaveLength(64);
      expect(/^[0-9a-f]+$/.test(hash)).toBe(true);
    });
  });

  // === AES-256-GCM Encrypt/Decrypt ===
  describe('encryptField() and decryptField()', () => {
    it('should encrypt and decrypt back to original value', () => {
      const encrypted = encryptField(testSalt, 'sensitive data here');
      const decrypted = decryptField(testSalt, encrypted);
      expect(decrypted).toBe('sensitive data here');
    });

    it('should produce different ciphertexts for same input (random IV)', () => {
      const enc1 = encryptField(testSalt, 'same text');
      const enc2 = encryptField(testSalt, 'same text');
      expect(enc1).not.toBe(enc2);
      // Both should decrypt to the same value
      expect(decryptField(testSalt, enc1)).toBe('same text');
      expect(decryptField(testSalt, enc2)).toBe('same text');
    });

    it('should fail decryption with wrong salt', () => {
      const encrypted = encryptField(testSalt, 'secret');
      const wrongSalt = generateOrgSalt();
      expect(() => decryptField(wrongSalt, encrypted)).toThrow();
    });

    it('should fail decryption with tampered ciphertext', () => {
      const encrypted = encryptField(testSalt, 'secret');
      const tampered = encrypted.replace(/[a-f]/g, '0');
      expect(() => decryptField(tampered, tampered)).toThrow();
    });

    it('should handle empty strings', () => {
      const encrypted = encryptField(testSalt, '');
      const decrypted = decryptField(testSalt, encrypted);
      expect(decrypted).toBe('');
    });

    it('should handle unicode characters', () => {
      const original = '患者データ 📋 日本語';
      const encrypted = encryptField(testSalt, original);
      const decrypted = decryptField(testSalt, encrypted);
      expect(decrypted).toBe(original);
    });

    it('should handle long text (10KB)', () => {
      const longText = 'x'.repeat(10000);
      const encrypted = encryptField(testSalt, longText);
      const decrypted = decryptField(testSalt, encrypted);
      expect(decrypted).toBe(longText);
    });
  });

  // === Master Key Salt Protection ===
  describe('encryptSaltWithMasterKey() and decryptSaltWithMasterKey()', () => {
    it('should encrypt and decrypt org salt using master key', () => {
      const orgSalt = generateOrgSalt();
      const encryptedSalt = encryptSaltWithMasterKey(orgSalt);
      const decryptedSalt = decryptSaltWithMasterKey(encryptedSalt);
      expect(decryptedSalt).toBe(orgSalt);
    });

    it('should produce different ciphertexts for same salt', () => {
      const orgSalt = generateOrgSalt();
      const enc1 = encryptSaltWithMasterKey(orgSalt);
      const enc2 = encryptSaltWithMasterKey(orgSalt);
      expect(enc1).not.toBe(enc2);
      expect(decryptSaltWithMasterKey(enc1)).toBe(orgSalt);
      expect(decryptSaltWithMasterKey(enc2)).toBe(orgSalt);
    });

    it('should fail decryption with tampered salt ciphertext', () => {
      const orgSalt = generateOrgSalt();
      const encrypted = encryptSaltWithMasterKey(orgSalt);
      const tampered = '00' + encrypted.slice(2);
      expect(() => decryptSaltWithMasterKey(tampered)).toThrow();
    });
  });
});
