/**
 * MHS — Medical Hospital System
 * Main entry point that starts all 4 panel servers.
 *
 * Each panel runs on its own Express app and port:
 * - Super Admin: port 3001
 * - Admin:       port 3002
 * - Staff:       port 3003
 * - Customer:    port 3004
 *
 * All panels share the same MongoDB database with tenant isolation.
 */
import { connectDatabase } from './config/database';
import { config } from './config/env';

async function startAllPanels(): Promise<void> {
  console.log('╔══════════════════════════════════════════╗');
  console.log('║   MHS — Medical Hospital System v0.1.0   ║');
  console.log('║   White-Label Hospital ERP               ║');
  console.log('╚══════════════════════════════════════════╝');
  console.log('');

  // Connect to shared MongoDB
  await connectDatabase();

  // Start all 4 panels
  console.log('Starting all 4 panels...');
  console.log(`  Super Admin: http://localhost:${config.ports.superAdmin}`);
  console.log(`  Admin:       http://localhost:${config.ports.admin}`);
  console.log(`  Staff:       http://localhost:${config.ports.staff}`);
  console.log(`  Customer:    http://localhost:${config.ports.customer}`);
  console.log('');

  // Dynamic imports to avoid circular deps and allow individual panel startup
  await Promise.all([
    import('./apps/super-admin/index'),
    import('./apps/admin/index'),
    import('./apps/staff/index'),
    import('./apps/customer/index'),
  ]);

  console.log('✅ All 4 panels are running.');
  console.log('');
  console.log('API Health Checks:');
  console.log(`  curl http://localhost:${config.ports.superAdmin}/health`);
  console.log(`  curl http://localhost:${config.ports.admin}/health`);
  console.log(`  curl http://localhost:${config.ports.staff}/health`);
  console.log(`  curl http://localhost:${config.ports.customer}/health`);
}

startAllPanels().catch((error) => {
  console.error('❌ Failed to start panels:', error);
  process.exit(1);
});
