/**
 * Migration: Fix orphaned sequenceNumber unique index on auditlogs collection
 * Issue #1 — E11000 duplicate key error blocks all audit trail recording
 *
 * Run: npx tsx server/migrations/2026-06-02-fix-audit-duplicate-key.ts
 */
import mongoose from 'mongoose';

async function migrate() {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/mhs';
  await mongoose.connect(uri);
  const db = mongoose.connection.db!;

  const idxs = await db.collection('auditlogs').indexes();
  const target = idxs.find((i: any) => i.name === 'sequenceNumber_1');

  if (target) {
    await db.collection('auditlogs').dropIndex('sequenceNumber_1');
    console.log('✅ Dropped orphaned index: sequenceNumber_1');
  } else {
    console.log('ℹ️  Index sequenceNumber_1 not found (already removed or never existed)');
  }

  console.log('📋 Remaining auditlogs indexes:',
    (await db.collection('auditlogs').indexes()).map((i: any) => i.name).join(', '));

  await mongoose.disconnect();
  console.log('✅ Migration complete');
}

migrate().catch(console.error);