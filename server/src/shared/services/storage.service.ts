import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { config } from '../../config/env';

/**
 * Object storage service for organization resources (logos, favicons, reports, etc.).
 *
 * Uses an S3-compatible backend (MinIO / LocalStack / AWS S3) when configured via
 * STORAGE_PROVIDER=s3 + S3_* env vars. Falls back to local disk under
 * `resources/organizations/{org}/{category}/` when no S3 is configured (dev).
 *
 * Every uploaded object is stored under a per-organization folder and renamed to a
 * unique UUID so an upload never overwrites an existing file.
 */
export type ResourceCategory = 'logo' | 'favicon' | 'report' | 'user' | 'staff' | 'other';

export interface StoredFile {
  /** Storage object key / id (e.g. organizations/ACME/logo/<uuid>.png) */
  key: string;
  /** Public URL used to render the image */
  url: string;
  provider: 's3' | 'local';
}

const MIME_EXT: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/gif': '.gif',
  'image/webp': '.webp',
  'image/svg+xml': '.svg',
  'image/x-icon': '.ico',
  'image/vnd.microsoft.icon': '.ico',
  'application/pdf': '.pdf',
};

function extensionFor(fileName: string, mimeType: string): string {
  const ext = path.extname(fileName || '').toLowerCase();
  if (ext && /^\.[a-z0-9]{1,5}$/.test(ext)) return ext;
  return MIME_EXT[(mimeType || '').toLowerCase()] || '.bin';
}

function sanitizeSegment(segment: string): string {
  return String(segment || 'unknown').replace(/[^A-Za-z0-9_-]/g, '_');
}

export class StorageService {
  private client: S3Client | null = null;

  constructor() {
    const s3 = config.storage.s3;
    if (config.storage.provider === 's3' && s3.endpoint) {
      this.client = new S3Client({
        endpoint: s3.endpoint,
        region: s3.region,
        forcePathStyle: s3.forcePathStyle,
        credentials: {
          accessKeyId: s3.accessKeyId,
          secretAccessKey: s3.secretAccessKey,
        },
      });
    }
  }

  async upload(params: {
    orgKey: string;
    category: ResourceCategory;
    fileName: string;
    mimeType: string;
    buffer: Buffer;
  }): Promise<StoredFile> {
    const uniqueName = `${crypto.randomUUID()}${extensionFor(params.fileName, params.mimeType)}`;
    const org = sanitizeSegment(params.orgKey);
    const key = `organizations/${org}/${params.category}/${uniqueName}`;

    if (this.client) {
      const s3 = config.storage.s3;
      await this.client.send(new PutObjectCommand({
        Bucket: s3.bucket,
        Key: key,
        Body: params.buffer,
        ContentType: params.mimeType || 'application/octet-stream',
      }));
      const base = (s3.publicBaseUrl || `${s3.endpoint}/${s3.bucket}`).replace(/\/$/, '');
      return { key, url: `${base}/${key}`, provider: 's3' };
    }

    // Local filesystem fallback — per-org folder inside `resources/`
    const dir = path.join(process.cwd(), config.storage.resourcesDir, 'organizations', org, params.category);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, uniqueName), params.buffer);
    const base = config.storage.publicBaseUrl.replace(/\/$/, '');
    return {
      key,
      url: `${base}/resources/organizations/${org}/${params.category}/${uniqueName}`,
      provider: 'local',
    };
  }
}

/**
 * Convert a stored image URL to an absolute, publicly-accessible URL.
 * Relative paths (e.g. `/resources/...`, `/public/img/...`) are prefixed with the
 * configured public base URL so they render correctly in any panel.
 */
export function toPublicUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  if (/^https?:\/\//i.test(url) || url.startsWith('data:') || url.startsWith('blob:')) return url;
  const base = config.storage.publicBaseUrl.replace(/\/$/, '');
  return `${base}${url.startsWith('/') ? url : `/${url}`}`;
}

export const storageService = new StorageService();
