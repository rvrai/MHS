import dotenv from 'dotenv';
dotenv.config();

export const config = {
  nodeEnv: process.env.NODE_ENV || 'development',
  logLevel: process.env.LOG_LEVEL || 'debug',

  mongodb: {
    uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/mhs',
    options: {
      maxPoolSize: 20,
      minPoolSize: 5,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    },
  },

  jwt: {
    secret: process.env.JWT_SECRET || (process.env.NODE_ENV === 'production' ? (() => { throw new Error('JWT_SECRET is required in production'); })() : 'dev-jwt-secret-do-not-use-in-prod'),
    refreshSecret: process.env.JWT_REFRESH_SECRET || (process.env.NODE_ENV === 'production' ? (() => { throw new Error('JWT_REFRESH_SECRET is required in production'); })() : 'dev-refresh-secret-do-not-use-in-prod'),
    accessExpiry: process.env.JWT_ACCESS_EXPIRY || '8h',
    refreshExpiry: process.env.JWT_REFRESH_EXPIRY || '7d',
    impersonationExpiry: '15m',
  },

  encryption: {
    masterKey: process.env.MASTER_ENCRYPTION_KEY || (process.env.NODE_ENV === 'production' ? (() => { throw new Error('MASTER_ENCRYPTION_KEY is required in production — data cannot be encrypted without it'); })() : 'dev-master-key-do-not-use-in-prod-64-chars!!'),
    saltBytes: 32, // 256-bit salt
    algorithm: 'aes-256-gcm',
  },

  firebase: {
    projectId: process.env.FIREBASE_PROJECT_ID,
    privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    remoteConfigTemplate: process.env.FIREBASE_REMOTE_CONFIG_TEMPLATE || 'super_admin_credentials',
  },

  otp: {
    length: 6,
    expiryMinutes: 5,
    maxAttempts: 5,
    resendCooldownSeconds: 60,
    twilio: {
      accountSid: process.env.TWILIO_ACCOUNT_SID,
      authToken: process.env.TWILIO_AUTH_TOKEN,
      phoneNumber: process.env.TWILIO_PHONE_NUMBER,
    },
    sendgrid: {
      apiKey: process.env.SENDGRID_API_KEY,
      fromEmail: process.env.SENDGRID_FROM_EMAIL,
    },
  },

  ports: {
    superAdmin: parseInt(process.env.PORT_SUPER_ADMIN || '3001', 10),
    admin: parseInt(process.env.PORT_ADMIN || '3002', 10),
    staff: parseInt(process.env.PORT_STAFF || '3003', 10),
    customer: parseInt(process.env.PORT_CUSTOMER || '3004', 10),
  },

  redis: {
    url: process.env.REDIS_URL || 'redis://localhost:6379',
  },

  // Object storage for uploaded resources (logos, favicons, reports, etc.).
  // provider: 's3' uses any S3-compatible service (MinIO / LocalStack / AWS S3);
  // 'local' (default) stores files under `resources/` on disk.
  storage: {
    provider: (process.env.STORAGE_PROVIDER || 'local') as 's3' | 'local',
    s3: {
      endpoint: process.env.S3_ENDPOINT || 'http://localhost:4566', // floci AWS emulator (LocalStack-compatible)
      region: process.env.S3_REGION || 'us-east-1',
      bucket: process.env.S3_BUCKET || 'mhs-resources',
      accessKeyId: process.env.S3_ACCESS_KEY_ID || 'test',          // floci default credentials
      secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || 'test',  // floci default credentials
      publicBaseUrl: process.env.S3_PUBLIC_BASE_URL || 'http://localhost:4566/mhs-resources',
      forcePathStyle: true,
    },
    resourcesDir: process.env.RESOURCES_DIR || 'resources',
    // Public base URL used to build absolute image URLs for local-disk storage.
    // e.g. "http://localhost:3001" (super-admin backend) or your production domain.
    publicBaseUrl: process.env.PUBLIC_BASE_URL || 'http://localhost:3001',
  },

  cors: {
    origins: [
      'http://localhost:5173', // Vite dev server
      'http://localhost:3001',
      'http://localhost:3002',
      'http://localhost:3003',
      'http://localhost:3004',
    ],
  },
} as const;
