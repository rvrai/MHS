import { Schema, model } from 'mongoose';
import { tenantPlugin } from './plugins/tenant.plugin';

/**
 * Employee Schema — HR records linked to a User.
 */
const employeeSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User' },
  employeeCode: { type: String, required: true, trim: true },
  department: String,
  designation: String,
  dateOfJoining: Date,
  employmentType: {
    type: String,
    enum: ['permanent', 'contract', 'probation', 'partTime'],
    default: 'permanent',
  },
  salary: {
    basic: { type: Number, default: 0 },
    hra: { type: Number, default: 0 },
    conveyance: { type: Number, default: 0 },
    medical: { type: Number, default: 0 },
    special: { type: Number, default: 0 },
    gross: { type: Number, default: 0 },
  },
  bankDetails: {
    accountNumber: String,
    bankName: String,
    ifscCode: String,
  },
  emergencyContact: {
    name: String,
    relationship: String,
    phone: String,
  },
  documents: [{
    type: { type: String },
    url: String,
    uploadedAt: { type: Date, default: Date.now },
  }],
  status: {
    type: String,
    enum: ['active', 'inactive', 'terminated'],
    default: 'active',
  },
  terminationDate: { type: Date, default: null },
}, { timestamps: true });

employeeSchema.plugin(tenantPlugin);

employeeSchema.index({ organizationId: 1, employeeCode: 1 }, { unique: true });
employeeSchema.index({ organizationId: 1, department: 1 });
employeeSchema.index({ organizationId: 1, status: 1 });

export const Employee = model('Employee', employeeSchema);