import { Response } from 'express';
import { AuthRequest } from '../../shared/middleware/auth';
import { InventoryItem } from '../../shared/models/inventory-item.model';
import { PurchaseOrder } from '../../shared/models/purchase-order.model';
import { auditFromRequest } from '../../shared/services/audit.service';
import { z } from 'zod';

const createItemSchema = z.object({
  itemName: z.string().min(2).max(200),
  itemCode: z.string().min(2).max(50),
  category: z.enum(['medical', 'surgical', 'linen', 'stationary', 'housekeeping',
    'equipment', 'electronics', 'furniture', 'pharmaceutical', 'other']).optional(),
  unit: z.string().optional(),
  quantityOnHand: z.number().min(0).optional(),
  minStockLevel: z.number().min(0).optional(),
  reorderPoint: z.number().min(0).optional(),
  unitCost: z.number().min(0).optional(),
  sellingPrice: z.number().min(0).optional(),
  supplierId: z.string().optional(),
  location: z.string().optional(),
  expiryDate: z.string().optional(),
  batchNumber: z.string().optional(),
});

const createPOSchema = z.object({
  supplierId: z.string(),
  items: z.array(z.object({
    inventoryItemId: z.string(),
    itemName: z.string(),
    quantity: z.number().min(1),
    unitPrice: z.number().min(0),
    totalPrice: z.number().min(0).optional(),
  })),
  expectedDeliveryDate: z.string().optional(),
  notes: z.string().optional(),
});

class InventoryController {
  // === Inventory Items ===

  /** POST /api/inventory/items */
  async createItem(req: AuthRequest, res: Response): Promise<void> {
    try {
      const input = createItemSchema.parse(req.body);
      const item = await InventoryItem.create({
        ...input,
        itemCode: input.itemCode.toUpperCase(),
        expiryDate: input.expiryDate ? new Date(input.expiryDate) : undefined,
        organizationId: req.user!.organizationId,
        branchId: req.user!.branchId,
      });
      await auditFromRequest(req, 'create', 'inventory_items', item._id.toString());
      res.status(201).json({ success: true, data: item });
    } catch (error: any) {
      if (error.name === 'ZodError') {
        res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', details: error.errors } });
        return;
      }
      if (error.code === 11000) {
        res.status(409).json({ success: false, error: { code: 'DUPLICATE_CODE', message: 'Item code already exists' } });
        return;
      }
      res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR' } });
    }
  }

  /** GET /api/inventory/items */
  async listItems(req: AuthRequest, res: Response): Promise<void> {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const perPage = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 20));
    const skip = (page - 1) * perPage;

    const filter: any = { organizationId: req.user!.organizationId };

    if (req.query.search) {
      filter.$or = [
        { itemName: { $regex: req.query.search, $options: 'i' } },
        { itemCode: { $regex: req.query.search, $options: 'i' } },
      ];
    }
    if (req.query.category) filter.category = req.query.category;
    if (req.query.supplierId) filter.supplierId = req.query.supplierId;
    if (req.query.lowStock === 'true') {
      filter.$expr = { $lte: ['$quantityOnHand', '$reorderPoint'] };
    }

    const [items, total] = await Promise.all([
      InventoryItem.find(filter).sort({ itemName: 1 }).skip(skip).limit(perPage).lean(),
      InventoryItem.countDocuments(filter),
    ]);

    res.json({ success: true, data: items, meta: { page, perPage, total } });
  }

  /** GET /api/inventory/items/:id */
  async getItemById(req: AuthRequest, res: Response): Promise<void> {
    const item = await InventoryItem.findOne({
      _id: req.params.id,
      organizationId: req.user!.organizationId,
    }).lean();

    if (!item) {
      res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
      return;
    }

    res.json({ success: true, data: item });
  }

  /** PATCH /api/inventory/items/:id/stock */
  async updateStock(req: AuthRequest, res: Response): Promise<void> {
    const delta = parseInt(req.body.delta);
    if (isNaN(delta)) {
      res.status(400).json({ success: false, error: { code: 'INVALID_DELTA', message: 'delta must be a number' } });
      return;
    }

    const updates: any = { $inc: { quantityOnHand: delta } };
    if (delta > 0) {
      updates.lastRestockedAt = new Date();
    }

    const item = await InventoryItem.findOneAndUpdate(
      { _id: req.params.id, organizationId: req.user!.organizationId },
      updates,
      { new: true }
    );

    if (!item) {
      res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
      return;
    }

    await auditFromRequest(req, 'updateStock', 'inventory_items', item._id.toString());
    res.json({ success: true, data: item });
  }

  /** GET /api/inventory/low-stock */
  async getLowStock(req: AuthRequest, res: Response): Promise<void> {
    const items = await InventoryItem.find({
      organizationId: req.user!.organizationId,
      $expr: { $lte: ['$quantityOnHand', '$reorderPoint'] },
    }).sort({ quantityOnHand: 1 }).lean();

    res.json({ success: true, data: items });
  }

  // === Purchase Orders ===

  /** POST /api/inventory/purchase-orders */
  async createPurchaseOrder(req: AuthRequest, res: Response): Promise<void> {
    try {
      const input = createPOSchema.parse(req.body);

      const totalAmount = input.items.reduce(
        (sum, item) => sum + (item.totalPrice || item.quantity * item.unitPrice),
        0
      );

      const orderNumber = `PO-${Date.now()}-${Math.random().toString(36).substring(2, 5).toUpperCase()}`;

      const po = await PurchaseOrder.create({
        supplierId: input.supplierId,
        orderNumber,
        items: input.items.map(item => ({
          ...item,
          totalPrice: item.totalPrice || item.quantity * item.unitPrice,
        })),
        expectedDeliveryDate: input.expectedDeliveryDate ? new Date(input.expectedDeliveryDate) : undefined,
        totalAmount,
        notes: input.notes,
        organizationId: req.user!.organizationId,
        branchId: req.user!.branchId,
      });

      await auditFromRequest(req, 'create', 'purchase_orders', po._id.toString());
      res.status(201).json({ success: true, data: po });
    } catch (error: any) {
      if (error.name === 'ZodError') {
        res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', details: error.errors } });
        return;
      }
      if (error.code === 11000) {
        res.status(409).json({ success: false, error: { code: 'DUPLICATE_ORDER', message: 'Order number already exists' } });
        return;
      }
      res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR' } });
    }
  }

  /** GET /api/inventory/purchase-orders */
  async listPurchaseOrders(req: AuthRequest, res: Response): Promise<void> {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const perPage = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 20));
    const skip = (page - 1) * perPage;

    const filter: any = { organizationId: req.user!.organizationId };

    if (req.query.status) filter.status = req.query.status;
    if (req.query.supplierId) filter.supplierId = req.query.supplierId;

    const [orders, total] = await Promise.all([
      PurchaseOrder.find(filter).sort({ orderDate: -1 }).skip(skip).limit(perPage).lean(),
      PurchaseOrder.countDocuments(filter),
    ]);

    res.json({ success: true, data: orders, meta: { page, perPage, total } });
  }

  /** PATCH /api/inventory/purchase-orders/:id/receive */
  async receivePO(req: AuthRequest, res: Response): Promise<void> {
    const po = await PurchaseOrder.findOne({
      _id: req.params.id,
      organizationId: req.user!.organizationId,
      status: { $in: ['ordered', 'shipped'] },
    });

    if (!po) {
      res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Active purchase order not found' } });
      return;
    }

    // Update inventory stock for each received item
    for (const item of po.items) {
      if (item.inventoryItemId) {
        await InventoryItem.findByIdAndUpdate(item.inventoryItemId, {
          $inc: { quantityOnHand: item.quantity },
          lastRestockedAt: new Date(),
        });
      }
    }

    po.status = 'received';
    po.receivedBy = req.user!.userId as any;
    po.receivedAt = new Date();
    await po.save();

    await auditFromRequest(req, 'receive', 'purchase_orders', po._id.toString());
    res.json({ success: true, data: po });
  }
}

export const inventoryController = new InventoryController();