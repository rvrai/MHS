import { Response } from 'express';
import { AuthRequest } from '../../shared/middleware/auth';
import { Patient } from '../../shared/models/patient.model';
import { Appointment } from '../../shared/models/appointment.model';
import { ClinicalNote } from '../../shared/models/clinical-note.model';
import { Prescription } from '../../shared/models/prescription.model';
import { auditFromRequest } from '../../shared/services/audit.service';
import { z } from 'zod';

const createPatientSchema = z.object({
  firstName: z.string().min(2).max(100),
  lastName: z.string().min(2).max(100),
  dateOfBirth: z.string().optional(),
  gender: z.enum(['male', 'female', 'other']).optional(),
  bloodGroup: z.enum(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']).nullable().optional(),
  maritalStatus: z.enum(['single', 'married', 'divorced', 'widowed']).nullable().optional(),
  address: z.object({
    street: z.string().optional(),
    city: z.string().optional(),
    state: z.string().optional(),
    postalCode: z.string().optional(),
    country: z.string().optional(),
  }).optional(),
  contactInfo: z.object({
    phone: z.string().optional(),
    email: z.string().email().optional(),
  }).optional(),
  emergencyContact: z.object({
    name: z.string().optional(),
    relationship: z.string().optional(),
    phone: z.string().optional(),
  }).optional(),
  insuranceInfo: z.object({
    provider: z.string().optional(),
    policyNumber: z.string().optional(),
    validUntil: z.string().optional(),
  }).optional(),
});

const updatePatientSchema = createPatientSchema.partial();

class PatientController {
  /** POST /api/patients */
  async create(req: AuthRequest, res: Response): Promise<void> {
    try {
      const input = createPatientSchema.parse(req.body);
      const mrn = `PAT-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

      const patient = await Patient.create({
        ...input,
        dateOfBirth: input.dateOfBirth ? new Date(input.dateOfBirth) : undefined,
        medicalRecordNumber: mrn,
        organizationId: req.user!.organizationId,
        branchId: req.user!.branchId,
        registeredBy: req.user!.userId,
        registeredAt: new Date(),
      });

      await auditFromRequest(req, 'create', 'patients', patient._id.toString());
      res.status(201).json({ success: true, data: patient });
    } catch (error: any) {
      if (error.name === 'ZodError') {
        res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', details: error.errors } });
        return;
      }
      if (error.code === 11000) {
        res.status(409).json({ success: false, error: { code: 'DUPLICATE_MRN', message: 'Medical Record Number already exists' } });
        return;
      }
      res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to create patient' } });
    }
  }

  /** GET /api/patients */
  async list(req: AuthRequest, res: Response): Promise<void> {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const perPage = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 20));
    const skip = (page - 1) * perPage;

    const filter: any = { organizationId: req.user!.organizationId };

    if (req.query.search) {
      filter.$or = [
        { firstName: { $regex: req.query.search, $options: 'i' } },
        { lastName: { $regex: req.query.search, $options: 'i' } },
        { medicalRecordNumber: { $regex: req.query.search, $options: 'i' } },
        { 'contactInfo.phone': { $regex: req.query.search, $options: 'i' } },
      ];
    }

    if (req.query.branchId) {
      filter.branchId = req.query.branchId;
    }

    if (req.query.gender) {
      filter.gender = req.query.gender;
    }

    const [patients, total] = await Promise.all([
      Patient.find(filter).sort({ createdAt: -1 }).skip(skip).limit(perPage).lean(),
      Patient.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: patients,
      meta: { page, perPage, total },
    });
  }

  /** GET /api/patients/search */
  async search(req: AuthRequest, res: Response): Promise<void> {
    const term = req.query.q as string;
    if (!term) {
      res.status(400).json({ success: false, error: { code: 'MISSING_QUERY', message: 'Search term required' } });
      return;
    }

    const patients = await Patient.find({
      organizationId: req.user!.organizationId,
      $or: [
        { firstName: { $regex: term, $options: 'i' } },
        { lastName: { $regex: term, $options: 'i' } },
        { medicalRecordNumber: { $regex: term, $options: 'i' } },
        { 'contactInfo.phone': { $regex: term, $options: 'i' } },
      ],
    }).limit(20).lean();

    res.json({ success: true, data: patients });
  }

  /** GET /api/patients/:id */
  async getById(req: AuthRequest, res: Response): Promise<void> {
    const patient = await Patient.findOne({
      _id: req.params.id,
      organizationId: req.user!.organizationId,
    }).lean();

    if (!patient) {
      res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Patient not found' } });
      return;
    }

    res.json({ success: true, data: patient });
  }

  /** PUT /api/patients/:id */
  async update(req: AuthRequest, res: Response): Promise<void> {
    try {
      const input = updatePatientSchema.parse(req.body);
      const updateData: any = { ...input };
      if (input.dateOfBirth) {
        updateData.dateOfBirth = new Date(input.dateOfBirth);
      }
      if (input.insuranceInfo?.validUntil) {
        updateData.insuranceInfo = {
          ...input.insuranceInfo,
          validUntil: new Date(input.insuranceInfo.validUntil),
        };
      }

      const patient = await Patient.findOneAndUpdate(
        { _id: req.params.id, organizationId: req.user!.organizationId },
        updateData,
        { new: true }
      );

      if (!patient) {
        res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Patient not found' } });
        return;
      }

      await auditFromRequest(req, 'update', 'patients', patient._id.toString());
      res.json({ success: true, data: patient });
    } catch (error: any) {
      if (error.name === 'ZodError') {
        res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', details: error.errors } });
        return;
      }
      res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR' } });
    }
  }

  /** GET /api/patients/:id/medical-history */
  async getMedicalHistory(req: AuthRequest, res: Response): Promise<void> {
    const patient = await Patient.findOne({
      _id: req.params.id,
      organizationId: req.user!.organizationId,
    }).lean();

    if (!patient) {
      res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
      return;
    }

    const [appointments, clinicalNotes, prescriptions] = await Promise.all([
      Appointment.find({
        organizationId: req.user!.organizationId,
        patientId: patient.userId || req.params.id,
      }).sort({ appointmentDate: -1 }).limit(20).lean(),
      ClinicalNote.find({
        organizationId: req.user!.organizationId,
        patientId: patient.userId || req.params.id,
      }).sort({ visitDate: -1 }).limit(20).lean(),
      Prescription.find({
        organizationId: req.user!.organizationId,
        patientId: patient.userId || req.params.id,
      }).sort({ prescriptionDate: -1 }).limit(20).lean(),
    ]);

    res.json({
      success: true,
      data: {
        patient,
        recentAppointments: appointments,
        recentClinicalNotes: clinicalNotes,
        recentPrescriptions: prescriptions,
      },
    });
  }
}

export const patientController = new PatientController();