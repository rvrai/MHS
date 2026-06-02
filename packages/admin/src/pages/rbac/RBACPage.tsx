import { useEffect, useState, useCallback } from 'react';
import DashboardShell from '../../components/layout/DashboardShell';
import apiClient from '../../api/client';
import { Plus, X, Shield, Edit, Trash2 } from 'lucide-react';

interface Role { _id: string; name: string; description: string; permissions: any[]; userCount?: number; createdAt: string; }

const MODULES = ['patients','appointments','clinical','pharmacy','lab','radiology','admissions','billing','inventory','hr','reports','settings'];
const ACTIONS = ['read','write','update','delete'];

export default function RBACPage() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string|null>(null);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name:'',description:'',permissions:{} as Record<string,string[]> });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string|null>(null);

  const fetchRoles = useCallback(async()=>{try{setLoading(true);const res=await apiClient.get('/roles');if(res.data.success)setRoles(res.data.data||[])}catch{setError('Failed to load roles')}finally{setLoading(false)}},[]);
  useEffect(()=>{fetchRoles()},[fetchRoles]);

  const togglePerm = (module:string,action:string)=>{
    setForm(prev=>{const perms={...prev.permissions};if(!perms[module])perms[module]=[];if(perms[module].includes(action))perms[module]=perms[module].filter(a=>a!==action);else perms[module]=[...perms[module],action];if(perms[module].length===0)delete perms[module];return{...prev,permissions:perms}})};

  const handleSubmit = async()=>{setFormError(null);setSubmitting(true);try{await apiClient.post('/roles',{...form,permissions:Object.entries(form.permissions).map(([module,actions])=>({module,actions}))});setShowModal(false);setForm({name:'',description:'',permissions:{}});fetchRoles()}catch(err:any){setFormError(err.response?.data?.error?.message||'Failed')}finally{setSubmitting(false)}};

  return (<DashboardShell><div className="space-y-6">
    <div className="flex items-center justify-between"><div><h1 className="text-2xl font-bold text-white">Role-Based Access Control</h1><p className="text-gray-400 text-sm mt-1">{roles.length} roles defined</p></div><button onClick={()=>setShowModal(true)} className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-500"><Plus className="w-4 h-4"/>Create Role</button></div>
    {loading?<div className="text-gray-400 text-center py-12">Loading...</div>:error?<div className="text-red-400 text-center py-12">{error}</div>:roles.length===0?<div className="text-gray-400 text-center py-12">No roles defined</div>:(
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">{roles.map(r=>(<div key={r._id} className="glass-light rounded-xl p-5 border border-glass-border"><div className="flex items-start justify-between mb-3"><div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center"><Shield className="w-5 h-5 text-purple-400"/></div><div className="flex gap-1"><button className="p-1.5 text-gray-400 hover:text-blue-400"><Edit className="w-4 h-4"/></button><button className="p-1.5 text-gray-400 hover:text-red-400"><Trash2 className="w-4 h-4"/></button></div></div><h3 className="text-white font-semibold mb-1">{r.name}</h3><p className="text-gray-400 text-sm mb-3">{r.description||'No description'}</p><div className="flex items-center gap-2 text-xs text-gray-500"><span>{r.userCount||0} users</span><span>·</span><span>{r.permissions?.length||0} modules</span></div></div>))}</div>
    )}
    {showModal&&(<div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"><div className="bg-deep border border-glass-border rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"><div className="flex items-center justify-between p-5 border-b border-glass-border"><h2 className="text-lg font-semibold text-white">Create Role</h2><button onClick={()=>setShowModal(false)} className="text-gray-400 hover:text-white"><X className="w-5 h-5"/></button></div><form onSubmit={e=>{e.preventDefault();handleSubmit()}} className="p-5 space-y-4">{formError&&<div className="text-red-400 text-sm bg-red-500/10 p-3 rounded-lg">{formError}</div>}<div><label className="block text-xs text-gray-400 mb-1">Role Name *</label><input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm"/></div><div><label className="block text-xs text-gray-400 mb-1">Description</label><textarea value={form.description} onChange={e=>setForm({...form,description:e.target.value})} rows={2} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm resize-none"/></div><div><label className="block text-xs text-gray-400 mb-2">Permissions Matrix</label><div className="space-y-2">{MODULES.map(mod=>(<div key={mod} className="bg-surface/50 rounded-lg p-3 border border-glass-border"><div className="flex items-center justify-between mb-2"><span className="text-sm text-white capitalize">{mod}</span><div className="flex gap-2">{ACTIONS.map(act=>(<label key={act} className="flex items-center gap-1 text-xs text-gray-400"><input type="checkbox" checked={form.permissions[mod]?.includes(act)||false} onChange={()=>togglePerm(mod,act)} className="accent-blue-500"/>{act}</label>))}</div></div></div>))}</div></div><div className="flex gap-3 pt-2"><button type="button" onClick={()=>setShowModal(false)} className="flex-1 px-4 py-2.5 border border-glass-border rounded-lg text-gray-300 hover:text-white text-sm">Cancel</button><button type="submit" disabled={submitting} className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-500 text-sm disabled:opacity-50">{submitting?'Creating...':'Create Role'}</button></div></form></div></div>)}
  </div></DashboardShell>);
}