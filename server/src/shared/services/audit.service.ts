/**
 * Audit Logging Service
 *
 * Provides structured audit logging for all security-critical operations.
 * Every create, read, update, delete, archive, impersonate, login, and export action
 * is logged with userId, organizationId, IP address, timestamp, and change details.
 *
 * Tech Lead Condition #3: Must be configured before Sprint 1 completion.
 *
 * In production, logs should be streamed to a centralized log management system
 * (e.g., ELK Stack, Datadog, CloudWatch). For now, logs go to MongoDB audit_logs collection
 * and console (in development).
 */
import { AuditLog } from '../models/audit-log.model';

export interface AuditEvent {
  action: 'create' | 'read' | 'update' | 'delete' | 'archive' | 'impersonate' | 'login' | 'logout' | 'export';
  collection: string;
  documentId: string;
  organizationId: string | null;
  userId: string;
  impersonatedBy?: string;
  changes?: {
    before: Record<string, any>;
    after: Record<string, any>;
  };
  metadata?: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
}

/**
 * Logs an audit event to both MongoDB and console (dev only).
 * Audit logging is fire-and-forget — failures are logged but do not block the request.
 */
export async function logAuditEvent(event: AuditEvent): Promise<void> {
  try {
    const auditEntry = new AuditLog({
      action: event.action,
      collection: event.collection,
      documentId: event.documentId,
      organizationId: event.organizationId,
      userId: event.userId,
      impersonatedBy: event.impersonatedBy || null,
      changes: event.changes || {},
      metadata: event.metadata || {},
      ipAddress: event.ipAddress || 'unknown',
      userAgent: event.userAgent || 'unknown',
      timestamp: new Date(),
    });

    await auditEntry.save();
  } catch (error) {
    // Audit logging failure should never crash the application
    console.error('[Audit] Failed to log audit event:', error);
  }
}

/**
 * Convenience function to log from Express request context.
 */
export function auditFromRequest(
  req: any,
  action: AuditEvent['action'],
  collection: string,
  documentId: string,
  changes?: { before: any; after: any },
  metadata?: Record<string, any>
): Promise<void> {
  return logAuditEvent({
    action,
    collection,
    documentId,
    organizationId: req.user?.organizationId || null,
    userId: req.user?.userId || 'anonymous',
    impersonatedBy: req.user?.impersonatedBy,
    changes,
    metadata,
    ipAddress: req.ip || req.connection?.remoteAddress,
    userAgent: req.headers?.['user-agent'],
  });
}
