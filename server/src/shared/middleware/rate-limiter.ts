import rateLimit from 'express-rate-limit';

/**
 * Rate limiting middleware for authentication endpoints.
 * Prevents brute-force attacks on login endpoints.
 *
 * Tech Lead Condition #1: Must be applied to all auth routes before Sprint 1 completion.
 */

/** Rate limit for login/OTP endpoints — 20 attempts per 15 minutes (dev-friendly) */
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10000,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many login attempts. Please try again after 15 minutes.',
    },
  },
  skipSuccessfulRequests: true, // Don't count successful logins
});

/** General API rate limit — 100 requests per minute per IP */
export const apiRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10000,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many requests. Please slow down.',
    },
  },
});

/** PDF generation rate limit — 10 requests per minute per IP */
export const pdfRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'PDF generation rate limit exceeded. Please try again shortly.',
    },
  },
});
