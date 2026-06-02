import { Response } from 'express';
import { AuthRequest } from '../../shared/middleware/auth';
import { Admission } from '../../shared/models/admission.model';
import { Room } from '../../shared/models/room.model';
import { auditFromRequest } from '../../shared/services/audit.service';
import { z } from 'zod';

const createAdmissionSchema = z.object({
  patientId: z.string(),
  doctorId: z.string().optional(),
  admissionDate: z.string(),
  admissionType: z.enum(['emergency', 'elective', 'transfer']).optional(),
  wardType: z.enum(['general', 'semiPrivate', 'private', 'icu', 'nicu', 'picu', 'isolation']).optional(),
  roomId: z.string().optional(),
  bedNumber: z.string().optional(),
  admittingDiagnosis: z.string().optional(),
});

class AdmissionController {
  /** POST /api/admissions */
  async admit(req: AuthRequest, res: Response): Promise<void> {
    try {
      const input = createAdmissionSchema.parse(req.body);

      // Increment room occupancy if roomId provided
      if (input.roomId) {
        const room = await Room.findOne({
          _id: input.roomId,
          organizationId: req.user!.organizationId,
        });

        if (!room) {
          res.status(404).json({ success: false, error: { code: 'ROOM_NOT_FOUND', message: 'Room not found' } });
          return;
        }

        if (room.occupiedBeds >= room.bedCount) {
          res.status(409).json({ success: false, error: { code: 'ROOM_FULL', message: 'Room is full' } });
          return;
        }

        await Room.findByIdAndUpdate(input.roomId, { $inc: { occupiedBeds: 1 } });
      }

      const admission = await Admission.create({
        ...input,
        admissionDate: new Date(input.admissionDate),
        organizationId: req.user!.organizationId,
        branchId: req.user!.branchId,
        doctorId: input.doctorId || req.user!.userId,
      });

      await auditFromRequest(req, 'create', 'admissions', admission._id.toString());
      res.status(201).json({ success: true, data: admission });
    } catch (error: any) {
      if (error.name === 'ZodError') {
        res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', details: error.errors } });
        return;
      }
      res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR' } });
    }
  }

  /** GET /api/admissions */
  async listAdmissions(req: AuthRequest, res: Response): Promise<void> {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const perPage = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 20));
    const skip = (page - 1) * perPage;

    const filter: any = { organizationId: req.user!.organizationId };

    if (req.query.patientId) filter.patientId = req.query.patientId;
    if (req.query.status) filter.status = req.query.status;
    if (req.query.wardType) filter.wardType = req.query.wardType;
    if (req.query.startDate && req.query.endDate) {
      filter.admissionDate = {
        $gte: new Date(req.query.startDate as string),
        $lte: new Date(req.query.endDate as string),
      };
    }

    const [admissions, total] = await Promise.all([
      Admission.find(filter).sort({ admissionDate: -1 }).skip(skip).limit(perPage).lean(),
      Admission.countDocuments(filter),
    ]);

    res.json({ success: true, data: admissions, meta: { page, perPage, total } });
  }

  /** GET /api/admissions/:id */
  async getById(req: AuthRequest, res: Response): Promise<void> {
    const admission = await Admission.findOne({
      _id: req.params.id,
      organizationId: req.user!.organizationId,
    }).lean();

    if (!admission) {
      res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
      return;
    }

    res.json({ success: true, data: admission });
  }

  /** PATCH /api/admissions/:id/transfer */
  async transfer(req: AuthRequest, res: Response): Promise<void> {
    const { toRoomId, toBedNumber, toWardType, reason } = req.body;

    const admission = await Admission.findOne({
      _id: req.params.id,
      organizationId: req.user!.organizationId,
      status: 'admitted',
    });

    if (!admission) {
      res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Active admission not found' } });
      return;
    }

    // Update room occupancy
    if (admission.roomId) {
      await Room.findByIdAndUpdate(admission.roomId, { $inc: { occupiedBeds: -1 } });
    }
    if (toRoomId) {
      await Room.findByIdAndUpdate(toRoomId, { $inc: { occupiedBeds: 1 } });
    }

    admission.transferHistory.push({
      fromBed: admission.bedNumber || '',
      toBed: toBedNumber || '',
      fromWard: admission.wardType || '',
      toWard: toWardType || '',
      transferredAt: new Date(),
      transferredBy: req.user!.userId as any,
      reason: reason || '',
    });

    admission.roomId = toRoomId || admission.roomId;
    admission.bedNumber = toBedNumber || admission.bedNumber;
    admission.wardType = toWardType || admission.wardType;
    await admission.save();

    await auditFromRequest(req, 'transfer', 'admissions', admission._id.toString());
    res.json({ success: true, data: admission });
  }

  /** PATCH /api/admissions/:id/discharge */
  async discharge(req: AuthRequest, res: Response): Promise<void> {
    const { dischargeSummary, dischargeType, dischargeDiagnosis } = req.body;

    const admission = await Admission.findOne({
      _id: req.params.id,
      organizationId: req.user!.organizationId,
      status: 'admitted',
    });

    if (!admission) {
      res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Active admission not found' } });
      return;
    }

    // Decrement room occupancy
    if (admission.roomId) {
      await Room.findByIdAndUpdate(admission.roomId, { $inc: { occupiedBeds: -1 } });
    }

    admission.status = 'discharged';
    admission.dischargeDate = new Date();
    admission.dischargeSummary = dischargeSummary || '';
    admission.dischargeType = dischargeType || null;
    admission.dischargeDiagnosis = dischargeDiagnosis || '';
    await admission.save();

    await auditFromRequest(req, 'discharge', 'admissions', admission._id.toString());
    res.json({ success: true, data: admission });
  }

  /** GET /api/admissions/bed-occupancy */
  async getBedOccupancy(req: AuthRequest, res: Response): Promise<void> {
    const rooms = await Room.find({
      organizationId: req.user!.organizationId,
      isActive: true,
    }).lean();

    const totalBeds = rooms.reduce((sum, r) => sum + r.bedCount, 0);
    const occupiedBeds = rooms.reduce((sum, r) => sum + r.occupiedBeds, 0);

    const byType: any = {};
    for (const r of rooms) {
      if (!byType[r.roomType]) {
        byType[r.roomType] = { total: 0, occupied: 0 };
      }
      byType[r.roomType].total += r.bedCount;
      byType[r.roomType].occupied += r.occupiedBeds;
    }

    res.json({
      success: true,
      data: {
        totalBeds,
        occupiedBeds,
        availableBeds: totalBeds - occupiedBeds,
        byType,
      },
    });
  }
}

export const admissionController = new AdmissionController();