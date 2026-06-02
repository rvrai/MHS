import { Response } from 'express';
import { AuthRequest } from '../../shared/middleware/auth';
import { Notification } from '../../shared/models/notification.model';

class NotificationController {
  /** GET /api/notifications */
  async list(req: AuthRequest, res: Response): Promise<void> {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const perPage = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 20));
    const skip = (page - 1) * perPage;

    const filter: any = {
      organizationId: req.user!.organizationId,
      userId: req.user!.userId,
    };

    if (req.query.isRead !== undefined) {
      filter.isRead = req.query.isRead === 'true';
    }
    if (req.query.type) {
      filter.type = req.query.type;
    }

    const [notifications, total, unreadCount] = await Promise.all([
      Notification.find(filter).sort({ createdAt: -1 }).skip(skip).limit(perPage).lean(),
      Notification.countDocuments(filter),
      Notification.countDocuments({
        organizationId: req.user!.organizationId,
        userId: req.user!.userId,
        isRead: false,
      }),
    ]);

    res.json({
      success: true,
      data: notifications,
      meta: { page, perPage, total, unreadCount },
    });
  }

  /** PATCH /api/notifications/:id/read */
  async markRead(req: AuthRequest, res: Response): Promise<void> {
    const notification = await Notification.findOneAndUpdate(
      {
        _id: req.params.id,
        organizationId: req.user!.organizationId,
        userId: req.user!.userId,
      },
      { isRead: true, readAt: new Date() },
      { new: true }
    );

    if (!notification) {
      res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
      return;
    }

    res.json({ success: true, data: notification });
  }

  /** PATCH /api/notifications/read-all */
  async markAllRead(req: AuthRequest, res: Response): Promise<void> {
    await Notification.updateMany(
      {
        organizationId: req.user!.organizationId,
        userId: req.user!.userId,
        isRead: false,
      },
      { isRead: true, readAt: new Date() }
    );

    res.json({ success: true, data: { message: 'All notifications marked as read' } });
  }

  /** GET /api/notifications/unread-count */
  async getUnreadCount(req: AuthRequest, res: Response): Promise<void> {
    const count = await Notification.countDocuments({
      organizationId: req.user!.organizationId,
      userId: req.user!.userId,
      isRead: false,
    });

    res.json({ success: true, data: { count } });
  }
}

export const notificationController = new NotificationController();