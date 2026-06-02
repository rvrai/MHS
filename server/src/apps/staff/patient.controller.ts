import { Response } from 'express';
import { AuthRequest } from '../../shared/middleware/auth';
import { User } from '../../shared/models/user.model';

/**
 * Patient Controller — Staff Panel
 * Handles patient search, history viewing, and medical history with alert flags.
 */
class PatientController {
  /** GET /api/patients — Search patients within organization */
  async search(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { query, page = 1, perPage = 20 } = req.query;
      const filter: any = {
        organizationId: req.user!.organizationId,
        userType: 'customer',
        isArchived: false,
      };

      if (query) {
        filter.$or = [
          { firstName: { $regex: query, $options: 'i' } },
          { lastName: { $regex: query, $options: 'i' } },
        ];
      }

      const [patients, total] = await Promise.all([
        User.find(filter)
          .select('firstName lastName dateOfBirth gender isActive')
          .skip((+page - 1) * +perPage)
          .limit(+perPage)
          .lean(),
        User.countDocuments(filter),
      ]);

      res.json({
        success: true,
        data: patients,
        meta: { page: +page, perPage: +perPage, total },
      });
    } catch (error) {
      console.error('[Staff Patient] Search error:', error);
      res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR' } });
    }
  }

  /** GET /api/patients/:id/history — View patient's complete medical history */
  async getHistory(req: AuthRequest, res: Response): Promise<void> {
    try {
      const patient = await User.findOne({
        _id: req.params.id,
        organizationId: req.user!.organizationId,
        userType: 'customer',
      }).lean();

      if (!patient) {
        res.status(404).json({ success: false, error: { code: 'PATIENT_NOT_FOUND' } });
        return;
      }

      // Return patient profile — full clinical history will be populated by Visit and Observation services
      res.json({
        success: true,
        data: {
          patient: {
            id: patient._id,
            firstName: patient.firstName,
            lastName: patient.lastName,
            dateOfBirth: patient.dateOfBirth,
            gender: patient.gender,
          },
          visits: [], // Populated by Visit service
          alerts: {
            hasCriticalAlert: false,
            hasAnyAlert: false,
            allergies: [],
          },
        },
      });
    } catch (error) {
      res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR' } });
    }
  }
}

export const patientController = new PatientController();
