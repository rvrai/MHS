import { Schema, model } from 'mongoose';

/**
 * SiteConfig — single-document store for the static site configuration
 * (branding, description, public sections). Mirrors `data/site-data.json`.
 *
 * The site-data service keeps this collection and the local JSON file in sync,
 * using transactions, so the portal keeps serving accurate data even when the
 * database is unavailable.
 */
const siteConfigSchema = new Schema(
  {
    key: { type: String, required: true, unique: true },
    value: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: true }
);

export const SiteConfig = model('SiteConfig', siteConfigSchema);

