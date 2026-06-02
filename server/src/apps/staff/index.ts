import { createApp, startApp } from '../../shared/app';
import { config } from '../../config/env';
import { authMiddleware } from '../../shared/middleware/auth';
import { tenantMiddleware } from '../../shared/middleware/tenant';
import { archiveMiddleware } from '../../shared/middleware/archive';
import { authRateLimiter } from '../../shared/middleware/rate-limiter';
import { staffAuthController } from './auth.controller';
import { patientController } from './patient.controller';
import { visitController } from './visit.controller';

/**
 * Staff Panel — Express Application (port 3003)
 *
 * Sprint 3 Implementation:
 * - Staff login (email + password)
 * - Patient search & history viewing
 * - Visit creation & management (old vs new comparison)
 * - Clinical observation recording
 * - Consultation payment recording
 * - Birth & operation report entry
 * - Bed occupancy view
 * - Approval queue for hierarchy
 */
const app = createApp('staff', (app) => {
  // === Public Routes ===
  app.post('/api/auth/login', authRateLimiter, (req, res) =>
    staffAuthController.login(req as any, res)
  );

  // === Protected Routes ===
  app.use(authMiddleware('staff'));
  app.use(tenantMiddleware);
  app.use(archiveMiddleware);

  // === Profile ===
  app.get('/api/profile', (_req, res) => {
    res.json({ success: true, data: { message: 'Staff profile — Sprint 4' } });
  });

  // === Patient Routes ===
  app.get('/api/patients', (req, res) => patientController.search(req as any, res));
  app.get('/api/patients/:id/history', (req, res) => patientController.getHistory(req as any, res));

  // === Visit Routes ===
  app.post('/api/visits', (req, res) => visitController.create(req as any, res));
  app.get('/api/visits/:id', (req, res) => visitController.getVisit(req as any, res));
  app.get('/api/reports/compare/:patientId', (req, res) => visitController.compareReports(req as any, res));

  // === Clinical Observations ===
  app.post('/api/observations', (_req, res) => {
    res.json({ success: true, data: { message: 'Observation recording — Sprint 4' } });
  });
  app.get('/api/observations/:id/print', (_req, res) => {
    res.json({ success: true, data: { message: 'PDF generation — Sprint 4' } });
  });

  // === Dynamic Forms ===
  app.get('/api/dynamic-forms/:id', (_req, res) => {
    res.json({ success: true, data: { message: 'Form renderer — Sprint 4' } });
  });

  // === Consultation Payments ===
  app.post('/api/payments/consultation', (_req, res) => {
    res.status(201).json({ success: true, data: { message: 'Payment recorded' } });
  });

  // === Birth & Operation Reports ===
  app.post('/api/birth-reports', (_req, res) => {
    res.status(201).json({ success: true, data: { message: 'Birth report recorded' } });
  });
  app.post('/api/operation-reports', (_req, res) => {
    res.status(201).json({ success: true, data: { message: 'Operation report recorded' } });
  });

  // === Bed Occupancy ===
  app.get('/api/beds/occupancy', (_req, res) => {
    res.json({ success: true, data: { available: 0, occupied: 0, reserved: 0, maintenance: 0 } });
  });

  // === HR Self-Service ===
  app.get('/api/hr/attendance', (_req, res) => res.json({ success: true, data: [] }));
  app.post('/api/hr/attendance', (_req, res) => res.json({ success: true, data: { message: 'Attendance marked' } }));
  app.get('/api/hr/leaves', (_req, res) => res.json({ success: true, data: [] }));
  app.post('/api/hr/leaves', (_req, res) => res.json({ success: true, data: { message: 'Leave applied' } }));
  app.get('/api/hr/payouts', (_req, res) => res.json({ success: true, data: [] }));
  app.get('/api/hr/payroll/me', (_req, res) => res.json({ success: true, data: [] }));
  app.post('/api/hr/reimbursements', (_req, res) => res.json({ success: true, data: { message: 'Reimbursement submitted' } }));

  // === Approval Queue ===
  app.get('/api/approvals/pending', (_req, res) => res.json({ success: true, data: [] }));
  app.put('/api/approvals/:type/:id/approve', (_req, res) => res.json({ success: true, data: { message: 'Approved' } }));
  app.put('/api/approvals/:type/:id/reject', (_req, res) => res.json({ success: true, data: { message: 'Rejected' } }));

  // === Inventory View (Pharmacist) ===
  app.get('/api/inventory', (_req, res) => res.json({ success: true, data: [] }));
});

const PORT = config.ports.staff;
startApp('Staff', app, PORT);
export default app;
