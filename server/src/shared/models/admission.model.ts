import { Schema, model } from 'mongoose';
import { tenantPlugin } from './plugins/tenant.plugin';

/**
 * Admission Schema — Inpatient stays, bed assignments, transfers, discharge.
 */
const admissionSchema = new Schema({
  patientId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  doctorId: { type: Schema.Types.ObjectId, ref: 'User' },
  admissionDate: { type: Date, required: true },
  dischargeDate: { type: Date, default: null },
  roomId: { type: Schema.Types.ObjectId, ref: 'Room' },
  roomNumber: String,
  bedNumber: String,
  admissionType: {
    type: String,
    enum: ['emergency', 'elective', 'transfer'],
    default: 'elective',
  },
  status: {
    type: String,
    enum: ['admitted', 'discharged', 'transferred'],
    default: 'admitted',
  },
  dischargeSummary: String,
  dischargeType: {
    type: String,
    enum: ['cured', 'improved', 'lama', 'died', null],
    default: null,
  },
  wardType: {
    type: String,
    enum: ['general', 'semiPrivate', 'private', 'icu', 'nicu', 'picu', 'isolation'],
    default: 'general',
  },
  admittingDiagnosis: String,
  dischargeDiagnosis: String,
  transferHistory: [{
    fromBed: String,
    toBed: String,
    fromWard: String,
    toWard: String,
    transferredAt: Date,
    transferredBy: { type: Schema.Types.ObjectId, ref: 'User' },
    reason: String,
  }],
}, { timestamps: true });

admissionSchema.plugin(tenantPlugin);

admissionSchema.index({ organizationId: 1, patientId: 1, admissionDate: -1 });
admissionSchema.index({ organizationId: 1, status: 1 });
admissionSchema.index({ organizationId: 1, roomId: 1 });

export const Admission = model('Admission', admissionSchema);