import { Schema, model } from 'mongoose';

const otpSchema = new Schema({
  contact: { type: String, required: true },
  contactType: { type: String, enum: ['phone', 'email'], required: true },
  otpHash: { type: String, required: true },
  expiresAt: { type: Date, required: true },
  attempts: { type: Number, default: 0 },
  isVerified: { type: Boolean, default: false },
}, { timestamps: true });

otpSchema.index({ contact: 1, contactType: 1 });
otpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const Otp = model('Otp', otpSchema);
