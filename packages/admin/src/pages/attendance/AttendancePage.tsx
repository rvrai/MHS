import { useEffect, useState, useCallback } from 'react';
import DashboardShell from '../../components/layout/DashboardShell';
import apiClient from '../../api/client';
import { Search, ChevronLeft, ChevronRight } from 'lucide-react';

interface Record { _id:string; employeeName:string; date:string; checkIn?:string; checkOut?:string; status:string; }

export default function AttendancePage() {
  const [records, setRecords] = useState<Record[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string|null>(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1); const [total, setTotal] = useState(0);
  const [dateFrom, setDateFrom] = useState(new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0]);
  const [dateTo, setDateTo] = useState(new Date().toISOString().split('T')[0]);
  const perPage = 20;

  const fetchRecords = useCallback(async()=>{try{setLoading(true);const params:any={page,limit:perPage,from:dateFrom,to:dateTo};if(search)params.search=search;const res=await apiClient.get('/attendance',{params});if(res.data.success){setRecords(res.data.data||[]);setTotal(res.data.meta?.total||0)}}catch{setError('Failed to load')}finally{setLoading(false)}},[page,search,dateFrom,dateTo]);
  useEffect(()=>{fetchRecords()},[fetchRecords]);

  const statusBadge = (s:string)=>{const colors:Record<string,string>={Present:'bg-green-500/20 text-green-400 border-green-500/30',Absent:'bg-red-500/20 text-red-400 border-red-500/30','Half-Day':'bg-yellow-500/20 text-yellow-400 border-yellow-500/30','On-Leave':'bg-blue-500/20 text-blue-400 border-blue-500/30'};return <span className={`px-2 py-0.5 text-xs rounded-full border ${colors[s]||'bg-gray-500/20 text-gray-400 border-gray-500/30'}`}>{s}</span>};
  const totalPages = Math.ceil(total/perPage);

  return (<DashboardShell><div className="space-y-6">
    <div className="flex items-center justify-between"><div><h1 className="text-2xl font-bold text-white">Attendance Management</h1><p className="text-gray-400 text-sm mt-1">{total} records</p></div></div>
    <div className="flex flex-col md:flex-row gap-4 items-center">
      <div className="flex items-center gap-2"><label className="text-xs text-gray-400">From</label><input type="date" value={dateFrom} onChange={e=>{setDateFrom(e.target.value);setPage(1)}} className="bg-surface border border-glass-border rounded-lg px-3 py-1.5 text-white text-sm"/></div>
      <div className="flex items-center gap-2"><label className="text-xs text-gray-400">To</label><input type="date" value={dateTo} onChange={e=>{setDateTo(e.target.value);setPage(1)}} className="bg-surface border border-glass-border rounded-lg px-3 py-1.5 text-white text-sm"/></div>
      <div className="relative flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500"/><input value={search} onChange={e=>{setSearch(e.target.value);setPage(1)}} placeholder="Search employee..." className="w-full bg-deep border border-glass-border rounded-lg pl-10 pr-4 py-2 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-blue-500/50"/></div>
    </div>
    {loading?<div className="text-gray-400 text-center py-12">Loading...</div>:error?<div className="text-red-400 text-center py-12">{error}</div>:records.length===0?<div className="text-gray-400 text-center py-12">No attendance records found</div>:(
      <><div className="glass-light rounded-xl overflow-hidden border border-glass-border"><table className="w-full"><thead><tr className="border-b border-glass-border text-left"><th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Employee</th><th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Date</th><th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Check In</th><th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Check Out</th><th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Status</th></tr></thead><tbody className="divide-y divide-glass-border">{records.map(r=>(<tr key={r._id} className="hover:bg-white/5"><td className="px-4 py-3 text-sm text-white">{r.employeeName}</td><td className="px-4 py-3 text-sm text-gray-300">{new Date(r.date).toLocaleDateString()}</td><td className="px-4 py-3 text-sm text-gray-300">{r.checkIn?new Date(r.checkIn).toLocaleTimeString():'—'}</td><td className="px-4 py-3 text-sm text-gray-300">{r.checkOut?new Date(r.checkOut).toLocaleTimeString():'—'}</td><td className="px-4 py-3">{statusBadge(r.status)}</td></tr>))}</tbody></table></div>
      <div className="flex items-center justify-between"><span className="text-sm text-gray-400">Page {page} of {totalPages||1}</span><div className="flex gap-2"><button onClick={()=>setPage(p=>Math.max(1,p-1))} disabled={page===1} className="p-2 rounded-lg border border-glass-border text-gray-400 hover:text-white disabled:opacity-30"><ChevronLeft className="w-4 h-4"/></button><button onClick={()=>setPage(p=>Math.min(totalPages,p+1))} disabled={page>=totalPages} className="p-2 rounded-lg border border-glass-border text-gray-400 hover:text-white disabled:opacity-30"><ChevronRight className="w-4 h-4"/></button></div></div></>
    )}
  </div></DashboardShell>);
}