import { Response } from 'express';
import { AuthRequest } from '../../shared/middleware/auth';
import { Patient } from '../../shared/models/patient.model';
import { MedicalHistory } from '../../shared/models/medical-history.model';
import { Visit } from '../../shared/models/visit.model';

/**
 * Patient Controller — Staff Panel
 * Handles patient search (fuzzy), detail viewing, and medical history with alert flags.
 */
class PatientController {
  /** GET /api/patients — Fuzzy search patients within organization */
  async search(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { query, q, search, page = '1', perPage = '20' } = req.query as any;
      const searchTerm = query || q || search || '';
      const filter: any = { organizationId: req.user!.organizationId, isArchived: false };

      if (searchTerm) {
        const regex = { $regex: searchTerm, $options: 'i' };
        filter.$or = [
          { firstName: regex },
          { lastName: regex },
          { medicalRecordNumber: regex },
          { 'contactInfo.phone': regex },
        ];
        // Also search by full name
        const parts = searchTerm.split(/\s+/);
        if (parts.length === 2) {
          filter.$or.push({ firstName: { $regex: parts[0], $options: 'i' }, lastName: { $regex: parts[1], $options: 'i' } });
        }
      }

      const pageNum = parseInt(page);
      const limit = parseInt(perPage);
      const [patients, total] = await Promise.all([
        Patient.find(filter)
          .select('firstName lastName dateOfBirth gender medicalRecordNumber contactInfo hasCriticalAlert hasAnyAlert lastVisitDate bloodGroup')
          .skip((pageNum - 1) * limit).limit(limit).lean(),
        Patient.countDocuments(filter),
      ]);

      // Attach alert flags from medical history
      const patientIds = patients.map((p: any) => p._id);
      const histories = await MedicalHistory.find({ patientId: { $in: patientIds }, isArchived: false }).lean();
      const alertMap = new Map(histories.map((h: any) => [h.patientId.toString(), h]));

      const enriched = patients.map((p: any) => {
        const hist = alertMap.get(p._id.toString());
        const criticalCount = [...(hist?.antecedents || []), ...(hist?.treatments || [])].filter((a: any) => a.alertLevel === 'critical').length;
        const anyAlert = [...(hist?.antecedents || []), ...(hist?.treatments || [])].length > 0;
        return {
          ...p,
          hasCriticalAlert: criticalCount > 0,
          hasAnyAlert: anyAlert,
        };
      });

      res.json({ success: true, data: enriched, meta: { page: pageNum, perPage: limit, total } });
    } catch (error: any) {
      res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: error.message } });
    }
  }

  /** GET /api/patients/:id/history — View patient's complete medical history */
  async getHistory(req: AuthRequest, res: Response): Promise<void> {
    try {
      const patient = await Patient.findById(req.params.id).lean();
      if (!patient) {
        res.status(404).json({ success: false, error: { code: 'PATIENT_NOT_FOUND' } });
        return;
      }

      const [visits, history] = await Promise.all([
        Visit.find({ patientId: req.params.id, isArchived: false }).sort({ date: -1 }).limit(15).lean(),
        MedicalHistory.findOne({ patientId: req.params.id, isArchived: false }).lean(),
      ]);

      const alerts = {
        hasCriticalAlert: false,
        hasAnyAlert: false,
        allergies: [] as string[],
      };
      if (history) {
        const allItems = [...(history.antecedents || []), ...(history.treatments || [])];
        alerts.hasAnyAlert = allItems.length > 0;
        alerts.hasCriticalAlert = allItems.some((a: any) => a.alertLevel === 'critical');
        alerts.allergies = history.treatments?.filter((t: any) => t.category === 'allergy').map((t: any) => t.description) || [];
      }

      res.json({
        success: true,
        data: {
          patient: {
            _id: patient._id,
            firstName: patient.firstName,
            lastName: patient.lastName,
            dateOfBirth: patient.dateOfBirth,
            gender: patient.gender,
            bloodGroup: patient.bloodGroup,
            medicalRecordNumber: patient.medicalRecordNumber,
            contactInfo: patient.contactInfo,
            address: patient.address,
            emergencyContact: patient.emergencyContact,
            insuranceInfo: patient.insuranceInfo,
          },
          visits,
          alerts,
        },
      });
    } catch (error) {
      res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR' } });
    }
  }
}

export const patientController = new PatientController();
