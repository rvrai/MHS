import { useEffect, useState, useCallback } from 'react';
import { Server, Search, ChevronLeft, ChevronRight, X, AlertTriangle, RefreshCw, Trash2, ChevronDown, ChevronUp, Copy, Terminal } from 'lucide-react';

// ---------- Types ----------

interface EndpointStat {
  method: string; path: string; panel: string; count: number;
  avgResponseTime: number; errorCount: number; lastHit: string; statusCodes: Record<number, number>;
}

interface ApiHit {
  id: number; timestamp: string; method: string; path: string; fullUrl: string; panel: string;
  query?: Record<string, any>; params?: Record<string, any>; body?: Record<string, any>;
  requestHeaders?: Record<string, string>; statusCode: number; responseTimeMs: number;
  response?: any; error?: string; ip?: string;
}

interface PanelSummary { panel: string; totalHits: number; avgResponseTime: number; errorRate: number; uniqueEndpoints: number; }

interface PanelHealth { name: string; port: number; status: 'ok' | 'error'; responseTime: number; }

// ---------- Registry ----------

const PANELS: PanelHealth[] = [
  { name: 'Super Admin API', port: 3001, status: 'ok', responseTime: 0 },
  { name: 'Admin API', port: 3002, status: 'ok', responseTime: 0 },
  { name: 'Staff API', port: 3003, status: 'ok', responseTime: 0 },
  { name: 'Customer API', port: 3004, status: 'ok', responseTime: 0 },
];

const PANEL_COLORS: Record<string, string> = {
  'super-admin': 'text-purple-400 bg-purple-500/10 border-purple-500/30',
  'admin': 'text-blue-400 bg-blue-500/10 border-blue-500/30',
  'staff': 'text-green-400 bg-green-500/10 border-green-500/30',
  'customer': 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30',
};

const METHOD_COLORS: Record<string, string> = {
  'GET': 'text-green-400 bg-green-500/10', 'POST': 'text-blue-400 bg-blue-500/10',
  'PUT': 'text-amber-400 bg-amber-500/10', 'PATCH': 'text-purple-400 bg-purple-500/10',
  'DELETE': 'text-red-400 bg-red-500/10',
};

const PANEL_PORTS: Record<string, string> = { 'super-admin': '3001', 'admin': '3002', 'staff': '3003', 'customer': '3004' };

const API_BASE: Record<string, string> = { '3001': 'http://localhost:3001', '3002': 'http://localhost:3002', '3003': 'http://localhost:3003', '3004': 'http://localhost:3004' };

// Complete endpoint registry
const ALL_ENDPOINTS: { panel: string; method: string; path: string; description: string }[] = [
  // Super Admin
  { panel: 'super-admin', method: 'POST', path: '/api/auth/login', description: 'SA login' },
  { panel: 'super-admin', method: 'POST', path: '/api/auth/impersonate/:userId', description: 'Impersonate user' },
  { panel: 'super-admin', method: 'POST', path: '/api/auth/impersonate/exit', description: 'Exit impersonation' },
  { panel: 'super-admin', method: 'GET', path: '/api/organizations', description: 'List organizations' },
  { panel: 'super-admin', method: 'POST', path: '/api/organizations', description: 'Create organization' },
  { panel: 'super-admin', method: 'GET', path: '/api/organizations/:id', description: 'Get organization' },
  { panel: 'super-admin', method: 'PUT', path: '/api/organizations/:id', description: 'Update organization' },
  { panel: 'super-admin', method: 'PATCH', path: '/api/organizations/:id/archive', description: 'Archive org' },
  { panel: 'super-admin', method: 'PATCH', path: '/api/organizations/:id/restore', description: 'Restore org' },
  { panel: 'super-admin', method: 'PUT', path: '/api/organizations/:id/features', description: 'Update features' },
  { panel: 'super-admin', method: 'POST', path: '/api/upload/organization-image', description: 'Upload logo' },
  { panel: 'super-admin', method: 'GET', path: '/api/dynamic-forms', description: 'List forms' },
  { panel: 'super-admin', method: 'POST', path: '/api/dynamic-forms', description: 'Create form' },
  { panel: 'super-admin', method: 'GET', path: '/api/dynamic-forms/:id', description: 'Get form' },
  { panel: 'super-admin', method: 'PUT', path: '/api/dynamic-forms/:id', description: 'Update form' },
  { panel: 'super-admin', method: 'DELETE', path: '/api/dynamic-forms/:id', description: 'Delete form' },
  { panel: 'super-admin', method: 'POST', path: '/api/dynamic-forms/submissions', description: 'Submit form' },
  { panel: 'super-admin', method: 'GET', path: '/api/templates', description: 'List templates' },
  { panel: 'super-admin', method: 'POST', path: '/api/templates', description: 'Create template' },
  { panel: 'super-admin', method: 'PUT', path: '/api/templates/:id', description: 'Update template' },
  { panel: 'super-admin', method: 'DELETE', path: '/api/templates/:id', description: 'Delete template' },
  { panel: 'super-admin', method: 'GET', path: '/api/interactions', description: 'Audit log' },
  { panel: 'super-admin', method: 'GET', path: '/api/health/endpoints', description: 'API stats' },
  { panel: 'super-admin', method: 'GET', path: '/api/health/hits', description: 'API hit log' },
  { panel: 'super-admin', method: 'GET', path: '/api/health/panels', description: 'Panel summary' },
  // Admin
  { panel: 'admin', method: 'POST', path: '/api/auth/login', description: 'Admin login' },
  { panel: 'admin', method: 'GET', path: '/api/organization', description: 'Org profile' },
  { panel: 'admin', method: 'GET', path: '/api/theme', description: 'Branding theme' },
  { panel: 'admin', method: 'POST', path: '/api/branches', description: 'Create branch' },
  { panel: 'admin', method: 'GET', path: '/api/branches', description: 'List branches' },
  { panel: 'admin', method: 'PUT', path: '/api/branches/:id', description: 'Update branch' },
  { panel: 'admin', method: 'GET', path: '/api/users', description: 'List users' },
  { panel: 'admin', method: 'POST', path: '/api/users', description: 'Create user' },
  { panel: 'admin', method: 'POST', path: '/api/roles', description: 'Create role' },
  { panel: 'admin', method: 'GET', path: '/api/roles', description: 'List roles' },
  { panel: 'admin', method: 'PUT', path: '/api/roles/:id', description: 'Update role' },
  { panel: 'admin', method: 'DELETE', path: '/api/roles/:id', description: 'Delete role' },
  { panel: 'admin', method: 'GET', path: '/api/hierarchy', description: 'Org hierarchy' },
  { panel: 'admin', method: 'GET', path: '/api/rooms', description: 'List rooms' },
  { panel: 'admin', method: 'GET', path: '/api/departments', description: 'List departments' },
  { panel: 'admin', method: 'POST', path: '/api/patients', description: 'Create patient' },
  { panel: 'admin', method: 'GET', path: '/api/patients/search', description: 'Search patients' },
  { panel: 'admin', method: 'GET', path: '/api/patients', description: 'List patients' },
  { panel: 'admin', method: 'GET', path: '/api/patients/:id', description: 'Get patient' },
  { panel: 'admin', method: 'PUT', path: '/api/patients/:id', description: 'Update patient' },
  { panel: 'admin', method: 'POST', path: '/api/appointments', description: 'Create appointment' },
  { panel: 'admin', method: 'GET', path: '/api/appointments', description: 'List appointments' },
  { panel: 'admin', method: 'PATCH', path: '/api/appointments/:id/cancel', description: 'Cancel appt' },
  { panel: 'admin', method: 'PATCH', path: '/api/appointments/:id/check-in', description: 'Check in' },
  { panel: 'admin', method: 'POST', path: '/api/clinical-notes', description: 'Create note' },
  { panel: 'admin', method: 'GET', path: '/api/clinical-notes', description: 'List notes' },
  { panel: 'admin', method: 'POST', path: '/api/prescriptions', description: 'Create prescription' },
  { panel: 'admin', method: 'POST', path: '/api/pharmacy/drugs', description: 'Create drug' },
  { panel: 'admin', method: 'GET', path: '/api/pharmacy/drugs/low-stock', description: 'Low stock drugs' },
  { panel: 'admin', method: 'GET', path: '/api/pharmacy/drugs', description: 'List drugs' },
  { panel: 'admin', method: 'POST', path: '/api/lab/tests', description: 'Create lab test' },
  { panel: 'admin', method: 'GET', path: '/api/lab/tests/pending', description: 'Pending tests' },
  { panel: 'admin', method: 'GET', path: '/api/lab/tests', description: 'List tests' },
  { panel: 'admin', method: 'PUT', path: '/api/lab/tests/:id/results', description: 'Record results' },
  { panel: 'admin', method: 'POST', path: '/api/radiology/orders', description: 'Create radiology order' },
  { panel: 'admin', method: 'GET', path: '/api/radiology/orders', description: 'List orders' },
  { panel: 'admin', method: 'POST', path: '/api/admissions', description: 'Admit patient' },
  { panel: 'admin', method: 'GET', path: '/api/admissions/bed-occupancy', description: 'Bed occupancy' },
  { panel: 'admin', method: 'PATCH', path: '/api/admissions/:id/discharge', description: 'Discharge' },
  { panel: 'admin', method: 'POST', path: '/api/birth-reports', description: 'Create birth report' },
  { panel: 'admin', method: 'POST', path: '/api/operation-reports', description: 'Create op report' },
  { panel: 'admin', method: 'GET', path: '/api/consultation-payments/summary', description: 'Daily payment summary' },
  { panel: 'admin', method: 'POST', path: '/api/vaccination/records', description: 'Record vaccination' },
  { panel: 'admin', method: 'GET', path: '/api/vaccination/records/:patientId', description: 'Patient vax history' },
  { panel: 'admin', method: 'POST', path: '/api/billing/invoices', description: 'Create invoice' },
  { panel: 'admin', method: 'GET', path: '/api/billing/outstanding', description: 'Outstanding bills' },
  { panel: 'admin', method: 'GET', path: '/api/billing/invoices', description: 'List invoices' },
  { panel: 'admin', method: 'POST', path: '/api/billing/invoices/:id/payment', description: 'Record payment' },
  { panel: 'admin', method: 'GET', path: '/api/inventory/low-stock', description: 'Low stock items' },
  { panel: 'admin', method: 'GET', path: '/api/inventory/items', description: 'List items' },
  { panel: 'admin', method: 'POST', path: '/api/inventory/items', description: 'Create item' },
  { panel: 'admin', method: 'GET', path: '/api/suppliers', description: 'List suppliers' },
  { panel: 'admin', method: 'POST', path: '/api/ward-supply/requisitions', description: 'Create requisition' },
  { panel: 'admin', method: 'GET', path: '/api/ward-supply/requisitions', description: 'List requisitions' },
  { panel: 'admin', method: 'POST', path: '/api/hospital-expenses', description: 'Record expense' },
  { panel: 'admin', method: 'GET', path: '/api/hospital-expenses/summary', description: 'Expense summary' },
  { panel: 'admin', method: 'POST', path: '/api/hr/employees', description: 'Create employee' },
  { panel: 'admin', method: 'GET', path: '/api/hr/employees', description: 'List employees' },
  { panel: 'admin', method: 'POST', path: '/api/hr/attendance', description: 'Mark attendance' },
  { panel: 'admin', method: 'GET', path: '/api/hr/attendance', description: 'Get attendance' },
  { panel: 'admin', method: 'POST', path: '/api/hr/leaves', description: 'Apply leave' },
  { panel: 'admin', method: 'GET', path: '/api/hr/leaves', description: 'List leaves' },
  { panel: 'admin', method: 'PATCH', path: '/api/hr/leaves/:id/approve', description: 'Approve leave' },
  { panel: 'admin', method: 'PATCH', path: '/api/hr/leaves/:id/reject', description: 'Reject leave' },
  { panel: 'admin', method: 'POST', path: '/api/hr/payroll', description: 'Generate payslip' },
  { panel: 'admin', method: 'GET', path: '/api/hr/payroll', description: 'List payroll' },
  { panel: 'admin', method: 'GET', path: '/api/reports/dashboard', description: 'Dashboard stats' },
  { panel: 'admin', method: 'GET', path: '/api/reports/revenue', description: 'Revenue report' },
  { panel: 'admin', method: 'GET', path: '/api/reports/doctor-performance', description: 'Doctor performance' },
  { panel: 'admin', method: 'GET', path: '/api/reports/appointment-trends', description: 'Appointment trends' },
  { panel: 'admin', method: 'GET', path: '/api/notifications', description: 'List notifications' },
  { panel: 'admin', method: 'GET', path: '/api/dictionaries/search', description: 'Search ICD-10' },
  { panel: 'admin', method: 'GET', path: '/api/data-sharing-policies', description: 'List DSPs' },
  { panel: 'admin', method: 'PUT', path: '/api/data-sharing-policies', description: 'Update DSP' },
  { panel: 'admin', method: 'GET', path: '/api/purchase-orders', description: 'List POs' },
  { panel: 'admin', method: 'POST', path: '/api/purchase-orders', description: 'Create PO' },
  { panel: 'admin', method: 'PATCH', path: '/api/purchase-orders/:id/submit', description: 'Submit PO' },
  { panel: 'admin', method: 'PATCH', path: '/api/purchase-orders/:id/approve', description: 'Approve PO' },
  { panel: 'admin', method: 'PATCH', path: '/api/purchase-orders/:id/receive', description: 'Receive PO' },
  { panel: 'admin', method: 'GET', path: '/api/hr/complaints', description: 'List complaints' },
  { panel: 'admin', method: 'POST', path: '/api/hr/complaints', description: 'File complaint' },
  { panel: 'admin', method: 'GET', path: '/api/hr/policies', description: 'List policies' },
  { panel: 'admin', method: 'POST', path: '/api/hr/policies', description: 'Create policy' },
  // Staff
  { panel: 'staff', method: 'POST', path: '/api/auth/login', description: 'Staff login' },
  { panel: 'staff', method: 'GET', path: '/api/staff/dashboard', description: 'Staff dashboard' },
  { panel: 'staff', method: 'GET', path: '/api/profile', description: 'Staff profile' },
  { panel: 'staff', method: 'GET', path: '/api/patients/search', description: 'Search patients' },
  { panel: 'staff', method: 'GET', path: '/api/patients/:id', description: 'Get patient' },
  { panel: 'staff', method: 'GET', path: '/api/patients/:id/visits', description: 'Patient visits' },
  { panel: 'staff', method: 'POST', path: '/api/visits', description: 'Create visit' },
  { panel: 'staff', method: 'GET', path: '/api/visits', description: 'List visits' },
  { panel: 'staff', method: 'GET', path: '/api/dynamic-forms', description: 'List forms' },
  { panel: 'staff', method: 'GET', path: '/api/dynamic-forms/:id', description: 'Get form' },
  { panel: 'staff', method: 'POST', path: '/api/observations', description: 'Create observation' },
  { panel: 'staff', method: 'GET', path: '/api/observations', description: 'List observations' },
  { panel: 'staff', method: 'GET', path: '/api/observations/compare', description: 'Compare reports' },
  { panel: 'staff', method: 'GET', path: '/api/observations/:id/print', description: 'Print observation' },
  { panel: 'staff', method: 'GET', path: '/api/dictionaries/search', description: 'Search ICD-10' },
  { panel: 'staff', method: 'POST', path: '/api/consultation-payments', description: 'Record payment' },
  { panel: 'staff', method: 'POST', path: '/api/birth-reports', description: 'Create birth report' },
  { panel: 'staff', method: 'POST', path: '/api/operation-reports', description: 'Create op report' },
  { panel: 'staff', method: 'GET', path: '/api/beds/occupancy', description: 'Bed occupancy' },
  { panel: 'staff', method: 'POST', path: '/api/hr/attendance', description: 'Check in/out' },
  { panel: 'staff', method: 'GET', path: '/api/hr/attendance', description: 'My attendance' },
  { panel: 'staff', method: 'POST', path: '/api/hr/leaves', description: 'Apply leave' },
  { panel: 'staff', method: 'GET', path: '/api/hr/leaves', description: 'My leaves' },
  { panel: 'staff', method: 'POST', path: '/api/hr/reimbursements', description: 'Submit reimbursement' },
  { panel: 'staff', method: 'GET', path: '/api/hr/reimbursements', description: 'My reimbursements' },
  { panel: 'staff', method: 'GET', path: '/api/approvals/pending', description: 'Pending approvals' },
  { panel: 'staff', method: 'PUT', path: '/api/approvals/:type/:id/approve', description: 'Approve' },
  { panel: 'staff', method: 'PUT', path: '/api/approvals/:type/:id/reject', description: 'Reject' },
  { panel: 'staff', method: 'GET', path: '/api/inventory', description: 'View inventory' },
  // Customer
  { panel: 'customer', method: 'POST', path: '/api/auth/login', description: 'Customer login' },
  { panel: 'customer', method: 'POST', path: '/api/auth/request-otp', description: 'Request OTP' },
  { panel: 'customer', method: 'POST', path: '/api/auth/verify-otp', description: 'Verify OTP' },
  { panel: 'customer', method: 'GET', path: '/api/customer/profile', description: 'Get profile' },
  { panel: 'customer', method: 'PUT', path: '/api/customer/profile', description: 'Update profile' },
  { panel: 'customer', method: 'POST', path: '/api/customer/appointments', description: 'Book appointment' },
  { panel: 'customer', method: 'GET', path: '/api/customer/appointments', description: 'My appointments' },
  { panel: 'customer', method: 'GET', path: '/api/customer/bills', description: 'My bills' },
  { panel: 'customer', method: 'GET', path: '/api/customer/history', description: 'Medical history' },
  { panel: 'customer', method: 'GET', path: '/api/customer/prescriptions', description: 'My prescriptions' },
  { panel: 'customer', method: 'GET', path: '/api/customer/referrals', description: 'My referrals' },
  { panel: 'customer', method: 'POST', path: '/api/customer/referrals', description: 'Create referral' },
  { panel: 'customer', method: 'GET', path: '/api/customer/facilities', description: 'List facilities' },
  { panel: 'customer', method: 'GET', path: '/api/customer/documents', description: 'My documents' },
];

// ---------- Helpers ----------

function generateCurl(hit: ApiHit): string {
  const base = API_BASE[PANEL_PORTS[hit.panel]] || `http://localhost:${PANEL_PORTS[hit.panel]}`;
  let cmd = `curl -X ${hit.method} "${base}${hit.path}"`;
  if (hit.requestHeaders) {
    for (const [k, v] of Object.entries(hit.requestHeaders)) {
      if (k === 'host' || k === 'connection' || k === 'content-length' || k.includes('redacted')) continue;
      if (k === 'content-type') cmd += ` \\\n  -H "${k}: ${v}"`;
    }
    if (hit.requestHeaders['authorization']) {
      cmd += ` \\\n  -H "Authorization: Bearer <TOKEN>"`;
    }
  }
  if (hit.body && hit.method !== 'GET') {
    cmd += ` \\\n  -d '${JSON.stringify(hit.body)}'`;
  }
  return cmd;
}

function statusColor(code: number): string {
  if (code < 300) return 'text-green-400';
  if (code < 400) return 'text-amber-400';
  return 'text-red-400';
}

function statusBg(code: number): string {
  if (code < 300) return 'bg-green-500/10 border-green-500/20';
  if (code < 400) return 'bg-amber-500/10 border-amber-500/20';
  return 'bg-red-500/10 border-red-500/20';
}

// ---------- Component ----------

function copyToClipboard(text: string) {
  navigator.clipboard.writeText(text).then(() => alert('Copied!'));
}

function HitDetail({ hit }: { hit: ApiHit }) {
  return (
    <div className="mx-3 mb-2 rounded-lg border border-blue-500/20 bg-deep overflow-hidden">
      {/* Header bar */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-blue-500/5 border-b border-blue-500/10">
        <div className="flex items-center gap-2 text-xs">
          <span className={`px-1.5 py-0.5 rounded font-mono ${METHOD_COLORS[hit.method] || ''}`}>{hit.method}</span>
          <span className={`font-mono font-bold ${statusColor(hit.statusCode)}`}>{hit.statusCode}</span>
          <span className="text-gray-400">{hit.responseTimeMs}ms</span>
          <span className="text-gray-600">·</span>
          <span className="text-gray-500">{hit.ip}</span>
          <span className="text-gray-600">·</span>
          <span className="text-gray-500">{new Date(hit.timestamp).toLocaleString()}</span>
        </div>
        <button onClick={() => copyToClipboard(generateCurl(hit))} className="flex items-center gap-1 px-2 py-1 rounded text-xs bg-gray-700 hover:bg-gray-600 text-gray-300 transition-colors">
          <Copy className="w-3 h-3" />Copy cURL
        </button>
      </div>

      <div className="p-4 space-y-3 text-xs">
        {/* URL */}
        <div>
          <p className="text-gray-500 mb-1 uppercase tracking-wider">Request URL</p>
          <p className="text-blue-400 font-mono break-all">{hit.fullUrl}</p>
        </div>

        {/* cURL */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <p className="text-gray-500 uppercase tracking-wider">cURL</p>
            <button onClick={() => copyToClipboard(generateCurl(hit))} className="flex items-center gap-1 text-gray-400 hover:text-white">
              <Copy className="w-3 h-3" />Copy
            </button>
          </div>
          <pre className="bg-black/40 rounded-lg p-3 overflow-x-auto font-mono text-gray-300 whitespace-pre-wrap">{generateCurl(hit)}</pre>
        </div>

        {/* Request Headers */}
        {hit.requestHeaders && Object.keys(hit.requestHeaders).length > 0 && (
          <div>
            <p className="text-gray-500 mb-1 uppercase tracking-wider">Request Headers</p>
            <div className="bg-black/40 rounded-lg p-3 font-mono space-y-0.5 max-h-40 overflow-y-auto">
              {Object.entries(hit.requestHeaders).map(([k, v]) => (
                <div key={k} className="flex gap-2">
                  <span className="text-amber-400 flex-shrink-0">{k}:</span>
                  <span className={`${k === 'authorization' || k === 'cookie' ? 'text-red-500' : 'text-gray-300'} break-all`}>{v}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Query Params */}
        {hit.query && Object.keys(hit.query).length > 0 && (
          <div>
            <p className="text-gray-500 mb-1 uppercase tracking-wider">Query Parameters</p>
            <div className="bg-black/40 rounded-lg p-3 font-mono space-y-0.5">
              {Object.entries(hit.query).map(([k, v]) => (
                <div key={k} className="flex gap-2"><span className="text-amber-400">{k}</span><span className="text-gray-300">= {String(v)}</span></div>
              ))}
            </div>
          </div>
        )}

        {/* Request Body */}
        {hit.body && (
          <div>
            <p className="text-gray-500 mb-1 uppercase tracking-wider">Request Body</p>
            <pre className="bg-black/40 rounded-lg p-3 overflow-x-auto font-mono text-gray-300 max-h-48 overflow-y-auto">{JSON.stringify(hit.body, null, 2)}</pre>
          </div>
        )}

        {/* Response */}
        <div>
          <div className="flex items-center gap-2 mb-1">
            <p className="text-gray-500 uppercase tracking-wider">Response</p>
            <span className={`px-1.5 py-0.5 rounded text-xs ${statusColor(hit.statusCode)} ${statusBg(hit.statusCode)}`}>{hit.statusCode}</span>
            <span className="text-gray-500">{hit.responseTimeMs}ms</span>
          </div>
          {hit.response ? (
            <pre className="bg-black/40 rounded-lg p-3 overflow-x-auto font-mono text-gray-300 max-h-64 overflow-y-auto">{JSON.stringify(hit.response, null, 2)}</pre>
          ) : (
            <p className="text-gray-600 italic">No response body captured</p>
          )}
        </div>

        {/* Error */}
        {hit.error && (
          <div className="rounded-lg border border-red-500/20 bg-red-500/5 p-3">
            <div className="flex items-center gap-2 mb-1">
              <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
              <p className="text-red-400 uppercase tracking-wider font-medium">Error</p>
            </div>
            <p className="text-red-300">{hit.error}</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function HealthPage() {
  const [panels, setPanels] = useState<PanelHealth[]>(PANELS);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'endpoints' | 'errors' | 'panels'>('endpoints');
  const [refreshKey, setRefreshKey] = useState(0);

  const [endpointStats, setEndpointStats] = useState<EndpointStat[]>([]);
  const [panelSummary, setPanelSummary] = useState<PanelSummary[]>([]);

  // Selected endpoint → shows hit list
  const [selectedEndpoint, setSelectedEndpoint] = useState<string | null>(null);
  const [hits, setHits] = useState<ApiHit[]>([]);
  const [hitsLoading, setHitsLoading] = useState(false);
  const [hitsMeta, setHitsMeta] = useState({ page: 1, perPage: 20, total: 0, totalPages: 0 });

  // Expanded hit → shows full network report
  const [expandedHitId, setExpandedHitId] = useState<number | null>(null);

  // Error log — expandable per-endpoint error requests with full request/param data
  const [expandedErrorEndpoint, setExpandedErrorEndpoint] = useState<string | null>(null);
  const [endpointErrorHits, setEndpointErrorHits] = useState<ApiHit[]>([]);
  const [endpointErrorHitsLoading, setEndpointErrorHitsLoading] = useState(false);
  const [endpointErrorExpandedHitId, setEndpointErrorExpandedHitId] = useState<number | null>(null);

  const [searchPath, setSearchPath] = useState('');
  const [filterPanel, setFilterPanel] = useState('all');
  const [filterMethod, setFilterMethod] = useState('all');
  const [errorOnly, setErrorOnly] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);

  // ---- Data Fetching ----

  useEffect(() => {
    (async () => {
      const results = await Promise.all(PANELS.map(async (p) => {
        const start = Date.now();
        try { const res = await fetch(`http://localhost:${p.port}/health`); return { ...p, status: res.ok ? 'ok' as const : 'error' as const, responseTime: Date.now() - start }; }
        catch { return { ...p, status: 'error' as const, responseTime: Date.now() - start }; }
      }));
      setPanels(results); setLoading(false);
    })();
  }, [refreshKey]);

  const fetchStats = useCallback(async () => {
    try {
      const token = localStorage.getItem('sa_token'); if (!token) return;
      const res = await fetch('http://localhost:3001/api/health/endpoints', { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) { const json = await res.json(); if (json.success) setEndpointStats(json.data || []); }
    } catch { /* silent */ }
  }, []);

  const fetchPanelSummary = useCallback(async () => {
    try {
      const token = localStorage.getItem('sa_token'); if (!token) return;
      const res = await fetch('http://localhost:3001/api/health/panels', { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) { const json = await res.json(); if (json.success) setPanelSummary(json.data || []); }
    } catch { /* silent */ }
  }, []);

  useEffect(() => { fetchStats(); fetchPanelSummary(); }, [fetchStats, fetchPanelSummary, refreshKey]);

  useEffect(() => {
    if (!autoRefresh) return;
    const i = setInterval(() => { fetchStats(); fetchPanelSummary(); }, 15000);
    return () => clearInterval(i);
  }, [autoRefresh, fetchStats, fetchPanelSummary]);

  const fetchHits = async (endpointKey: string, page = 1) => {
    setHitsLoading(true); setExpandedHitId(null);
    try {
      const token = localStorage.getItem('sa_token'); if (!token) return;
      const [panel, method, path] = endpointKey.split(':');
      const params = new URLSearchParams({ panel, method, path, page: String(page), perPage: '20' });
      if (errorOnly) params.set('hasError', 'true');
      const res = await fetch(`http://localhost:3001/api/health/hits?${params}`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) {
        const json = await res.json();
        if (json.success) { setHits(json.data || []); setHitsMeta(json.meta || { page: 1, perPage: 20, total: 0, totalPages: 0 }); }
      }
    } catch { /* silent */ } finally { setHitsLoading(false); }
  };

  const handleEndpointClick = (key: string) => {
    if (selectedEndpoint === key) { setSelectedEndpoint(null); setHits([]); setExpandedHitId(null); }
    else { setSelectedEndpoint(key); fetchHits(key); }
  };

  const handleClearMonitor = async () => {
    if (!confirm('Clear all API monitor data?')) return;
    try {
      const token = localStorage.getItem('sa_token');
      await fetch('http://localhost:3001/api/health/hits', { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
      setEndpointStats([]); setHits([]); setSelectedEndpoint(null); setExpandedHitId(null); fetchStats();
    } catch { /* silent */ }
  };

  const fetchEndpointErrorHits = async (endpointKey: string) => {
    setEndpointErrorHitsLoading(true);
    try {
      const token = localStorage.getItem('sa_token'); if (!token) return;
      const [panel, method, path] = endpointKey.split(':');
      const params = new URLSearchParams({ panel, method, path, hasError: 'true', page: '1', perPage: '50' });
      const res = await fetch(`http://localhost:3001/api/health/hits?${params}`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) {
        const json = await res.json();
        if (json.success) setEndpointErrorHits(json.data || []);
      }
    } catch { /* silent */ } finally { setEndpointErrorHitsLoading(false); }
  };

  // ---- Derived Data ----

  const okCount = panels.filter(p => p.status === 'ok').length;

  const mergedEndpoints = ALL_ENDPOINTS.map(reg => {
    const stat = endpointStats.find(s => s.panel === reg.panel && s.method === reg.method && s.path === reg.path);
    return { ...reg, stat };
  }).filter(e => {
    if (filterPanel !== 'all' && e.panel !== filterPanel) return false;
    if (filterMethod !== 'all' && e.method !== filterMethod) return false;
    if (searchPath && !e.path.toLowerCase().includes(searchPath.toLowerCase()) && !e.description.toLowerCase().includes(searchPath.toLowerCase())) return false;
    return true;
  });

  const groupedEndpoints: Record<string, typeof mergedEndpoints> = {};
  for (const ep of mergedEndpoints) {
    if (!groupedEndpoints[ep.panel]) groupedEndpoints[ep.panel] = [];
    groupedEndpoints[ep.panel].push(ep);
  }

  const selectedStat = selectedEndpoint ? endpointStats.find(s => `${s.panel}:${s.method}:${s.path}` === selectedEndpoint) : null;

  const totalHits = endpointStats.reduce((s, e) => s + e.count, 0);
  const totalErrors = endpointStats.reduce((s, e) => s + e.errorCount, 0);

  // ---- Render ----

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">System Health</h1>
          <p className="text-gray-400 text-sm mt-1">
            {okCount}/{panels.length} healthy · {endpointStats.length} endpoints monitored · {totalHits} hits
            {totalErrors > 0 && <span className="text-red-400 ml-2">· {totalErrors} errors</span>}
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setAutoRefresh(!autoRefresh)} className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs border transition-colors ${autoRefresh ? 'bg-green-500/10 text-green-400 border-green-500/30' : 'bg-gray-500/10 text-gray-400 border-gray-500/30'}`}>
            <RefreshCw className={`w-3.5 h-3.5 ${autoRefresh ? 'animate-spin' : ''}`} />Auto
          </button>
          <button onClick={() => { setRefreshKey(k => k + 1); fetchStats(); fetchPanelSummary(); }} className="px-3 py-2 rounded-lg text-xs border border-glass-border text-gray-400 hover:text-white"><RefreshCw className="w-3.5 h-3.5" /></button>
          <button onClick={handleClearMonitor} className="px-3 py-2 rounded-lg text-xs border border-red-500/20 text-red-400 hover:bg-red-500/10"><Trash2 className="w-3.5 h-3.5" /></button>
        </div>
      </div>

      {/* Health cards */}
      {loading ? <div className="text-gray-400 text-center py-8">Checking services...</div> : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {panels.map(p => (
            <div key={p.name} className={`glass-light rounded-xl p-5 border ${p.status === 'ok' ? 'border-green-500/30' : 'border-red-500/30'}`}>
              <div className="flex items-center justify-between mb-3">
                <Server className={`w-5 h-5 ${p.status === 'ok' ? 'text-green-400' : 'text-red-400'}`} />
                <span className={`w-2.5 h-2.5 rounded-full ${p.status === 'ok' ? 'bg-green-400' : 'bg-red-400'}`} />
              </div>
              <h3 className="text-white font-semibold text-sm">{p.name}</h3>
              <p className={`text-xs mt-1 ${p.status === 'ok' ? 'text-green-400' : 'text-red-400'}`}>Port {p.port} · {p.responseTime}ms</p>
            </div>
          ))}
        </div>
      )}

      {/* Panel summary bar */}
      {panelSummary.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {panelSummary.map(ps => (
            <div key={ps.panel} className="glass-light rounded-lg px-4 py-3 border border-glass-border">
              <p className="text-xs text-gray-400 capitalize">{ps.panel}</p>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-lg font-bold text-white">{ps.totalHits}</span>
                <span className="text-xs text-gray-500">hits</span>
                <span className={`text-xs ml-auto ${ps.errorRate > 10 ? 'text-red-400' : ps.errorRate > 5 ? 'text-amber-400' : 'text-green-400'}`}>{ps.errorRate}% err</span>
              </div>
              <div className="flex gap-3 mt-1 text-xs text-gray-500"><span>{ps.avgResponseTime}ms avg</span><span>{ps.uniqueEndpoints} ep</span></div>
            </div>
          ))}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 border-b border-glass-border pb-2">
        {(['endpoints', 'errors', 'panels'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)} className={`px-4 py-2 text-sm rounded-lg capitalize ${tab === t ? 'bg-blue-600/20 text-blue-400' : 'text-gray-400 hover:text-white'}`}>
            {t === 'endpoints' ? 'API Endpoints' : t === 'errors' ? `Error Log${totalErrors > 0 ? ` (${totalErrors})` : ''}` : 'Panel Details'}
          </button>
        ))}
      </div>

      {/* ---- ENDPOINTS TAB ---- */}
      {tab === 'endpoints' && (
        <div className="space-y-4">
          {/* Filters */}
          <div className="flex flex-wrap gap-3 items-center">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input value={searchPath} onChange={e => setSearchPath(e.target.value)} placeholder="Search endpoints..." className="w-full bg-[#0F1420] border border-glass-border rounded-lg pl-10 pr-4 py-2 text-white text-sm placeholder-gray-500 focus:outline-none focus:border-blue-500/50" />
            </div>
            <select value={filterPanel} onChange={e => setFilterPanel(e.target.value)} className="bg-[#0F1420] border border-glass-border rounded-lg px-3 py-2 text-white text-sm [&>option]:bg-[#0F1420] [&>option]:text-white">
              <option value="all">All Panels</option>
              <option value="super-admin">Super Admin</option><option value="admin">Admin</option>
              <option value="staff">Staff</option><option value="customer">Customer</option>
            </select>
            <select value={filterMethod} onChange={e => setFilterMethod(e.target.value)} className="bg-[#0F1420] border border-glass-border rounded-lg px-3 py-2 text-white text-sm [&>option]:bg-[#0F1420] [&>option]:text-white">
              <option value="all">All Methods</option>
              <option value="GET">GET</option><option value="POST">POST</option>
              <option value="PUT">PUT</option><option value="PATCH">PATCH</option><option value="DELETE">DELETE</option>
            </select>
          </div>

          {/* Endpoint groups */}
          {Object.entries(groupedEndpoints).map(([panel, endpoints]) => (
            <div key={panel} className="glass-light rounded-xl border border-glass-border overflow-hidden">
              <div className="px-5 py-3 border-b border-glass-border flex items-center gap-2 bg-white/[0.02]">
                <span className={`px-2 py-0.5 rounded text-xs font-medium capitalize ${PANEL_COLORS[panel] || 'text-gray-400'}`}>{panel}</span>
                <span className="text-xs text-gray-500">Port {PANEL_PORTS[panel]} · {endpoints.length} endpoints</span>
              </div>
              <div className="divide-y divide-glass-border max-h-[600px] overflow-y-auto">
                {endpoints.map(ep => {
                  const key = `${ep.panel}:${ep.method}:${ep.path}`;
                  const isSelected = selectedEndpoint === key;
                  const hasHits = ep.stat && ep.stat.count > 0;
                  const hasErrors = ep.stat && ep.stat.errorCount > 0;
                  return (
                    <div key={key}>
                      <div onClick={() => handleEndpointClick(key)}
                        className={`flex items-center gap-3 px-5 py-2.5 cursor-pointer transition-colors hover:bg-white/5 ${isSelected ? 'bg-blue-500/10 border-l-2 border-l-blue-500' : ''}`}>
                        <span className={`w-14 text-center text-xs font-mono px-1.5 py-0.5 rounded ${METHOD_COLORS[ep.method] || ''}`}>{ep.method}</span>
                        <span className="text-sm text-gray-300 font-mono flex-1 truncate">{ep.path}</span>
                        <span className="text-xs text-gray-500 hidden sm:block w-28 truncate">{ep.description}</span>
                        {hasHits ? (
                          <div className="flex items-center gap-2 text-xs flex-shrink-0">
                            <span className="text-white font-medium">{ep.stat!.count}</span>
                            <span className="text-gray-500">{ep.stat!.avgResponseTime}ms</span>
                            {hasErrors && <span className="text-red-400 flex items-center gap-0.5"><AlertTriangle className="w-3 h-3" />{ep.stat!.errorCount}</span>}
                            <span className={`w-2 h-2 rounded-full ${hasErrors ? 'bg-red-400' : 'bg-green-400'}`} />
                          </div>
                        ) : <span className="text-xs text-gray-600 flex-shrink-0">no hits</span>}
                      </div>

                      {/* ---- HIT LIST FOR SELECTED ENDPOINT ---- */}
                      {isSelected && (
                        <div className="border-t border-glass-border bg-deep/30">
                          {/* Stats row */}
                          {selectedStat && (
                            <div className="grid grid-cols-2 md:grid-cols-5 gap-3 p-4 bg-white/[0.02] border-b border-glass-border">
                              <div className="text-center"><p className="text-xl font-bold text-white">{selectedStat.count}</p><p className="text-xs text-gray-400">Total Hits</p></div>
                              <div className="text-center"><p className="text-xl font-bold text-green-400">{selectedStat.avgResponseTime}ms</p><p className="text-xs text-gray-400">Avg Response</p></div>
                              <div className="text-center"><p className="text-xl font-bold text-red-400">{selectedStat.errorCount}</p><p className="text-xs text-gray-400">Errors</p></div>
                              <div className="text-center"><p className="text-base font-bold text-white">{selectedStat.lastHit ? new Date(selectedStat.lastHit).toLocaleTimeString() : '—'}</p><p className="text-xs text-gray-400">Last Hit</p></div>
                              <div className="flex items-center justify-center gap-1 flex-wrap">
                                {Object.entries(selectedStat.statusCodes).map(([code, count]) => (
                                  <span key={code} className={`px-1.5 py-0.5 rounded text-xs ${Number(code) >= 400 ? 'bg-red-500/10 text-red-400' : Number(code) >= 300 ? 'bg-amber-500/10 text-amber-400' : 'bg-green-500/10 text-green-400'}`}>{code}:{count}</span>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Hits table */}
                          <div className="p-3">
                            <div className="flex items-center justify-between mb-2">
                              <h4 className="text-sm font-medium text-white">Requests</h4>
                              <label className="flex items-center gap-1.5 text-xs text-gray-400">
                                <input type="checkbox" checked={errorOnly} onChange={e => { setErrorOnly(e.target.checked); fetchHits(selectedEndpoint!, 1); }} className="rounded" />Errors only
                              </label>
                            </div>

                            {hitsLoading ? <div className="text-gray-500 text-sm text-center py-8">Loading...</div> : hits.length === 0 ? (
                              <p className="text-gray-600 text-sm text-center py-8">No requests recorded yet for this endpoint.</p>
                            ) : (
                              <div className="space-y-1">
                                {hits.map(hit => {
                                  const isExpanded = expandedHitId === hit.id;
                                  return (
                                    <div key={hit.id}>
                                      {/* Hit row — click to expand */}
                                      <div
                                        onClick={() => setExpandedHitId(isExpanded ? null : hit.id)}
                                        className={`flex items-center gap-2 px-3 py-2 rounded text-xs cursor-pointer transition-colors ${isExpanded ? 'bg-blue-500/10 border border-blue-500/20' : hit.statusCode >= 400 ? 'bg-red-500/5 border border-red-500/10 hover:bg-red-500/10' : 'bg-white/5 hover:bg-white/10'}`}
                                      >
                                        <span className="text-gray-500 w-20 flex-shrink-0">{new Date(hit.timestamp).toLocaleTimeString()}.{String(new Date(hit.timestamp).getMilliseconds()).padStart(3, '0')}</span>
                                        <span className={`w-10 text-center font-mono px-1 rounded ${METHOD_COLORS[hit.method] || ''}`}>{hit.method}</span>
                                        <span className={`w-10 text-center font-bold ${statusColor(hit.statusCode)}`}>{hit.statusCode}</span>
                                        <span className="text-gray-400 w-14 text-right">{hit.responseTimeMs}ms</span>
                                        {hit.error ? (
                                          <span className="text-red-400 truncate flex-1" title={hit.error}>{hit.error.slice(0, 80)}</span>
                                        ) : (
                                          <span className="text-gray-500 flex-1 truncate">{hit.response?._truncated ? `Response: ${hit.response.preview.slice(0, 60)}...` : hit.response?.success !== undefined ? `${hit.response.success ? '✓ success' : '✗ failed'}` : '—'}</span>
                                        )}
                                        <span className="text-gray-600 flex-shrink-0 w-24 text-right truncate">{hit.ip}</span>
                                        {isExpanded ? <ChevronUp className="w-3.5 h-3.5 text-blue-400 flex-shrink-0" /> : <ChevronDown className="w-3.5 h-3.5 text-gray-500 flex-shrink-0" />}
                                      </div>

                                      {/* ---- EXPANDED NETWORK REPORT ---- */}
                                      {isExpanded && (
                                        <div className="mx-3 mb-2 rounded-lg border border-blue-500/20 bg-deep overflow-hidden">
                                          {/* Header bar */}
                                          <div className="flex items-center justify-between px-4 py-2.5 bg-blue-500/5 border-b border-blue-500/10">
                                            <div className="flex items-center gap-2 text-xs">
                                              <span className={`px-1.5 py-0.5 rounded font-mono ${METHOD_COLORS[hit.method] || ''}`}>{hit.method}</span>
                                              <span className={`font-mono font-bold ${statusColor(hit.statusCode)}`}>{hit.statusCode}</span>
                                              <span className="text-gray-400">{hit.responseTimeMs}ms</span>
                                              <span className="text-gray-600">·</span>
                                              <span className="text-gray-500">{hit.ip}</span>
                                              <span className="text-gray-600">·</span>
                                              <span className="text-gray-500">{new Date(hit.timestamp).toLocaleString()}</span>
                                            </div>
                                            <button onClick={() => copyToClipboard(generateCurl(hit))} className="flex items-center gap-1 px-2 py-1 rounded text-xs bg-gray-700 hover:bg-gray-600 text-gray-300 transition-colors">
                                              <Copy className="w-3 h-3" />Copy cURL
                                            </button>
                                          </div>

                                          <div className="p-4 space-y-3 text-xs">
                                            {/* URL */}
                                            <div>
                                              <p className="text-gray-500 mb-1 uppercase tracking-wider">Request URL</p>
                                              <p className="text-blue-400 font-mono break-all">{hit.fullUrl}</p>
                                            </div>

                                            {/* cURL */}
                                            <div>
                                              <div className="flex items-center justify-between mb-1">
                                                <p className="text-gray-500 uppercase tracking-wider">cURL</p>
                                                <button onClick={() => copyToClipboard(generateCurl(hit))} className="flex items-center gap-1 text-gray-400 hover:text-white">
                                                  <Copy className="w-3 h-3" />Copy
                                                </button>
                                              </div>
                                              <pre className="bg-black/40 rounded-lg p-3 overflow-x-auto font-mono text-gray-300 whitespace-pre-wrap">{generateCurl(hit)}</pre>
                                            </div>

                                            {/* Request Headers */}
                                            {hit.requestHeaders && Object.keys(hit.requestHeaders).length > 0 && (
                                              <div>
                                                <p className="text-gray-500 mb-1 uppercase tracking-wider">Request Headers</p>
                                                <div className="bg-black/40 rounded-lg p-3 font-mono space-y-0.5 max-h-40 overflow-y-auto">
                                                  {Object.entries(hit.requestHeaders).map(([k, v]) => (
                                                    <div key={k} className="flex gap-2">
                                                      <span className="text-amber-400 flex-shrink-0">{k}:</span>
                                                      <span className={`${k === 'authorization' || k === 'cookie' ? 'text-red-500' : 'text-gray-300'} break-all`}>{v}</span>
                                                    </div>
                                                  ))}
                                                </div>
                                              </div>
                                            )}

                                            {/* Query Params */}
                                            {hit.query && Object.keys(hit.query).length > 0 && (
                                              <div>
                                                <p className="text-gray-500 mb-1 uppercase tracking-wider">Query Parameters</p>
                                                <div className="bg-black/40 rounded-lg p-3 font-mono space-y-0.5">
                                                  {Object.entries(hit.query).map(([k, v]) => (
                                                    <div key={k} className="flex gap-2"><span className="text-amber-400">{k}</span><span className="text-gray-300">= {String(v)}</span></div>
                                                  ))}
                                                </div>
                                              </div>
                                            )}

                                            {/* Request Body */}
                                            {hit.body && (
                                              <div>
                                                <p className="text-gray-500 mb-1 uppercase tracking-wider">Request Body</p>
                                                <pre className="bg-black/40 rounded-lg p-3 overflow-x-auto font-mono text-gray-300 max-h-48 overflow-y-auto">{JSON.stringify(hit.body, null, 2)}</pre>
                                              </div>
                                            )}

                                            {/* Response */}
                                            <div>
                                              <div className="flex items-center gap-2 mb-1">
                                                <p className="text-gray-500 uppercase tracking-wider">Response</p>
                                                <span className={`px-1.5 py-0.5 rounded text-xs ${statusColor(hit.statusCode)} ${statusBg(hit.statusCode)}`}>{hit.statusCode}</span>
                                                <span className="text-gray-500">{hit.responseTimeMs}ms</span>
                                              </div>
                                              {hit.response ? (
                                                <pre className="bg-black/40 rounded-lg p-3 overflow-x-auto font-mono text-gray-300 max-h-64 overflow-y-auto">{JSON.stringify(hit.response, null, 2)}</pre>
                                              ) : (
                                                <p className="text-gray-600 italic">No response body captured</p>
                                              )}
                                            </div>

                                            {/* Error */}
                                            {hit.error && (
                                              <div className="rounded-lg border border-red-500/20 bg-red-500/5 p-3">
                                                <div className="flex items-center gap-2 mb-1">
                                                  <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
                                                  <p className="text-red-400 uppercase tracking-wider font-medium">Error</p>
                                                </div>
                                                <p className="text-red-300">{hit.error}</p>
                                              </div>
                                            )}
                                          </div>
                                        </div>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            )}

                            {/* Pagination */}
                            {hitsMeta.totalPages > 1 && (
                              <div className="flex items-center justify-between mt-4 pt-3 border-t border-glass-border">
                                <span className="text-xs text-gray-400">Page {hitsMeta.page} of {hitsMeta.totalPages} ({hitsMeta.total} total)</span>
                                <div className="flex gap-1">
                                  <button onClick={() => fetchHits(selectedEndpoint!, hitsMeta.page - 1)} disabled={hitsMeta.page <= 1} className="p-1.5 rounded border border-glass-border text-gray-400 hover:text-white disabled:opacity-30"><ChevronLeft className="w-3.5 h-3.5" /></button>
                                  <button onClick={() => fetchHits(selectedEndpoint!, hitsMeta.page + 1)} disabled={hitsMeta.page >= hitsMeta.totalPages} className="p-1.5 rounded border border-glass-border text-gray-400 hover:text-white disabled:opacity-30"><ChevronRight className="w-3.5 h-3.5" /></button>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ---- ERRORS TAB ---- */}
      {tab === 'errors' && (
        <div className="glass-light rounded-xl p-5 border border-glass-border">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white font-semibold">Error Log</h3>
            <span className="text-xs text-gray-400">{totalErrors} total errors</span>
          </div>
          {endpointStats.filter(e => e.errorCount > 0).length === 0 ? (
            <div className="text-center py-16">
              <AlertTriangle className="w-12 h-12 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-500">No errors recorded</p>
              <p className="text-gray-600 text-xs mt-1">API calls returning 4xx/5xx will appear here</p>
            </div>
          ) : (
            <div className="space-y-2">
              {endpointStats.filter(e => e.errorCount > 0).sort((a, b) => b.errorCount - a.errorCount).map(e => {
                const key = `${e.panel}:${e.method}:${e.path}`;
                const isExpanded = expandedErrorEndpoint === key;
                return (
                  <div key={key}>
                    <div
                      onClick={() => {
                        if (isExpanded) { setExpandedErrorEndpoint(null); setEndpointErrorExpandedHitId(null); }
                        else { setExpandedErrorEndpoint(key); setEndpointErrorExpandedHitId(null); fetchEndpointErrorHits(key); }
                      }}
                      className="flex items-center gap-3 px-4 py-3 rounded-lg bg-red-500/5 border border-red-500/10 cursor-pointer hover:bg-red-500/10 transition-colors">
                      <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0" />
                      <span className={`px-1.5 py-0.5 rounded text-xs capitalize ${PANEL_COLORS[e.panel] || ''}`}>{e.panel}</span>
                      <span className={`text-xs font-mono px-1.5 py-0.5 rounded ${METHOD_COLORS[e.method] || ''}`}>{e.method}</span>
                      <span className="text-sm text-gray-300 font-mono flex-1 truncate">{e.path}</span>
                      <span className="text-red-400 font-bold text-sm">{e.errorCount} errors</span>
                      <span className="text-gray-500 text-xs">{Math.round((e.errorCount / e.count) * 100)}% rate</span>
                      {isExpanded ? <ChevronUp className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" /> : <ChevronDown className="w-3.5 h-3.5 text-gray-500 flex-shrink-0" />}
                    </div>
                    {isExpanded && (
                      <div className="ml-4 mt-1 mb-2 rounded-lg border border-red-500/10 bg-black/20 p-2">
                        {endpointErrorHitsLoading ? (
                          <div className="text-gray-500 text-sm text-center py-6">Loading hits...</div>
                        ) : endpointErrorHits.length === 0 ? (
                          <div className="text-gray-500 text-sm text-center py-6">No error hits recorded for this endpoint</div>
                        ) : (
                          <div className="space-y-1">
                            {endpointErrorHits.map(hit => {
                              const hitExpanded = endpointErrorExpandedHitId === hit.id;
                              return (
                                <div key={hit.id}>
                                  <div
                                    onClick={() => setEndpointErrorExpandedHitId(hitExpanded ? null : hit.id)}
                                    className={`flex items-center gap-2 px-3 py-2 rounded text-xs cursor-pointer transition-colors ${hitExpanded ? 'bg-blue-500/10 border border-blue-500/20' : 'bg-white/5 border border-transparent hover:bg-white/10'}`}
                                  >
                                    <span className="text-gray-500 w-20 flex-shrink-0">{new Date(hit.timestamp).toLocaleTimeString()}</span>
                                    <span className={`w-12 text-center font-mono px-1 rounded ${METHOD_COLORS[hit.method] || ''}`}>{hit.method}</span>
                                    <span className={`w-10 text-center font-bold ${statusColor(hit.statusCode)}`}>{hit.statusCode}</span>
                                    <span className="text-gray-400 w-14 text-right">{hit.responseTimeMs}ms</span>
                                    {hit.error ? (
                                      <span className="text-red-400 truncate flex-1" title={hit.error}>{hit.error.slice(0, 80)}</span>
                                    ) : (
                                      <span className="text-gray-500 flex-1 truncate">—</span>
                                    )}
                                    <span className="text-gray-600 flex-shrink-0 w-24 text-right truncate">{hit.ip}</span>
                                    {hitExpanded ? <ChevronUp className="w-3.5 h-3.5 text-blue-400 flex-shrink-0" /> : <ChevronDown className="w-3.5 h-3.5 text-gray-500 flex-shrink-0" />}
                                  </div>
                                  {hitExpanded && <HitDetail hit={hit} />}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ---- PANELS TAB ---- */}
      {tab === 'panels' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {panelSummary.map(ps => (
            <div key={ps.panel} className="glass-light rounded-xl p-5 border border-glass-border">
              <div className="flex items-center gap-2 mb-4">
                <Server className={`w-5 h-5 ${ps.errorRate > 10 ? 'text-red-400' : ps.errorRate > 5 ? 'text-amber-400' : 'text-green-400'}`} />
                <h3 className="text-white font-semibold capitalize">{ps.panel}</h3>
                <span className="text-xs text-gray-500 ml-auto">:{PANEL_PORTS[ps.panel]}</span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-3 rounded-lg bg-white/5"><p className="text-xl font-bold text-white">{ps.totalHits}</p><p className="text-xs text-gray-400">Total Hits</p></div>
                <div className="text-center p-3 rounded-lg bg-white/5"><p className="text-xl font-bold text-white">{ps.avgResponseTime}ms</p><p className="text-xs text-gray-400">Avg Response</p></div>
                <div className="text-center p-3 rounded-lg bg-white/5"><p className={`text-xl font-bold ${ps.errorRate > 10 ? 'text-red-400' : ps.errorRate > 5 ? 'text-amber-400' : 'text-green-400'}`}>{ps.errorRate}%</p><p className="text-xs text-gray-400">Error Rate</p></div>
                <div className="text-center p-3 rounded-lg bg-white/5"><p className="text-xl font-bold text-white">{ps.uniqueEndpoints}</p><p className="text-xs text-gray-400">Endpoints</p></div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
