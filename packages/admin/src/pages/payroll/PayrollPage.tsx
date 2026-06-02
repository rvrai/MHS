import { useEffect, useState, useCallback } from 'react';
import DashboardShell from '../../components/layout/DashboardShell';
import apiClient from '../../api/client';
import { ChevronLeft, ChevronRight, DollarSign } from 'lucide-react';

interface Payroll { _id:string; employeeName:string; basicSalary:number; allowances:number; deductions:number; netPay:number; status:'processed'|'pending'; month:number; year:number; }

export default function PayrollPage() {
  const [records, setRecords] = useState<Payroll[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string|null>(null);
  const [page, setPage] = useState(1); const [total, setTotal] = useState(0);
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth());
  const [year, setYear] = useState(now.getFullYear());
  const [processing, setProcessing] = useState(false);
  const [msg, setMsg] = useState('');
  const perPage = 20;

  const fetchPayroll = useCallback(async()=>{try{setLoading(true);const res=await apiClient.get('/payroll',{params:{page,limit:perPage,month:month+1,year}});if(res.data.success){setRecords(res.data.data||[]);setTotal(res.data.meta?.total||0)}}catch{setError('Failed to load')}finally{setLoading(false)}},[page,month,year]);
  useEffect(()=>{fetchPayroll()},[fetchPayroll]);

  const handleProcess = async()=>{if(!confirm(`Process payroll for ${new Date(year,month).toLocaleString('default',{month:'long',year:'numeric'})}?`))return;setProcessing(true);try{await apiClient.post('/payroll/process',{month:month+1,year});setMsg('Payroll processed!');setTimeout(()=>setMsg(''),3000);fetchPayroll()}catch{setError('Processing failed')}finally{setProcessing(false)}};

  const totalPayroll = records.reduce((s,r)=>s+r.netPay,0);
  const processedCount = records.filter(r=>r.status==='processed').length;
  const statusBadge = (s:string)=><span className={`px-2 py-0.5 text-xs rounded-full border ${s==='processed'?'bg-green-500/20 text-green-400 border-green-500/30':'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'}`}>{s}</span>;
  const monthName = new Date(year,month).toLocaleString('default',{month:'long'});
  const totalPages = Math.ceil(total/perPage);

  return (<DashboardShell><div className="space-y-6">
    <div className="flex items-center justify-between"><div><h1 className="text-2xl font-bold text-white">Payroll Processing</h1><p className="text-gray-400 text-sm mt-1">{total} payroll records</p></div><button onClick={handleProcess} disabled={processing} className="px-4 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-500 disabled:opacity-50 text-sm">{processing?'Processing...':'Process Payroll'}</button></div>
    {msg&&<div className="bg-green-500/10 border border-green-500/20 text-green-400 text-sm rounded-lg px-4 py-3">{msg}</div>}
    <div className="flex items-center gap-4"><button onClick={()=>{if(month===0){setMonth(11);setYear(y=>y-1)}else setMonth(m=>m-1);setPage(1)}} className="p-2 text-gray-400 hover:text-white"><ChevronLeft className="w-5 h-5"/></button><span className="text-white text-lg font-semibold">{monthName} {year}</span><button onClick={()=>{if(month===11){setMonth(0);setYear(y=>y+1)}else setMonth(m=>m+1);setPage(1)}} className="p-2 text-gray-400 hover:text-white"><ChevronRight className="w-5 h-5"/></button></div>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="glass-light rounded-xl p-4 border border-glass-border"><span className="text-gray-400 text-xs">Total Payroll</span><div className="text-white text-2xl font-bold mt-1">₹{totalPayroll.toLocaleString()}</div></div>
      <div className="glass-light rounded-xl p-4 border border-glass-border"><span className="text-gray-400 text-xs">Processed</span><div className="text-white text-2xl font-bold mt-1">{processedCount}/{total}</div></div>
    </div>
    {loading?<div className="text-gray-400 text-center py-12">Loading...</div>:error?<div className="text-red-400 text-center py-12">{error}</div>:records.length===0?<div className="text-gray-400 text-center py-12">No payroll records for this month</div>:(
      <><div className="glass-light rounded-xl overflow-hidden border border-glass-border"><table className="w-full"><thead><tr className="border-b border-glass-border text-left"><th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Employee</th><th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Basic</th><th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Allowances</th><th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Deductions</th><th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Net Pay</th><th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Status</th></tr></thead><tbody className="divide-y divide-glass-border">{records.map(r=>(<tr key={r._id} className="hover:bg-white/5"><td className="px-4 py-3 text-sm text-white">{r.employeeName}</td><td className="px-4 py-3 text-sm text-gray-300">₹{r.basicSalary}</td><td className="px-4 py-3 text-sm text-gray-300">₹{r.allowances}</td><td className="px-4 py-3 text-sm text-gray-300">₹{r.deductions}</td><td className="px-4 py-3 text-sm text-white font-medium">₹{r.netPay}</td><td className="px-4 py-3">{statusBadge(r.status)}</td></tr>))}</tbody></table></div>
      <div className="flex items-center justify-between"><span className="text-sm text-gray-400">Page {page} of {totalPages||1}</span><div className="flex gap-2"><button onClick={()=>setPage(p=>Math.max(1,p-1))} disabled={page===1} className="p-2 rounded-lg border border-glass-border text-gray-400 hover:text-white disabled:opacity-30"><ChevronLeft className="w-4 h-4"/></button><button onClick={()=>setPage(p=>Math.min(totalPages,p+1))} disabled={page>=totalPages} className="p-2 rounded-lg border border-glass-border text-gray-400 hover:text-white disabled:opacity-30"><ChevronRight className="w-4 h-4"/></button></div></div></>
    )}
  </div></DashboardShell>);
}