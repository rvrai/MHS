import { Response } from 'express';
import { AuthRequest, generateToken } from '../../shared/middleware/auth';
import { User } from '../../shared/models/user.model';
import { otpService } from '../../shared/services/otp.service';
import { config } from '../../config/env';
import { z } from 'zod';

const requestOtpSchema = z.object({ contact: z.string().min(5) });
const verifyOtpSchema = z.object({ contact: z.string().min(5), otp: z.string().length(6) });

class CustomerAuthController {
  /** POST /api/auth/request-otp */
  async requestOtp(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { contact } = requestOtpSchema.parse(req.body);
      const contactType = contact.includes('@') ? 'email' : 'phone';
      const result = await otpService.sendOtp(contact, contactType);
      res.json({ success: true, data: { message: 'OTP sent', expiresIn: result.expiresIn } });
    } catch (error: any) {
      res.status(500).json({ success: false, error: { code: 'OTP_SEND_FAILED' } });
    }
  }

  /** POST /api/auth/verify-otp */
  async verifyOtp(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { contact, otp } = verifyOtpSchema.parse(req.body);
      const isValid = await otpService.verifyOtp(contact, otp);

      if (!isValid) {
        res.status(401).json({ success: false, error: { code: 'INVALID_OTP', message: 'Invalid or expired OTP' } });
        return;
      }

      // Find or create patient user
      let user = await User.findOne({ phoneHash: { $exists: true }, userType: 'customer', isArchived: false });
      if (!user) {
        user = await User.create({ userType: 'customer', firstName: 'Patient', lastName: '', authMethod: 'otp', otpEnabled: true });
      }

      const token = generateToken({
        userId: user._id.toString(),
        organizationId: user.organizationId?.toString() || null,
        userType: 'customer',
        panel: 'customer',
        expiresIn: config.jwt.accessExpiry,
      });

      res.json({ success: true, data: { token, user: { userId: user._id, isNewUser: !user.firstName } } });
    } catch (error) {
      res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR' } });
    }
  }
}

export const customerAuthController = new CustomerAuthController();
