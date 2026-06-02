import { createApp, startApp } from '../../shared/app';
import { config } from '../../config/env';
import { authMiddleware } from '../../shared/middleware/auth';
import { tenantMiddleware } from '../../shared/middleware/tenant';
import { archiveMiddleware } from '../../shared/middleware/archive';
import { authRateLimiter } from '../../shared/middleware/rate-limiter';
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
  app.use(tenantMiddleware);
  app.use(archiveMiddleware);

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
  app.get('/api/users', (_req, res) => {
    res.json({ success: true, data: [], meta: { page: 1, perPage: 20, total: 0 }, message: 'User listing' });
  });
  app.post('/api/users', (_req, res) => {
    res.json({ success: true, data: { message: 'Add user' } });
  });

  // === RBAC Routes ===
  app.post('/api/roles', (req, res) => rbacController.create(req as any, res));
  app.get('/api/roles', (req, res) => rbacController.list(req as any, res));
  app.put('/api/roles/:id', (req, res) => rbacController.update(req as any, res));
  app.delete('/api/roles/:id', (req, res) => rbacController.remove(req as any, res));

  // === Hierarchy ===
  app.get('/api/hierarchy', (_req, res) => {
    res.json({ success: true, data: [], message: 'Hierarchy' });
  });

  // === Infrastructure (Blocks/Depts/Rooms/Beds) ===
  app.get('/api/rooms', (_req, res) => res.json({ success: true, data: [] }));
  app.get('/api/departments', (_req, res) => res.json({ success: true, data: [] }));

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

  // === Templates & Forms (Placeholders — Sprint 2/3) ===
  app.get('/api/templates', (_req, res) => res.json({ success: true, data: [] }));
  app.get('/api/dynamic-forms', (_req, res) => res.json({ success: true, data: [] }));
});

const PORT = config.ports.admin;
startApp('Admin', app, PORT);

export default app;
