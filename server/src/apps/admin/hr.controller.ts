import { Response } from 'express';
import { AuthRequest } from '../../shared/middleware/auth';
import { Employee } from '../../shared/models/employee.model';
import { Attendance } from '../../shared/models/attendance.model';
import { Leave } from '../../shared/models/leave.model';
import { Payroll } from '../../shared/models/payroll.model';
import { auditFromRequest } from '../../shared/services/audit.service';
import { z } from 'zod';

const createEmployeeSchema = z.object({
  userId: z.string().optional(),
  employeeCode: z.string().min(2).max(20),
  department: z.string().optional(),
  designation: z.string().optional(),
  dateOfJoining: z.string().optional(),
  employmentType: z.enum(['permanent', 'contract', 'probation', 'partTime']).optional(),
  salary: z.object({
    basic: z.number().optional(),
    hra: z.number().optional(),
    conveyance: z.number().optional(),
    medical: z.number().optional(),
    special: z.number().optional(),
    gross: z.number().optional(),
  }).optional(),
  bankDetails: z.object({
    accountNumber: z.string().optional(),
    bankName: z.string().optional(),
    ifscCode: z.string().optional(),
  }).optional(),
  emergencyContact: z.object({
    name: z.string().optional(),
    relationship: z.string().optional(),
    phone: z.string().optional(),
  }).optional(),
});

class HRController {
  // === Employee ===

  /** POST /api/hr/employees */
  async createEmployee(req: AuthRequest, res: Response): Promise<void> {
    try {
      const input = createEmployeeSchema.parse(req.body);
      const employee = await Employee.create({
        ...input,
        employeeCode: input.employeeCode.toUpperCase(),
        dateOfJoining: input.dateOfJoining ? new Date(input.dateOfJoining) : undefined,
        organizationId: req.user!.organizationId,
        branchId: req.user!.branchId,
      });
      await auditFromRequest(req, 'create', 'employees', employee._id.toString());
      res.status(201).json({ success: true, data: employee });
    } catch (error: any) {
      if (error.name === 'ZodError') {
        res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', details: error.errors } });
        return;
      }
      if (error.code === 11000) {
        res.status(409).json({ success: false, error: { code: 'DUPLICATE_CODE', message: 'Employee code already exists' } });
        return;
      }
      res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR' } });
    }
  }

  /** GET /api/hr/employees */
  async listEmployees(req: AuthRequest, res: Response): Promise<void> {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const perPage = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 20));
    const skip = (page - 1) * perPage;

    const filter: any = { organizationId: req.user!.organizationId };

    if (req.query.department) filter.department = req.query.department;
    if (req.query.status) filter.status = req.query.status;
    if (req.query.search) {
      filter.$or = [
        { employeeCode: { $regex: req.query.search, $options: 'i' } },
        { designation: { $regex: req.query.search, $options: 'i' } },
      ];
    }

    const [employees, total] = await Promise.all([
      Employee.find(filter).sort({ createdAt: -1 }).skip(skip).limit(perPage).lean(),
      Employee.countDocuments(filter),
    ]);

    res.json({ success: true, data: employees, meta: { page, perPage, total } });
  }

  /** GET /api/hr/employees/:id */
  async getEmployeeById(req: AuthRequest, res: Response): Promise<void> {
    const employee = await Employee.findOne({
      _id: req.params.id,
      organizationId: req.user!.organizationId,
    }).lean();

    if (!employee) {
      res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
      return;
    }

    res.json({ success: true, data: employee });
  }

  /** PUT /api/hr/employees/:id */
  async updateEmployee(req: AuthRequest, res: Response): Promise<void> {
    try {
      const input = createEmployeeSchema.partial().parse(req.body);
      const updateData: any = { ...input };
      if (input.dateOfJoining) updateData.dateOfJoining = new Date(input.dateOfJoining);
      if (input.employeeCode) updateData.employeeCode = input.employeeCode.toUpperCase();

      const employee = await Employee.findOneAndUpdate(
        { _id: req.params.id, organizationId: req.user!.organizationId },
        updateData,
        { new: true }
      );

      if (!employee) {
        res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
        return;
      }

      await auditFromRequest(req, 'update', 'employees', employee._id.toString());
      res.json({ success: true, data: employee });
    } catch (error: any) {
      if (error.name === 'ZodError') {
        res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', details: error.errors } });
        return;
      }
      res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR' } });
    }
  }

  /** PATCH /api/hr/employees/:id/terminate */
  async terminateEmployee(req: AuthRequest, res: Response): Promise<void> {
    const employee = await Employee.findOneAndUpdate(
      { _id: req.params.id, organizationId: req.user!.organizationId },
      { status: 'terminated', terminationDate: new Date() },
      { new: true }
    );

    if (!employee) {
      res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
      return;
    }

    await auditFromRequest(req, 'terminate', 'employees', employee._id.toString());
    res.json({ success: true, data: employee });
  }

  // === Attendance ===

  /** POST /api/hr/attendance */
  async markAttendance(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { employeeId, date, checkIn, checkOut, status, notes } = req.body;

      const existing = await Attendance.findOne({
        organizationId: req.user!.organizationId,
        employeeId,
        date: new Date(date),
      });

      if (existing && checkIn && !checkOut) {
        // Update check-in only
        existing.checkIn = new Date(checkIn);
        existing.status = status || 'present';
        existing.notes = notes || '';
        await existing.save();
        await auditFromRequest(req, 'update', 'attendance', existing._id.toString());
        res.json({ success: true, data: existing });
        return;
      }

      if (existing && checkOut) {
        // Update check-out
        existing.checkOut = new Date(checkOut);
        existing.status = status || existing.status;
        existing.notes = notes || '';
        await existing.save();
        await auditFromRequest(req, 'update', 'attendance', existing._id.toString());
        res.json({ success: true, data: existing });
        return;
      }

      const attendance = await Attendance.create({
        employeeId,
        date: new Date(date),
        checkIn: checkIn ? new Date(checkIn) : undefined,
        checkOut: checkOut ? new Date(checkOut) : undefined,
        status: status || 'present',
        notes: notes || '',
        organizationId: req.user!.organizationId,
        branchId: req.user!.branchId,
      });

      await auditFromRequest(req, 'create', 'attendance', attendance._id.toString());
      res.status(201).json({ success: true, data: attendance });
    } catch (error: any) {
      if (error.code === 11000) {
        res.status(409).json({ success: false, error: { code: 'DUPLICATE_ATTENDANCE', message: 'Attendance already recorded for this date' } });
        return;
      }
      res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR' } });
    }
  }

  /** GET /api/hr/attendance */
  async getAttendance(req: AuthRequest, res: Response): Promise<void> {
    const filter: any = { organizationId: req.user!.organizationId };

    if (req.query.date) {
      const d = new Date(req.query.date as string);
      filter.date = { $gte: new Date(d.setHours(0, 0, 0, 0)), $lt: new Date(d.setHours(23, 59, 59, 999)) };
    }
    if (req.query.employeeId) filter.employeeId = req.query.employeeId;
    if (req.query.status) filter.status = req.query.status;

    const records = await Attendance.find(filter).sort({ date: -1 }).lean();
    res.json({ success: true, data: records });
  }

  // === Leave ===

  /** POST /api/hr/leaves */
  async applyLeave(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { employeeId, leaveType, startDate, endDate, reason } = req.body;
      const start = new Date(startDate);
      const end = new Date(endDate);
      const totalDays = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;

      const leave = await Leave.create({
        employeeId,
        leaveType,
        startDate: start,
        endDate: end,
        totalDays,
        reason: reason || '',
        organizationId: req.user!.organizationId,
        branchId: req.user!.branchId,
      });

      await auditFromRequest(req, 'create', 'leaves', leave._id.toString());
      res.status(201).json({ success: true, data: leave });
    } catch (error: any) {
      res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR' } });
    }
  }

  /** GET /api/hr/leaves */
  async listLeaves(req: AuthRequest, res: Response): Promise<void> {
    const filter: any = { organizationId: req.user!.organizationId };

    if (req.query.employeeId) filter.employeeId = req.query.employeeId;
    if (req.query.status) filter.status = req.query.status;

    const leaves = await Leave.find(filter).sort({ startDate: -1 }).lean();
    res.json({ success: true, data: leaves });
  }

  /** PATCH /api/hr/leaves/:id/approve */
  async approveLeave(req: AuthRequest, res: Response): Promise<void> {
    const leave = await Leave.findOneAndUpdate(
      { _id: req.params.id, organizationId: req.user!.organizationId, status: 'pending' },
      { status: 'approved', approvedBy: req.user!.userId, approvedAt: new Date() },
      { new: true }
    );

    if (!leave) {
      res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
      return;
    }

    await auditFromRequest(req, 'approve', 'leaves', leave._id.toString());
    res.json({ success: true, data: leave });
  }

  /** PATCH /api/hr/leaves/:id/reject */
  async rejectLeave(req: AuthRequest, res: Response): Promise<void> {
    const leave = await Leave.findOneAndUpdate(
      { _id: req.params.id, organizationId: req.user!.organizationId, status: 'pending' },
      { status: 'rejected', approvedBy: req.user!.userId, approvedAt: new Date(), rejectionReason: req.body.reason || '' },
      { new: true }
    );

    if (!leave) {
      res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
      return;
    }

    await auditFromRequest(req, 'reject', 'leaves', leave._id.toString());
    res.json({ success: true, data: leave });
  }

  // === Payroll ===

  /** POST /api/hr/payroll */
  async generatePayslip(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { employeeId, month, year, basicSalary, allowances, deductions } = req.body;

      const totalAllowances: number = (Object.values(allowances || {}) as any[]).reduce((sum: number, v: any) => sum + (Number(v) || 0), 0);
      const totalDeductions: number = (Object.values(deductions || {}) as any[]).reduce((sum: number, v: any) => sum + (Number(v) || 0), 0);
      const netPayable = Number(basicSalary || 0) + totalAllowances - totalDeductions;

      const payroll = await Payroll.create({
        employeeId,
        month,
        year,
        basicSalary: basicSalary || 0,
        allowances: allowances || {},
        deductions: deductions || {},
        netPayable,
        organizationId: req.user!.organizationId,
      });

      await auditFromRequest(req, 'create', 'payroll', payroll._id.toString());
      res.status(201).json({ success: true, data: payroll });
    } catch (error: any) {
      if (error.code === 11000) {
        res.status(409).json({ success: false, error: { code: 'DUPLICATE_PAYROLL', message: 'Payroll already exists for this period' } });
        return;
      }
      res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR' } });
    }
  }

  /** GET /api/hr/payroll */
  async listPayslips(req: AuthRequest, res: Response): Promise<void> {
    const filter: any = { organizationId: req.user!.organizationId };

    if (req.query.employeeId) filter.employeeId = req.query.employeeId;
    if (req.query.month) filter.month = parseInt(req.query.month as string);
    if (req.query.year) filter.year = parseInt(req.query.year as string);
    if (req.query.paymentStatus) filter.paymentStatus = req.query.paymentStatus;

    const payslips = await Payroll.find(filter).sort({ year: -1, month: -1 }).lean();
    res.json({ success: true, data: payslips });
  }

  /** PATCH /api/hr/payroll/:id/pay */
  async markPaid(req: AuthRequest, res: Response): Promise<void> {
    const payroll = await Payroll.findOneAndUpdate(
      { _id: req.params.id, organizationId: req.user!.organizationId },
      { paymentStatus: 'paid', paidAt: new Date(), paymentMethod: req.body.method || 'bankTransfer' },
      { new: true }
    );

    if (!payroll) {
      res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
      return;
    }

    await auditFromRequest(req, 'markPaid', 'payroll', payroll._id.toString());
    res.json({ success: true, data: payroll });
  }
}

export const hrController = new HRController();