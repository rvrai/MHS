import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import path from 'path';
import { config } from '../config/env';
import { connectDatabase } from '../config/database';

/**
 * Creates a configured Express application instance for a specific panel.
 * Each panel (Super Admin, Admin, Staff, Customer) gets its own Express app
 * on a different port but shares middleware, models, and database connection.
 */
export function createApp(panelName: string, routes: (app: Application) => void): Application {
  const app = express();

  // === Security ===
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'"], // Required for React; tighten in production
        styleSrc: ["'self'", "'unsafe-inline'"],  // Required for Tailwind; consider 'strict-dynamic' in production
        imgSrc: ["'self'", 'data:', 'https:'],
        connectSrc: ["'self'", ...config.cors.origins],
        fontSrc: ["'self'", 'https://fonts.gstatic.com'],
        objectSrc: ["'none'"],
        frameAncestors: ["'none'"],
      },
    },
    crossOriginEmbedderPolicy: false,
    // Allow cross-origin loading of static resources (logos/images) across panels
    // (frontends on :5173-:5177 load images served by backends on :3001-:3004).
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    hsts: {
      maxAge: 31536000, // 1 year
      includeSubDomains: true,
      preload: true,
    },
  }));
  // Rate limiting will be applied per-route using express-rate-limit in production
  app.use(cors({
    origin: config.cors.origins as any,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }));

  // === Parsing ===
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));

  // === Logging ===
  if (config.nodeEnv !== 'test') {
    app.use(morgan('[:date[iso]] :method :url :status :response-time ms - :remote-addr'));
  }

  // === Static file serving (for uploaded images) ===
  app.use('/public', express.static(path.join(process.cwd(), 'public')));
  // Local-disk fallback for uploaded resources (see storage.service.ts)
  app.use('/resources', express.static(path.join(process.cwd(), config.storage.resourcesDir)));

  // === Trust Proxy (for rate limiting behind load balancer) ===
  app.set('trust proxy', 1);

  // === Health Check ===
  app.get('/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      panel: panelName,
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    });
  });

  // === Register Panel Routes ===
  routes(app);

  // === Global Error Handler ===
  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    console.error(`[${panelName}] Unhandled error:`, err);

    const statusCode = err.statusCode || 500;
    const message = config.nodeEnv === 'production' && statusCode === 500
      ? 'Internal Server Error'
      : err.message || 'Internal Server Error';

    res.status(statusCode).json({
      success: false,
      data: null,
      error: {
        code: err.code || 'INTERNAL_ERROR',
        message,
        ...(config.nodeEnv !== 'production' && { stack: err.stack }),
      },
    });
  });

  return app;
}

/**
 * Starts a panel application on its configured port.
 * @param panelName - Human-readable name for logging
 * @param app - Express application instance
 * @param port - Port number from config
 */
export async function startApp(panelName: string, app: Application, port: number): Promise<void> {
  app.listen(port, () => {
    console.log(`[${panelName}] Server running on http://localhost:${port}`);
    console.log(`[${panelName}] Environment: ${config.nodeEnv}`);
  });
}
