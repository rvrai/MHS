import { useEffect, useState, useCallback } from 'react';
import DashboardShell from '../../components/layout/DashboardShell';
import apiClient from '../../api/client';
import { Search, Plus, ChevronLeft, ChevronRight, X, Users2, UserCheck, Clock } from 'lucide-react';

interface Employee {
  _id: string;
  firstName: string;
  lastName: string;
  department: string;
  position: string;
  emailHash?: string;
  phoneHash?: string;
  salary: number;
  joiningDate: string;
  isActive: boolean;
}

export default function HrPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ firstName: '', lastName: '', department: '', position: '', salary: '', joiningDate: '' });
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const perPage = 20;

  const fetchEmployees = useCallback(async () => {
    try {
      setLoading(true);
      const params: any = { page, limit: perPage };
      if (search) params.search = search;
      const res = await apiClient.get('/hr/employees', { params });
      if (res.data.success) { setEmployees(res.data.data || []); setTotal(res.data.meta?.total || 0); }
    } catch { setError('Failed to load employees'); }
    finally { setLoading(false); }
  }, [page, search]);
  useEffect(() => { fetchEmployees(); }, [fetchEmployees]);

  const handleAdd = async () => {
    setFormError(null); setFormSubmitting(true);
    try {
      await apiClient.post('/hr/employees', { ...form, salary: parseFloat(form.salary) || 0 });
      setShowModal(false); setForm({ firstName: '', lastName: '', department: '', position: '', salary: '', joiningDate: '' });
      fetchEmployees();
    } catch (err: any) { setFormError(err.response?.data?.error?.message || 'Failed to add employee'); }
    finally { setFormSubmitting(false); }
  };

  const stats = { total: employees.length, active: employees.filter(e => e.isActive).length, inactive: employees.filter(e => !e.isActive).length };
  const totalPages = Math.ceil(total / perPage);

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div><h1 className="text-2xl font-bold text-white">HR Management</h1><p className="text-gray-400 text-sm mt-1">{total} employees</p></div>
          <button onClick={() => setShowModal(true)} className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-500 transition-colors"><Plus className="w-4 h-4" /> Add Employee</button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[{ label: 'Total', value: stats.total, icon: Users2, color: 'text-blue-400' }, { label: 'Active', value: stats.active, icon: UserCheck, color: 'text-green-400' }, { label: 'Inactive', value: stats.inactive, icon: Clock, color: 'text-gray-400' }].map(s => (<div key={s.label} className="glass-light rounded-xl p-4 border border-glass-border"><div className="flex items-center gap-3"><s.icon className={`w-5 h-5 ${s.color}`} /><div><div className="text-gray-400 text-xs">{s.label}</div><div className="text-white text-xl font-bold">{s.value}</div></div></div></div>))}
        </div>
        <div className="relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" /><input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search employees..." className="w-full bg-deep border border-glass-border rounded-lg pl-10 pr-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500/50" /></div>
        {loading ? <div className="text-gray-400 text-center py-12">Loading...</div> : error ? <div className="text-red-400 text-center py-12">{error}</div> : employees.length === 0 ? <div className="text-gray-400 text-center py-12">No employees found</div> : (<>
          <div className="glass-light rounded-xl overflow-hidden border border-glass-border"><table className="w-full"><thead><tr className="border-b border-glass-border text-left"><th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Name</th><th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Department</th><th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Position</th><th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Salary</th><th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Joined</th><th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Status</th></tr></thead><tbody className="divide-y divide-glass-border">{employees.map(e => (<tr key={e._id} className="hover:bg-white/5 transition-colors"><td className="px-4 py-3 text-sm text-white">{e.firstName} {e.lastName}</td><td className="px-4 py-3 text-sm text-gray-300">{e.department || '—'}</td><td className="px-4 py-3 text-sm text-gray-300">{e.position || '—'}</td><td className="px-4 py-3 text-sm text-gray-300">₹{e.salary}</td><td className="px-4 py-3 text-sm text-gray-300">{e.joiningDate ? new Date(e.joiningDate).toLocaleDateString() : '—'}</td><td className="px-4 py-3"><span className={`px-2 py-0.5 text-xs rounded-full border ${e.isActive ? 'bg-green-500/20 text-green-400 border-green-500/30' : 'bg-gray-500/20 text-gray-400 border-gray-500/30'}`}>{e.isActive ? 'Active' : 'Inactive'}</span></td></tr>))}</tbody></table></div>
          <div className="flex items-center justify-between"><span className="text-sm text-gray-400">Page {page} of {totalPages || 1}</span><div className="flex gap-2"><button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="p-2 rounded-lg border border-glass-border text-gray-400 hover:text-white disabled:opacity-30"><ChevronLeft className="w-4 h-4" /></button><button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page >= totalPages} className="p-2 rounded-lg border border-glass-border text-gray-400 hover:text-white disabled:opacity-30"><ChevronRight className="w-4 h-4" /></button></div></div>
        </>)}
        {showModal && (<div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"><div className="bg-deep border border-glass-border rounded-2xl w-full max-w-md"><div className="flex items-center justify-between p-5 border-b border-glass-border"><h2 className="text-lg font-semibold text-white">Add Employee</h2><button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-white"><X className="w-5 h-5" /></button></div><form onSubmit={e => { e.preventDefault(); handleAdd(); }} className="p-5 space-y-4">{formError && <div className="text-red-400 text-sm bg-red-500/10 p-3 rounded-lg">{formError}</div>}<div className="grid grid-cols-2 gap-4"><div><label className="block text-xs text-gray-400 mb-1">First Name *</label><input value={form.firstName} onChange={e => setForm({...form, firstName: e.target.value})} required className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" /></div><div><label className="block text-xs text-gray-400 mb-1">Last Name *</label><input value={form.lastName} onChange={e => setForm({...form, lastName: e.target.value})} required className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" /></div></div><div className="grid grid-cols-2 gap-4"><div><label className="block text-xs text-gray-400 mb-1">Department</label><input value={form.department} onChange={e => setForm({...form, department: e.target.value})} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" /></div><div><label className="block text-xs text-gray-400 mb-1">Position</label><input value={form.position} onChange={e => setForm({...form, position: e.target.value})} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" /></div></div><div className="grid grid-cols-2 gap-4"><div><label className="block text-xs text-gray-400 mb-1">Salary (₹)</label><input type="number" min="0" value={form.salary} onChange={e => setForm({...form, salary: e.target.value})} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" /></div><div><label className="block text-xs text-gray-400 mb-1">Joining Date</label><input type="date" value={form.joiningDate} onChange={e => setForm({...form, joiningDate: e.target.value})} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" /></div></div><div className="flex gap-3 pt-2"><button type="button" onClick={() => setShowModal(false)} className="flex-1 px-4 py-2.5 border border-glass-border rounded-lg text-gray-300 hover:text-white text-sm">Cancel</button><button type="submit" disabled={formSubmitting} className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-500 text-sm disabled:opacity-50">{formSubmitting ? 'Adding...' : 'Add Employee'}</button></div></form></div></div>)}
      </div>
    </DashboardShell>
  );
}