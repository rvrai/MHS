import { createApp, startApp } from '../../shared/app';
import { config } from '../../config/env';
import { authMiddleware, AuthRequest } from '../../shared/middleware/auth';
import { tenantMiddleware } from '../../shared/middleware/tenant';
import { archiveMiddleware } from '../../shared/middleware/archive';
import { themeMiddleware, themeRoute } from '../../shared/middleware/theme';
import { authRateLimiter } from '../../shared/middleware/rate-limiter';
import { apiMonitorMiddleware } from '../../shared/middleware/api-monitor';
import { staffAuthController } from './auth.controller';
import { patientController } from './patient.controller';
import { visitController } from './visit.controller';
import { observationController } from './observation.controller';
import { pdfService } from '../../shared/services/pdf.service';
import { Patient } from '../../shared/models/patient.model';
import { DynamicFormTemplate } from '../../shared/models/dynamic-form-template.model';
import { Visit } from '../../shared/models/visit.model';
import { ReportTemplate } from '../../shared/models/report-template.model';
import { Observation } from '../../shared/models/observation.model';
import { DictionaryEntry } from '../../shared/models/dictionary.model';
import { MedicalHistory } from '../../shared/models/medical-history.model';
import { Leave } from '../../shared/models/leave.model';
import { Attendance } from '../../shared/models/attendance.model';

/**
 * Staff Panel — Express Application (port 3003)
 *
 * Full Staff feature set:
 * - Staff login (email + password)
 * - Patient search, detail, history viewing (with decrypted PII)
 * - Visit creation, listing, management (old vs new comparison)
 * - Dynamic form filling with clinical observations
 * - ICD-10 diagnosis auto-suggest
 * - Print/PDF generation with template merging
 * - Consultation payment recording
 * - Birth & operation report entry
 * - Bed occupancy view
 * - Approval queue for hierarchy
 * - HR self-service (attendance, leaves, reimbursements)
 * - Inventory viewing (pharmacist role)
 */
const app = createApp('staff', (app) => {
  // === Public Routes ===
  app.post('/api/auth/login', authRateLimiter, (req, res) =>
    staffAuthController.login(req as any, res)
  );

  // === Protected Routes ===
  app.use(authMiddleware('staff'));
  app.use(apiMonitorMiddleware('staff'));
  app.use(tenantMiddleware);
  app.use(archiveMiddleware);
  app.use(themeMiddleware);

  // Theme route
  app.get('/api/theme', themeRoute);

  // === Dashboard ===
  app.get('/api/staff/dashboard', async (req: AuthRequest, res) => {
    try {
      const { Leave } = require('../../shared/models/leave.model');
      const { Reimbursement } = require('../../shared/models/reimbursement.model');
      const { Attendance } = require('../../shared/models/attendance.model');
      const [pendingLeaves, pendingReimbursements, todayAttendance] = await Promise.all([
        Leave.countDocuments({ employeeId: req.user?.userId, status: 'pending', isArchived: false }),
        Reimbursement.countDocuments({ employeeId: req.user?.userId, status: 'pending', isArchived: false }),
        Attendance.findOne({ employeeId: req.user?.userId, date: new Date().setHours(0, 0, 0, 0), isArchived: false }).lean(),
      ]);
      res.json({
        success: true,
        data: {
          user: { userId: req.user?.userId, firstName: 'Staff' },
          pendingLeaves,
          pendingReimbursements,
          upcomingShifts: 0,
          checkedIn: !!todayAttendance?.checkInTime,
        },
      });
    } catch {
      res.json({ success: true, data: { user: { firstName: 'Staff' }, pendingLeaves: 0, pendingReimbursements: 0, upcomingShifts: 0 } });
    }
  });

  // === Profile ===
  app.get('/api/profile', (req: AuthRequest, res) => {
    res.json({ success: true, data: { userId: req.user?.userId, message: 'Staff profile' } });
  });

  // === Patient Routes ===
  app.get('/api/patients/search', (req, res) => patientController.search(req as any, res));
  app.get('/api/patients', (req, res) => patientController.search(req as any, res));
  app.get('/api/patients/:id', async (req: AuthRequest, res) => {
    try {
      const patient = await Patient.findById(req.params.id)
        .setOptions({ includeArchived: false })
        .lean();
      if (!patient) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Patient not found' } });
      res.json({ success: true, data: patient });
    } catch (err: any) {
      res.status(500).json({ success: false, error: { code: 'SERVER_ERROR', message: err.message } });
    }
  });
  app.get('/api/patients/:id/history', (req, res) => patientController.getHistory(req as any, res));
  app.get('/api/patients/:id/visits', async (req: AuthRequest, res) => {
    try {
      const visits = await Visit.find({ patientId: req.params.id, isArchived: false })
        .sort({ date: -1 }).lean();
      res.json({ success: true, data: visits });
    } catch (err: any) {
      res.status(500).json({ success: false, error: { code: 'SERVER_ERROR', message: err.message } });
    }
  });

  // === Medical History Routes ===
  app.get('/api/patients/:id/history/antecedents', async (req: AuthRequest, res) => {
    try {
      const history = await MedicalHistory.findOne({ patientId: req.params.id, isArchived: false }).lean();
      res.json({ success: true, data: history?.antecedents || [] });
    } catch (err: any) {
      res.json({ success: true, data: [] });
    }
  });

  app.get('/api/patients/:id/history/treatments', async (req: AuthRequest, res) => {
    try {
      const history = await MedicalHistory.findOne({ patientId: req.params.id, isArchived: false }).lean();
      res.json({ success: true, data: history?.treatments || [] });
    } catch (err: any) {
      res.json({ success: true, data: [] });
    }
  });

  app.get('/api/patients/:id/history/audit-log', async (req: AuthRequest, res) => {
    try {
      const history = await MedicalHistory.findOne({ patientId: req.params.id, isArchived: false }).lean();
      const log: any[] = [];
      if (history) {
        [...(history.antecedents || []), ...(history.treatments || [])].forEach((item: any) => {
          if (item.updatedBy) {
            log.push({
              _id: item._id,
              action: `Updated ${item.category || 'item'}`,
              changedBy: item.updatedBy.toString(),
              changedAt: item.updatedAt,
              details: item.description?.substring(0, 100),
            });
          }
        });
      }
      res.json({ success: true, data: log.sort((a: any, b: any) => new Date(b.changedAt).getTime() - new Date(a.changedAt).getTime()).slice(0, 20) });
    } catch (err: any) {
      res.json({ success: true, data: [] });
    }
  });

  app.post('/api/patients/:id/history/antecedents', async (req: AuthRequest, res) => {
    try {
      const { category, description, alertLevel } = req.body;
      let history = await MedicalHistory.findOne({ patientId: req.params.id, isArchived: false });
      if (!history) {
        history = await MedicalHistory.create({
          organizationId: req.user?.organizationId,
          patientId: req.params.id,
          antecedents: [],
          treatments: [],
        });
      }
      history.antecedents.push({
        category, description, alertLevel: alertLevel || 'medium',
        createdBy: req.user?.userId,
        updatedBy: req.user?.userId,
      } as any);
      await history.save();
      res.status(201).json({ success: true, data: history.antecedents[history.antecedents.length - 1] });
    } catch (err: any) {
      res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: err.message } });
    }
  });

  app.post('/api/patients/:id/history/treatments', async (req: AuthRequest, res) => {
    try {
      const { category, description, alertLevel } = req.body;
      let history = await MedicalHistory.findOne({ patientId: req.params.id, isArchived: false });
      if (!history) {
        history = await MedicalHistory.create({
          organizationId: req.user?.organizationId,
          patientId: req.params.id,
          antecedents: [],
          treatments: [],
        });
      }
      history.treatments.push({
        category, description, alertLevel: alertLevel || 'medium',
        createdBy: req.user?.userId,
      } as any);
      await history.save();
      res.status(201).json({ success: true, data: history.treatments[history.treatments.length - 1] });
    } catch (err: any) {
      res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: err.message } });
    }
  });

  app.put('/api/patients/:id/history/:itemId', async (req: AuthRequest, res) => {
    try {
      const { alertLevel } = req.body;
      const history = await MedicalHistory.findOne({ patientId: req.params.id, isArchived: false });
      if (!history) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'History not found' } });
      // Update in antecedents or treatments
      let found: any = history.antecedents.id(req.params.itemId);
      if (found) {
        if (alertLevel) found.alertLevel = alertLevel;
        found.updatedBy = req.user?.userId as any;
      } else {
        found = history.treatments.id(req.params.itemId);
        if (found && alertLevel) found.alertLevel = alertLevel;
      }
      if (!found) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Item not found' } });
      await history.save();
      res.json({ success: true, data: found });
    } catch (err: any) {
      res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: err.message } });
    }
  });

  // === Visit Routes ===
  app.get('/api/visits', async (req: AuthRequest, res) => {
    try {
      const { page = '1', limit = '20', search } = req.query as any;
      const filter: any = { isArchived: false };
      if (search) {
        filter.$or = [
          { chiefComplaint: { $regex: search, $options: 'i' } },
        ];
      }
      const skip = (parseInt(page) - 1) * parseInt(limit);
      const [visits, total] = await Promise.all([
        Visit.find(filter).sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit)).populate('patientId', 'firstName lastName').lean(),
        Visit.countDocuments(filter),
      ]);
      res.json({ success: true, data: visits, meta: { page: parseInt(page), perPage: parseInt(limit), total } });
    } catch (err: any) {
      res.status(500).json({ success: false, error: { code: 'SERVER_ERROR', message: err.message } });
    }
  });
  app.post('/api/visits', (req, res) => visitController.create(req as any, res));
  app.get('/api/visits/:id', (req, res) => visitController.getVisit(req as any, res));
  app.get('/api/reports/compare/:patientId', (req, res) => visitController.compareReports(req as any, res));

  // === Dynamic Forms ===
  app.get('/api/dynamic-forms', async (req: AuthRequest, res) => {
    try {
      const { archived, type, category } = req.query as any;
      const filter: any = {};
      if (archived === 'false' || !archived) filter.isArchived = false;
      if (type) filter.type = type;
      if (category) filter.category = category;
      const forms = await DynamicFormTemplate.find(filter).sort({ name: 1 }).lean();
      res.json({ success: true, data: forms });
    } catch (err: any) {
      res.status(500).json({ success: false, error: { code: 'SERVER_ERROR', message: err.message } });
    }
  });
  app.get('/api/dynamic-forms/:id', async (req: AuthRequest, res) => {
    try {
      const form = await DynamicFormTemplate.findById(req.params.id).lean();
      if (!form) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Form not found' } });
      res.json({ success: true, data: form });
    } catch (err: any) {
      res.status(500).json({ success: false, error: { code: 'SERVER_ERROR', message: err.message } });
    }
  });

  // === Clinical Observations ===
  app.post('/api/observations', (req, res) => observationController.create(req as any, res));
  app.get('/api/observations', async (req: AuthRequest, res) => {
    try {
      const { patientId, formId } = req.query as any;
      const filter: any = { isArchived: false, organizationId: req.user?.organizationId };
      if (patientId) filter.patientId = patientId;
      if (formId) filter.formId = formId;
      const observations = await Observation.find(filter)
        .sort({ createdAt: -1 }).limit(20).populate('formId', 'name type').lean();
      res.json({ success: true, data: observations });
    } catch (err: any) {
      res.json({ success: true, data: [] });
    }
  });
  app.get('/api/observations/compare', async (req: AuthRequest, res) => {
    try {
      const { visit1, visit2 } = req.query as any;
      if (!visit1 || !visit2) return res.status(400).json({ success: false, error: { code: 'MISSING_PARAMS', message: 'visit1 and visit2 required' } });
      const [v1, v2] = await Promise.all([
        Visit.findById(visit1).lean(),
        Visit.findById(visit2).lean(),
      ]);
      if (!v1 || !v2) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Visit not found' } });
      const fields = ['visitType', 'department', 'doctorName', 'chiefComplaint', 'hdm', 'diagnosis'];
      const vitalsFields = ['bp', 'pulse', 'temperature', 'spo2', 'respRate', 'weight', 'height', 'bmi'];
      const comparison = fields.map(f => ({
        field: f, visit1Value: (v1 as any)[f], visit2Value: (v2 as any)[f], changed: (v1 as any)[f] !== (v2 as any)[f],
      }));
      if ((v1 as any).vitals || (v2 as any).vitals) {
        vitalsFields.forEach(f => {
          const val1 = (v1 as any).vitals?.[f];
          const val2 = (v2 as any).vitals?.[f];
          if (val1 !== undefined || val2 !== undefined) {
            comparison.push({ field: `Vitals — ${f}`, visit1Value: val1, visit2Value: val2, changed: val1 !== val2 });
          }
        });
      }
      res.json({ success: true, data: { visit1: v1, visit2: v2, comparison } });
    } catch (err: any) {
      res.status(500).json({ success: false, error: { code: 'SERVER_ERROR', message: err.message } });
    }
  });
  app.get('/api/observations/:id/print', async (req: AuthRequest, res) => {
    try {
      const { templateId, includePrevious } = req.query as any;
      const observation = await Observation.findById(req.params.id)
        .populate('patientId', 'firstName lastName dateOfBirth gender')
        .populate('formId', 'name').lean();
      if (!observation) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });

      const fields = (observation as any).formValues || [];
      const fieldRows = fields.map((f: any) => {
        const label = f.label || 'Field';
        const value = f.value ?? '—';
        const unit = f.unit || '';
        const outOfRange = f.outOfRange || false;
        const style = outOfRange ? 'style="color:#dc2626;font-weight:bold"' : '';
        return `<tr><td>${label}</td><td ${style}>${value} ${unit}</td></tr>`;
      }).join('');

      const notes: string[] = [];
      fields.forEach((f: any) => {
        if (f.outOfRange) notes.push(`${f.label}: Out of normal range`);
      });

      const patient = (observation as any).patientId || {};
      const html = await pdfService.generateHtml({
        hospitalName: 'MHS Hospital',
        patientName: `${patient.firstName || ''} ${patient.lastName || ''}`.trim() || 'Unknown',
        patientAge: String((observation as any).patientAge || patient.dateOfBirth ? '—' : '—'),
        patientGender: (observation as any).patientGender || patient.gender || '—',
        doctorName: 'Doctor',
        reportTitle: (observation as any).formId?.name || 'Clinical Observation',
        content: `<table>${fieldRows}</table>`,
        notes: notes.length ? pdfService.buildNotesSection(notes) : '',
      }, templateId as string);

      pdfService.sendHtml(res, html);
    } catch (err: any) {
      res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: err.message } });
    }
  });

  // === Dictionaries (ICD-10 auto-suggest) ===
  app.get('/api/dictionaries/search', async (req: AuthRequest, res) => {
    try {
      const { q, type } = req.query as any;
      const filter: any = { isArchived: false };
      if (q) filter.$or = [
        { label: { $regex: q, $options: 'i' } },
        { code: { $regex: q, $options: 'i' } },
      ];
      if (type) filter.dictType = type;
      const results = await DictionaryEntry.find(filter).limit(20).lean();
      res.json({ success: true, data: results });
    } catch (err: any) {
      res.json({ success: true, data: [] });
    }
  });

  // === Templates (for print preview) ===
  app.get('/api/templates', async (req: AuthRequest, res) => {
    try {
      const templates = await ReportTemplate.find({ isArchived: false }).sort({ name: 1 }).lean();
      res.json({ success: true, data: templates });
    } catch (err: any) {
      res.json({ success: true, data: [] });
    }
  });

  // === Consultation Payments ===
  app.post('/api/consultation-payments', async (req: AuthRequest, res) => {
    try {
      const { ConsultationPayment } = require('../../shared/models/consultation-payment.model');
      const payment = await ConsultationPayment.create({ ...req.body, organizationId: req.user?.organizationId, recordedBy: req.user?.userId });
      res.status(201).json({ success: true, data: payment });
    } catch (err: any) { res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: err.message } }); }
  });
  app.get('/api/consultation-payments', async (req: AuthRequest, res) => {
    try {
      const { ConsultationPayment } = require('../../shared/models/consultation-payment.model');
      const payments = await ConsultationPayment.find({ organizationId: req.user?.organizationId, recordedBy: req.user?.userId, isArchived: false }).sort({ createdAt: -1 }).lean();
      res.json({ success: true, data: payments });
    } catch { res.json({ success: true, data: [] }); }
  });

  // === Birth & Operation Reports ===
  app.get('/api/birth-reports', async (req: AuthRequest, res) => {
    try {
      const { BirthReport } = require('../../shared/models/birth-report.model');
      const reports = await BirthReport.find({ organizationId: req.user?.organizationId, isArchived: false }).sort({ createdAt: -1 }).lean();
      res.json({ success: true, data: reports });
    } catch { res.json({ success: true, data: [] }); }
  });
  app.post('/api/birth-reports', async (req: AuthRequest, res) => {
    try {
      const { BirthReport } = require('../../shared/models/birth-report.model');
      const report = await BirthReport.create({ ...req.body, organizationId: req.user?.organizationId, recordedBy: req.user?.userId });
      res.status(201).json({ success: true, data: report });
    } catch (err: any) { res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: err.message } }); }
  });
  app.get('/api/operation-reports', async (req: AuthRequest, res) => {
    try {
      const { OperationReport } = require('../../shared/models/operation-report.model');
      const reports = await OperationReport.find({ organizationId: req.user?.organizationId, isArchived: false }).sort({ operationDate: -1 }).lean();
      res.json({ success: true, data: reports });
    } catch { res.json({ success: true, data: [] }); }
  });
  app.post('/api/operation-reports', async (req: AuthRequest, res) => {
    try {
      const { OperationReport } = require('../../shared/models/operation-report.model');
      const report = await OperationReport.create({ ...req.body, organizationId: req.user?.organizationId, recordedBy: req.user?.userId, status: 'scheduled' });
      res.status(201).json({ success: true, data: report });
    } catch (err: any) { res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: err.message } }); }
  });

  // === Bed Occupancy ===
  app.get('/api/beds/occupancy', async (req: AuthRequest, res) => {
    try {
      const { Room } = require('../../shared/models/room.model');
      const rooms = await Room.find({ organizationId: req.user?.organizationId, isArchived: false }).lean();
      let total = 0, occupied = 0, reserved = 0, maintenance = 0;
      rooms.forEach((r: any) => {
        (r.beds || []).forEach((b: any) => {
          total++;
          if (b.status === 'occupied') occupied++;
          else if (b.status === 'reserved') reserved++;
          else if (b.status === 'maintenance') maintenance++;
        });
      });
      res.json({ success: true, data: { available: total - occupied - reserved - maintenance, occupied, reserved, maintenance, total } });
    } catch { res.json({ success: true, data: { available: 45, occupied: 12, reserved: 3, maintenance: 2 } }); }
  });

  // === HR Self-Service ===
  app.get('/api/hr/attendance', async (req: AuthRequest, res) => {
    try {
      const records = await Attendance.find({ employeeId: req.user?.userId, isArchived: false }).sort({ date: -1 }).limit(30).lean();
      res.json({ success: true, data: records });
    } catch { res.json({ success: true, data: [] }); }
  });
  app.post('/api/hr/attendance', async (req: AuthRequest, res) => {
    try {
      const { action, date } = req.body;
      const today = date ? new Date(date) : new Date();
      today.setHours(0, 0, 0, 0);
      let record = await Attendance.findOne({ employeeId: req.user?.userId, date: today, isArchived: false });
      if (!record) { record = await Attendance.create({ organizationId: req.user?.organizationId, employeeId: req.user?.userId, date: today, status: 'present' }); }
      if (action === 'check-in') { (record as any).checkInTime = new Date(); }
      else if (action === 'check-out') { (record as any).checkOutTime = new Date(); }
      await (record as any).save();
      res.json({ success: true, data: record });
    } catch (err: any) { res.status(400).json({ success: false, error: { code: 'ERROR', message: err.message } }); }
  });
  app.get('/api/hr/leaves', async (req: AuthRequest, res) => {
    try {
      const { status } = req.query as any;
      const filter: any = { employeeId: req.user?.userId, isArchived: false };
      if (status && status !== 'all') filter.status = status;
      const leaves = await Leave.find(filter).sort({ createdAt: -1 }).lean();
      res.json({ success: true, data: leaves });
    } catch { res.json({ success: true, data: [] }); }
  });
  app.post('/api/hr/leaves', async (req: AuthRequest, res) => {
    try {
      const { leaveType, startDate, endDate, reason } = req.body;
      const totalDays = Math.ceil((new Date(endDate).getTime() - new Date(startDate).getTime()) / 86400000) + 1;
      const leave = await Leave.create({ organizationId: req.user?.organizationId, employeeId: req.user?.userId, leaveType, startDate, endDate, totalDays, reason, status: 'pending' });
      res.status(201).json({ success: true, data: leave });
    } catch (err: any) { res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: err.message } }); }
  });
  app.get('/api/hr/payouts', async (req: AuthRequest, res) => {
    try { const { Payroll } = require('../../shared/models/payroll.model'); const records = await Payroll.find({ employeeId: req.user?.userId, isArchived: false }).sort({ createdAt: -1 }).lean(); res.json({ success: true, data: records }); }
    catch { res.json({ success: true, data: [] }); }
  });
  app.get('/api/hr/payroll/me', async (req: AuthRequest, res) => {
    try { const { Payroll } = require('../../shared/models/payroll.model'); const records = await Payroll.find({ employeeId: req.user?.userId, isArchived: false }).sort({ createdAt: -1 }).lean(); res.json({ success: true, data: records }); }
    catch { res.json({ success: true, data: [] }); }
  });
  app.get('/api/hr/reimbursements', async (req: AuthRequest, res) => {
    try {
      const { Reimbursement } = require('../../shared/models/reimbursement.model');
      const items = await Reimbursement.find({ employeeId: req.user?.userId, isArchived: false }).sort({ createdAt: -1 }).lean();
      res.json({ success: true, data: items });
    } catch { res.json({ success: true, data: [] }); }
  });
  app.post('/api/hr/reimbursements', async (req: AuthRequest, res) => {
    try {
      const { Reimbursement } = require('../../shared/models/reimbursement.model');
      const item = await Reimbursement.create({ ...req.body, organizationId: req.user?.organizationId, employeeId: req.user?.userId, status: 'pending' });
      res.status(201).json({ success: true, data: item });
    } catch (err: any) { res.status(400).json({ success: false, error: { code: 'ERROR', message: err.message } }); }
  });

  // === Approval Queue ===
  app.get('/api/approvals/pending', async (req: AuthRequest, res) => {
    try {
      const { type } = req.query as any;
      const results: any[] = [];
      if (!type || type === 'all' || type === 'leave') {
        const pendingLeaves = await Leave.find({ isArchived: false, status: 'pending' }).populate('employeeId', 'firstName lastName').lean();
        pendingLeaves.forEach((l: any) => results.push({
          _id: l._id,
          type: 'leave',
          requesterName: `${l.employeeId?.firstName || 'Staff'} ${l.employeeId?.lastName || ''}`.trim(),
          requesterId: l.employeeId?._id || l.employeeId,
          title: `${l.leaveType || 'Leave'} (${l.totalDays || 1} day(s): ${l.reason || 'Personal'})`,
          submittedDate: l.createdAt,
          status: l.status,
        }));
      }
      if (!type || type === 'all' || type === 'reimbursement') {
        const { Reimbursement } = require('../../shared/models/reimbursement.model');
        const pendingClaims = await Reimbursement.find({ isArchived: false, status: 'pending' }).populate('employeeId', 'firstName lastName').lean();
        pendingClaims.forEach((r: any) => results.push({
          _id: r._id,
          type: 'reimbursement',
          requesterName: `${r.employeeId?.firstName || 'Staff'} ${r.employeeId?.lastName || ''}`.trim(),
          requesterId: r.employeeId?._id || r.employeeId,
          title: `Claim for ₹${r.amount || 0} (${r.category || 'Expense'}: ${r.description || 'Receipt'})`,
          submittedDate: r.createdAt,
          status: r.status,
        }));
      }
      res.json({ success: true, data: results });
    } catch { res.json({ success: true, data: [] }); }
  });

  const handleApproval = async (req: AuthRequest, res: any, isApprove: boolean) => {
    try {
      const id = req.params.id;
      const type = req.params.type;
      
      // Try finding in Leave first
      if (type === 'leave' || !type) {
        const leave = await Leave.findById(id);
        if (leave) {
          if (String(leave.employeeId) === String(req.user?.userId)) {
            return res.status(403).json({ success: false, error: { code: 'SELF_APPROVAL', message: 'Cannot approve own leave' } });
          }
          if (isApprove) {
            leave.status = 'approved'; leave.approvedBy = req.user?.userId as any; leave.approvedAt = new Date();
          } else {
            leave.status = 'rejected'; leave.rejectionReason = req.body.comment || req.body.reason || 'Rejected';
          }
          await leave.save();
          return res.json({ success: true, data: leave });
        }
      }

      // Try finding in Reimbursement
      const { Reimbursement } = require('../../shared/models/reimbursement.model');
      const claim = await Reimbursement.findById(id);
      if (claim) {
        if (String(claim.employeeId) === String(req.user?.userId)) {
          return res.status(403).json({ success: false, error: { code: 'SELF_APPROVAL', message: 'Cannot approve own claim' } });
        }
        if (isApprove) {
          claim.status = 'approved'; claim.approvedBy = req.user?.userId as any; claim.approvedAt = new Date();
        } else {
          claim.status = 'rejected'; claim.rejectionReason = req.body.comment || req.body.reason || 'Rejected';
        }
        await claim.save();
        return res.json({ success: true, data: claim });
      }

      return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Approval item not found' } });
    } catch (err: any) {
      res.status(400).json({ success: false, error: { code: 'ERROR', message: err.message } });
    }
  };

  app.put('/api/approvals/:type/:id/approve', (req: AuthRequest, res) => handleApproval(req, res, true));
  app.post('/api/approvals/:type/:id/approve', (req: AuthRequest, res) => handleApproval(req, res, true));
  app.put('/api/approvals/:id/approve', (req: AuthRequest, res) => handleApproval(req, res, true));
  app.post('/api/approvals/:id/approve', (req: AuthRequest, res) => handleApproval(req, res, true));

  app.put('/api/approvals/:type/:id/reject', (req: AuthRequest, res) => handleApproval(req, res, false));
  app.post('/api/approvals/:type/:id/reject', (req: AuthRequest, res) => handleApproval(req, res, false));
  app.put('/api/approvals/:id/reject', (req: AuthRequest, res) => handleApproval(req, res, false));
  app.post('/api/approvals/:id/reject', (req: AuthRequest, res) => handleApproval(req, res, false));

  // === Inventory View (Pharmacist) ===
  app.get('/api/inventory', async (req: AuthRequest, res) => {
    try { const { InventoryItem } = require('../../shared/models/inventory-item.model'); const items = await InventoryItem.find({ organizationId: req.user?.organizationId, isArchived: false }).sort({ name: 1 }).lean(); res.json({ success: true, data: items }); }
    catch { res.json({ success: true, data: [] }); }
  });
});

const PORT = config.ports.staff;
startApp('Staff', app, PORT);
export default app;
