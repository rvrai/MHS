import { Response } from 'express';
import { z } from 'zod';
import crypto from 'crypto';
import { ContactMessage } from '../../shared/models/contact-message.model';

/**
 * ContactController — handles public contact form submissions.
 *
 * Enforces data minimization (only name/email/subject/message), requires all
 * consents (contact, privacy, age) before accepting the message, and returns a
 * human-readable reference id for the "Thank you" confirmation.
 */
const contactSchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email(),
  subject: z.string().max(80).optional().default('General'),
  message: z.string().min(5).max(5000),
  consentContact: z.boolean(),
  consentPrivacy: z.boolean(),
  ageConfirmed: z.boolean(),
});

class ContactController {
  /** POST /api/contact */
  async submit(req: any, res: Response): Promise<void> {
    try {
      const input = contactSchema.parse(req.body ?? {});

      if (!input.consentContact || !input.consentPrivacy || !input.ageConfirmed) {
        res.status(400).json({
          success: false,
          error: { code: 'CONSENT_REQUIRED', message: 'All consents are required to send a message.' },
        });
        return;
      }

      const referenceId = `MSG-${Date.now().toString(36).toUpperCase()}-${crypto
        .randomBytes(3)
        .toString('hex')
        .toUpperCase()}`;

      await ContactMessage.create({ ...input, referenceId, status: 'received' });

      res.status(201).json({
        success: true,
        data: { referenceId, message: 'Message received' },
      });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: error?.issues?.[0]?.message || error?.message || 'Invalid request',
        },
      });
    }
  }
}

export const contactController = new ContactController();
