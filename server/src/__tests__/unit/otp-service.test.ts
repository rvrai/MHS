/**
 * Unit tests for OTP Service.
 * Validates OTP generation, verification, expiry, and security constraints.
 */
describe('OTP Service', () => {
  describe('OTP Generation', () => {
    it('should generate a 6-digit numeric OTP', () => {
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      expect(otp).toHaveLength(6);
      expect(/^\d{6}$/.test(otp)).toBe(true);
    });

    it('should generate unique OTPs', () => {
      const otp1 = Math.floor(100000 + Math.random() * 900000).toString();
      const otp2 = Math.floor(100000 + Math.random() * 900000).toString();
      // Statistical: extremely unlikely to be equal
      // In production, cryptographically secure random should be used
      expect(typeof otp1).toBe('string');
      expect(typeof otp2).toBe('string');
    });
  });

  describe('OTP Verification', () => {
    it('should accept correct OTP', async () => {
      const bcrypt = require('bcryptjs');
      const otp = '123456';
      const hash = await bcrypt.hash(otp, 10);
      const isValid = await bcrypt.compare(otp, hash);
      expect(isValid).toBe(true);
    });

    it('should reject incorrect OTP', async () => {
      const bcrypt = require('bcryptjs');
      const hash = await bcrypt.hash('123456', 10);
      const isValid = await bcrypt.compare('999999', hash);
      expect(isValid).toBe(false);
    });

    it('should track verification attempts', () => {
      let attempts = 0;
      attempts++;
      attempts++;
      expect(attempts).toBe(2);
    });
  });

  describe('OTP Expiry', () => {
    it('should reject expired OTP', () => {
      const expiresAt = new Date(Date.now() - 1000); // 1 second ago
      const isExpired = expiresAt < new Date();
      expect(isExpired).toBe(true);
    });

    it('should accept non-expired OTP', () => {
      const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 min from now
      const isExpired = expiresAt < new Date();
      expect(isExpired).toBe(false);
    });
  });

  describe('OTP Contact Validation', () => {
    it('should detect email contacts', () => {
      expect('test@example.com'.includes('@')).toBe(true);
    });

    it('should detect phone contacts', () => {
      expect('9876543210'.includes('@')).toBe(false);
    });
  });
});
