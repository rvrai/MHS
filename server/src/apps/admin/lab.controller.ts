import { Response } from 'express';
import { AuthRequest } from '../../shared/middleware/auth';
import { LabTest } from '../../shared/models/lab-test.model';
import { auditFromRequest } from '../../shared/services/audit.service';
import { z } from 'zod';

const createLabTestSchema = z.object({
  patientId: z.string(),
  doctorId: z.string().optional(),
  testName: z.string().min(2).max(200),
  category: z.enum(['hematology', 'biochemistry', 'microbiology', 'immunology', 'urinalysis',
    'histopathology', 'cytology', 'genetics', 'serology', 'endocrinology', 'other']),
  subCategory: z.string().optional(),
  specimenType: z.enum(['blood', 'urine', 'stool', 'sputum', 'swab', 'tissue', 'fluid', 'other']).optional(),
  urgency: z.enum(['routine', 'urgent', 'stat']).optional(),
  notes: z.string().optional(),
});

class LabController {
  /** POST /api/lab/tests */
  async createTest(req: AuthRequest, res: Response): Promise<void> {
    try {
      const input = createLabTestSchema.parse(req.body);
      const test = await LabTest.create({
        ...input,
        organizationId: req.user!.organizationId,
        branchId: req.user!.branchId,
        doctorId: input.doctorId || req.user!.userId,
      });
      await auditFromRequest(req, 'create', 'lab_tests', test._id.toString());
      res.status(201).json({ success: true, data: test });
    } catch (error: any) {
      if (error.name === 'ZodError') {
        res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', details: error.errors } });
        return;
      }
      res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR' } });
    }
  }

  /** GET /api/lab/tests */
  async listTests(req: AuthRequest, res: Response): Promise<void> {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const perPage = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 20));
    const skip = (page - 1) * perPage;

    const filter: any = { organizationId: req.user!.organizationId };

    if (req.query.patientId) filter.patientId = req.query.patientId;
    if (req.query.status) filter.status = req.query.status;
    if (req.query.category) filter.category = req.query.category;
    if (req.query.urgency) filter.urgency = req.query.urgency;
    if (req.query.startDate && req.query.endDate) {
      filter.testDate = {
        $gte: new Date(req.query.startDate as string),
        $lte: new Date(req.query.endDate as string),
      };
    }

    const [tests, total] = await Promise.all([
      LabTest.find(filter).sort({ testDate: -1, urgency: 1 }).skip(skip).limit(perPage).lean(),
      LabTest.countDocuments(filter),
    ]);

    res.json({ success: true, data: tests, meta: { page, perPage, total } });
  }

  /** GET /api/lab/tests/:id */
  async getById(req: AuthRequest, res: Response): Promise<void> {
    const test = await LabTest.findOne({
      _id: req.params.id,
      organizationId: req.user!.organizationId,
    }).lean();

    if (!test) {
      res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
      return;
    }

    res.json({ success: true, data: test });
  }

  /** PATCH /api/lab/tests/:id/status */
  async updateStatus(req: AuthRequest, res: Response): Promise<void> {
    const validStatuses = ['collected', 'inProgress', 'completed', 'cancelled'];
    const { status } = req.body;

    if (!validStatuses.includes(status)) {
      res.status(400).json({ success: false, error: { code: 'INVALID_STATUS', message: `Status must be one of: ${validStatuses.join(', ')}` } });
      return;
    }

    const test = await LabTest.findOneAndUpdate(
      { _id: req.params.id, organizationId: req.user!.organizationId },
      { status },
      { new: true }
    );

    if (!test) {
      res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
      return;
    }

    await auditFromRequest(req, 'updateStatus', 'lab_tests', test._id.toString());
    res.json({ success: true, data: test });
  }

  /** PUT /api/lab/tests/:id/results */
  async recordResults(req: AuthRequest, res: Response): Promise<void> {
    const { results, resultNotes, referenceRange, isAbnormal } = req.body;

    const test = await LabTest.findOneAndUpdate(
      { _id: req.params.id, organizationId: req.user!.organizationId },
      {
        results: results || null,
        resultNotes: resultNotes || '',
        referenceRange: referenceRange || '',
        isAbnormal: isAbnormal || false,
        status: 'completed',
        reportedBy: req.user!.userId,
        reportedAt: new Date(),
      },
      { new: true }
    );

    if (!test) {
      res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
      return;
    }

    await auditFromRequest(req, 'recordResults', 'lab_tests', test._id.toString());
    res.json({ success: true, data: test });
  }

  /** GET /api/lab/tests/pending */
  async getPendingTests(req: AuthRequest, res: Response): Promise<void> {
    const tests = await LabTest.find({
      organizationId: req.user!.organizationId,
      status: { $in: ['ordered', 'collected'] },
    }).sort({ urgency: -1, testDate: 1 }).lean();

    res.json({ success: true, data: tests, meta: { total: tests.length } });
  }
}

export const labController = new LabController();