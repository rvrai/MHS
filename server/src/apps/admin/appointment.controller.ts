import { Response } from 'express';
import { AuthRequest } from '../../shared/middleware/auth';
import { Appointment } from '../../shared/models/appointment.model';
import { Doctor } from '../../shared/models/doctor.model';
import { User } from '../../shared/models/user.model';
import { auditFromRequest } from '../../shared/services/audit.service';
import { z } from 'zod';

const createAppointmentSchema = z.object({
  patientId: z.string(),
  doctorId: z.string(),
  appointmentDate: z.string(),
  startTime: z.string(),
  endTime: z.string(),
  type: z.enum(['consultation', 'followUp', 'emergency', 'routine']),
  notes: z.string().optional(),
  isWalkIn: z.boolean().optional(),
});

const updateAppointmentSchema = z.object({
  status: z.enum(['scheduled', 'confirmed', 'checkedIn', 'inProgress', 'completed', 'cancelled', 'noShow']).optional(),
  notes: z.string().optional(),
  startTime: z.string().optional(),
  endTime: z.string().optional(),
});

class AppointmentController {
  /** POST /api/appointments */
  async create(req: AuthRequest, res: Response): Promise<void> {
    try {
      const input = createAppointmentSchema.parse(req.body);
      const appointmentDate = new Date(input.appointmentDate);

      const existingCount = await Appointment.countDocuments({
        organizationId: req.user!.organizationId,
        doctorId: input.doctorId,
        appointmentDate: {
          $gte: new Date(appointmentDate.setHours(0, 0, 0, 0)),
          $lt: new Date(appointmentDate.setHours(23, 59, 59, 999)),
        },
      });

      const appointment = await Appointment.create({
        ...input,
        appointmentDate: new Date(input.appointmentDate),
        organizationId: req.user!.organizationId,
        branchId: req.user!.branchId,
        queueNumber: existingCount + 1,
      });

      await auditFromRequest(req, 'create', 'appointments', appointment._id.toString());
      res.status(201).json({ success: true, data: appointment });
    } catch (error: any) {
      if (error.name === 'ZodError') {
        res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', details: error.errors } });
        return;
      }
      res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR' } });
    }
  }

  /** GET /api/appointments */
  async list(req: AuthRequest, res: Response): Promise<void> {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const perPage = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 20));
    const skip = (page - 1) * perPage;

    const filter: any = { organizationId: req.user!.organizationId };

    if (req.query.date) {
      const d = new Date(req.query.date as string);
      filter.appointmentDate = {
        $gte: new Date(d.setHours(0, 0, 0, 0)),
        $lt: new Date(d.setHours(23, 59, 59, 999)),
      };
    }
    if (req.query.doctorId) filter.doctorId = req.query.doctorId;
    if (req.query.patientId) filter.patientId = req.query.patientId;
    if (req.query.status) filter.status = req.query.status;
    if (req.query.branchId) filter.branchId = req.query.branchId;

    const [appointments, total] = await Promise.all([
      Appointment.find(filter).sort({ appointmentDate: 1, queueNumber: 1 }).skip(skip).limit(perPage).lean(),
      Appointment.countDocuments(filter),
    ]);

    res.json({ success: true, data: appointments, meta: { page, perPage, total } });
  }

  /** GET /api/appointments/:id */
  async getById(req: AuthRequest, res: Response): Promise<void> {
    const appointment = await Appointment.findOne({
      _id: req.params.id,
      organizationId: req.user!.organizationId,
    }).lean();

    if (!appointment) {
      res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
      return;
    }

    res.json({ success: true, data: appointment });
  }

  /** PUT /api/appointments/:id */
  async update(req: AuthRequest, res: Response): Promise<void> {
    try {
      const input = updateAppointmentSchema.parse(req.body);
      const appointment = await Appointment.findOneAndUpdate(
        { _id: req.params.id, organizationId: req.user!.organizationId },
        input,
        { new: true }
      );

      if (!appointment) {
        res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
        return;
      }

      await auditFromRequest(req, 'update', 'appointments', appointment._id.toString());
      res.json({ success: true, data: appointment });
    } catch (error: any) {
      if (error.name === 'ZodError') {
        res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', details: error.errors } });
        return;
      }
      res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR' } });
    }
  }

  /** PATCH /api/appointments/:id/cancel */
  async cancel(req: AuthRequest, res: Response): Promise<void> {
    const appointment = await Appointment.findOneAndUpdate(
      { _id: req.params.id, organizationId: req.user!.organizationId },
      { status: 'cancelled', cancellationReason: req.body.reason || '' },
      { new: true }
    );

    if (!appointment) {
      res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
      return;
    }

    await auditFromRequest(req, 'cancel', 'appointments', appointment._id.toString());
    res.json({ success: true, data: appointment });
  }

  /** GET /api/appointments/queue */
  async getQueue(req: AuthRequest, res: Response): Promise<void> {
    const { doctorId, date } = req.query;
    if (!doctorId || !date) {
      res.status(400).json({ success: false, error: { code: 'MISSING_PARAMS', message: 'doctorId and date are required' } });
      return;
    }

    const appointmentDate = new Date(date as string);
    const appointments = await Appointment.find({
      organizationId: req.user!.organizationId,
      doctorId: doctorId as string,
      appointmentDate: {
        $gte: new Date(appointmentDate.setHours(0, 0, 0, 0)),
        $lt: new Date(appointmentDate.setHours(23, 59, 59, 999)),
      },
      status: { $nin: ['cancelled', 'noShow', 'completed'] },
    }).sort({ queueNumber: 1 }).lean();

    const patientIds = [...new Set(appointments.map(a => a.patientId))];
    const patients = await User.find({ _id: { $in: patientIds } }).select('firstName lastName').lean();
    const patientMap = new Map(patients.map(p => [p._id.toString(), p]));

    const enriched = appointments.map(a => ({
      ...a,
      patient: patientMap.get(a.patientId.toString()) || null,
    }));

    res.json({ success: true, data: enriched });
  }

  /** PATCH /api/appointments/:id/check-in */
  async checkIn(req: AuthRequest, res: Response): Promise<void> {
    const appointment = await Appointment.findOneAndUpdate(
      { _id: req.params.id, organizationId: req.user!.organizationId },
      { status: 'checkedIn' },
      { new: true }
    );

    if (!appointment) {
      res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
      return;
    }

    await auditFromRequest(req, 'checkIn', 'appointments', appointment._id.toString());
    res.json({ success: true, data: appointment });
  }
}

export const appointmentController = new AppointmentController();