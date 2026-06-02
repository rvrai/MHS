import { Response } from 'express';
import { AuthRequest } from '../../shared/middleware/auth';
import { Patient } from '../../shared/models/patient.model';
import { Appointment } from '../../shared/models/appointment.model';
import { LabTest } from '../../shared/models/lab-test.model';
import { BillingInvoice } from '../../shared/models/billing-invoice.model';
import { Admission } from '../../shared/models/admission.model';
import { Room } from '../../shared/models/room.model';
import { InventoryItem } from '../../shared/models/inventory-item.model';
import { Doctor } from '../../shared/models/doctor.model';

class ReportController {
  /** GET /api/reports/dashboard */
  async getDashboard(req: AuthRequest, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const [
      totalPatients,
      patientsToday,
      appointmentsToday,
      pendingLabTests,
      revenueToday,
      activeAdmissions,
      lowStockItems,
    ] = await Promise.all([
      Patient.countDocuments({ organizationId: orgId }),
      Patient.countDocuments({ organizationId: orgId, createdAt: { $gte: today, $lt: tomorrow } }),
      Appointment.countDocuments({
        organizationId: orgId,
        appointmentDate: { $gte: today, $lt: tomorrow },
        status: { $nin: ['cancelled', 'noShow'] },
      }),
      LabTest.countDocuments({ organizationId: orgId, status: { $in: ['ordered', 'collected'] } }),
      BillingInvoice.aggregate([
        { $match: { organizationId: orgId as any, createdAt: { $gte: today, $lt: tomorrow }, paymentStatus: { $ne: 'refunded' } } },
        { $group: { _id: null, total: { $sum: '$paidAmount' } } },
      ]),
      Admission.countDocuments({ organizationId: orgId, status: 'admitted' }),
      InventoryItem.countDocuments({
        organizationId: orgId,
        $expr: { $lte: ['$quantityOnHand', '$reorderPoint'] },
      }),
    ]);

    const rooms = await Room.find({ organizationId: orgId, isActive: true }).lean();
    const totalBeds = rooms.reduce((s, r) => s + r.bedCount, 0);
    const occupiedBeds = rooms.reduce((s, r) => s + r.occupiedBeds, 0);

    res.json({
      success: true,
      data: {
        totalPatients,
        patientsToday,
        appointmentsToday,
        pendingLabTests,
        revenueToday: revenueToday[0]?.total || 0,
        bedOccupancy: { total: totalBeds, occupied: occupiedBeds, available: totalBeds - occupiedBeds },
        activeAdmissions,
        lowStockItems,
      },
    });
  }

  /** GET /api/reports/revenue */
  async getRevenueReport(req: AuthRequest, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;

    const startDate = req.query.startDate ? new Date(req.query.startDate as string) : new Date(new Date().setDate(1));
    const endDate = req.query.endDate ? new Date(req.query.endDate as string) : new Date();

    const invoices = await BillingInvoice.find({
      organizationId: orgId,
      invoiceDate: { $gte: startDate, $lte: endDate },
      paymentStatus: { $ne: 'refunded' },
    }).lean();

    const totalRevenue = invoices.reduce((s, i) => s + i.paidAmount, 0);
    const totalBilled = invoices.reduce((s, i) => s + i.grandTotal, 0);
    const outstanding = invoices.reduce((s, i) => s + i.balanceAmount, 0);

    const byCategory: Record<string, number> = {};
    for (const inv of invoices) {
      for (const item of inv.items) {
        byCategory[item.category] = (byCategory[item.category] || 0) + item.total;
      }
    }

    res.json({
      success: true,
      data: {
        totalRevenue,
        totalBilled,
        outstanding,
        invoiceCount: invoices.length,
        byCategory,
      },
    });
  }

  /** GET /api/reports/patients */
  async getPatientStats(req: AuthRequest, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;

    const [total, byGender] = await Promise.all([
      Patient.countDocuments({ organizationId: orgId }),
      Patient.aggregate([
        { $match: { organizationId: orgId as any } },
        { $group: { _id: '$gender', count: { $sum: 1 } } },
      ]),
    ]);

    res.json({ success: true, data: { total, byGender } });
  }

  /** GET /api/reports/doctor-performance */
  async getDoctorPerformance(req: AuthRequest, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;

    const startDate = req.query.startDate ? new Date(req.query.startDate as string) : new Date(new Date().setDate(1));
    const endDate = req.query.endDate ? new Date(req.query.endDate as string) : new Date();

    const doctors = await Doctor.find({ organizationId: orgId }).lean();

    const performance = await Promise.all(
      doctors.map(async (doc) => {
        const [appointmentCount, notesCount] = await Promise.all([
          Appointment.countDocuments({
            organizationId: orgId,
            doctorId: doc._id,
            appointmentDate: { $gte: startDate, $lte: endDate },
          }),
          require('../../shared/models/clinical-note.model').ClinicalNote.countDocuments({
            organizationId: orgId,
            doctorId: doc.userId || doc._id,
            visitDate: { $gte: startDate, $lte: endDate },
          }),
        ]);

        return {
          doctorId: doc._id,
          doctor: { name: doc.userId, specializations: doc.specializations },
          appointmentCount,
          notesCount,
        };
      })
    );

    res.json({ success: true, data: performance });
  }

  /** GET /api/reports/inventory */
  async getInventoryReport(req: AuthRequest, res: Response): Promise<void> {
    const orgId = req.user!.organizationId;

    const [totalItems, lowStock, byCategory] = await Promise.all([
      InventoryItem.countDocuments({ organizationId: orgId }),
      InventoryItem.countDocuments({
        organizationId: orgId,
        $expr: { $lte: ['$quantityOnHand', '$reorderPoint'] },
      }),
      InventoryItem.aggregate([
        { $match: { organizationId: orgId as any } },
        { $group: { _id: '$category', count: { $sum: 1 }, totalValue: { $sum: { $multiply: ['$quantityOnHand', '$unitCost'] } } } },
      ]),
    ]);

    res.json({
      success: true,
      data: { totalItems, lowStockItems: lowStock, byCategory },
    });
  }
}

export const reportController = new ReportController();