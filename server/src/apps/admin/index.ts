import { createApp, startApp } from '../../shared/app';
import { config } from '../../config/env';
import { authMiddleware, AuthRequest } from '../../shared/middleware/auth';
import { tenantMiddleware } from '../../shared/middleware/tenant';
import { archiveMiddleware } from '../../shared/middleware/archive';
import { themeMiddleware, themeRoute } from '../../shared/middleware/theme';
import { authRateLimiter } from '../../shared/middleware/rate-limiter';
import { apiMonitorMiddleware } from '../../shared/middleware/api-monitor';
import { adminAuthController } from './auth.controller';
import { branchController } from './branch.controller';
import { rbacController } from './rbac.controller';
import { patientController } from './patient.controller';
import { appointmentController } from './appointment.controller';
import { clinicalController } from './clinical.controller';
import { prescriptionController } from './prescription.controller';
import { pharmacyController } from './pharmacy.controller';
import { labController } from './lab.controller';
import { radiologyController } from './radiology.controller';
import { admissionController } from './admission.controller';
import { billingController } from './billing.controller';
import { inventoryController } from './inventory.controller';
import { supplierController } from './supplier.controller';
import { hrController } from './hr.controller';
import { reportController } from './report.controller';
import { notificationController } from './notification.controller';
import { dictionaryController } from './dictionary.controller';
import { birthReportController } from './birth-report.controller';
import { operationReportController } from './operation-report.controller';
import { consultationPaymentController } from './consultation-payment.controller';
import { facilityController } from './facility.controller';
import { hospitalExpenseController } from './hospital-expense.controller';
import { wardSupplyController } from './ward-supply.controller';
import { vaccinationController } from './vaccination.controller';

/**
 * Admin Panel — Express Application (port 3002)
 *
 * Full HMS feature suite including:
 * - Patient Management, Medical History, Appointments, Clinical Notes, Prescriptions
 * - Pharmacy, Lab, Radiology, IP Admissions (ADT)
 * - Birth & Operation Reports, Vaccination
 * - Billing, Consultation Payments, Inventory, Procurement, Ward Supply
 * - HR (Employees, Attendance, Leave, Payroll, Reimbursements)
 * - Hospital Expenses, Facilities, Suppliers
 * - Reports & Analytics, Notifications, Medical Dictionaries
 * - Branch CRUD, RBAC, Hierarchy, Data Sharing Policies
 */
const app = createApp('admin', (app) => {
  // === Public Routes ===
  app.post('/api/auth/login', authRateLimiter, (req, res) =>
    adminAuthController.login(req as any, res)
  );

  // === Protected Routes ===
  app.use(authMiddleware('admin'));
  app.use(apiMonitorMiddleware('admin'));
  app.use(tenantMiddleware);
  app.use(archiveMiddleware);
  app.use(themeMiddleware);

  // Theme route
  app.get('/api/theme', themeRoute);

  // Impersonation exit
  app.post('/api/auth/impersonate/exit', (req, res) =>
    adminAuthController.exitImpersonation(req as any, res)
  );

  // === Organization & Profile ===
  app.get('/api/organization', (_req, res) => {
    res.json({ success: true, data: { message: 'Organization profile' } });
  });

  // === Branch Routes ===
  app.post('/api/branches', (req, res) => branchController.create(req as any, res));
  app.get('/api/branches', (req, res) => branchController.list(req as any, res));
  app.put('/api/branches/:id', (req, res) => branchController.update(req as any, res));
  app.patch('/api/branches/:id/policies', (req, res) => branchController.updatePolicies(req as any, res));

  // === User Management ===
  app.get('/api/users', async (req: AuthRequest, res) => {
    try {
      const { User } = require('../../shared/models/user.model');
      const { page = '1', perPage = '20', search, userType } = req.query as any;
      const filter: any = { organizationId: req.user?.organizationId, isArchived: false };
      if (userType) filter.userType = userType;
      if (search) filter.$or = [{ firstName: { $regex: search, $options: 'i' } }, { lastName: { $regex: search, $options: 'i' } }, { emailHash: { $regex: search, $options: 'i' } }];
      const [users, total] = await Promise.all([User.find(filter).select('-passwordHash -emailEncrypted -phoneEncrypted').skip((+page - 1) * +perPage).limit(+perPage).lean(), User.countDocuments(filter)]);
      res.json({ success: true, data: users, meta: { page: +page, perPage: +perPage, total } });
    } catch (err: any) { res.status(500).json({ success: false, error: { code: 'SERVER_ERROR', message: err.message } }); }
  });
  app.post('/api/users', async (req: AuthRequest, res) => {
    try {
      const { User } = require('../../shared/models/user.model');
      const { firstName, lastName, email, password, userType, roles, branchId } = req.body;
      if (!firstName || !lastName || !email) return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'firstName, lastName, email required' } });
      const existing = await User.findOne({ emailHash: email.toLowerCase(), organizationId: req.user?.organizationId });
      if (existing) return res.status(409).json({ success: false, error: { code: 'DUPLICATE', message: 'User with this email already exists' } });
      const user = await User.create({ organizationId: req.user?.organizationId, branchId: branchId || req.user?.branchId, firstName, lastName, emailHash: email.toLowerCase(), plainEmail: email, userType: userType || 'staff', roles: roles || [] });
      res.status(201).json({ success: true, data: user });
    } catch (err: any) { res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: err.message } }); }
  });

  // === RBAC Routes ===
  app.post('/api/roles', (req, res) => rbacController.create(req as any, res));
  app.get('/api/roles', (req, res) => rbacController.list(req as any, res));
  app.put('/api/roles/:id', (req, res) => rbacController.update(req as any, res));
  app.delete('/api/roles/:id', (req, res) => rbacController.remove(req as any, res));

  // === Hierarchy ===
  app.get('/api/hierarchy', async (req: AuthRequest, res) => {
    try {
      const { Employee } = require('../../shared/models/employee.model');
      const employees = await Employee.find({ organizationId: req.user?.organizationId, isArchived: false }).select('firstName lastName position reportsTo department').lean();
      const tree = employees.filter((e: any) => !e.reportsTo);
      const map = new Map(employees.map((e: any) => [e._id.toString(), { ...e, children: [] as any[] }]));
      employees.forEach((e: any) => { if (e.reportsTo) { const parent: any = map.get(e.reportsTo.toString()); if (parent) parent.children.push(map.get(e._id.toString())); } });
      res.json({ success: true, data: tree.map((e: any) => map.get(e._id.toString()) || e) });
    } catch (err: any) { res.json({ success: true, data: [] }); }
  });

  // === Infrastructure (Blocks/Depts/Rooms/Beds) ===
  app.get('/api/rooms', async (req: AuthRequest, res) => {
    try {
      const { Room } = require('../../shared/models/room.model');
      const rooms = await Room.find({ organizationId: req.user?.organizationId, isArchived: false }).sort({ name: 1 }).lean();
      res.json({ success: true, data: rooms });
    } catch (err: any) { res.json({ success: true, data: [] }); }
  });
  app.get('/api/departments', async (req: AuthRequest, res) => {
    try {
      const { Employee } = require('../../shared/models/employee.model');
      const departments = await Employee.aggregate([
        { $match: { organizationId: req.user?.organizationId, isArchived: false } },
        { $group: { _id: '$department', count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]);
      res.json({ success: true, data: departments.map((d: any) => ({ name: d._id || 'Unassigned', employeeCount: d.count })) });
    } catch (err: any) { res.json({ success: true, data: [] }); }
  });

  // === Facilities ===
  app.post('/api/facilities', (req, res) => facilityController.create(req as any, res));
  app.get('/api/facilities', (req, res) => facilityController.list(req as any, res));
  app.get('/api/facilities/:id', (req, res) => facilityController.getById(req as any, res));
  app.put('/api/facilities/:id', (req, res) => facilityController.update(req as any, res));
  app.delete('/api/facilities/:id', (req, res) => facilityController.remove(req as any, res));

  // === Patients ===
  app.post('/api/patients', (req, res) => patientController.create(req as any, res));
  app.get('/api/patients/search', (req, res) => patientController.search(req as any, res));
  app.get('/api/patients', (req, res) => patientController.list(req as any, res));
  app.get('/api/patients/:id', (req, res) => patientController.getById(req as any, res));
  app.put('/api/patients/:id', (req, res) => patientController.update(req as any, res));
  app.get('/api/patients/:id/medical-history', (req, res) => patientController.getMedicalHistory(req as any, res));

  // === Appointments ===
  app.post('/api/appointments', (req, res) => appointmentController.create(req as any, res));
  app.get('/api/appointments/queue', (req, res) => appointmentController.getQueue(req as any, res));
  app.get('/api/appointments', (req, res) => appointmentController.list(req as any, res));
  app.get('/api/appointments/:id', (req, res) => appointmentController.getById(req as any, res));
  app.put('/api/appointments/:id', (req, res) => appointmentController.update(req as any, res));
  app.patch('/api/appointments/:id/cancel', (req, res) => appointmentController.cancel(req as any, res));
  app.patch('/api/appointments/:id/check-in', (req, res) => appointmentController.checkIn(req as any, res));

  // === Clinical Notes ===
  app.post('/api/clinical-notes', (req, res) => clinicalController.create(req as any, res));
  app.get('/api/clinical-notes', (req, res) => clinicalController.list(req as any, res));
  app.get('/api/clinical-notes/:id', (req, res) => clinicalController.getById(req as any, res));
  app.put('/api/clinical-notes/:id', (req, res) => clinicalController.update(req as any, res));
  app.patch('/api/clinical-notes/:id/sign', (req, res) => clinicalController.sign(req as any, res));

  // === Prescriptions ===
  app.post('/api/prescriptions', (req, res) => prescriptionController.create(req as any, res));
  app.get('/api/prescriptions', (req, res) => prescriptionController.list(req as any, res));
  app.get('/api/prescriptions/:id', (req, res) => prescriptionController.getById(req as any, res));
  app.patch('/api/prescriptions/:id/dispense', (req, res) => prescriptionController.dispense(req as any, res));
  app.patch('/api/prescriptions/:id/cancel', (req, res) => prescriptionController.cancel(req as any, res));

  // === Pharmacy ===
  app.post('/api/pharmacy/drugs', (req, res) => pharmacyController.createDrug(req as any, res));
  app.get('/api/pharmacy/drugs/low-stock', async (req: AuthRequest, res) => {
    try {
      const { InventoryItem } = require('../../shared/models/inventory-item.model');
      const items = await InventoryItem.find({ organizationId: req.user?.organizationId, isArchived: false, currentStock: { $lte: { $ifNull: ['$reorderLevel', 5] } } }).limit(20).lean();
      res.json({ success: true, data: items });
    } catch { res.json({ success: true, data: [] }); }
  });
  app.get('/api/pharmacy/drugs', (req, res) => pharmacyController.listDrugs(req as any, res));
  app.get('/api/pharmacy/drugs/:id', (req, res) => pharmacyController.getDrugById(req as any, res));
  app.put('/api/pharmacy/drugs/:id', (req, res) => pharmacyController.updateDrug(req as any, res));
  app.patch('/api/pharmacy/drugs/:id/stock', (req, res) => pharmacyController.adjustStock(req as any, res));
  app.post('/api/pharmacy/dispense/:prescriptionId', (req, res) => pharmacyController.dispensePrescription(req as any, res));
  app.get('/api/pharmacy/dispensing', (req, res) => pharmacyController.getDispensingHistory(req as any, res));

  // === Lab ===
  app.post('/api/lab/tests', (req, res) => labController.createTest(req as any, res));
  app.get('/api/lab/tests/pending', (req, res) => labController.getPendingTests(req as any, res));
  app.get('/api/lab/tests', (req, res) => labController.listTests(req as any, res));
  app.get('/api/lab/tests/:id', (req, res) => labController.getById(req as any, res));
  app.patch('/api/lab/tests/:id/status', (req, res) => labController.updateStatus(req as any, res));
  app.put('/api/lab/tests/:id/results', (req, res) => labController.recordResults(req as any, res));

  // === Radiology ===
  app.post('/api/radiology/orders', (req, res) => radiologyController.createOrder(req as any, res));
  app.get('/api/radiology/orders', (req, res) => radiologyController.listOrders(req as any, res));
  app.get('/api/radiology/orders/:id', (req, res) => radiologyController.getById(req as any, res));
  app.patch('/api/radiology/orders/:id/status', (req, res) => radiologyController.updateStatus(req as any, res));
  app.put('/api/radiology/orders/:id/findings', (req, res) => radiologyController.recordFindings(req as any, res));

  // === Admissions (IP) ===
  app.post('/api/admissions', (req, res) => admissionController.admit(req as any, res));
  app.get('/api/admissions/bed-occupancy', (req, res) => admissionController.getBedOccupancy(req as any, res));
  app.get('/api/admissions', (req, res) => admissionController.listAdmissions(req as any, res));
  app.get('/api/admissions/:id', (req, res) => admissionController.getById(req as any, res));
  app.patch('/api/admissions/:id/transfer', (req, res) => admissionController.transfer(req as any, res));
  app.patch('/api/admissions/:id/discharge', (req, res) => admissionController.discharge(req as any, res));

  // === Birth Reports ===
  app.post('/api/birth-reports', (req, res) => birthReportController.create(req as any, res));
  app.get('/api/birth-reports', (req, res) => birthReportController.list(req as any, res));
  app.get('/api/birth-reports/:id', (req, res) => birthReportController.getById(req as any, res));
  app.put('/api/birth-reports/:id', (req, res) => birthReportController.update(req as any, res));

  // === Operation Reports ===
  app.post('/api/operation-reports', (req, res) => operationReportController.create(req as any, res));
  app.get('/api/operation-reports', (req, res) => operationReportController.list(req as any, res));
  app.get('/api/operation-reports/:id', (req, res) => operationReportController.getById(req as any, res));
  app.put('/api/operation-reports/:id', (req, res) => operationReportController.update(req as any, res));
  app.patch('/api/operation-reports/:id/status', (req, res) => operationReportController.updateStatus(req as any, res));

  // === Consultation Payments ===
  app.post('/api/consultation-payments', (req, res) => consultationPaymentController.create(req as any, res));
  app.get('/api/consultation-payments/summary', (req, res) => consultationPaymentController.getDailySummary(req as any, res));
  app.get('/api/consultation-payments', (req, res) => consultationPaymentController.list(req as any, res));
  app.get('/api/consultation-payments/:id', (req, res) => consultationPaymentController.getById(req as any, res));

  // === Vaccination ===
  app.post('/api/vaccination/vaccines', (req, res) => vaccinationController.createVaccine(req as any, res));
  app.get('/api/vaccination/vaccines', (req, res) => vaccinationController.listVaccines(req as any, res));
  app.post('/api/vaccination/records', (req, res) => vaccinationController.recordVaccination(req as any, res));
  app.get('/api/vaccination/records', (req, res) => vaccinationController.listRecords(req as any, res));
  app.get('/api/vaccination/records/:patientId', (req, res) => vaccinationController.getPatientHistory(req as any, res));

  // === Billing ===
  app.post('/api/billing/invoices', (req, res) => billingController.createInvoice(req as any, res));
  app.get('/api/billing/outstanding', (req, res) => billingController.getOutstanding(req as any, res));
  app.get('/api/billing/invoices', (req, res) => billingController.list(req as any, res));
  app.get('/api/billing/invoices/:id', (req, res) => billingController.getById(req as any, res));
  app.get('/api/billing/invoices/:id/receipt', (req, res) => billingController.generateReceipt(req as any, res));
  app.post('/api/billing/invoices/:id/payment', (req, res) => billingController.recordPayment(req as any, res));

  // === Inventory ===
  app.post('/api/inventory/items', (req, res) => inventoryController.createItem(req as any, res));
  app.get('/api/inventory/low-stock', (req, res) => inventoryController.getLowStock(req as any, res));
  app.get('/api/inventory/items', (req, res) => inventoryController.listItems(req as any, res));
  app.get('/api/inventory/items/:id', (req, res) => inventoryController.getItemById(req as any, res));
  app.patch('/api/inventory/items/:id/stock', (req, res) => inventoryController.updateStock(req as any, res));
  app.post('/api/inventory/purchase-orders', (req, res) => inventoryController.createPurchaseOrder(req as any, res));
  app.get('/api/inventory/purchase-orders', (req, res) => inventoryController.listPurchaseOrders(req as any, res));
  app.patch('/api/inventory/purchase-orders/:id/receive', (req, res) => inventoryController.receivePO(req as any, res));

  // === Ward Supply ===
  app.post('/api/ward-supply/requisitions', (req, res) => wardSupplyController.createRequisition(req as any, res));
  app.get('/api/ward-supply/requisitions', (req, res) => wardSupplyController.listRequisitions(req as any, res));
  app.get('/api/ward-supply/requisitions/:id', (req, res) => wardSupplyController.getRequisitionById(req as any, res));
  app.patch('/api/ward-supply/requisitions/:id/approve', (req, res) => wardSupplyController.approveRequisition(req as any, res));
  app.patch('/api/ward-supply/requisitions/:id/dispatch', (req, res) => wardSupplyController.dispatchRequisition(req as any, res));
  app.patch('/api/ward-supply/requisitions/:id/reject', (req, res) => wardSupplyController.rejectRequisition(req as any, res));
  app.get('/api/ward-supply/stock', (req, res) => wardSupplyController.getWardStock(req as any, res));

  // === Suppliers ===
  app.post('/api/suppliers', (req, res) => supplierController.create(req as any, res));
  app.get('/api/suppliers', (req, res) => supplierController.list(req as any, res));
  app.get('/api/suppliers/:id', (req, res) => supplierController.getById(req as any, res));
  app.put('/api/suppliers/:id', (req, res) => supplierController.update(req as any, res));

  // === Hospital Expenses ===
  app.post('/api/hospital-expenses', (req, res) => hospitalExpenseController.create(req as any, res));
  app.get('/api/hospital-expenses/summary', (req, res) => hospitalExpenseController.getSummary(req as any, res));
  app.get('/api/hospital-expenses', (req, res) => hospitalExpenseController.list(req as any, res));
  app.get('/api/hospital-expenses/:id', (req, res) => hospitalExpenseController.getById(req as any, res));
  app.patch('/api/hospital-expenses/:id/approve', (req, res) => hospitalExpenseController.approve(req as any, res));

  // === HR ===
  app.post('/api/hr/employees', (req, res) => hrController.createEmployee(req as any, res));
  app.get('/api/hr/employees', (req, res) => hrController.listEmployees(req as any, res));
  app.get('/api/hr/employees/:id', (req, res) => hrController.getEmployeeById(req as any, res));
  app.put('/api/hr/employees/:id', (req, res) => hrController.updateEmployee(req as any, res));
  app.patch('/api/hr/employees/:id/terminate', (req, res) => hrController.terminateEmployee(req as any, res));
  // Attendance
  app.post('/api/hr/attendance', (req, res) => hrController.markAttendance(req as any, res));
  app.get('/api/hr/attendance', (req, res) => hrController.getAttendance(req as any, res));
  // Leave
  app.post('/api/hr/leaves', (req, res) => hrController.applyLeave(req as any, res));
  app.get('/api/hr/leaves', (req, res) => hrController.listLeaves(req as any, res));
  app.patch('/api/hr/leaves/:id/approve', (req, res) => hrController.approveLeave(req as any, res));
  app.patch('/api/hr/leaves/:id/reject', (req, res) => hrController.rejectLeave(req as any, res));
  // Payroll
  app.post('/api/hr/payroll', (req, res) => hrController.generatePayslip(req as any, res));
  app.get('/api/hr/payroll', (req, res) => hrController.listPayslips(req as any, res));
  app.patch('/api/hr/payroll/:id/pay', (req, res) => hrController.markPaid(req as any, res));

  // === Reports ===
  app.get('/api/reports/dashboard', (req, res) => reportController.getDashboard(req as any, res));
  app.get('/api/reports/revenue', (req, res) => reportController.getRevenueReport(req as any, res));
  app.get('/api/reports/patients', (req, res) => reportController.getPatientStats(req as any, res));
  app.get('/api/reports/doctor-performance', (req, res) => reportController.getDoctorPerformance(req as any, res));
  app.get('/api/reports/inventory', (req, res) => reportController.getInventoryReport(req as any, res));

  // === Notifications ===
  app.get('/api/notifications/unread-count', (req, res) => notificationController.getUnreadCount(req as any, res));
  app.get('/api/notifications', (req, res) => notificationController.list(req as any, res));
  app.patch('/api/notifications/read-all', (req, res) => notificationController.markAllRead(req as any, res));
  app.patch('/api/notifications/:id/read', (req, res) => notificationController.markRead(req as any, res));

  // === Medical Dictionaries ===
  app.get('/api/dictionaries/search', (req, res) => dictionaryController.search(req as any, res));
  app.get('/api/dictionaries', (req, res) => dictionaryController.list(req as any, res));
  app.post('/api/dictionaries', (req, res) => dictionaryController.create(req as any, res));
  app.put('/api/dictionaries/:id', (req, res) => dictionaryController.update(req as any, res));

  // === Templates & Forms ===
  app.get('/api/templates', async (_req, res) => {
    try {
      const { ReportTemplate } = require('../../shared/models/report-template.model');
      const templates = await ReportTemplate.find({ isArchived: false }).sort({ name: 1 }).lean();
      res.json({ success: true, data: templates });
    } catch { res.json({ success: true, data: [] }); }
  });
  app.get('/api/dynamic-forms', async (_req, res) => {
    try {
      const { DynamicFormTemplate } = require('../../shared/models/dynamic-form-template.model');
      const forms = await DynamicFormTemplate.find({ isArchived: false }).sort({ name: 1 }).lean();
      res.json({ success: true, data: forms });
    } catch { res.json({ success: true, data: [] }); }
  });

  // === Data Sharing Policies ===
  app.get('/api/data-sharing-policies', async (req: AuthRequest, res) => {
    try {
      const { DataSharingPolicy } = require('../../shared/models/data-sharing-policy.model');
      const policies = await DataSharingPolicy.find({ organizationId: req.user?.organizationId, isArchived: false })
        .populate('sourceBranchId', 'name code').populate('targetBranchId', 'name code').lean();
      res.json({ success: true, data: policies });
    } catch { res.json({ success: true, data: [] }); }
  });
  app.put('/api/data-sharing-policies', async (req: AuthRequest, res) => {
    try {
      const { DataSharingPolicy } = require('../../shared/models/data-sharing-policy.model');
      const { sourceBranchId, targetBranchId, sharedModules, isBidirectional } = req.body;
      let policy = await DataSharingPolicy.findOne({ sourceBranchId, targetBranchId });
      if (policy) {
        policy.sharedModules = sharedModules;
        policy.isBidirectional = isBidirectional;
        policy.updatedBy = req.user?.userId;
      } else {
        policy = await DataSharingPolicy.create({
          organizationId: req.user?.organizationId,
          sourceBranchId, targetBranchId, sharedModules, isBidirectional,
          createdBy: req.user?.userId,
        });
      }
      await policy.save();
      res.json({ success: true, data: policy });
    } catch (err: any) {
      res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: err.message } });
    }
  });

  // === Purchase Orders ===
  app.get('/api/purchase-orders', async (req: AuthRequest, res) => {
    try {
      const { PurchaseOrder } = require('../../shared/models/purchase-order.model');
      const { status } = req.query as any;
      const filter: any = { organizationId: req.user?.organizationId, isArchived: false };
      if (status) filter.status = status;
      const orders = await PurchaseOrder.find(filter).sort({ createdAt: -1 }).populate('supplierId', 'name').lean();
      res.json({ success: true, data: orders });
    } catch { res.json({ success: true, data: [] }); }
  });
  app.post('/api/purchase-orders', async (req: AuthRequest, res) => {
    try {
      const { PurchaseOrder } = require('../../shared/models/purchase-order.model');
      const po = await PurchaseOrder.create({
        ...req.body,
        organizationId: req.user?.organizationId,
        orderNumber: `PO-${Date.now()}`,
        status: 'draft',
        submittedBy: req.user?.userId,
      });
      res.status(201).json({ success: true, data: po });
    } catch (err: any) {
      res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: err.message } });
    }
  });
  app.patch('/api/purchase-orders/:id/submit', async (req: AuthRequest, res) => {
    try {
      const { PurchaseOrder } = require('../../shared/models/purchase-order.model');
      const po = await PurchaseOrder.findById(req.params.id);
      if (!po) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
      if (po.status !== 'draft') return res.status(400).json({ success: false, error: { code: 'INVALID_STATE', message: 'Only draft orders can be submitted' } });
      po.status = 'submitted'; po.submittedAt = new Date();
      await po.save();
      res.json({ success: true, data: po });
    } catch (err: any) {
      res.status(400).json({ success: false, error: { code: 'ERROR', message: err.message } });
    }
  });
  app.patch('/api/purchase-orders/:id/approve', async (req: AuthRequest, res) => {
    try {
      const { PurchaseOrder } = require('../../shared/models/purchase-order.model');
      const po = await PurchaseOrder.findById(req.params.id);
      if (!po) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
      po.status = 'approved'; po.approvedBy = req.user?.userId; po.approvedAt = new Date();
      await po.save();
      res.json({ success: true, data: po });
    } catch (err: any) {
      res.status(400).json({ success: false, error: { code: 'ERROR', message: err.message } });
    }
  });
  app.patch('/api/purchase-orders/:id/receive', async (req: AuthRequest, res) => {
    try {
      const { PurchaseOrder } = require('../../shared/models/purchase-order.model');
      const po = await PurchaseOrder.findById(req.params.id);
      if (!po) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
      po.status = 'received'; po.actualDeliveryDate = new Date();
      await po.save();
      res.json({ success: true, data: po });
    } catch (err: any) {
      res.status(400).json({ success: false, error: { code: 'ERROR', message: err.message } });
    }
  });

  // === HR Complaints ===
  app.get('/api/hr/complaints', async (req: AuthRequest, res) => {
    try {
      const { HrComplaint } = require('../../shared/models/hr-complaint.model');
      const complaints = await HrComplaint.find({ organizationId: req.user?.organizationId, isArchived: false })
        .sort({ createdAt: -1 }).lean();
      res.json({ success: true, data: complaints });
    } catch { res.json({ success: true, data: [] }); }
  });
  app.post('/api/hr/complaints', async (req: AuthRequest, res) => {
    try {
      const { HrComplaint } = require('../../shared/models/hr-complaint.model');
      const complaint = await HrComplaint.create({
        ...req.body, organizationId: req.user?.organizationId, complainantId: req.user?.userId,
      });
      res.status(201).json({ success: true, data: complaint });
    } catch (err: any) {
      res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: err.message } });
    }
  });
  app.put('/api/hr/complaints/:id/status', async (req: AuthRequest, res) => {
    try {
      const { HrComplaint } = require('../../shared/models/hr-complaint.model');
      const complaint = await HrComplaint.findById(req.params.id);
      if (!complaint) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
      complaint.status = req.body.status; complaint.assignedTo = req.user?.userId;
      if (req.body.resolution) complaint.resolution = req.body.resolution;
      await complaint.save();
      res.json({ success: true, data: complaint });
    } catch (err: any) {
      res.status(400).json({ success: false, error: { code: 'ERROR', message: err.message } });
    }
  });

  // === HR Policies ===
  app.get('/api/hr/policies', async (req: AuthRequest, res) => {
    try {
      const { HrPolicy } = require('../../shared/models/hr-policy.model');
      const policies = await HrPolicy.find({ organizationId: req.user?.organizationId, isArchived: false })
        .sort({ createdAt: -1 }).lean();
      res.json({ success: true, data: policies });
    } catch { res.json({ success: true, data: [] }); }
  });
  app.post('/api/hr/policies', async (req: AuthRequest, res) => {
    try {
      const { HrPolicy } = require('../../shared/models/hr-policy.model');
      const policy = await HrPolicy.create({ ...req.body, organizationId: req.user?.organizationId, createdBy: req.user?.userId });
      res.status(201).json({ success: true, data: policy });
    } catch (err: any) {
      res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: err.message } });
    }
  });
  app.post('/api/hr/policies/:id/acknowledge', async (req: AuthRequest, res) => {
    try {
      const { HrPolicy } = require('../../shared/models/hr-policy.model');
      const policy = await HrPolicy.findById(req.params.id);
      if (!policy) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
      policy.acknowledgments.push({ userId: req.user?.userId, version: policy.version, acknowledgedAt: new Date() });
      await policy.save();
      res.json({ success: true, data: { message: 'Policy acknowledged' } });
    } catch (err: any) {
      res.status(400).json({ success: false, error: { code: 'ERROR', message: err.message } });
    }
  });

  // === Analytics ===
  app.get('/api/reports/revenue', async (req: AuthRequest, res) => {
    try {
      const { BillingInvoice } = require('../../shared/models/billing-invoice.model');
      const invoices = await BillingInvoice.find({ organizationId: req.user?.organizationId, isArchived: false }).lean();
      const total = invoices.reduce((sum: number, inv: any) => sum + (inv.totalAmount || 0), 0);
      const monthly = invoices.reduce((acc: any, inv: any) => {
        const month = new Date(inv.createdAt).toLocaleString('default', { month: 'short' });
        acc[month] = (acc[month] || 0) + (inv.totalAmount || 0);
        return acc;
      }, {});
      res.json({ success: true, data: { total, monthly } });
    } catch { res.json({ success: true, data: { total: 0, monthly: {} } }); }
  });
  app.get('/api/reports/doctor-performance', async (req: AuthRequest, res) => {
    try {
      const { Visit } = require('../../shared/models/visit.model');
      const visits = await Visit.find({ organizationId: req.user?.organizationId, isArchived: false }).lean();
      const perf = visits.reduce((acc: any, v: any) => {
        const key = v.doctorName || 'Unknown';
        acc[key] = (acc[key] || 0) + 1;
        return acc;
      }, {});
      const ranked = Object.entries(perf).map(([name, count]) => ({ name, consultations: count })).sort((a: any, b: any) => b.consultations - a.consultations);
      res.json({ success: true, data: ranked.slice(0, 10) });
    } catch { res.json({ success: true, data: [] }); }
  });
  app.get('/api/reports/referrals', async (req: AuthRequest, res) => {
    res.json({ success: true, data: [] });
  });
  app.get('/api/reports/appointment-trends', async (req: AuthRequest, res) => {
    try {
      const { Appointment } = require('../../shared/models/appointment.model');
      const apps = await Appointment.find({ organizationId: req.user?.organizationId, isArchived: false }).lean();
      const daily = apps.reduce((acc: any, a: any) => {
        const day = new Date(a.createdAt).toLocaleDateString('default', { day: 'numeric', month: 'short' });
        acc[day] = (acc[day] || 0) + 1;
        return acc;
      }, {});
      res.json({ success: true, data: daily });
    } catch { res.json({ success: true, data: {} }); }
  });
});

const PORT = config.ports.admin;
startApp('Admin', app, PORT);

export default app;
