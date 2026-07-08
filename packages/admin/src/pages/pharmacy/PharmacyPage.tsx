import { useEffect, useState, useCallback } from 'react';
import DashboardShell from '../../components/layout/DashboardShell';
import apiClient from '../../api/client';
import { Search, Plus, ChevronLeft, ChevronRight, X, AlertTriangle, Pill, Package } from 'lucide-react';

interface Drug {
  _id: string;
  genericName: string;
  brandName: string;
  category: string;
  strength: string;
  manufacturer: string;
  unitPrice: number;
  minStockLevel: number;
  currentStock: number;
  expiryDate?: string;
  batchNumber?: string;
}

const CATEGORIES = ['antibiotic', 'analgesic', 'antipyretic', 'antiInflammatory', 'antihistamine', 'antacid', 'antiemetic', 'antifungal', 'antiviral', 'antihypertensive', 'antidiabetic', 'cardiac', 'respiratory', 'cns', 'hormone', 'vitamin', 'vaccine', 'surgical', 'other'];

export default function PharmacyPage() {
  const [drugs, setDrugs] = useState<Drug[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    genericName: '', brandName: '', category: 'antibiotic', strength: '', manufacturer: '',
    stockQuantity: '', unitPrice: '', expiryDate: '', reorderLevel: '10',
  });
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [lowStockCount, setLowStockCount] = useState(0);

  const perPage = 20;

  const fetchDrugs = useCallback(async () => {
    try {
      setLoading(true);
      const params: any = { page, limit: perPage };
      if (search) params.search = search;
      const res = await apiClient.get('/pharmacy/drugs', { params });
      if (res.data.success) {
        setDrugs(res.data.data || []);
        setTotal(res.data.meta?.total || 0);
      }
    } catch (err: any) {
      setError('Failed to load drugs');
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  const fetchLowStock = async () => {
    try {
      const res = await apiClient.get('/pharmacy/drugs/low-stock');
      if (res.data.success) setLowStockCount(res.data.data?.length || 0);
    } catch { /* silent */ }
  };

  useEffect(() => { fetchDrugs(); fetchLowStock(); }, [fetchDrugs]);

  const handleAdd = async () => {
    setFormError(null);
    setFormSubmitting(true);
    try {
      await apiClient.post('/pharmacy/drugs', {
        genericName: form.genericName,
        brandName: form.brandName || form.genericName,
        category: form.category,
        strength: form.strength || undefined,
        manufacturer: form.manufacturer || undefined,
        currentStock: parseInt(form.stockQuantity) || 0,
        unitPrice: parseFloat(form.unitPrice) || 0,
        expiryDate: form.expiryDate || undefined,
        minStockLevel: parseInt(form.reorderLevel) || 10,
      });
      setShowModal(false);
      setForm({ genericName: '', brandName: '', category: 'antibiotic', strength: '', manufacturer: '', stockQuantity: '', unitPrice: '', expiryDate: '', reorderLevel: '10' });
      fetchDrugs(); fetchLowStock();
    } catch (err: any) {
      setFormError(err.response?.data?.error?.message || 'Failed to add drug');
    } finally {
      setFormSubmitting(false);
    }
  };

  const isExpired = (date?: string) => date && new Date(date) < new Date();
  const isNearExpiry = (date?: string) => {
    if (!date) return false;
    const expiry = new Date(date);
    const now = new Date();
    const threeMonths = new Date();
    threeMonths.setMonth(threeMonths.getMonth() + 3);
    return expiry > now && expiry < threeMonths;
  };

  const stockStatus = (drug: Drug): string => {
    if (drug.currentStock <= 0) return 'out-of-stock';
    if (drug.currentStock <= drug.minStockLevel) return 'low-stock';
    return 'in-stock';
  };

  const stockBadge = (drug: Drug) => {
    const status = stockStatus(drug);
    const colors: Record<string, string> = {
      'in-stock': 'bg-green-500/20 text-green-400 border-green-500/30',
      'low-stock': 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
      'out-of-stock': 'bg-red-500/20 text-red-400 border-red-500/30',
    };
    return <span className={`px-2 py-0.5 text-xs rounded-full border ${colors[status]}`}>{status}</span>;
  };

  const totalPages = Math.ceil(total / perPage);

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Pharmacy Management</h1>
            <p className="text-gray-400 text-sm mt-1">{total} drugs in catalog</p>
          </div>
          <button onClick={() => setShowModal(true)} className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-500 transition-colors">
            <Plus className="w-4 h-4" /> Add Drug
          </button>
        </div>

        {lowStockCount > 0 && (
          <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg px-4 py-3 flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-yellow-400 flex-shrink-0" />
            <span className="text-yellow-400 text-sm">{lowStockCount} drug(s) are below reorder level — restock needed</span>
          </div>
        )}

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search by name, generic name, or manufacturer..." className="w-full bg-deep border border-glass-border rounded-lg pl-10 pr-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500/50" />
        </div>

        {loading ? (
          <div className="text-gray-400 text-center py-12">Loading drugs...</div>
        ) : error ? (
          <div className="text-red-400 text-center py-12">{error}</div>
        ) : drugs.length === 0 ? (
          <div className="text-gray-400 text-center py-12">No drugs found</div>
        ) : (
          <>
            <div className="glass-light rounded-xl overflow-hidden border border-glass-border">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-glass-border text-left">
                    <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Name</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Generic</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Category</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Strength</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Mfr</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Stock</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Price</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Expiry</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-glass-border">
                  {drugs.map(d => (
                    <tr key={d._id} className={`hover:bg-white/5 transition-colors cursor-pointer ${isExpired(d.expiryDate) ? 'bg-red-500/5' : isNearExpiry(d.expiryDate) ? 'bg-yellow-500/5' : ''}`}>
                      <td className="px-4 py-3 text-sm text-white font-medium">{d.brandName}</td>
                      <td className="px-4 py-3 text-sm text-gray-300">{d.genericName}</td>
                      <td className="px-4 py-3 text-sm text-gray-300 capitalize">{d.category}</td>
                      <td className="px-4 py-3 text-sm text-gray-300">{d.strength || '—'}</td>
                      <td className="px-4 py-3 text-sm text-gray-300">{d.manufacturer || '—'}</td>
                      <td className="px-4 py-3 text-sm text-gray-300">{d.currentStock}</td>
                      <td className="px-4 py-3 text-sm text-gray-300">₹{d.unitPrice}</td>
                      <td className={`px-4 py-3 text-sm ${isExpired(d.expiryDate) ? 'text-red-400 font-medium' : isNearExpiry(d.expiryDate) ? 'text-yellow-400' : 'text-gray-300'}`}>
                        {d.expiryDate ? new Date(d.expiryDate).toLocaleDateString() : '—'}
                      </td>
                      <td className="px-4 py-3">{stockBadge(d)}</td>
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
            <div className="bg-deep border border-glass-border rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between p-5 border-b border-glass-border">
                <h2 className="text-lg font-semibold text-white">Add New Drug</h2>
                <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-white"><X className="w-5 h-5" /></button>
              </div>
              <form onSubmit={(e) => { e.preventDefault(); handleAdd(); }} className="p-5 space-y-4">
                {formError && <div className="text-red-400 text-sm bg-red-500/10 p-3 rounded-lg">{formError}</div>}
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="block text-xs text-gray-400 mb-1">Generic Name *</label>
                    <input value={form.genericName} onChange={e => setForm({...form, genericName: e.target.value})} required className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" />
                  </div>
                  <div><label className="block text-xs text-gray-400 mb-1">Brand Name</label>
                    <input value={form.brandName} onChange={e => setForm({...form, brandName: e.target.value})} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="block text-xs text-gray-400 mb-1">Category</label>
                    <select value={form.category} onChange={e => setForm({...form, category: e.target.value})} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50">
                      {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div><label className="block text-xs text-gray-400 mb-1">Strength</label>
                    <input value={form.strength} onChange={e => setForm({...form, strength: e.target.value})} placeholder="e.g. 500mg" className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="block text-xs text-gray-400 mb-1">Manufacturer</label>
                    <input value={form.manufacturer} onChange={e => setForm({...form, manufacturer: e.target.value})} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" />
                  </div>
                  <div><label className="block text-xs text-gray-400 mb-1">Unit Price (₹)</label>
                    <input type="number" min="0" step="0.01" value={form.unitPrice} onChange={e => setForm({...form, unitPrice: e.target.value})} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div><label className="block text-xs text-gray-400 mb-1">Stock Qty</label>
                    <input type="number" min="0" value={form.stockQuantity} onChange={e => setForm({...form, stockQuantity: e.target.value})} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" />
                  </div>
                  <div><label className="block text-xs text-gray-400 mb-1">Reorder Level</label>
                    <input type="number" min="0" value={form.reorderLevel} onChange={e => setForm({...form, reorderLevel: e.target.value})} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" />
                  </div>
                  <div><label className="block text-xs text-gray-400 mb-1">Expiry Date</label>
                    <input type="date" value={form.expiryDate} onChange={e => setForm({...form, expiryDate: e.target.value})} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" />
                  </div>
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setShowModal(false)} className="flex-1 px-4 py-2.5 border border-glass-border rounded-lg text-gray-300 hover:text-white text-sm">Cancel</button>
                  <button type="submit" disabled={formSubmitting} className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-500 text-sm disabled:opacity-50">
                    {formSubmitting ? 'Adding...' : 'Add Drug'}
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