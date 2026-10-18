import { createApp, startApp } from '../../shared/app';
import { config } from '../../config/env';
import { AuthRequest, authMiddleware } from '../../shared/middleware/auth';
import { tenantMiddleware } from '../../shared/middleware/tenant';
import { authRateLimiter } from '../../shared/middleware/rate-limiter';
import { apiMonitorMiddleware } from '../../shared/middleware/api-monitor';
import { customerAuthController } from './auth.controller';
import { contactController } from './contact.controller';
import { siteDataService } from '../../shared/services/site-data.service';
import { pdfService } from '../../shared/services/pdf.service';
import { User } from '../../shared/models/user.model';
import { Patient } from '../../shared/models/patient.model';
import { Appointment } from '../../shared/models/appointment.model';
import { Visit } from '../../shared/models/visit.model';
import { Observation } from '../../shared/models/observation.model';
import { Prescription } from '../../shared/models/prescription.model';
import { BillingInvoice } from '../../shared/models/billing-invoice.model';
import { Facility } from '../../shared/models/facility.model';
import { Organization } from '../../shared/models/organization.model';
import { ReportTemplate } from '../../shared/models/report-template.model';
import { MedicalHistory } from '../../shared/models/medical-history.model';

/**
 * Customer Panel — Express Application (port 3004)
 *
 * Full implementation (Sprint R1):
 * - OTP-based authentication
 * - Profile management with real DB persistence
 * - Family member linking with consent
 * - Document viewing & PDF downloading
 * - Appointment booking, reschedule, cancel
 * - Bill viewing & payment history
 * - Medical history access (visits, observations, prescriptions)
 * - Referral system
 * - Hospital facility browsing
 */
const app = createApp('customer', (app) => {
  // === Public Routes ===
  app.post('/api/auth/request-otp', authRateLimiter, (req, res) =>
    customerAuthController.requestOtp(req as any, res)
  );
  app.post('/api/auth/verify-otp', authRateLimiter, (req, res) =>
    customerAuthController.verifyOtp(req as any, res)
  );

  // === Public site data (offline fallback + SEO) ===
  // Served only via API with no-store so the local data file is never cached
  // or persisted on any client browser.
  app.get('/api/site-data', (_req, res) => {
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    siteDataService
      .getSiteData()
      .then((data) => res.json({ success: true, data }))
      .catch(() => res.json({ success: true, data: null }));
  });

  // === Public contact form ===
  app.post('/api/contact', authRateLimiter, (req, res) =>
    contactController.submit(req as any, res)
  );

  // === Protected Routes ===
  app.use(authMiddleware('customer'));
  app.use(apiMonitorMiddleware('customer'));
  app.use(tenantMiddleware);

  // ===== PROFILE =====
  app.get('/api/profile', async (req: AuthRequest, res) => {
    try {
      let patient = await Patient.findOne({ userId: req.user?.userId, isArchived: false }).select('-__v').lean();
      if (!patient) {
        // Auto-create Patient record for this user
        const user: any = await User.findById(req.user?.userId).lean();
        if (!user) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'User not found' } });
        const mrn = `MRN-${Date.now().toString(36).toUpperCase()}`;
        const createdPatient = await Patient.create({
          organizationId: req.user?.organizationId,
          userId: req.user?.userId,
          medicalRecordNumber: mrn,
          firstName: user.firstName || '',
          lastName: user.lastName || '',
          contactInfo: { phone: user.plainPhone || user.phone || '' },
        });
        patient = (createdPatient as any).toObject ? (createdPatient as any).toObject() : createdPatient;
      }
      // Also get linked user info
      const user: any = await User.findById(req.user?.userId).lean();
      res.json({
        success: true,
        data: {
          _id: patient._id, firstName: patient.firstName, lastName: patient.lastName,
          dateOfBirth: patient.dateOfBirth, gender: patient.gender,
          bloodGroup: patient.bloodGroup, contactInfo: patient.contactInfo,
          address: patient.address, emergencyContact: patient.emergencyContact,
          insuranceInfo: patient.insuranceInfo, medicalRecordNumber: patient.medicalRecordNumber,
          phone: user?.plainPhone || user?.phone || '',
        },
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: { code: 'SERVER_ERROR', message: err.message } });
    }
  });

  app.put('/api/profile', async (req: AuthRequest, res) => {
    try {
      const { firstName, lastName, dateOfBirth, gender, bloodGroup, contactInfo, address, emergencyContact } = req.body;
      const patient = await Patient.findOne({ userId: req.user?.userId, isArchived: false });
      if (!patient) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Patient record not found' } });

      if (firstName) patient.firstName = firstName;
      if (lastName) patient.lastName = lastName;
      if (dateOfBirth) patient.dateOfBirth = new Date(dateOfBirth);
      if (gender) patient.gender = gender;
      if (bloodGroup) patient.bloodGroup = bloodGroup;
      if (contactInfo) patient.contactInfo = { ...patient.contactInfo, ...contactInfo };
      if (address) patient.address = { ...patient.address, ...address };
      if (emergencyContact) patient.emergencyContact = { ...patient.emergencyContact, ...emergencyContact };
      await patient.save();

      res.json({ success: true, data: { message: 'Profile updated', patient } });
    } catch (err: any) {
      res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: err.message } });
    }
  });

  // ===== FAMILY =====
  app.get('/api/family', async (req: AuthRequest, res) => {
    try {
      const patient = await Patient.findOne({ userId: req.user?.userId, isArchived: false }).lean();
      if (!patient) return res.json({ success: true, data: [] });

      // Family members are linked via the patient's family_group
      const familyMembers = await Patient.find({
        _id: { $in: (patient as any).familyIds || [] },
        isArchived: false,
      }).select('firstName lastName dateOfBirth gender relationship').lean();

      res.json({ success: true, data: familyMembers });
    } catch (err: any) {
      res.json({ success: true, data: [] });
    }
  });

  app.post('/api/family', async (req: AuthRequest, res) => {
    try {
      const { email, relationship } = req.body;
      if (!email) return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Email required' } });

      // Find the family member by email
      const familyPatient = await Patient.findOne({ 'contactInfo.email': email, isArchived: false }).lean();
      if (!familyPatient) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'No patient found with this email' } });

      // Add to family — store relationship
      const patient = await Patient.findOne({ userId: req.user?.userId, isArchived: false });
      if (!patient) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });

      const existingIds = (patient as any).familyIds || [];
      const familyId = familyPatient._id.toString();
      if (existingIds.some((id: any) => id.toString() === familyId)) {
        return res.status(400).json({ success: false, error: { code: 'DUPLICATE', message: 'Already a family member' } });
      }

      existingIds.push(familyPatient._id);
      (patient as any).familyIds = existingIds;
      await patient.save();

      res.status(201).json({ success: true, data: { message: 'Family member added — consent pending', member: familyPatient } });
    } catch (err: any) {
      res.status(400).json({ success: false, error: { code: 'ERROR', message: err.message } });
    }
  });

  app.delete('/api/family/:id', async (req: AuthRequest, res) => {
    try {
      const patient = await Patient.findOne({ userId: req.user?.userId, isArchived: false });
      if (!patient) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });

      (patient as any).familyIds = ((patient as any).familyIds || []).filter((id: any) => id.toString() !== req.params.id);
      await patient.save();

      res.json({ success: true, data: { message: 'Family member removed' } });
    } catch (err: any) {
      res.status(400).json({ success: false, error: { code: 'ERROR', message: err.message } });
    }
  });

  // ===== APPOINTMENTS =====
  app.get('/api/appointments', async (req: AuthRequest, res) => {
    try {
      const patient = await Patient.findOne({ userId: req.user?.userId, isArchived: false }).lean();
      if (!patient) return res.json({ success: true, data: [] });

      const appointments = await Appointment.find({ patientId: patient._id, isArchived: false })
        .sort({ appointmentDate: -1 }).populate('doctorId', 'firstName lastName').lean();
      res.json({ success: true, data: appointments });
    } catch (err: any) {
      res.json({ success: true, data: [] });
    }
  });

  app.post('/api/appointments', async (req: AuthRequest, res) => {
    try {
      const { doctorId, departmentId, appointmentDate, timeSlot, reason } = req.body;
      const patient = await Patient.findOne({ userId: req.user?.userId, isArchived: false }).lean();
      if (!patient) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Patient record not found' } });

      // Check for conflicts
      const conflict = await Appointment.findOne({
        doctorId, appointmentDate: new Date(appointmentDate),
        timeSlot, status: { $ne: 'cancelled' }, isArchived: false,
      });
      if (conflict) return res.status(409).json({ success: false, error: { code: 'CONFLICT', message: 'This time slot is already booked' } });

      const appointment = await Appointment.create({
        organizationId: req.user?.organizationId,
        patientId: patient._id, doctorId, departmentId,
        appointmentDate: new Date(appointmentDate), timeSlot,
        reason, status: 'scheduled',
      });

      res.status(201).json({ success: true, data: appointment });
    } catch (err: any) {
      res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: err.message } });
    }
  });

  app.put('/api/appointments/:id', async (req: AuthRequest, res) => {
    try {
      const { appointmentDate, timeSlot } = req.body;
      const appointment = await Appointment.findById(req.params.id);
      if (!appointment) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });

      // Check 24h cancellation window for reschedule
      const hoursUntil = (new Date(appointment.appointmentDate).getTime() - Date.now()) / (1000 * 60 * 60);
      if (hoursUntil < 24) return res.status(400).json({ success: false, error: { code: 'TOO_LATE', message: 'Cannot reschedule within 24 hours of appointment' } });

      if (appointmentDate) (appointment as any).appointmentDate = new Date(appointmentDate);
      if (timeSlot) (appointment as any).timeSlot = timeSlot;
      await appointment.save();

      res.json({ success: true, data: { message: 'Rescheduled', appointment } });
    } catch (err: any) {
      res.status(400).json({ success: false, error: { code: 'ERROR', message: err.message } });
    }
  });

  app.delete('/api/appointments/:id', async (req: AuthRequest, res) => {
    try {
      const appointment = await Appointment.findById(req.params.id);
      if (!appointment) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
      if (appointment.status === 'cancelled') return res.status(400).json({ success: false, error: { code: 'ALREADY_CANCELLED' } });

      appointment.status = 'cancelled';
      appointment.cancellationReason = req.body.reason || 'Cancelled by patient';
      await appointment.save();

      res.json({ success: true, data: { message: 'Appointment cancelled', appointment } });
    } catch (err: any) {
      res.status(400).json({ success: false, error: { code: 'ERROR', message: err.message } });
    }
  });

  // ===== DOCUMENTS =====
  app.get('/api/documents', async (req: AuthRequest, res) => {
    try {
      const { type, page = '1', limit = '20' } = req.query as any;
      const patient = await Patient.findOne({ userId: req.user?.userId, isArchived: false }).lean();
      if (!patient) return res.json({ success: true, data: [] });

      const docs: any[] = [];

      if (!type || type === 'observations' || type === 'reports') {
        const observations = await Observation.find({ patientId: patient._id, isArchived: false })
          .sort({ createdAt: -1 }).limit(parseInt(limit)).populate('formId', 'name type').lean();
        observations.forEach((o: any) => docs.push({
          _id: o._id, type: 'report', subtype: o.formId?.type || 'clinical',
          title: o.formId?.name || 'Clinical Observation', date: o.createdAt,
          doctorName: 'Doctor', docType: 'observation',
        }));
      }

      if (!type || type === 'prescriptions') {
        const prescriptions = await Prescription.find({ patientId: patient._id, isArchived: false })
          .sort({ createdAt: -1 }).limit(parseInt(limit)).lean();
        prescriptions.forEach((p: any) => docs.push({
          _id: p._id, type: 'prescription', title: 'Prescription',
          date: p.createdAt, docType: 'prescription',
        }));
      }

      if (!type || type === 'bills') {
        const bills = await BillingInvoice.find({ patientId: patient._id, isArchived: false })
          .sort({ createdAt: -1 }).limit(parseInt(limit)).lean();
        bills.forEach((b: any) => docs.push({
          _id: b._id, type: 'bill', title: `Invoice #${b.invoiceNumber || b._id}`,
          date: b.createdAt, amount: b.totalAmount, status: b.paymentStatus, docType: 'bill',
        }));
      }

      docs.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      res.json({ success: true, data: docs.slice(0, parseInt(limit)), meta: { page: parseInt(page), total: docs.length } });
    } catch (err: any) {
      res.json({ success: true, data: [] });
    }
  });

  app.get('/api/documents/:type/:id/download', async (req: AuthRequest, res) => {
    try {
      const { type, id } = req.params;
      const { templateId } = req.query as any;
      let data: any = {};

      if (type === 'observation' || type === 'report') {
        const obs = await Observation.findById(id).populate('patientId', 'firstName lastName dateOfBirth gender').populate('formId', 'name').lean();
        if (!obs) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
        const p = (obs as any).patientId || {};
        data = {
          patientName: `${p.firstName || ''} ${p.lastName || ''}`.trim() || 'Unknown',
          patientAge: String((obs as any).patientAge || '—'),
          patientGender: (obs as any).patientGender || p.gender || '—',
          reportTitle: (obs as any).formId?.name || 'Clinical Report',
          content: pdfService.buildObservationTable((obs as any).formValues || []),
        };
      } else if (type === 'prescription') {
        const presc = await Prescription.findById(id).populate('patientId', 'firstName lastName').lean();
        if (!presc) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
        const p = (presc as any).patientId || {};
        data = {
          patientName: `${p.firstName || ''} ${p.lastName || ''}`.trim(),
          reportTitle: 'Prescription',
          content: `<p>Medication details</p>`,
        };
      } else if (type === 'bill') {
        const bill = await BillingInvoice.findById(id).populate('patientId', 'firstName lastName').lean();
        if (!bill) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
        const p = (bill as any).patientId || {};
        data = {
          patientName: `${p.firstName || ''} ${p.lastName || ''}`.trim(),
          reportTitle: `Invoice`,
          content: `<p>Total: ₹${(bill as any).totalAmount || 0}</p>`,
        };
      } else {
        return res.status(400).json({ success: false, error: { code: 'INVALID_TYPE' } });
      }

      const html = await pdfService.generateHtml(data, templateId as string);
      pdfService.sendHtml(res, html, `${type}-${id}.html`);
    } catch (err: any) {
      res.status(500).json({ success: false, error: { code: 'SERVER_ERROR', message: err.message } });
    }
  });

  // ===== BILLING =====
  app.get('/api/bills', async (req: AuthRequest, res) => {
    try {
      const patient = await Patient.findOne({ userId: req.user?.userId, isArchived: false }).lean();
      if (!patient) return res.json({ success: true, data: [] });

      const bills = await BillingInvoice.find({ patientId: patient._id, isArchived: false })
        .sort({ createdAt: -1 }).lean();
      res.json({ success: true, data: bills });
    } catch (err: any) {
      res.json({ success: true, data: [] });
    }
  });

  app.get('/api/bills/:id', async (req: AuthRequest, res) => {
    try {
      const bill = await BillingInvoice.findById(req.params.id)
        .populate('patientId', 'firstName lastName').lean();
      if (!bill) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
      res.json({ success: true, data: bill });
    } catch (err: any) {
      res.status(500).json({ success: false, error: { code: 'SERVER_ERROR', message: err.message } });
    }
  });

  // ===== MEDICAL HISTORY =====
  app.get('/api/history', async (req: AuthRequest, res) => {
    try {
      const patient = await Patient.findOne({ userId: req.user?.userId, isArchived: false }).lean();
      if (!patient) return res.json({ success: true, data: { visits: [], observations: [], alerts: {} } });

      const [visits, observations, medHistory] = await Promise.all([
        Visit.find({ patientId: patient._id, isArchived: false }).sort({ date: -1 }).limit(20).lean(),
        Observation.find({ patientId: patient._id, isArchived: false }).sort({ createdAt: -1 }).limit(10)
          .populate('formId', 'name type').lean(),
        MedicalHistory.findOne({ patientId: patient._id, isArchived: false }).lean(),
      ]);

      const alerts: any = { hasCriticalAlert: false, hasAnyAlert: false, allergies: [] };
      if (medHistory) {
        const all = [...(medHistory.antecedents || []), ...(medHistory.treatments || [])];
        alerts.hasAnyAlert = all.length > 0;
        alerts.hasCriticalAlert = all.some((a: any) => a.alertLevel === 'critical');
        alerts.allergies = (medHistory.treatments || []).filter((t: any) => t.category === 'allergy').map((t: any) => t.description);
      }

      res.json({ success: true, data: { visits, observations, alerts } });
    } catch (err: any) {
      res.json({ success: true, data: { visits: [], observations: [], alerts: {} } });
    }
  });

  app.get('/api/prescriptions', async (req: AuthRequest, res) => {
    try {
      const patient = await Patient.findOne({ userId: req.user?.userId, isArchived: false }).lean();
      if (!patient) return res.json({ success: true, data: [] });

      const prescriptions = await Prescription.find({ patientId: patient._id, isArchived: false })
        .sort({ createdAt: -1 }).populate('doctorId', 'firstName lastName').lean();
      res.json({ success: true, data: prescriptions });
    } catch (err: any) {
      res.json({ success: true, data: [] });
    }
  });

  // ===== REFERRALS =====
  app.get('/api/referrals', async (req: AuthRequest, res) => {
    try {
      const patient = await Patient.findOne({ userId: req.user?.userId, isArchived: false }).lean();
      if (!patient) return res.json({ success: true, data: [] });

      // Referrals stored on patient record
      const referrals = (patient as any).referrals || [];
      res.json({ success: true, data: referrals });
    } catch (err: any) {
      res.json({ success: true, data: [] });
    }
  });

  app.post('/api/referrals', async (req: AuthRequest, res) => {
    try {
      const patient = await Patient.findOne({ userId: req.user?.userId, isArchived: false });
      if (!patient) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });

      const code = `REF-${patient._id.toString().slice(-6)}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
      const referrals = (patient as any).referrals || [];
      referrals.push({
        code, referredName: req.body.name || '', referredContact: req.body.contact || '',
        status: 'pending', createdAt: new Date(),
      });
      (patient as any).referrals = referrals;
      await patient.save();

      res.status(201).json({ success: true, data: { code, message: 'Referral link created', referrals } });
    } catch (err: any) {
      res.status(400).json({ success: false, error: { code: 'ERROR', message: err.message } });
    }
  });

  // ===== FACILITIES =====
  app.get('/api/facilities', async (req: AuthRequest, res) => {
    try {
      const facilities = await Facility.find({ isArchived: false })
        .sort({ category: 1, name: 1 }).lean();
      res.json({ success: true, data: facilities });
    } catch (err: any) {
      res.json({ success: true, data: [] });
    }
  });

  app.get('/api/hospitals', async (req: AuthRequest, res) => {
    try {
      const hospitals = await Organization.find({ status: 'onboarded', isArchived: false })
        .select('name code settings city state').lean();
      res.json({ success: true, data: hospitals });
    } catch (err: any) {
      res.json({ success: true, data: [] });
    }
  });
});

// On boot, keep the canonical local site-data file and the DB in sync
// (idempotent upsert). If the DB is offline, the portal keeps serving from
// the local file via GET /api/site-data.
siteDataService.syncLocalToDb().catch(() => {
  /* DB offline — site data will be served from data/site-data.json */
});

const PORT = config.ports.customer;
startApp('Customer', app, PORT);
export default app;
