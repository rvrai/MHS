/**
 * Database Seed Script
 * Populates MongoDB with initial data for development and demo.
 * Run: npx tsx server/seed.ts
 */
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { config } from './src/config/env';

const MONGODB_URI = config.mongodb.uri;

async function seed() {
  await mongoose.connect(MONGODB_URI);
  console.log('Connected to MongoDB. Seeding database...\n');

  const db = mongoose.connection.db;

  // === Create Organization ===
  const orgId = new mongoose.Types.ObjectId();
  const orgSalt = 'dev-salt-a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2';
  
  await db.collection('organizations').deleteMany({});
  await db.collection('organizations').insertOne({
    _id: orgId, name: 'Sharma Multispeciality Hospital', code: 'SHARMA',
    ownerUserId: null, // Will update after user creation
    encryptionSalt: 'encrypted-salt-placeholder',
    status: 'onboarded',
    subscription: { mode: 'monthly', rate: 5000, startedAt: new Date(), nextBillingAt: new Date(Date.now() + 30*86400000) },
    features: [{ featureKey: 'clinical', enabled: true }, { featureKey: 'billing', enabled: true }],
    settings: { primaryColor: '#3B82F6', timezone: 'Asia/Kolkata', currency: 'INR' },
    isArchived: false, createdAt: new Date(), updatedAt: new Date(),
  });
  console.log('✅ Organization: Sharma Multispeciality Hospital');

  // === Create Users ===
  const passwordHash = bcrypt.hashSync('password123', 12);
  const ownerId = new mongoose.Types.ObjectId();
  const adminId = new mongoose.Types.ObjectId();
  const doctorId = new mongoose.Types.ObjectId();
  const nurseId = new mongoose.Types.ObjectId();
  const patientId = new mongoose.Types.ObjectId();

  await db.collection('users').deleteMany({});
  const users = [
    { _id: ownerId, organizationId: orgId, userType: 'owner', firstName: 'Priya', lastName: 'Sharma', emailHash: 'owner@sharma.com', authMethod: 'password', passwordHash, roles: [], isActive: true, isArchived: false, createdAt: new Date() },
    { _id: adminId, organizationId: orgId, userType: 'admin', firstName: 'Rajesh', lastName: 'Kumar', emailHash: 'admin@sharma.com', authMethod: 'password', passwordHash, roles: [], isActive: true, isArchived: false, createdAt: new Date() },
    { _id: doctorId, organizationId: orgId, userType: 'staff', firstName: 'Amit', lastName: 'Patel', emailHash: 'doctor@sharma.com', authMethod: 'password', passwordHash, roles: [], isActive: true, isArchived: false, createdAt: new Date() },
    { _id: nurseId, organizationId: orgId, userType: 'staff', firstName: 'Sunita', lastName: 'Verma', emailHash: 'nurse@sharma.com', authMethod: 'password', passwordHash, roles: [], isActive: true, isArchived: false, createdAt: new Date() },
    { _id: patientId, organizationId: orgId, userType: 'customer', firstName: 'Anjali', lastName: 'Gupta', emailHash: 'patient@example.com', authMethod: 'otp', otpEnabled: true, roles: [], isActive: true, isArchived: false, createdAt: new Date() },
  ];
  await db.collection('users').insertMany(users);
  console.log('✅ 5 Users: Owner, Admin, Doctor, Nurse, Patient');

  // Update org with owner
  await db.collection('organizations').updateOne({ _id: orgId }, { $set: { ownerUserId: ownerId } });

  // === Create Roles ===
  const doctorRoleId = new mongoose.Types.ObjectId();
  await db.collection('rbac_roles').deleteMany({});
  await db.collection('rbac_roles').insertMany([
    { _id: doctorRoleId, organizationId: orgId, name: 'Senior Doctor', permissions: [
      { module: 'clinical', read: true, write: true, update: true, delete: false },
      { module: 'patients', read: true, write: false, update: false, delete: false },
      { module: 'lab', read: true, write: true, update: true, delete: false },
    ], isSystem: false, isArchived: false, createdAt: new Date() },
  ]);
  console.log('✅ Role: Senior Doctor');

  // Assign role to doctor
  await db.collection('users').updateOne({ _id: doctorId }, { $set: { roles: [doctorRoleId] } });

  // === Create Branch ===
  const branchId = new mongoose.Types.ObjectId();
  await db.collection('branches').deleteMany({});
  await db.collection('branches').insertOne({
    _id: branchId, organizationId: orgId, name: 'Sharma Main Hospital', code: 'MAIN',
    address: { city: 'Mumbai', state: 'Maharashtra', country: 'IN' },
    isArchived: false, createdAt: new Date(), updatedAt: new Date(),
  });
  console.log('✅ Branch: Sharma Main Hospital');

  // === Update users with branch ===
  await db.collection('users').updateMany(
    { organizationId: orgId, userType: { $in: ['admin', 'staff'] } },
    { $set: { branchId } }
  );

  // === Create Medical Dictionaries ===
  await db.collection('medical_dictionaries').deleteMany({});
  await db.collection('medical_dictionaries').insertMany([
    { organizationId: null, dictionaryType: 'diagnosis', code: 'E11.9', label: 'Type 2 diabetes mellitus', icdVersion: 'icd10', active: true, createdAt: new Date() },
    { organizationId: null, dictionaryType: 'diagnosis', code: 'I10', label: 'Essential hypertension', icdVersion: 'icd10', active: true, createdAt: new Date() },
    { organizationId: null, dictionaryType: 'diagnosis', code: 'J45.909', label: 'Unspecified asthma', icdVersion: 'icd10', active: true, createdAt: new Date() },
    { organizationId: null, dictionaryType: 'consultation_reason', code: 'FEVER', label: 'Fever', active: true, createdAt: new Date() },
    { organizationId: null, dictionaryType: 'consultation_reason', code: 'CHECKUP', label: 'Routine Checkup', active: true, createdAt: new Date() },
  ]);
  console.log('✅ 5 Medical Dictionary entries (ICD-10 + consultation reasons)\n');

  console.log('═══════════════════════════════════════════');
  console.log('  DATABASE SEEDED SUCCESSFULLY');
  console.log('═══════════════════════════════════════════');
  console.log('');
  console.log('Login Credentials:');
  console.log('  Super Admin: admin / admin123');
  console.log('  Owner:       owner@sharma.com / password123');
  console.log('  Admin:       admin@sharma.com / password123');
  console.log('  Doctor:      doctor@sharma.com / password123');
  console.log('  Nurse:       nurse@sharma.com / password123');
  console.log('');

  await mongoose.disconnect();
}

seed().catch(console.error);
