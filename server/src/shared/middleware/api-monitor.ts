/**
 * API Monitor Middleware — Intercepts all requests and logs hits to the ring buffer.
 * Apply AFTER auth middleware so we capture the resolved panel/user context.
 * Captures: request headers, body, query, params, response body, timing, errors.
 */

import { Request, Response, NextFunction } from 'express';
import { apiMonitor } from '../services/api-monitor.service';
import { AuthRequest } from './auth';

export function apiMonitorMiddleware(panel: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    const start = Date.now();

    // Capture request headers (strip auth)
    const requestHeaders: Record<string, string> = {};
    for (const [key, value] of Object.entries(req.headers)) {
      if (key === 'authorization' || key === 'cookie') {
        requestHeaders[key] = value ? `${value.slice(0, 30)}...[redacted]` : '-';
      } else if (typeof value === 'string') {
        requestHeaders[key] = value;
      }
    }

    // Capture original res.json/res.send to log the response
    const originalJson = res.json.bind(res);
    const originalSend = res.send.bind(res);
    let responseBody: any = null;

    res.json = function (body: any) {
      responseBody = body;
      return originalJson(body);
    };

    res.send = function (body: any) {
      responseBody = typeof body === 'string' ? body : responseBody;
      return originalSend(body);
    };

    // When response finishes, record the hit
    res.on('finish', () => {
      const responseTimeMs = Date.now() - start;
      const isError = res.statusCode >= 400;

      const protocol = req.protocol;
      const host = req.get('host') || 'localhost';
      const fullUrl = `${protocol}://${host}${req.originalUrl || req.url}`;

      apiMonitor.record({
        method: req.method,
        path: req.originalUrl || req.url,
        fullUrl,
        panel,
        query: Object.keys(req.query || {}).length > 0 ? req.query as any : undefined,
        params: req.params && Object.keys(req.params).length > 0 ? req.params : undefined,
        body: req.method !== 'GET' ? sanitizeBody(req.body) : undefined,
        requestHeaders,
        statusCode: res.statusCode,
        responseTimeMs,
        response: sanitizeResponse(responseBody),
        error: isError ? extractError(responseBody, res.statusCode) : undefined,
        ip: req.ip || req.socket.remoteAddress,
      });
    });

    next();
  };
}

function sanitizeBody(body: any): any {
  if (!body || typeof body !== 'object') return body;
  const sanitized = { ...body };
  const sensitiveFields = ['password', 'token', 'secret', 'authorization', 'creditCard', 'cvv'];
  for (const field of sensitiveFields) {
    if (sanitized[field]) sanitized[field] = '[REDACTED]';
  }
  return sanitized;
}

function sanitizeResponse(body: any): any {
  if (!body) return null;
  if (typeof body === 'string') {
    try { return JSON.parse(body); } catch { return body.slice(0, 500); }
  }
  // Clone and truncate large responses
  const str = JSON.stringify(body);
  if (str.length > 2000) {
    return { _truncated: true, preview: str.slice(0, 2000) + '...', fullLength: str.length, success: body.success, data: body.data ? `[${Array.isArray(body.data) ? body.data.length : 'object'} items]` : undefined };
  }
  return body;
}

function extractError(body: any, statusCode: number): string | undefined {
  if (!body) {
    const messages: Record<number, string> = {
      400: 'Bad Request', 401: 'Unauthorized', 403: 'Forbidden', 404: 'Not Found',
      409: 'Conflict', 422: 'Unprocessable Entity', 429: 'Too Many Requests',
      500: 'Internal Server Error', 502: 'Bad Gateway', 503: 'Service Unavailable',
    };
    return messages[statusCode] || `HTTP ${statusCode}`;
  }
  if (typeof body === 'string') return body.slice(0, 300);
  if (body.error?.message) return body.error.message;
  if (body.message) return body.message;
  if (body.error) return JSON.stringify(body.error);
  return `HTTP ${statusCode}`;
}
