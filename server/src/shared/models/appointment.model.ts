import { Schema, model } from 'mongoose';
import { tenantPlugin } from './plugins/tenant.plugin';

/**
 * Appointment Schema — Patient scheduling with doctors.
 */
const appointmentSchema = new Schema({
  patientId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  doctorId: { type: Schema.Types.ObjectId, ref: 'Doctor' },
  appointmentDate: { type: Date, required: true },
  startTime: String,
  endTime: String,
  type: {
    type: String,
    enum: ['consultation', 'followUp', 'emergency', 'routine'],
    default: 'consultation',
  },
  status: {
    type: String,
    enum: ['scheduled', 'confirmed', 'checkedIn', 'inProgress', 'completed', 'cancelled', 'noShow'],
    default: 'scheduled',
  },
  notes: String,
  cancellationReason: String,
  isWalkIn: { type: Boolean, default: false },
  queueNumber: Number,
}, { timestamps: true });

appointmentSchema.plugin(tenantPlugin);

appointmentSchema.index({ organizationId: 1, appointmentDate: 1 });
appointmentSchema.index({ organizationId: 1, doctorId: 1, appointmentDate: 1 });
appointmentSchema.index({ organizationId: 1, patientId: 1 });
appointmentSchema.index({ organizationId: 1, status: 1 });
appointmentSchema.index({ organizationId: 1, branchId: 1, appointmentDate: 1 });

export const Appointment = model('Appointment', appointmentSchema);