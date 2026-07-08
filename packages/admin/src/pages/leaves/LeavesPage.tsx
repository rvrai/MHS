import { useEffect, useState, useCallback } from 'react';
import DashboardShell from '../../components/layout/DashboardShell';
import apiClient from '../../api/client';
import { Search, Plus, ChevronLeft, ChevronRight, X, CalendarClock, Clock, CheckCircle, XCircle, UserCheck, AlertTriangle } from 'lucide-react';

interface ApprovalStep {
  level: number;
  approverName: string;
  approverRole: string;
  status: 'pending' | 'approved' | 'rejected';
  comment?: string;
  actionDate?: string;
}

interface LeaveBalance {
  sick: { total: number; used: number; remaining: number };
  casual: { total: number; used: number; remaining: number };
  earned: { total: number; used: number; remaining: number };
}

interface Leave {
  _id: string;
  employeeId: { _id: string; firstName: string; lastName: string } | string;
  employeeName?: string;
  leaveType: string;
  startDate: string;
  endDate: string;
  totalDays: number;
  status: 'pending' | 'manager_approved' | 'hr_approved' | 'approved' | 'rejected';
  reason: string;
  approvedBy?: { firstName: string; lastName: string } | string;
  approvedAt?: string;
  rejectionReason?: string;
  createdAt: string;
  approvalChain?: ApprovalStep[];
  balance?: LeaveBalance;
}

const LEAVE_TYPES = ['sick', 'casual', 'earned', 'maternity', 'paternity', 'unpaid'];

export default function LeavesPage() {
  const [leaves, setLeaves] = useState<Leave[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ leaveType: 'sick', startDate: '', endDate: '', reason: '' });
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [stats, setStats] = useState({ pending: 0, approved: 0, rejected: 0, total: 0 });
  const [expandedLeave, setExpandedLeave] = useState<string | null>(null);
  const [leaveBalances, setLeaveBalances] = useState<Record<string, LeaveBalance>>({});
  const [conflictWarning, setConflictWarning] = useState<string | null>(null);

  const perPage = 20;

  const getEmployeeName = (emp: any) => {
    if (!emp) return '—';
    if (typeof emp === 'string') return emp;
    return `${emp.firstName || ''} ${emp.lastName || ''}`.trim() || '—';
  };

  const getApproverName = (app: any) => {
    if (!app) return '—';
    if (typeof app === 'string') return app;
    return `${app.firstName || ''} ${app.lastName || ''}`.trim() || '—';
  };

  const fetchLeaves = useCallback(async () => {
    try {
      setLoading(true);
      const params: any = { page, limit: perPage };
      if (search) params.search = search;
      if (statusFilter !== 'all') params.status = statusFilter;
      const res = await apiClient.get('/hr/leaves', { params });
      if (res.data.success) {
        const data = res.data.data || [];
        setLeaves(data);
        setTotal(res.data.meta?.total || data.length);
        // Compute stats client-side
        setStats({
          total: data.length,
          pending: data.filter((l: Leave) => l.status === 'pending').length,
          approved: data.filter((l: Leave) => l.status === 'approved').length,
          rejected: data.filter((l: Leave) => l.status === 'rejected').length,
        });
      }
    } catch (err: any) {
      setError('Failed to load leaves');
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter]);

  useEffect(() => { fetchLeaves(); }, [fetchLeaves]);

  const handleApply = async () => {
    setFormError(null);
    setFormSubmitting(true);
    try {
      await apiClient.post('/hr/leaves', {
        leaveType: form.leaveType,
        startDate: form.startDate,
        endDate: form.endDate,
        reason: form.reason,
      });
      setShowModal(false);
      setForm({ leaveType: 'sick', startDate: '', endDate: '', reason: '' });
      fetchLeaves();
    } catch (err: any) {
      setFormError(err.response?.data?.error?.message || 'Failed to apply leave');
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleApprove = async (leaveId: string) => {
    try {
      const { data } = await apiClient.put(`/hr/leaves/${leaveId}/approve`);
      if (data.success) fetchLeaves();
      else alert(data.message || 'Approval failed');
    } catch { alert('Failed to approve leave'); }
  };

  const handleReject = async (leaveId: string) => {
    const reason = prompt('Rejection reason (optional):');
    if (reason === null) return;
    try {
      const { data } = await apiClient.put(`/hr/leaves/${leaveId}/reject`, { reason: reason || undefined });
      if (data.success) fetchLeaves();
      else alert(data.message || 'Rejection failed');
    } catch { alert('Failed to reject leave'); }
  };

  const toggleExpand = async (leaveId: string, employeeId: string) => {
    if (expandedLeave === leaveId) { setExpandedLeave(null); return; }
    setExpandedLeave(leaveId);
    if (!leaveBalances[employeeId]) {
      try {
        const res = await apiClient.get(`/hr/leaves/balances/${employeeId}`);
        if (res.data.success) setLeaveBalances(prev => ({ ...prev, [employeeId]: res.data.data }));
      } catch { /* silent */ }
    }
  };

  const statusBadge = (status: string) => {
    const colors: Record<string, string> = {
      pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
      manager_approved: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
      hr_approved: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
      approved: 'bg-green-500/20 text-green-400 border-green-500/30',
      rejected: 'bg-red-500/20 text-red-400 border-red-500/30',
    };
    const labels: Record<string, string> = {
      pending: 'Pending',
      manager_approved: 'Manager OK',
      hr_approved: 'HR OK',
      approved: 'Approved',
      rejected: 'Rejected',
    };
    return <span className={`px-2 py-0.5 text-xs rounded-full border ${colors[status] || colors.pending}`}>{labels[status] || status}</span>;
  };

  const checkConflict = () => {
    const conflict = leaves.filter(l => l.status !== 'rejected' && l.leaveType === form.leaveType &&
      new Date(form.startDate) <= new Date(l.endDate) && new Date(form.endDate) >= new Date(l.startDate));
    if (conflict.length >= 3) {
      setConflictWarning(`${conflict.length} other employee(s) already have ${form.leaveType} leave during this period.`);
    } else {
      setConflictWarning(null);
    }
  };

  const tabs = ['all', 'pending', 'approved', 'rejected'];
  const totalPages = Math.ceil(total / perPage);

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Leave Management</h1>
            <p className="text-gray-400 text-sm mt-1">{total} total · {stats.pending} pending · {stats.approved} approved · {stats.rejected} rejected</p>
          </div>
          <button onClick={() => setShowModal(true)} className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-500 transition-colors">
            <Plus className="w-4 h-4" /> Apply Leave
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[{ label: 'Total', value: stats.total, icon: CalendarClock, color: 'text-blue-400' },
            { label: 'Pending', value: stats.pending, icon: Clock, color: 'text-yellow-400' },
            { label: 'Approved', value: stats.approved, icon: CheckCircle, color: 'text-green-400' },
            { label: 'Rejected', value: stats.rejected, icon: XCircle, color: 'text-red-400' },
          ].map(s => (
            <div key={s.label} className="glass-light rounded-xl p-4 border border-glass-border">
              <div className="flex items-center gap-3">
                <s.icon className={`w-5 h-5 ${s.color}`} />
                <div>
                  <div className="text-gray-400 text-xs">{s.label}</div>
                  <div className="text-white text-xl font-bold">{s.value}</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Search + Tabs */}
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search by employee name..." className="w-full bg-deep border border-glass-border rounded-lg pl-10 pr-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500/50" />
          </div>
          <div className="flex gap-2">
            {tabs.map(t => (
              <button key={t} onClick={() => { setStatusFilter(t); setPage(1); }}
                className={`px-4 py-2 text-sm rounded-lg capitalize transition-colors ${statusFilter === t ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30' : 'text-gray-400 border border-glass-border hover:text-white'}`}>
                {t}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="text-gray-400 text-center py-12">Loading leaves...</div>
        ) : error ? (
          <div className="text-red-400 text-center py-12">{error}</div>
        ) : leaves.length === 0 ? (
          <div className="text-gray-400 text-center py-12">No leave records found</div>
        ) : (
          <>
            <div className="glass-light rounded-xl overflow-hidden border border-glass-border">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-glass-border text-left">
                    <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Employee</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Type</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">From</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">To</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Days</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Status</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Approver</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-glass-border">
                  {leaves.map(l => (
                    <tr key={l._id} className="hover:bg-white/5 transition-colors cursor-pointer" onClick={() => toggleExpand(l._id, typeof l.employeeId === 'string' ? l.employeeId : l.employeeId?._id)}>
                      <td className="px-4 py-3 text-sm text-white">{getEmployeeName(l.employeeId)}</td>
                      <td className="px-4 py-3 text-sm text-gray-300 capitalize">{l.leaveType}</td>
                      <td className="px-4 py-3 text-sm text-gray-300">{new Date(l.startDate).toLocaleDateString()}</td>
                      <td className="px-4 py-3 text-sm text-gray-300">{new Date(l.endDate).toLocaleDateString()}</td>
                      <td className="px-4 py-3 text-sm text-gray-300">{l.totalDays}</td>
                      <td className="px-4 py-3">{statusBadge(l.status)}</td>
                      <td className="px-4 py-3 text-sm text-gray-300">{getApproverName(l.approvedBy)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-400">Page {page} of {totalPages || 1}</span>
              <div className="flex gap-2">
                <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="p-2 rounded-lg border border-glass-border text-gray-400 hover:text-white disabled:opacity-30">
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page >= totalPages} className="p-2 rounded-lg border border-glass-border text-gray-400 hover:text-white disabled:opacity-30">
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </>
        )}

        {showModal && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
            <div className="bg-deep border border-glass-border rounded-2xl w-full max-w-md">
              <div className="flex items-center justify-between p-5 border-b border-glass-border">
                <h2 className="text-lg font-semibold text-white">Apply for Leave</h2>
                <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-white"><X className="w-5 h-5" /></button>
              </div>
              <form onSubmit={(e) => { e.preventDefault(); handleApply(); }} className="p-5 space-y-4">
                {formError && <div className="text-red-400 text-sm bg-red-500/10 p-3 rounded-lg">{formError}</div>}
                <div><label className="block text-xs text-gray-400 mb-1">Leave Type *</label>
                  <select value={form.leaveType} onChange={e => setForm({...form, leaveType: e.target.value})} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50">
                    {LEAVE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="block text-xs text-gray-400 mb-1">Start Date *</label>
                    <input type="date" value={form.startDate} onChange={e => setForm({...form, startDate: e.target.value})} required className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" />
                  </div>
                  <div><label className="block text-xs text-gray-400 mb-1">End Date *</label>
                    <input type="date" value={form.endDate} onChange={e => { setForm({...form, endDate: e.target.value}); checkConflict(); }} required className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" />
                  </div>
                </div>
                {conflictWarning && (
                  <div className="flex items-center gap-2 bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-3">
                    <AlertTriangle className="w-4 h-4 text-yellow-400 flex-shrink-0" />
                    <p className="text-yellow-400 text-xs">{conflictWarning}</p>
                  </div>
                )}
                <div><label className="block text-xs text-gray-400 mb-1">Reason</label>
                  <textarea value={form.reason} onChange={e => setForm({...form, reason: e.target.value})} rows={3} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50 resize-none" />
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setShowModal(false)} className="flex-1 px-4 py-2.5 border border-glass-border rounded-lg text-gray-300 hover:text-white text-sm">Cancel</button>
                  <button type="submit" disabled={formSubmitting} className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-500 text-sm disabled:opacity-50">
                    {formSubmitting ? 'Applying...' : 'Submit Application'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}