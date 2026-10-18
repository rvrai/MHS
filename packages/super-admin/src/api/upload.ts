export interface BrandImage {
  /** Storage object key / id (e.g. organizations/ACME/logo/<uuid>.png) */
  key: string;
  /** Public URL used to render the image */
  url: string;
  provider?: 's3' | 'local';
}

/**
 * Upload a branding image (logo/favicon) from a local `File` OR a remote URL.
 * In both cases the server fetches/multiparts the bytes and stores them in
 * S3 (or the local disk fallback), returning `{ key, url }`.
 */
export async function uploadBrandImage(
  source: File | string,
  orgKey: string,
  type: 'logo' | 'favicon',
): Promise<BrandImage> {
  const token = localStorage.getItem('sa_token');
  const headers: Record<string, string> = {};
  if (token) headers.Authorization = `Bearer ${token}`;

  let res: Response;
  if (typeof source === 'string') {
    headers['Content-Type'] = 'application/json';
    res = await fetch('/api/upload/organization-image', {
      method: 'POST',
      headers,
      body: JSON.stringify({ url: source, orgKey, type }),
    });
  } else {
    const fd = new FormData();
    fd.append('file', source);
    fd.append('orgKey', orgKey);
    fd.append('type', type);
    res = await fetch('/api/upload/organization-image', { method: 'POST', body: fd, headers });
  }

  const json = await res.json();
  if (!json.success) throw new Error(json.error?.message || 'Upload failed');
  return json.data as BrandImage;
}
