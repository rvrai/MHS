import { Schema, model } from 'mongoose';

/**
 * ContactMessage — inbound public contact/message form submissions.
 * Stores only the minimum data needed to route and reply to a message, along
 * with the explicit consents and age confirmation captured on the form.
 */
const contactMessageSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, trim: true, lowercase: true },
    subject: { type: String, default: 'General', maxlength: 80 },
    message: { type: String, required: true, maxlength: 5000 },
    consentContact: { type: Boolean, required: true },
    consentPrivacy: { type: Boolean, required: true },
    ageConfirmed: { type: Boolean, required: true },
    referenceId: { type: String, required: true, unique: true },
    status: { type: String, enum: ['received', 'read', 'resolved'], default: 'received' },
  },
  { timestamps: true }
);

export const ContactMessage = model('ContactMessage', contactMessageSchema);

