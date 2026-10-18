/**
 * API Monitor Service — In-memory ring buffer for tracking all API hits.
 * Thread-safe, O(1) writes, supports paginated queries.
 * Max 10,000 entries; oldest evicted when full.
 */

interface ApiHit {
  id: number;
  timestamp: string;
  method: string;
  path: string;
  fullUrl: string;
  panel: string;
  query?: Record<string, any>;
  params?: Record<string, any>;
  body?: Record<string, any>;
  requestHeaders?: Record<string, string>;
  statusCode: number;
  responseTimeMs: number;
  response?: any;
  error?: string;
  ip?: string;
}

const MAX_HITS = 10_000;
const ringBuffer: ApiHit[] = [];
let hitCounter = 0;

export const apiMonitor = {
  /**
   * Record an API hit. Called by the monitoring middleware.
   */
  record(hit: Omit<ApiHit, 'id' | 'timestamp'>): void {
    const entry: ApiHit = {
      id: ++hitCounter,
      timestamp: new Date().toISOString(),
      ...hit,
    };
    ringBuffer.push(entry);
    // Evict oldest when over capacity
    if (ringBuffer.length > MAX_HITS) {
      ringBuffer.shift();
    }
  },

  /**
   * Get paginated hits, optionally filtered by panel or path.
   */
  query(options: {
    panel?: string;
    path?: string;
    method?: string;
    statusCode?: number;
    hasError?: boolean;
    page?: number;
    perPage?: number;
  } = {}): { data: ApiHit[]; meta: { page: number; perPage: number; total: number; totalPages: number } } {
    const { panel, path, method, statusCode, hasError } = options;
    const page = Math.max(1, options.page || 1);
    const perPage = Math.min(100, Math.max(1, options.perPage || 20));

    let filtered = ringBuffer;

    if (panel) {
      filtered = filtered.filter(h => h.panel === panel);
    }
    if (path) {
      filtered = filtered.filter(h => h.path.toLowerCase().includes(path.toLowerCase()));
    }
    if (method) {
      filtered = filtered.filter(h => h.method === method.toUpperCase());
    }
    if (statusCode) {
      filtered = filtered.filter(h => h.statusCode === statusCode);
    }
    if (hasError) {
      filtered = filtered.filter(h => !!h.error);
    }

    // Most recent first
    const sorted = [...filtered].reverse();
    const total = sorted.length;
    const totalPages = Math.ceil(total / perPage);
    const start = (page - 1) * perPage;
    const data = sorted.slice(start, start + perPage);

    return { data, meta: { page, perPage, total, totalPages } };
  },

  /**
   * Get summary stats per endpoint (aggregated).
   */
  getEndpointStats(): Array<{
    method: string;
    path: string;
    panel: string;
    count: number;
    avgResponseTime: number;
    errorCount: number;
    lastHit: string;
    statusCodes: Record<number, number>;
  }> {
    const map = new Map<string, {
      count: number;
      totalTime: number;
      errorCount: number;
      lastHit: string;
      panel: string;
      statusCodes: Record<number, number>;
    }>();

    for (const hit of ringBuffer) {
      const key = `${hit.panel}:${hit.method}:${hit.path}`;
      const existing = map.get(key);
      if (existing) {
        existing.count++;
        existing.totalTime += hit.responseTimeMs;
        if (hit.error) existing.errorCount++;
        if (hit.timestamp > existing.lastHit) existing.lastHit = hit.timestamp;
        existing.statusCodes[hit.statusCode] = (existing.statusCodes[hit.statusCode] || 0) + 1;
      } else {
        map.set(key, {
          count: 1,
          totalTime: hit.responseTimeMs,
          errorCount: hit.error ? 1 : 0,
          lastHit: hit.timestamp,
          panel: hit.panel,
          statusCodes: { [hit.statusCode]: 1 },
        });
      }
    }

    return [...map.entries()].map(([key, val]) => {
      const [panel, method, path] = key.split(':');
      return {
        method,
        path: path,
        panel,
        count: val.count,
        avgResponseTime: Math.round(val.totalTime / val.count),
        errorCount: val.errorCount,
        lastHit: val.lastHit,
        statusCodes: val.statusCodes,
      };
    }).sort((a, b) => b.count - a.count);
  },

  /**
   * Get panel-level summary.
   */
  getPanelSummary(): Array<{
    panel: string;
    totalHits: number;
    avgResponseTime: number;
    errorRate: number;
    uniqueEndpoints: number;
  }> {
    const panels = ['super-admin', 'admin', 'staff', 'customer'];
    return panels.map(panel => {
      const hits = ringBuffer.filter(h => h.panel === panel);
      const totalHits = hits.length;
      const avgResponseTime = totalHits > 0 ? Math.round(hits.reduce((s, h) => s + h.responseTimeMs, 0) / totalHits) : 0;
      const errorCount = hits.filter(h => h.error || h.statusCode >= 400).length;
      const errorRate = totalHits > 0 ? Math.round((errorCount / totalHits) * 100) : 0;
      const uniqueEndpoints = new Set(hits.map(h => `${h.method}:${h.path}`)).size;
      return { panel, totalHits, avgResponseTime, errorRate, uniqueEndpoints };
    });
  },

  /**
   * Clear all recorded hits.
   */
  clear(): void {
    ringBuffer.length = 0;
    hitCounter = 0;
  },

  /**
   * Total hits recorded.
   */
  get totalHits(): number {
    return ringBuffer.length;
  },
};
