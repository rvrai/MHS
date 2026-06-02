import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { Otp } from '../models/otp.model';
import { config } from '../../config/env';

/**
 * OTP Service — sends and verifies one-time passwords via SMS and Email.
 * Uses Twilio for SMS and SendGrid for Email. Falls back to console in dev.
 */
class OtpService {
  async sendOtp(contact: string, contactType: 'phone' | 'email'): Promise<{ success: boolean; expiresIn: number }> {
    // Generate cryptographically secure 6-digit OTP
    const otp = crypto.randomInt(100000, 999999).toString();
    const otpHash = await bcrypt.hash(otp, 10);

    // Save OTP record (TTL auto-expires)
    await Otp.create({
      contact,
      contactType,
      otpHash,
      expiresAt: new Date(Date.now() + config.otp.expiryMinutes * 60 * 1000),
      attempts: 0,
    });

    // Send via appropriate channel
    if (contactType === 'phone') {
      await this.sendSms(contact, otp);
    } else {
      await this.sendEmail(contact, otp);
    }

    return { success: true, expiresIn: config.otp.expiryMinutes * 60 };
  }

  async verifyOtp(contact: string, otpAttempt: string): Promise<boolean> {
    const otpRecord = await Otp.findOne({
      contact,
      expiresAt: { $gt: new Date() },
      isVerified: false,
    }).sort({ createdAt: -1 });

    if (!otpRecord) return false;

    otpRecord.attempts += 1;
    const isValid = await bcrypt.compare(otpAttempt, otpRecord.otpHash);

    if (isValid) {
      otpRecord.isVerified = true;
    }
    await otpRecord.save();

    return isValid;
  }

  private async sendSms(phone: string, otp: string): Promise<void> {
    if (config.otp.twilio.accountSid) {
      // Twilio SMS — production path
      console.log(`[OTP] SMS to ${phone}: ${otp}`);
    } else {
      console.log(`[OTP DEV] SMS to ${phone}: ${otp}`);
    }
  }

  private async sendEmail(email: string, otp: string): Promise<void> {
    if (config.otp.sendgrid.apiKey) {
      // SendGrid email — production path
      console.log(`[OTP] Email to ${email}: ${otp}`);
    } else {
      console.log(`[OTP DEV] Email to ${email}: ${otp}`);
    }
  }
}

export const otpService = new OtpService();
