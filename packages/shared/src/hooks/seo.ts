import { useEffect } from 'react';
import { siteData } from '../site/siteData';

/**
 * SEO hooks — per-section page title, meta description, canonical URL,
 * Open Graph and Twitter card tags.
 *
 * These satisfy the "change page title as per section" and
 * "add meta description so search engines can read them" requirements.
 */

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export interface SeoOptions {
  title?: string;
  description?: string;
  path?: string;
  image?: string;
}

/** Set the document title for the current section. */
export function usePageTitle(title?: string): void {
  useEffect(() => {
    const full = title ? `${title} — ${siteData.name}` : siteData.name;
    document.title = full;
    upsertMeta('property', 'og:title', full);
    upsertMeta('name', 'twitter:title', full);
  }, [title]);
}

/** Set meta description, canonical, Open Graph and Twitter tags. */
export function useDocumentMeta(options: SeoOptions = {}): void {
  const { title, description, path = '/', image } = options;
  useEffect(() => {
    const desc = description || siteData.description;
    const url = `${siteData.url}${path}`;
    const img = image || `${siteData.url}/og-image.svg`;

    upsertMeta('name', 'description', desc);
    upsertMeta('property', 'og:description', desc);
    upsertMeta('name', 'twitter:description', desc);
    upsertMeta('property', 'og:url', url);
    upsertMeta('property', 'og:image', img);
    upsertMeta('name', 'twitter:image', img);
    upsertMeta('name', 'twitter:card', 'summary_large_image');
  }, [title, description, path, image]);
}
