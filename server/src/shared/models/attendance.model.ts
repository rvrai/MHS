import { Schema, model } from 'mongoose';
import { tenantPlugin } from './plugins/tenant.plugin';

/**
 * Attendance Schema — Daily employee clock-in/out.
 */
const attendanceSchema = new Schema({
  employeeId: { type: Schema.Types.ObjectId, ref: 'Employee', required: true },
  date: { type: Date, required: true },
  checkIn: Date,
  checkOut: Date,
  status: {
    type: String,
    enum: ['present', 'absent', 'halfDay', 'late', 'onLeave', 'holiday'],
    default: 'present',
  },
  lateMinutes: { type: Number, default: 0 },
  overtimeHours: { type: Number, default: 0 },
  notes: String,
}, { timestamps: true });

attendanceSchema.plugin(tenantPlugin);

attendanceSchema.index({ organizationId: 1, employeeId: 1, date: 1 }, { unique: true });
attendanceSchema.index({ organizationId: 1, date: 1 });
attendanceSchema.index({ organizationId: 1, status: 1 });

export const Attendance = model('Attendance', attendanceSchema);