import { Response } from 'express';
import { AuthRequest } from '../../shared/middleware/auth';
import { organizationService } from '../../shared/services/organization.service';
import { impersonationService } from '../../shared/services/impersonation.service';
import { auditFromRequest } from '../../shared/services/audit.service';
import {
  createOrganizationSchema,
  updateOrganizationSchema,
  changeOrganizationStatusSchema,
} from '../../shared/validators/organization.schema';

const FEATURE_CATALOG = [
  // === Clinical ===
  { key: 'patients', name: 'Patient Registration', description: 'Register and manage patient demographics, medical records, health cards, duplicate detection', category: 'clinical', tier: 'basic' },
  { key: 'patientHistory', name: 'Patient Medical History & Alerts', description: 'Medical antecedents, surgical history, allergies, treatments with visual alert flags for critical conditions', category: 'clinical', tier: 'professional' },
  { key: 'appointments', name: 'Appointments & Scheduling', description: 'Schedule and manage patient appointments, doctor time slots, queue management', category: 'clinical', tier: 'basic' },
  { key: 'clinicalNotes', name: 'Clinical Notes', description: 'SOAP notes, vitals, HDM (history of present illness), clinical examination documentation', category: 'clinical', tier: 'basic' },
  { key: 'prescriptions', name: 'E-Prescriptions', description: 'Digital prescriptions with medicine codes, dosage, frequency, pharmacy integration', category: 'clinical', tier: 'basic' },
  { key: 'pharmacy', name: 'Pharmacy Management', description: 'Drug catalog with codes, dispensing, stock management, expiry tracking', category: 'clinical', tier: 'professional' },
  { key: 'admissions', name: 'IP Admissions (ADT)', description: 'Bed management, admit/discharge/transfer, stay management with amount/discount tracking', category: 'clinical', tier: 'professional' },
  { key: 'stayManagement', name: 'Stay, Blocks, Rooms & Beds', description: 'Block→Department→Room→Bed hierarchy, bed occupancy dashboard with real-time status', category: 'clinical', tier: 'professional' },
  { key: 'birthReports', name: 'Birth Reports', description: 'Birth registration linked to patient/doctor, baby gender, date/time, description', category: 'clinical', tier: 'enterprise' },
  { key: 'operationReports', name: 'Operation Reports', description: 'Operation scheduling, pre/intra/post-op notes, multiple doctor assignment, status tracking', category: 'clinical', tier: 'enterprise' },
  { key: 'consultationPayments', name: 'Consultation Payment Tracking', description: 'Per-visit payment recording (cash/cheque/card/third-party), bank reference, daily collection summary', category: 'clinical', tier: 'professional' },
  { key: 'vaccination', name: 'Vaccination Management', description: 'Vaccine master, patient vaccination records, immunization schedules', category: 'clinical', tier: 'enterprise' },

  // === Diagnostic ===
  { key: 'lab', name: 'Laboratory', description: 'Lab test orders, sample tracking, result entry, disease activity scores (DAS28, BASDAI)', category: 'diagnostic', tier: 'professional' },
  { key: 'radiology', name: 'Radiology', description: 'Imaging orders, findings, reporting, DICOM viewer integration', category: 'diagnostic', tier: 'professional' },
  { key: 'dynamicForms', name: 'Dynamic Form Builder', description: 'Configurable clinical/lab form builder with age/gender range sets, formulas, conditional notes', category: 'diagnostic', tier: 'enterprise' },

  // === Operations ===
  { key: 'billing', name: 'Billing & Invoicing', description: 'OP billing, deposits, discounts, receipts, insurance, payment status tracking', category: 'operations', tier: 'basic' },
  { key: 'inventory', name: 'Inventory Management', description: 'Item master, stock categories, stock status dashboard, reorder alerts, expiry alerts', category: 'operations', tier: 'enterprise' },
  { key: 'procurement', name: 'Procurement & GRN', description: 'Purchase orders, goods receipt notes (GRN), supplier management, COGS posting', category: 'operations', tier: 'enterprise' },
  { key: 'suppliers', name: 'Supplier Management', description: 'Supplier profiles, contact details, payment terms, outstanding balance tracking', category: 'operations', tier: 'enterprise' },
  { key: 'wardSupply', name: 'Ward Supply Management', description: 'Ward-level inventory consumption, requisitions, dispatches, stock returns', category: 'operations', tier: 'enterprise' },
  { key: 'facilities', name: 'Facility Management', description: 'Diagnostics, pharmacy, cafeteria, parking, ambulance, blood bank facilities', category: 'operations', tier: 'professional' },
  { key: 'hospitalExpenses', name: 'Hospital Expense Management', description: 'Track and categorize hospital operational expenses', category: 'operations', tier: 'professional' },

  // === HR & Finance ===
  { key: 'hr', name: 'HR Management', description: 'Employee profiles with salary/qualification/position, HOD assignments, termination', category: 'hr', tier: 'enterprise' },
  { key: 'attendance', name: 'Attendance Tracking', description: 'Check-in/out, attendance calendar, present/absent/half-day/on-leave statuses', category: 'hr', tier: 'basic' },
  { key: 'leave', name: 'Leave Management', description: 'Leave application, hierarchy-based approval chain, leave balance tracking, rejection reasons', category: 'hr', tier: 'professional' },
  { key: 'reimbursements', name: 'Reimbursement Management', description: 'Staff reimbursement claims (travel, medical, office, training), approval workflow', category: 'hr', tier: 'professional' },
  { key: 'payroll', name: 'Payroll Processing', description: 'Salary processing, earnings/deductions breakdown, tax calculations, Form-16 generation', category: 'hr', tier: 'enterprise' },
  { key: 'hrPolicies', name: 'HR Policies & Complaints', description: 'Policy management with versioning, staff complaints tracking and resolution', category: 'hr', tier: 'enterprise' },

  // === Medical Dictionaries ===
  { key: 'medicalDictionaries', name: 'Medical Dictionaries', description: 'ICD-10 diagnoses, CCAM/SNOMED procedures, medicines master, exam types, consultation reasons', category: 'operations', tier: 'professional' },
  { key: 'doctorDirectory', name: 'Referent Doctor Directory', description: 'Referent doctors and banks directory with contact details for referrals', category: 'operations', tier: 'professional' },

  // === Reports & Analytics ===
  { key: 'reports', name: 'Reports & Analytics', description: 'Revenue reports, patient stats, doctor performance, inventory reports, medical statistics', category: 'analytics', tier: 'basic' },
  { key: 'birthOpReports', name: 'Birth & Operation Reports', description: 'Printable birth and operation reports with organization letterhead templates', category: 'analytics', tier: 'enterprise' },
  { key: 'referralAnalytics', name: 'Referral Analytics', description: 'Referral source tracking, conversion rates, revenue from referrals', category: 'analytics', tier: 'enterprise' },

  // === System & Configuration ===
  { key: 'notifications', name: 'Notifications', description: 'System-wide alerts, reminders, SMS/email integration for appointments', category: 'system', tier: 'basic' },
  { key: 'templates', name: 'Report Templates', description: 'Customizable letterhead, prescription, lab report, receipt templates with HTML/CSS editor', category: 'system', tier: 'professional' },
  { key: 'branches', name: 'Branch Management', description: 'Multi-branch hospital management with branch-specific data and settings', category: 'system', tier: 'professional' },
  { key: 'dataSharing', name: 'Data Sharing Policies', description: 'Cross-branch data sharing with granular read/write/update/delete permissions', category: 'system', tier: 'enterprise' },
  { key: 'rbac', name: 'RBAC & Role Management', description: 'Granular role-based access control with module×submodule×CRUD permission matrix', category: 'system', tier: 'professional' },
  { key: 'hierarchy', name: 'Hierarchy & Approval Chains', description: 'Staff reporting hierarchy with repartee tree, automated approval routing', category: 'system', tier: 'enterprise' },
  { key: 'familyGroups', name: 'Family Group Management', description: 'Patient family linking with consent-based cross-access to medical records', category: 'system', tier: 'professional' },
  { key: 'auditLogs', name: 'Audit Logs & Compliance', description: 'Full audit trail on all transactions, GDPR/HIPAA compliance reporting', category: 'system', tier: 'enterprise' },
  { key: 'accounting', name: 'Accounting Integration', description: 'GL accounts, trial balance, P&L, balance sheet, bank reconciliation', category: 'system', tier: 'enterprise' },
  { key: 'verification', name: 'Verification Workflow', description: 'Multi-level verification for inventory requisitions and purchase requests', category: 'system', tier: 'enterprise' },
];

/**
 * Organization Controller — Super Admin Panel
 *
 * Handles all organization management endpoints for the Super Admin.
 * All routes are protected by auth middleware and rate limiting.
 */
class OrganizationController {
  /** POST /api/organizations — Create new organization */
  async create(req: AuthRequest, res: Response): Promise<void> {
    try {
      const input = createOrganizationSchema.parse(req.body);
      const result = await organizationService.createOrganization(
        input,
        req.user!.userId
      );

      res.status(201).json({
        success: true,
        data: result.organization,
        meta: { ownerEmail: result.ownerEmail },
      });
    } catch (error: any) {
      handleControllerError(res, error);
    }
  }

  /** GET /api/organizations — List all organizations */
  async list(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { status, search, page, perPage } = req.query;
      const result = await organizationService.listOrganizations({
        status: status as string | undefined,
        search: search as string | undefined,
        page: page ? parseInt(page as string, 10) : undefined,
        perPage: perPage ? parseInt(perPage as string, 10) : undefined,
      });

      res.json({ success: true, ...result });
    } catch (error: any) {
      handleControllerError(res, error);
    }
  }

  /** GET /api/organizations/:id — Get organization details */
  async getById(req: AuthRequest, res: Response): Promise<void> {
    try {
      const org = await organizationService.getOrganization(req.params.id);
      res.json({ success: true, data: org });
    } catch (error: any) {
      handleControllerError(res, error);
    }
  }

  /** PUT /api/organizations/:id — Update organization */
  async update(req: AuthRequest, res: Response): Promise<void> {
    try {
      const input = updateOrganizationSchema.parse(req.body);
      const org = await organizationService.updateOrganization(
        req.params.id,
        input,
        req.user!.userId
      );

      res.json({ success: true, data: org });
    } catch (error: any) {
      handleControllerError(res, error);
    }
  }

  /** PATCH /api/organizations/:id/status — Change organization status */
  async changeStatus(req: AuthRequest, res: Response): Promise<void> {
    try {
      const input = changeOrganizationStatusSchema.parse(req.body);
      const org = await organizationService.changeStatus(
        req.params.id,
        input,
        req.user!.userId
      );

      res.json({ success: true, data: org });
    } catch (error: any) {
      handleControllerError(res, error);
    }
  }

  /** GET /api/organizations/:id/features — Get organization features */
  async getFeatures(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { Organization } = await import('../../shared/models/organization.model');
      const org = await Organization.findById(req.params.id).select('features').lean();
      res.json({ success: true, data: org?.features || [] });
    } catch (error: any) {
      handleControllerError(res, error);
    }
  }

  /** PUT /api/organizations/:id/features — Update organization features */
  async updateFeatures(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { features } = req.body;
      if (!Array.isArray(features)) {
        res.status(400).json({
          success: false,
          error: { code: 'VALIDATION_ERROR', message: 'features must be an array' },
        });
        return;
      }

      const { Organization } = await import('../../shared/models/organization.model');
      await Organization.findByIdAndUpdate(req.params.id, {
        features: features.map((f: any) => ({
          featureKey: f.featureKey,
          enabled: f.enabled !== false,
          settings: f.settings || {},
          assignedAt: new Date(),
        })),
      });

      const org = await Organization.findById(req.params.id).select('features').lean();
      res.json({ success: true, data: org?.features });
    } catch (error: any) {
      handleControllerError(res, error);
    }
  }

  /** GET /api/features/catalog — Get available features catalog */
  async getFeatureCatalog(_req: AuthRequest, res: Response): Promise<void> {
    const categories = [...new Set(FEATURE_CATALOG.map(f => f.category))];
    res.json({
      success: true,
      data: {
        features: FEATURE_CATALOG,
        categories,
      },
    });
  }

  /** POST /api/organizations/:id/impersonate — Impersonate as Owner */
  async impersonateOwner(req: AuthRequest, res: Response): Promise<void> {
    try {
      const org = await organizationService.getOrganization(req.params.id);
      const ownerId = (org as any).ownerUserId?._id || (org as any).ownerUserId;

      if (!ownerId) {
        res.status(404).json({
          success: false,
          error: { code: 'OWNER_NOT_FOUND', message: 'Organization owner not found' },
        });
        return;
      }

      const result = await impersonationService.impersonateUser(
        ownerId.toString(),
        req.user!.userId,
        'admin',
        req.ip
      );

      res.json({
        success: true,
        data: {
          token: result.token,
          targetUser: result.targetUser,
          redirectTo: `/dashboard?token=${result.token}`,
        },
      });
    } catch (error: any) {
      handleControllerError(res, error);
    }
  }
}

/**
 * Unified error handler for controllers.
 * Maps different error types to appropriate HTTP status codes and responses.
 */
function handleControllerError(res: Response, error: any): void {
  // Zod validation errors
  if (error.name === 'ZodError') {
    res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid input',
        details: error.errors.map((e: any) => ({
          field: e.path.join('.'),
          message: e.message,
        })),
      },
    });
    return;
  }

  // Known application errors with status codes
  if (error.statusCode) {
    res.status(error.statusCode).json({
      success: false,
      error: {
        code: error.code || 'ERROR',
        message: error.message,
      },
    });
    return;
  }

  // MongoDB duplicate key error
  if (error.code === 11000) {
    res.status(409).json({
      success: false,
      error: {
        code: 'DUPLICATE_KEY',
        message: 'A record with this value already exists',
      },
    });
    return;
  }

  // Unexpected errors
  console.error('[Org Controller] Unhandled error:', error);
  res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message: 'An unexpected error occurred',
    },
  });
}

export const organizationController = new OrganizationController();
