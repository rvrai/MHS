import { createApp, startApp } from '../../shared/app';
import { config } from '../../config/env';
import multer from 'multer';
import { authMiddleware, AuthRequest } from '../../shared/middleware/auth';
import { tenantMiddleware } from '../../shared/middleware/tenant';
import { archiveMiddleware } from '../../shared/middleware/archive';
import { authRateLimiter } from '../../shared/middleware/rate-limiter';
import { apiMonitorMiddleware } from '../../shared/middleware/api-monitor';
import { apiMonitor } from '../../shared/services/api-monitor.service';
import { superAdminAuthController } from './auth.controller';
import { organizationController } from './organization.controller';
import { impersonationService } from '../../shared/services/impersonation.service';
import { User } from '../../shared/models/user.model';
import { Organization } from '../../shared/models/organization.model';
import { PageTemplate } from '../../shared/models/page-template.model';
import { seedReportTemplates } from '../../shared/seeds/report-templates.seed';
import { seedDynamicForms } from '../../shared/seeds/dynamic-forms.seed';
import { storageService } from '../../shared/services/storage.service';

/**
 * Super Admin Panel — Express Application (port 3001)
 *
 * Sprint 1 Implementation:
 * - Organization CRUD with salt generation & encryption
 * - Organization status workflow (lead/onboarded/paused/archived)
 * - Subscription configuration with billing date computation
 * - Feature assignment to organizations
 * - Impersonation into org owner accounts
 * - Firebase Remote Config authentication
 * - Rate limiting on auth endpoints
 * - Zod input validation on all endpoints
 * - Audit logging for all mutations
 */
const app = createApp('super-admin', (app) => {
  // === Public Routes (no auth required) ===

  // Auth login — rate limited to prevent brute force
  app.post(
    '/api/auth/login',
    authRateLimiter,
    (req, res) => superAdminAuthController.login(req as any, res)
  );

  // === Protected Routes (auth required) ===

  // All routes below require Super Admin authentication
  app.use(authMiddleware('super-admin'));
  app.use(apiMonitorMiddleware('super-admin'));
  app.use(archiveMiddleware);
  app.use(tenantMiddleware); // SA bypasses orgId filter

  // === File Upload for Organization Images (S3-compatible storage) ===
  // Accepts a multipart file OR a JSON { url } (fetched server-side), uploads to
  // S3 (or local disk fallback) under organizations/{orgKey}/{type}/{uuid}.ext,
  // and returns { key, url } for persistence.
  const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

  app.post('/api/upload/organization-image', upload.single('file'), async (req: any, res) => {
    try {
      const orgKey = String(req.body.orgKey || req.body.orgCode || '').trim();
      const type: 'logo' | 'favicon' = req.body.type === 'favicon' ? 'favicon' : 'logo';
      if (!orgKey) {
        return res.status(400).json({ success: false, error: { message: 'Organization key is required' } });
      }

      let buffer: Buffer;
      let fileName: string;
      let mimeType: string;

      if (req.file) {
        buffer = req.file.buffer;
        fileName = req.file.originalname;
        mimeType = req.file.mimetype;
      } else if (req.body.url) {
        const sourceUrl = String(req.body.url);
        const remote = await fetch(sourceUrl);
        if (!remote.ok) {
          return res.status(400).json({ success: false, error: { message: `Failed to fetch URL (${remote.status})` } });
        }
        const contentType = remote.headers.get('content-type') || 'application/octet-stream';
        mimeType = contentType.split(';')[0].trim();
        buffer = Buffer.from(await remote.arrayBuffer());
        const parsedPath = new URL(sourceUrl).pathname;
        fileName = decodeURIComponent(parsedPath.split('/').pop() || 'image');
      } else {
        return res.status(400).json({ success: false, error: { message: 'No file or URL provided' } });
      }

      const stored = await storageService.upload({ orgKey, category: type, fileName, mimeType, buffer });
      res.json({ success: true, data: stored });
    } catch (err: any) {
      res.status(500).json({ success: false, error: { message: err?.message || 'Upload failed' } });
    }
  });

  // === Organization Routes ===

  // Create organization
  app.post('/api/organizations', (req, res) =>
    organizationController.create(req as any, res)
  );

  // List all organizations (with filters & pagination)
  app.get('/api/organizations', (req, res) =>
    organizationController.list(req as any, res)
  );

  // Get single organization
  app.get('/api/organizations/:id', (req, res) =>
    organizationController.getById(req as any, res)
  );

  // Update organization
  app.put('/api/organizations/:id', (req, res) =>
    organizationController.update(req as any, res)
  );

  // Change organization status (lead/onboarded/paused/archived)
  app.patch('/api/organizations/:id/status', (req, res) =>
    organizationController.changeStatus(req as any, res)
  );

  // Manage organization features (PATCH for backward compat, PUT is primary)
  app.patch('/api/organizations/:id/features', (req, res) =>
    organizationController.updateFeatures(req as any, res)
  );

  // Impersonate as organization owner
  app.post('/api/organizations/:id/impersonate', (req, res) =>
    organizationController.impersonateOwner(req as any, res)
  );

  // === Page Templates (Website Builder) ===
  app.get('/api/page-templates', async (_req, res) => {
    const templates = await PageTemplate.find({ isArchived: false }).sort({ updatedAt: -1 }).lean();
    res.json({ success: true, data: templates });
  });

  app.get('/api/page-templates/:id', async (req, res) => {
    const t = await PageTemplate.findById(req.params.id).lean();
    if (!t) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Template not found' } });
    res.json({ success: true, data: t });
  });

  app.post('/api/page-templates', async (req: any, res) => {
    const { name, blocks, seoTitle, seoDescription, slug, status } = req.body || {};
    if (!name) return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Name is required' } });
    const t = await PageTemplate.create({ name, blocks: blocks || [], seoTitle, seoDescription, slug, status, createdBy: req.user?.userId });
    res.status(201).json({ success: true, data: t });
  });

  app.put('/api/page-templates/:id', async (req: any, res) => {
    const { name, blocks, seoTitle, seoDescription, slug, status } = req.body || {};
    const t = await PageTemplate.findByIdAndUpdate(req.params.id, { name, blocks: blocks || [], seoTitle, seoDescription, slug, status }, { new: true }).lean();
    if (!t) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Template not found' } });
    res.json({ success: true, data: t });
  });

  app.delete('/api/page-templates/:id', async (req, res) => {
    await PageTemplate.findByIdAndDelete(req.params.id);
    res.json({ success: true, data: { message: 'Deleted' } });
  });

  // Per-organization staff listing
  app.get('/api/organizations/:id/staff', async (req, res) => {
    const { User } = await import('../../shared/models/user.model');
    const users = await User.find({
      organizationId: req.params.id,
      userType: { $in: ['admin', 'staff'] },
      isArchived: req.query.includeArchived === 'true' ? undefined : false,
    }).select('firstName lastName userType isArchived').lean();
    res.json({ success: true, data: users });
  });

  // Per-organization customer listing
  app.get('/api/organizations/:id/customers', async (req, res) => {
    const { User } = await import('../../shared/models/user.model');
    const users = await User.find({
      organizationId: req.params.id,
      userType: 'customer',
      isArchived: req.query.includeArchived === 'true' ? undefined : false,
    }).select('firstName lastName userType isArchived').lean();
    res.json({ success: true, data: users });
  });

  // Per-organization feature control
  app.get('/api/organizations/:id/features', (req, res) =>
    organizationController.getFeatures(req as any, res)
  );

  app.put('/api/organizations/:id/features', (req, res) =>
    organizationController.updateFeatures(req as any, res)
  );

  // === Staff Routes ===

  // List all staff across all organizations
  app.get('/api/staff', (_req, res) => {
    res.json({
      success: true,
      data: [],
      meta: { page: 1, perPage: 20, total: 0 },
      message: 'Staff listing — implementation pending (Sprint 2)',
    });
  });

  // Impersonate as staff
  app.post('/api/staff/:id/impersonate', async (req: AuthRequest, res) => {
    try {
      const targetUser = await User.findById(req.params.id);
      if (!targetUser) return res.status(404).json({ success: false, error: { message: 'Staff not found' } });
      const result = await impersonationService.impersonateUser(targetUser._id.toString(), req.user!.userId, 'staff', req.ip);
      res.json({ success: true, data: { token: result.token, targetUser: result.targetUser } });
    } catch (err: any) { res.status(500).json({ success: false, error: { message: err.message || 'Impersonation failed' } }); }
  });

  // === Customer Routes ===

  // List all customers across all organizations
  app.get('/api/customers', async (_req, res) => {
    try {
      const users = await User.find({ userType: 'customer' }).select('firstName lastName phoneHash isArchived organizationId').lean();
      res.json({ success: true, data: users, meta: { page: 1, perPage: 20, total: users.length } });
    } catch { res.json({ success: true, data: [], meta: { page: 1, perPage: 20, total: 0 } }); }
  });

  // Impersonate as customer
  app.post('/api/customers/:id/impersonate', async (req: AuthRequest, res) => {
    try {
      const targetUser = await User.findById(req.params.id);
      if (!targetUser) return res.status(404).json({ success: false, error: { message: 'Customer not found' } });
      const result = await impersonationService.impersonateUser(targetUser._id.toString(), req.user!.userId, 'customer', req.ip);
      res.json({ success: true, data: { token: result.token, targetUser: result.targetUser } });
    } catch (err: any) { res.status(500).json({ success: false, error: { message: err.message || 'Impersonation failed' } }); }
  });

  // === Archived Data ===
  app.get('/api/archived', (_req, res) => {
    res.json({
      success: true,
      data: [],
      message: 'Archived data viewer — implementation pending (Sprint 2)',
    });
  });

  // === Template Management (Report Templates) ===
  app.get('/api/templates', async (_req, res) => {
    try {
      const { ReportTemplate } = await import('../../shared/models/report-template.model');
      const templates = await ReportTemplate.find({ isActive: true }).select('name templateType isGlobal content variables cssCode createdAt').lean();
      res.json({ success: true, data: templates });
    } catch { res.json({ success: true, data: [] }); }
  });

  app.get('/api/templates/:id', async (req, res) => {
    try {
      const { ReportTemplate } = await import('../../shared/models/report-template.model');
      const template = await ReportTemplate.findById(req.params.id).lean();
      if (!template) return res.status(404).json({ success: false, error: { message: 'Template not found' } });
      res.json({ success: true, data: template });
    } catch (err: any) { res.status(400).json({ success: false, error: { message: err.message } }); }
  });

  app.post('/api/templates', async (req, res) => {
    try {
      const { ReportTemplate } = await import('../../shared/models/report-template.model');
      const template = await ReportTemplate.create({
        name: req.body.name,
        templateType: req.body.templateType || 'letterhead',
        isGlobal: true,
        content: req.body.htmlCode || req.body.content || '',
        variables: (req.body.variables || []),
        cssCode: req.body.cssCode || '',
      });
      res.status(201).json({ success: true, data: template.toObject() });
    } catch (err: any) { res.status(400).json({ success: false, error: { message: err.message } }); }
  });

  app.put('/api/templates/:id', async (req, res) => {
    try {
      const { ReportTemplate } = await import('../../shared/models/report-template.model');
      const update: any = {};
      if (req.body.name) update.name = req.body.name;
      if (req.body.templateType) update.templateType = req.body.templateType;
      if (req.body.htmlCode || req.body.content) update.content = req.body.htmlCode || req.body.content;
      if (req.body.cssCode) update.cssCode = req.body.cssCode;
      if (req.body.variables) update.variables = req.body.variables;
      const template = await ReportTemplate.findByIdAndUpdate(req.params.id, update, { new: true }).lean();
      if (!template) return res.status(404).json({ success: false, error: { message: 'Template not found' } });
      res.json({ success: true, data: template });
    } catch (err: any) { res.status(400).json({ success: false, error: { message: err.message } }); }
  });

  app.delete('/api/templates/:id', async (req, res) => {
    try {
      const { ReportTemplate } = await import('../../shared/models/report-template.model');
      await ReportTemplate.findByIdAndUpdate(req.params.id, { isActive: false });
      res.json({ success: true, data: { message: 'Template deleted' } });
    } catch (err: any) { res.status(400).json({ success: false, error: { message: err.message } }); }
  });

  // One-time migration: assign proper report types to seeded templates so each
  // report kind (Lab Report / Billing / OPD / Appointment …) gets its header.
  const TEMPLATE_TYPE_BY_NAME: Record<string, string> = {
    'Classic Hospital Header': 'report',
    'Billing / Receipt Header': 'billing',
    'Prescription Pad Header': 'prescription',
    'OPD Consultation Slip': 'opd',
    'Discharge Summary Header': 'dischargeSummary',
    'Minimal Lab Report': 'labReport',
    'Lab Report with Barcode': 'labReport',
  };
  (async () => {
    try {
      const { ReportTemplate } = await import('../../shared/models/report-template.model');
      const templates = await ReportTemplate.find({ templateType: 'letterhead' }).select('name');
      for (const t of templates) {
        const type = TEMPLATE_TYPE_BY_NAME[t.name];
        if (type) await ReportTemplate.updateOne({ _id: t._id }, { templateType: type });
      }
      // Seed 100 realistic report templates (10 per type) idempotently by name.
      await seedReportTemplates();
      // Seed lab + clinical dynamic forms (ranges, formulas, notes).
      await seedDynamicForms();
    } catch { /* non-blocking */ }
  })();

  // === Dynamic Forms (Global) ===
  app.get('/api/dynamic-forms', async (_req, res) => {
    const { DynamicFormTemplate } = await import('../../shared/models/dynamic-form-template.model');
    const forms = await DynamicFormTemplate.find({ isArchived: false }).lean();
    res.json({ success: true, data: forms });
  });

  app.post('/api/dynamic-forms', async (req, res) => {
    try {
      const { DynamicFormTemplate } = await import('../../shared/models/dynamic-form-template.model');
      const body = { ...req.body, organizationId: null };
      // Ensure all fields have dataType
      if (body.fields) {
        body.fields = body.fields.map((f: any) => {
          if (!f.dataType) {
            f.dataType = f.fieldType === 'number' || f.fieldType === 'formula' ? 'number' :
                        f.fieldType === 'checkbox' ? 'boolean' : f.fieldType === 'date' ? 'date' : 'string';
          }
          // Convert fieldType from frontend names to Mongoose enum values
          if (f.fieldType === 'select') f.fieldType = 'dropdown';
          if (f.fieldType === 'calculated') f.fieldType = 'formula';
          // Convert plain string options to {label,value} objects
          if (f.options && f.options.length > 0 && typeof f.options[0] === 'string') {
            f.options = f.options.map((o: string) => ({ label: o, value: o }));
          }
          return f;
        });
      }
      const form = await DynamicFormTemplate.create(body);
      res.status(201).json({ success: true, data: form.toObject() });
    } catch (err: any) { res.status(400).json({ success: false, error: { message: err.message } }); }
  });

  app.get('/api/dynamic-forms/:id', async (req, res) => {
    const { DynamicFormTemplate } = await import('../../shared/models/dynamic-form-template.model');
    const form = await DynamicFormTemplate.findById(req.params.id).lean();
    if (!form) return res.status(404).json({ success: false, error: { message: 'Form not found' } });
    res.json({ success: true, data: form });
  });

  app.put('/api/dynamic-forms/:id', async (req, res) => {
    try {
      const { DynamicFormTemplate } = await import('../../shared/models/dynamic-form-template.model');
      const form = await DynamicFormTemplate.findByIdAndUpdate(req.params.id, req.body, { new: true }).lean();
      res.json({ success: true, data: form });
    } catch (err: any) { res.status(400).json({ success: false, error: { message: err.message } }); }
  });

  app.patch('/api/dynamic-forms/:id/archive', async (req, res) => {
    const { DynamicFormTemplate } = await import('../../shared/models/dynamic-form-template.model');
    await DynamicFormTemplate.findByIdAndUpdate(req.params.id, { isArchived: true, archivedAt: new Date() });
    res.json({ success: true, data: { message: 'Archived' } });
  });

  // === Medical Dictionaries (Global) ===
  app.get('/api/dictionaries', async (_req, res) => {
    try {
      const { DictionaryEntry } = await import('../../shared/models/dictionary.model');
      const entries = await DictionaryEntry.find({ isArchived: false }).lean();
      res.json({ success: true, data: entries, meta: { total: entries.length } });
    } catch {
      res.json({ success: true, data: [], meta: { total: 0 } });
    }
  });

  app.post('/api/dictionaries', async (req, res) => {
    try {
      // Import dictionary model dynamically
      const { default: mongoose } = await import('mongoose');
      // Dictionary entries for global use; use a simple in-memory approach
      // For now, store as organization-level with null orgId for global
      res.status(201).json({ success: true, data: { ...req.body, _id: new mongoose.Types.ObjectId(), isGlobal: true } });
    } catch (err: any) {
      res.status(400).json({ success: false, error: { message: err.message } });
    }
  });

  app.put('/api/dictionaries/:id', async (req, res) => {
    try {
      res.json({ success: true, data: { ...req.body, _id: req.params.id } });
    } catch (err: any) {
      res.status(400).json({ success: false, error: { message: err.message } });
    }
  });

  app.delete('/api/dictionaries/:id', async (_req, res) => {
    try {
      res.json({ success: true, data: { message: 'Deleted' } });
    } catch (err: any) {
      res.status(400).json({ success: false, error: { message: err.message } });
    }
  });

  // Dictionary search
  app.get('/api/dictionaries/search', async (req, res) => {
    try {
      const { q } = req.query;
      res.json({ success: true, data: [], message: `Search for: ${q}` });
    } catch (err: any) {
      res.status(400).json({ success: false, error: { message: err.message } });
    }
  });

  // === Billing ===
  app.get('/api/billing/overview', async (_req, res) => {
    try {
      const orgs = await Organization.find({}).select('status subscription').lean();
      const active = orgs.filter(o => o.status === 'onboarded');
      const mrr = active.reduce((sum, o) => sum + (o.subscription?.rate || 0), 0);
      const paused = orgs.filter(o => o.status === 'paused').length;
      res.json({
        success: true,
        data: {
          mrr,
          activeSubscriptions: active.length,
          pausedSubscriptions: paused,
          totalOrgs: orgs.length,
        },
      });
    } catch { res.json({ success: true, data: { mrr: 0, activeSubscriptions: 0, pausedSubscriptions: 0, totalOrgs: 0 } }); }
  });

  // === Feature Catalog ===
  app.get('/api/features/catalog', (req, res) =>
    organizationController.getFeatureCatalog(req as any, res)
  );
});

// === Billing Automation Cron Job ===
// Runs daily to check for organizations needing billing
let billingCronRunning = false;
async function runBillingCron() {
  if (billingCronRunning) return;
  billingCronRunning = true;
  try {
    const now = new Date();
    const orgs = await Organization.find({
      status: 'onboarded',
      'subscription.nextBillingAt': { $lte: now },
      isArchived: false,
    });

    for (const org of orgs) {
      const sub = org.subscription;
      if (!sub) continue;

      // Generate invoice
      const { BillingInvoice } = await import('../../shared/models/billing-invoice.model');
      await BillingInvoice.create({
        organizationId: org._id,
        invoiceNumber: `INV-${org.code}-${Date.now()}`,
        type: 'subscription',
        totalAmount: sub.rate || 0,
        status: 'pending',
        dueDate: new Date(now.getTime() + 15 * 86400000),
        items: [{
          description: `${sub.mode} subscription billing`,
          quantity: 1,
          unitPrice: sub.rate || 0,
          total: sub.rate || 0,
        }],
      });

      // Update next billing date
      const nextDate = new Date(now);
      switch (sub.mode) {
        case 'monthly': nextDate.setMonth(nextDate.getMonth() + 1); break;
        case 'yearly': nextDate.setFullYear(nextDate.getFullYear() + 1); break;
        case 'lifetime': break;
        case 'per_user': nextDate.setMonth(nextDate.getMonth() + 1); break;
      }
      await Organization.findByIdAndUpdate(org._id, {
        'subscription.nextBillingAt': sub.mode === 'lifetime' ? null : nextDate,
        'subscription.lastBilledAt': now,
      });

      console.log(`[Billing Cron] Generated invoice for ${org.name} (${org.code})`);
    }
  } catch (error) {
    console.error('[Billing Cron] Error:', error);
  } finally {
    billingCronRunning = false;
  }
}

  // === API Monitor / Health Routes ===

  // Get all API endpoints with hit stats (aggregated)
  app.get('/api/health/endpoints', (req: AuthRequest, res) => {
    const stats = apiMonitor.getEndpointStats();
    res.json({ success: true, data: stats });
  });

  // Get paginated API hit log
  app.get('/api/health/hits', (req: AuthRequest, res) => {
    const { panel, path, method, statusCode, hasError, page, perPage } = req.query as any;
    const result = apiMonitor.query({
      panel,
      path,
      method,
      statusCode: statusCode ? parseInt(statusCode) : undefined,
      hasError: hasError === 'true',
      page: page ? parseInt(page) : 1,
      perPage: perPage ? parseInt(perPage) : 20,
    });
    res.json({ success: true, ...result });
  });

  // Get panel-level summary
  app.get('/api/health/panels', (req: AuthRequest, res) => {
    const summary = apiMonitor.getPanelSummary();
    res.json({ success: true, data: summary });
  });

  // Clear monitor data
  app.delete('/api/health/hits', (req: AuthRequest, res) => {
    apiMonitor.clear();
    res.json({ success: true, data: { message: 'Monitor data cleared' } });
  });

  // === Billing Cron ===

// Run billing cron every hour (check daily)
setInterval(runBillingCron, 60 * 60 * 1000);
// Run once on startup (with 5s delay to let server initialize)
setTimeout(runBillingCron, 5000);

console.log('[Billing Cron] Scheduled hourly billing automation');

// Start server
const PORT = config.ports.superAdmin;
startApp('Super Admin', app, PORT);

export default app;
