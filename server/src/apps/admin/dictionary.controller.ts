import { Response } from 'express';
import { AuthRequest } from '../../shared/middleware/auth';
import { auditFromRequest } from '../../shared/services/audit.service';
import { z } from 'zod';
import { Schema, model } from 'mongoose';
import { tenantPlugin } from '../../shared/models/plugins/tenant.plugin';

/**
 * Medical Dictionary Schema — inline definition for dictionary entries.
 * Stores ICD-10 codes, procedure codes, diagnosis lists, etc.
 */
const dictionarySchema = new Schema({
  category: {
    type: String,
    enum: ['diagnosis', 'procedure', 'medication', 'labTest', 'imagingType', 'specialization', 'department', 'wardType', 'custom'],
    required: true,
  },
  code: { type: String, trim: true },
  name: { type: String, required: true, trim: true },
  description: String,
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

dictionarySchema.plugin(tenantPlugin);
dictionarySchema.index({ organizationId: 1, category: 1, code: 1 }, { unique: true });
dictionarySchema.index({ organizationId: 1, category: 1 });
dictionarySchema.index({ organizationId: 1, name: 'text' });

const Dictionary = model('Dictionary', dictionarySchema);

const createDictionarySchema = z.object({
  category: z.enum(['diagnosis', 'procedure', 'medication', 'labTest', 'imagingType', 'specialization', 'department', 'wardType', 'custom']),
  code: z.string().optional(),
  name: z.string().min(1).max(200),
  description: z.string().optional(),
});

class DictionaryController {
  /** GET /api/dictionaries */
  async list(req: AuthRequest, res: Response): Promise<void> {
    const filter: any = { organizationId: req.user!.organizationId };

    if (req.query.category) filter.category = req.query.category;
    if (req.query.search) {
      filter.$or = [
        { name: { $regex: req.query.search, $options: 'i' } },
        { code: { $regex: req.query.search, $options: 'i' } },
      ];
    }

    const entries = await Dictionary.find(filter).sort({ category: 1, name: 1 }).lean();
    res.json({ success: true, data: entries });
  }

  /** POST /api/dictionaries */
  async create(req: AuthRequest, res: Response): Promise<void> {
    try {
      const input = createDictionarySchema.parse(req.body);
      const entry = await Dictionary.create({
        ...input,
        organizationId: req.user!.organizationId,
      });
      await auditFromRequest(req, 'create', 'dictionaries', entry._id.toString());
      res.status(201).json({ success: true, data: entry });
    } catch (error: any) {
      if (error.name === 'ZodError') {
        res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', details: error.errors } });
        return;
      }
      if (error.code === 11000) {
        res.status(409).json({ success: false, error: { code: 'DUPLICATE', message: 'Dictionary entry already exists' } });
        return;
      }
      res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR' } });
    }
  }

  /** PUT /api/dictionaries/:id */
  async update(req: AuthRequest, res: Response): Promise<void> {
    try {
      const input = createDictionarySchema.partial().parse(req.body);
      const entry = await Dictionary.findOneAndUpdate(
        { _id: req.params.id, organizationId: req.user!.organizationId },
        input,
        { new: true }
      );

      if (!entry) {
        res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
        return;
      }

      await auditFromRequest(req, 'update', 'dictionaries', entry._id.toString());
      res.json({ success: true, data: entry });
    } catch (error: any) {
      if (error.name === 'ZodError') {
        res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', details: error.errors } });
        return;
      }
      res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR' } });
    }
  }

  /** GET /api/dictionaries/search */
  async search(req: AuthRequest, res: Response): Promise<void> {
    const term = req.query.q as string;
    if (!term) {
      res.status(400).json({ success: false, error: { code: 'MISSING_QUERY', message: 'Search term required' } });
      return;
    }

    const entries = await Dictionary.find({
      organizationId: req.user!.organizationId,
      $or: [
        { name: { $regex: term, $options: 'i' } },
        { code: { $regex: term, $options: 'i' } },
      ],
    }).limit(20).lean();

    res.json({ success: true, data: entries });
  }
}

export const dictionaryController = new DictionaryController();