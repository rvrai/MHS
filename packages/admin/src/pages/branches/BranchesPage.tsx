import { useEffect, useState, useCallback } from 'react';
import DashboardShell from '../../components/layout/DashboardShell';
import apiClient from '../../api/client';
import { Search, Plus, ChevronLeft, ChevronRight, X } from 'lucide-react';

interface Branch { _id: string; name: string; code: string; address?: string; phone?: string; email?: string; status: 'active'|'inactive'; }

export default function BranchesPage() {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string|null>(null);
  const [search, setSearch] = useState(''); const [page, setPage] = useState(1); const [total, setTotal] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name:'',code:'',address:'',phone:'',email:'' });
  const [submitting, setSubmitting] = useState(false); const [formError, setFormError] = useState<string|null>(null);
  const perPage = 20;

  const fetchBranches = useCallback(async () => {
    try{setLoading(true);const params:any={page,limit:perPage};if(search)params.search=search;const res=await apiClient.get('/branches',{params});if(res.data.success){setBranches(res.data.data||[]);setTotal(res.data.meta?.total||0)}}catch{setError('Failed to load')}finally{setLoading(false)}
  },[page,search]);
  useEffect(()=>{fetchBranches()},[fetchBranches]);

  const handleAdd = async()=>{setFormError(null);setSubmitting(true);try{await apiClient.post('/branches',form);setShowModal(false);setForm({name:'',code:'',address:'',phone:'',email:''});fetchBranches()}catch(err:any){setFormError(err.response?.data?.error?.message||'Failed')}finally{setSubmitting(false)}};

  const statusBadge = (s:string)=> <span className={`px-2 py-0.5 text-xs rounded-full border ${s==='active'?'bg-green-500/20 text-green-400 border-green-500/30':'bg-gray-500/20 text-gray-400 border-gray-500/30'}`}>{s}</span>;

function formatAddress(addr: any): string {
  if (!addr) return '—';
  if (typeof addr === 'string') return addr;
  if (typeof addr === 'object') {
    return [addr.city, addr.state, addr.country].filter(Boolean).join(', ') || '—';
  }
  return '—';
}
  const totalPages = Math.ceil(total/perPage);

  return (<DashboardShell><div className="space-y-6">
    <div className="flex items-center justify-between"><div><h1 className="text-2xl font-bold text-white">Branch Management</h1><p className="text-gray-400 text-sm mt-1">{total} branches</p></div><button onClick={()=>setShowModal(true)} className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-500"><Plus className="w-4 h-4"/>Add Branch</button></div>
    <div className="relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500"/><input value={search} onChange={e=>{setSearch(e.target.value);setPage(1)}} placeholder="Search branches..." className="w-full bg-deep border border-glass-border rounded-lg pl-10 pr-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500/50"/></div>
    {loading?<div className="text-gray-400 text-center py-12">Loading...</div>:error?<div className="text-red-400 text-center py-12">{error}</div>:branches.length===0?<div className="text-gray-400 text-center py-12">No branches found</div>:(
      <><div className="glass-light rounded-xl overflow-hidden border border-glass-border"><table className="w-full"><thead><tr className="border-b border-glass-border text-left"><th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Name</th><th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Code</th><th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Address</th><th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Phone</th><th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Status</th></tr></thead><tbody className="divide-y divide-glass-border">{branches.map(b=>(<tr key={b._id} className="hover:bg-white/5"><td className="px-4 py-3 text-sm text-white font-medium">{b.name}</td><td className="px-4 py-3 text-sm text-gray-300 font-mono">{b.code}</td><td className="px-4 py-3 text-sm text-gray-300">{formatAddress(b.address)}</td><td className="px-4 py-3 text-sm text-gray-300">{b.phone||'—'}</td><td className="px-4 py-3">{statusBadge(b.status)}</td></tr>))}</tbody></table></div>
      <div className="flex items-center justify-between"><span className="text-sm text-gray-400">Page {page} of {totalPages||1}</span><div className="flex gap-2"><button onClick={()=>setPage(p=>Math.max(1,p-1))} disabled={page===1} className="p-2 rounded-lg border border-glass-border text-gray-400 hover:text-white disabled:opacity-30"><ChevronLeft className="w-4 h-4"/></button><button onClick={()=>setPage(p=>Math.min(totalPages,p+1))} disabled={page>=totalPages} className="p-2 rounded-lg border border-glass-border text-gray-400 hover:text-white disabled:opacity-30"><ChevronRight className="w-4 h-4"/></button></div></div></>
    )}
    {showModal&&(<div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"><div className="bg-deep border border-glass-border rounded-2xl w-full max-w-md"><div className="flex items-center justify-between p-5 border-b border-glass-border"><h2 className="text-lg font-semibold text-white">Add Branch</h2><button onClick={()=>setShowModal(false)} className="text-gray-400 hover:text-white"><X className="w-5 h-5"/></button></div><form onSubmit={e=>{e.preventDefault();handleAdd()}} className="p-5 space-y-4">{formError&&<div className="text-red-400 text-sm bg-red-500/10 p-3 rounded-lg">{formError}</div>}<div className="grid grid-cols-2 gap-4"><div><label className="block text-xs text-gray-400 mb-1">Name *</label><input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm"/></div><div><label className="block text-xs text-gray-400 mb-1">Code *</label><input value={form.code} onChange={e=>setForm({...form,code:e.target.value})} required className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm"/></div></div><div><label className="block text-xs text-gray-400 mb-1">Address</label><input value={form.address} onChange={e=>setForm({...form,address:e.target.value})} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm"/></div><div className="grid grid-cols-2 gap-4"><div><label className="block text-xs text-gray-400 mb-1">Phone</label><input value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm"/></div><div><label className="block text-xs text-gray-400 mb-1">Email</label><input type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm"/></div></div><div className="flex gap-3 pt-2"><button type="button" onClick={()=>setShowModal(false)} className="flex-1 px-4 py-2.5 border border-glass-border rounded-lg text-gray-300 hover:text-white text-sm">Cancel</button><button type="submit" disabled={submitting} className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-500 text-sm disabled:opacity-50">{submitting?'Adding...':'Add Branch'}</button></div></form></div></div>)}
  </div></DashboardShell>);
}