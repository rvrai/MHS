import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';
import { SiteConfig } from '../models/site-config.model';

/**
 * SiteDataService — serves the static site data.
 *
 * Strategy (requirement: "local data file served when DB is offline"):
 *  1. If MongoDB is reachable, serve the value stored in `site_configs`.
 *  2. Otherwise, fall back to the local `data/site-data.json` file.
 *
 * Sync uses MongoDB transactions (`withTransaction`) to keep the DB copy
 * consistent, and atomic file writes (temp file + rename) to keep the local
 * file consistent. The local file always stays on the server and is never
 * returned as a raw file to the client — only via the API with `no-store`.
 */

const LOCAL_FILE = path.join(process.cwd(), 'data', 'site-data.json');

class SiteDataService {
  private readLocalFile(): any {
    const raw = fs.readFileSync(LOCAL_FILE, 'utf-8');
    return JSON.parse(raw);
  }

  /** Whether MongoDB is currently connected. */
  private isDbOnline(): boolean {
    return mongoose.connection.readyState === 1;
  }

  /** Return site data from DB (if online) else the local file. */
  async getSiteData(): Promise<any> {
    if (this.isDbOnline()) {
      try {
        const doc = await SiteConfig.findOne({ key: 'site-data' }).lean();
        if (doc?.value) return doc.value;
      } catch {
        /* fall through to local file */
      }
    }
    return this.readLocalFile();
  }

  /** Push the local file into the DB inside a transaction. */
  async syncLocalToDb(): Promise<void> {
    if (!this.isDbOnline()) {
      throw new Error('Database is offline — cannot sync local data to DB.');
    }
    const data = this.readLocalFile();
    const session = await mongoose.startSession();
    try {
      await session.withTransaction(async () => {
        await SiteConfig.findOneAndUpdate(
          { key: 'site-data' },
          { value: data, updatedAt: new Date() },
          { upsert: true, new: true, session }
        );
      });
    } finally {
      await session.endSession();
    }
  }

  /** Persist the DB copy back to the local file atomically. */
  async syncDbToLocal(): Promise<void> {
    if (!this.isDbOnline()) {
      throw new Error('Database is offline — cannot sync DB to local file.');
    }
    const doc = await SiteConfig.findOne({ key: 'site-data' }).lean();
    if (!doc?.value) return;

    const tmpFile = `${LOCAL_FILE}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(doc.value, null, 2));
    fs.renameSync(tmpFile, LOCAL_FILE);
  }
}

export const siteDataService = new SiteDataService();
