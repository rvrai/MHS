import { useEffect, useState } from 'react';
import apiClient from '../api/client';
import { Receipt, Download, DollarSign, Clock, CheckCircle, AlertCircle } from 'lucide-react';

interface Bill {
  _id: string; invoiceNumber: string; type: string; totalAmount: number;
  paidAmount: number; status: string;
  items: Array<{ description: string; quantity: number; total: number }>;
  createdAt: string; dueDate?: string;
}

export default function BillsPage() {
  const [bills, setBills] = useState<Bill[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState<Bill | null>(null);

  useEffect(() => { (async () => { try { const { data } = await apiClient.get('/billing/invoices'); setBills(data.data || []); } catch (e: any) { setError('Failed to load'); } finally { setLoading(false); } })(); }, []);

  const pending = bills.filter(b => b.status === 'pending').reduce((s, b) => s + (b.totalAmount - (b.paidAmount || 0)), 0);
  const paid = bills.filter(b => b.status === 'paid').reduce((s, b) => s + b.totalAmount, 0);
  const sc: Record<string,string> = { pending: 'bg-yellow-500/20 text-yellow-400', paid: 'bg-green-500/20 text-green-400', cancelled: 'bg-red-500/20 text-red-400' };

  return (
    <div className="min-h-screen bg-gray-950 text-white p-6">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">My Bills</h1>
        <p className="text-gray-400 mb-8">Track invoices and payments</p>
        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
            <Clock size={20} className="text-yellow-400 mb-2" />
            <p className="text-sm text-gray-400">Pending</p>
            <p className="text-2xl font-bold text-yellow-400">₹{pending.toLocaleString('en-IN')}</p>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
            <CheckCircle size={20} className="text-green-400 mb-2" />
            <p className="text-sm text-gray-400">Paid</p>
            <p className="text-2xl font-bold text-green-400">₹{paid.toLocaleString('en-IN')}</p>
          </div>
        </div>
        {loading && <p className="text-center py-12 text-gray-400">Loading...</p>}
        {!loading && bills.length === 0 && <div className="text-center py-12 bg-gray-900 rounded-2xl"><Receipt size={48} className="mx-auto mb-4 text-gray-600" /><p className="text-gray-400">No bills yet</p></div>}
        <div className="space-y-3">
          {bills.map(b => (
            <div key={b._id} onClick={() => setSelected(b)} className="bg-gray-900 border border-gray-800 rounded-2xl p-5 hover:border-gray-700 cursor-pointer">
              <div className="flex justify-between items-start">
                <div>
                  <span className={"px-3 py-1 rounded-full text-xs font-semibold " + (sc[b.status] || '')}>{b.status.toUpperCase()}</span>
                  <span className="text-gray-500 text-sm ml-3 font-mono">{b.invoiceNumber}</span>
                  <div className="mt-2"><DollarSign size={16} className="inline text-gray-400" /> <span className="text-lg font-semibold">₹{b.totalAmount.toLocaleString('en-IN')}</span></div>
                  <p className="text-sm text-gray-500 mt-1">{b.items?.map(i => i.description).join(', ')}</p>
                </div>
                {b.status === 'paid' && <button onClick={e=>{e.stopPropagation();window.open('/api/billing/invoices/'+b._id+'/receipt')}} className="p-2 hover:bg-blue-500/10 rounded-lg text-blue-400"><Download size={18} /></button>}
              </div>
            </div>
          ))}
        </div>
      </div>
      {selected && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={()=>setSelected(null)}>
          <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6 w-full max-w-lg mx-4" onClick={e=>e.stopPropagation()}>
            <div className="flex justify-between mb-4"><h2 className="text-xl font-bold">Invoice</h2><button onClick={()=>setSelected(null)}>✕</button></div>
            <div className="space-y-2 text-sm"><div className="flex justify-between"><span className="text-gray-400">#</span><span className="font-mono">{selected.invoiceNumber}</span></div>
            <div className="flex justify-between"><span className="text-gray-400">Date</span><span>{new Date(selected.createdAt).toLocaleDateString('en-IN')}</span></div>
            <div className="flex justify-between"><span className="text-gray-400">Status</span><span className={sc[selected.status]+' px-2 py-0.5 rounded-full text-xs'}>{selected.status.toUpperCase()}</span></div></div>
            <div className="border-t border-gray-800 mt-4 pt-4"><h3 className="text-sm text-gray-400 mb-2">Items</h3>
            {selected.items?.map((i:any,k:number)=><div key={k} className="flex justify-between text-sm py-1"><span>{i.description} × {i.quantity}</span><span>₹{i.total.toLocaleString('en-IN')}</span></div>)}</div>
            <div className="border-t border-gray-800 mt-4 pt-4 flex justify-between font-bold text-lg"><span>Total</span><span>₹{selected.totalAmount.toLocaleString('en-IN')}</span></div>
          </div>
        </div>
      )}
    </div>
  );
}