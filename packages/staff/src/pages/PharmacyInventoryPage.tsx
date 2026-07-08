import { useEffect, useState, useCallback } from 'react';
import apiClient from '../api/client';
import { Search, Package, AlertTriangle } from 'lucide-react';

interface InventoryItem {
  _id: string;
  itemName: string;
  category: string;
  sku: string;
  currentStock: number;
  unit: string;
  unitPrice: number;
  reorderLevel: number;
  expiryDate?: string;
}

export default function PharmacyInventoryPage() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [lowStockCount, setLowStockCount] = useState(0);
  const perPage = 20;

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const params: any = { page, limit: perPage };
      if (search) params.search = search;
      const { data } = await apiClient.get('/inventory', { params });
      if (data.success) { setItems(data.data || []); setTotal(data.meta?.total || 0); }
    } catch { setError('Failed to load inventory'); }
    finally { setLoading(false); }
  }, [page, search]);

  const fetchLowStock = async () => {
    try {
      const { data } = await apiClient.get('/inventory/low-stock');
      if (data.success) setLowStockCount(data.data?.length || 0);
    } catch {}
  };

  useEffect(() => { fetchItems(); fetchLowStock(); }, [fetchItems]);

  const stockBadge = (item: InventoryItem) => {
    if (item.currentStock <= 0) return <span className="px-2 py-0.5 text-xs rounded-full bg-red-500/20 text-red-400">Out of Stock</span>;
    if (item.currentStock <= item.reorderLevel) return <span className="px-2 py-0.5 text-xs rounded-full bg-yellow-500/20 text-yellow-400">Low Stock</span>;
    return <span className="px-2 py-0.5 text-xs rounded-full bg-green-500/20 text-green-400">In Stock</span>;
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Pharmacy Inventory</h1>
          <p className="text-gray-400 mt-1">{total} items in stock (view only)</p>
        </div>

        {lowStockCount > 0 && (
          <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg px-4 py-3 flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-yellow-400 flex-shrink-0" />
            <span className="text-yellow-400 text-sm">{lowStockCount} item(s) below reorder level — notify admin</span>
          </div>
        )}

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search by name, generic name, or manufacturer..." className="w-full bg-gray-900 border border-gray-800 rounded-2xl pl-10 pr-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500/50" />
        </div>

        {loading ? <div className="text-gray-400 text-center py-12">Loading inventory...</div>
        : error ? <div className="text-red-400 text-center py-12">{error}</div>
        : items.length === 0 ? <div className="text-gray-400 text-center py-12">No items found</div>
        : (
          <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-800 text-left">
                  <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Item</th>
                  <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Category</th>
                  <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Stock</th>
                  <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Unit</th>
                  <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Expiry</th>
                  <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {items.map(item => (
                  <tr key={item._id} className="hover:bg-white/5 transition-colors">
                    <td className="px-4 py-3 text-sm text-white font-medium">{item.itemName}</td>
                    <td className="px-4 py-3 text-sm text-gray-300 capitalize">{item.category}</td>
                    <td className="px-4 py-3 text-sm text-gray-300">{item.currentStock}</td>
                    <td className="px-4 py-3 text-sm text-gray-300">{item.unit}</td>
                    <td className={`px-4 py-3 text-sm ${item.expiryDate && new Date(item.expiryDate) < new Date(Date.now() + 30*24*60*60*1000) ? 'text-red-400' : 'text-gray-300'}`}>
                      {item.expiryDate ? new Date(item.expiryDate).toLocaleDateString() : '—'}
                    </td>
                    <td className="px-4 py-3">{stockBadge(item)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}