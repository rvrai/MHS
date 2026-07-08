import { useEffect, useState, useCallback } from 'react';
import DashboardShell from '../../components/layout/DashboardShell';
import apiClient from '../../api/client';
import { Search, Plus, ChevronLeft, ChevronRight, X, BedDouble, Building2, ChevronDown, ChevronUp, LayoutGrid, List, User } from 'lucide-react';

interface Bed {
  _id: string;
  bedNumber: string;
  status: 'available' | 'occupied' | 'maintenance';
}

interface Room {
  _id: string;
  roomNumber: string;
  roomType: string;
  wardName?: string;
  floorNumber?: number;
  bedCount: number;
  occupiedBeds: number;
  dailyRate: number;
  isActive: boolean;
  beds?: Bed[];
  amenities?: string[];
}

const ROOM_TYPES = ['general', 'private', 'semiPrivate', 'icu', 'nicu', 'picu', 'operationTheatre', 'er', 'isolation', 'recovery'];

export default function RoomsPage() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [expandedRoom, setExpandedRoom] = useState<string | null>(null);
  const [bedsMap, setBedsMap] = useState<Record<string, Bed[]>>({});
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    roomNumber: '', roomType: 'general', wardName: '', floorNumber: '', bedCount: '4', dailyRate: '0',
  });
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [stats, setStats] = useState({ totalBeds: 0, occupied: 0, available: 0 });
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [selectedBed, setSelectedBed] = useState<any>(null);

  const perPage = 20;

  const fetchRooms = useCallback(async () => {
    try {
      setLoading(true);
      const params: any = { page, limit: perPage };
      if (search) params.search = search;
      const res = await apiClient.get('/rooms', { params });
      if (res.data.success) {
        setRooms(res.data.data || []);
        setTotal(res.data.meta?.total || 0);
      }
    } catch (err: any) {
      setError('Failed to load rooms');
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  const fetchStats = async () => {
    try {
      const res = await apiClient.get('/admissions/bed-occupancy');
      if (res.data.success) setStats(res.data.data);
    } catch { /* silent */ }
  };

  useEffect(() => { fetchRooms(); fetchStats(); }, [fetchRooms]);

  const toggleExpand = async (roomId: string) => {
    if (expandedRoom === roomId) {
      setExpandedRoom(null);
      return;
    }
    setExpandedRoom(roomId);
    if (!bedsMap[roomId]) {
      try {
        const res = await apiClient.get(`/rooms/${roomId}/beds`);
        setBedsMap(prev => ({ ...prev, [roomId]: res.data.data || [] }));
      } catch { /* silent */ }
    }
  };

  const handleAdd = async () => {
    setFormError(null);
    setFormSubmitting(true);
    try {
      await apiClient.post('/rooms', {
        roomNumber: form.roomNumber,
        roomType: form.roomType,
        wardName: form.wardName || undefined,
        floorNumber: form.floorNumber ? parseInt(form.floorNumber) : undefined,
        bedCount: parseInt(form.bedCount),
        dailyRate: parseFloat(form.dailyRate),
      });
      setShowModal(false);
      setForm({ roomNumber: '', roomType: 'general', wardName: '', floorNumber: '', bedCount: '4', dailyRate: '0' });
      fetchRooms(); fetchStats();
    } catch (err: any) {
      setFormError(err.response?.data?.error?.message || 'Failed to add room');
    } finally {
      setFormSubmitting(false);
    }
  };

  const statusBadge = (room: Room) => {
    if (!room.isActive) return <span className="px-2 py-0.5 text-xs rounded-full bg-gray-500/20 text-gray-400 border border-gray-500/30">Inactive</span>;
    if (room.occupiedBeds >= room.bedCount) return <span className="px-2 py-0.5 text-xs rounded-full bg-red-500/20 text-red-400 border border-red-500/30">Full</span>;
    if (room.occupiedBeds > 0) return <span className="px-2 py-0.5 text-xs rounded-full bg-yellow-500/20 text-yellow-400 border border-yellow-500/30">Partial</span>;
    return <span className="px-2 py-0.5 text-xs rounded-full bg-green-500/20 text-green-400 border border-green-500/30">Available</span>;
  };

  const bedStatusBadge = (status: string) => {
    if (status === 'occupied') return <span className="px-2 py-0.5 text-xs rounded-full bg-red-500/20 text-red-400">Occupied</span>;
    if (status === 'maintenance') return <span className="px-2 py-0.5 text-xs rounded-full bg-yellow-500/20 text-yellow-400">Maintenance</span>;
    return <span className="px-2 py-0.5 text-xs rounded-full bg-green-500/20 text-green-400">Available</span>;
  };

  const totalPages = Math.ceil(total / perPage);

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Room & Bed Management</h1>
            <p className="text-gray-400 text-sm mt-1">{total} rooms · {stats.totalBeds} beds · {stats.available} available · {stats.occupied} occupied</p>
          </div>
          <button onClick={() => setShowModal(true)} className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-500 transition-colors">
            <Plus className="w-4 h-4" /> Add Room
          </button>
        </div>

        {/* Occupancy Meter */}
        <div className="glass-light rounded-xl p-4 border border-glass-border">
          <div className="flex items-center justify-between mb-2"><span className="text-sm text-gray-400">Bed Occupancy</span><span className="text-sm text-white font-semibold">{stats.totalBeds > 0 ? Math.round((stats.occupied / stats.totalBeds) * 100) : 0}% occupied</span></div>
          <div className="w-full h-3 bg-gray-800 rounded-full overflow-hidden flex">
            <div className="h-full bg-red-500 transition-all" style={{ width: `${stats.totalBeds > 0 ? (stats.occupied / stats.totalBeds) * 100 : 0}%` }} />
            <div className="h-full bg-green-500 transition-all" style={{ width: `${stats.totalBeds > 0 ? (stats.available / stats.totalBeds) * 100 : 0}%` }} />
          </div>
          <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-green-500" /> {stats.available} Available</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-red-500" /> {stats.occupied} Occupied</span>
          </div>
        </div>

        {/* View Toggle */}
        <div className="flex items-center gap-2">
          <button onClick={() => setViewMode('list')} className={`flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg ${viewMode === 'list' ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30' : 'text-gray-400 border border-glass-border hover:text-white'}`}><List size={14} /> List</button>
          <button onClick={() => setViewMode('grid')} className={`flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg ${viewMode === 'grid' ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30' : 'text-gray-400 border border-glass-border hover:text-white'}`}><LayoutGrid size={14} /> Grid</button>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search by room number or ward..." className="w-full bg-deep border border-glass-border rounded-lg pl-10 pr-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500/50" />
        </div>

        {/* Grid View */}
        {viewMode === 'grid' && !loading && rooms.length > 0 && (
          <div className="space-y-6">
            {Object.entries(rooms.reduce((acc: Record<string, Room[]>, r) => { const ward = r.wardName || 'Unassigned'; if (!acc[ward]) acc[ward] = []; acc[ward].push(r); return acc; }, {})).map(([ward, wardRooms]) => (
              <div key={ward} className="glass-light rounded-xl p-5 border border-glass-border">
                <h3 className="text-white font-semibold mb-4 flex items-center gap-2"><Building2 size={16} className="text-blue-400" /> {ward}</h3>
                <div className="space-y-4">
                  {wardRooms.map(room => {
                    const beds = bedsMap[room._id] || (room.beds || []);
                    return (<div key={room._id}>
                      <div className="flex items-center gap-2 mb-2"><span className="text-sm text-gray-300 font-medium">Room {room.roomNumber}</span><span className="text-xs text-gray-500 capitalize">{room.roomType}</span><div className="flex-1" /><span className="text-xs text-gray-500">{beds.filter((b: any) => b.status === 'occupied').length}/{beds.length} occupied</span></div>
                      <div className="grid grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2">
                        {beds.length > 0 ? beds.map((bed: any) => {
                          const colorMap: Record<string, string> = { available: 'border-green-500/40 bg-green-500/10 text-green-400 hover:bg-green-500/20', occupied: 'border-blue-500/40 bg-blue-500/10 text-blue-400 hover:bg-blue-500/20', maintenance: 'border-yellow-500/40 bg-yellow-500/10 text-yellow-400 hover:bg-yellow-500/20' };
                          return (<button key={bed._id} onClick={() => { setSelectedBed({ ...bed, roomNumber: room.roomNumber, wardName: ward }); if (!bedsMap[room._id]) toggleExpand(room._id); }} className={`border rounded-lg p-2 text-center transition-colors cursor-pointer ${colorMap[bed.status] || colorMap.available}`}><BedDouble size={16} className="mx-auto mb-1" /><span className="text-xs block">{bed.bedNumber}</span><span className="text-[10px] capitalize">{bed.status}</span></button>);
                        }) : <button onClick={() => toggleExpand(room._id)} className="col-span-full text-xs text-blue-400 py-2 hover:underline">Click to load beds</button>}
                      </div>
                    </div>);
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {viewMode === 'list' && (
        <>
        {loading ? (
          <div className="text-gray-400 text-center py-12">Loading rooms...</div>
        ) : error ? (
          <div className="text-red-400 text-center py-12">{error}</div>
        ) : rooms.length === 0 ? (
          <div className="text-gray-400 text-center py-12">No rooms found</div>
        ) : (
          <>
            <div className="glass-light rounded-xl overflow-hidden border border-glass-border">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-glass-border text-left">
                    <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase w-8"></th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Room #</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Type</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Floor</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Ward</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Beds</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Rate</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-glass-border">
                  {rooms.map((room) => (
                    <>
                      <tr key={room._id} className="hover:bg-white/5 transition-colors cursor-pointer" onClick={() => toggleExpand(room._id)}>
                        <td className="px-4 py-3">{expandedRoom === room._id ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}</td>
                        <td className="px-4 py-3 text-sm text-white font-medium">{room.roomNumber}</td>
                        <td className="px-4 py-3 text-sm text-gray-300 capitalize">{room.roomType}</td>
                        <td className="px-4 py-3 text-sm text-gray-300">{room.floorNumber ?? '—'}</td>
                        <td className="px-4 py-3 text-sm text-gray-300">{room.wardName || '—'}</td>
                        <td className="px-4 py-3 text-sm text-gray-300">{room.occupiedBeds} / {room.bedCount}</td>
                        <td className="px-4 py-3 text-sm text-gray-300">₹{room.dailyRate}</td>
                        <td className="px-4 py-3">{statusBadge(room)}</td>
                      </tr>
                      {expandedRoom === room._id && (
                        <tr key={`${room._id}-beds`}>
                          <td colSpan={8} className="bg-surface/50 px-8 py-4">
                            <h4 className="text-sm font-medium text-gray-300 mb-3">Beds in {room.roomNumber}</h4>
                            {!bedsMap[room._id] ? (
                              <span className="text-xs text-gray-500">Loading beds...</span>
                            ) : bedsMap[room._id].length === 0 ? (
                              <span className="text-xs text-gray-500">No beds configured</span>
                            ) : (
                              <div className="grid grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2">
                                {bedsMap[room._id].map(bed => (
                                  <div key={bed._id} className="bg-deep border border-glass-border rounded-lg p-2 text-center">
                                    <span className="text-xs text-white block">{bed.bedNumber}</span>
                                    {bedStatusBadge(bed.status)}
                                  </div>
                                ))}
                              </div>
                            )}
                          </td>
                        </tr>
                      )}
                    </>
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
        </>
        )}

        {/* Patient Detail Slide-out */}
        {selectedBed && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-end z-50" onClick={() => setSelectedBed(null)}>
            <div className="w-full max-w-sm bg-gray-900 border-l border-gray-700 h-full overflow-y-auto p-6" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-6"><h2 className="text-lg font-semibold text-white">Bed Details</h2><button onClick={() => setSelectedBed(null)} className="text-gray-400 hover:text-white"><X size={20} /></button></div>
              <div className="space-y-4">
                <div className="bg-gray-800 rounded-xl p-4 text-center">
                  <BedDouble size={32} className={`mx-auto mb-2 ${selectedBed.status === 'occupied' ? 'text-blue-400' : selectedBed.status === 'maintenance' ? 'text-yellow-400' : 'text-green-400'}`} />
                  <p className="text-white font-bold text-lg">{selectedBed.bedNumber}</p>
                  <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${selectedBed.status === 'occupied' ? 'bg-blue-500/20 text-blue-400' : selectedBed.status === 'maintenance' ? 'bg-yellow-500/20 text-yellow-400' : 'bg-green-500/20 text-green-400'}`}>{selectedBed.status}</span>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-gray-400">Room</span><span className="text-white">{selectedBed.roomNumber}</span></div>
                  <div className="flex justify-between"><span className="text-gray-400">Ward</span><span className="text-white">{selectedBed.wardName || '—'}</span></div>
                  {selectedBed.patientName && <div className="flex justify-between"><span className="text-gray-400">Patient</span><span className="text-white flex items-center gap-1"><User size={14} /> {selectedBed.patientName}</span></div>}
                  {selectedBed.admissionDate && <div className="flex justify-between"><span className="text-gray-400">Admitted</span><span className="text-white">{new Date(selectedBed.admissionDate).toLocaleDateString()}</span></div>}
                  {selectedBed.expectedDischarge && <div className="flex justify-between"><span className="text-gray-400">Expected Discharge</span><span className="text-white">{new Date(selectedBed.expectedDischarge).toLocaleDateString()}</span></div>}
                </div>
                {selectedBed.status === 'occupied' && (
                  <button className="w-full py-2.5 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-500">Transfer Patient</button>
                )}
                {selectedBed.status !== 'maintenance' && (
                  <button className="w-full py-2.5 border border-yellow-500/30 text-yellow-400 rounded-lg text-sm hover:bg-yellow-500/10">Mark Maintenance</button>
                )}
              </div>
            </div>
          </div>
        )}

        {showModal && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
            <div className="bg-deep border border-glass-border rounded-2xl w-full max-w-md">
              <div className="flex items-center justify-between p-5 border-b border-glass-border">
                <h2 className="text-lg font-semibold text-white">Add New Room</h2>
                <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-white"><X className="w-5 h-5" /></button>
              </div>
              <form onSubmit={(e) => { e.preventDefault(); handleAdd(); }} className="p-5 space-y-4">
                {formError && <div className="text-red-400 text-sm bg-red-500/10 p-3 rounded-lg">{formError}</div>}
                <div><label className="block text-xs text-gray-400 mb-1">Room Number *</label>
                  <input value={form.roomNumber} onChange={e => setForm({...form, roomNumber: e.target.value})} required className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="block text-xs text-gray-400 mb-1">Room Type</label>
                    <select value={form.roomType} onChange={e => setForm({...form, roomType: e.target.value})} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50">
                      {ROOM_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <div><label className="block text-xs text-gray-400 mb-1">Beds</label>
                    <input type="number" min="1" value={form.bedCount} onChange={e => setForm({...form, bedCount: e.target.value})} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="block text-xs text-gray-400 mb-1">Floor</label>
                    <input type="number" value={form.floorNumber} onChange={e => setForm({...form, floorNumber: e.target.value})} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" />
                  </div>
                  <div><label className="block text-xs text-gray-400 mb-1">Daily Rate (₹)</label>
                    <input type="number" min="0" value={form.dailyRate} onChange={e => setForm({...form, dailyRate: e.target.value})} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" />
                  </div>
                </div>
                <div><label className="block text-xs text-gray-400 mb-1">Ward Name</label>
                  <input value={form.wardName} onChange={e => setForm({...form, wardName: e.target.value})} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" />
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setShowModal(false)} className="flex-1 px-4 py-2.5 border border-glass-border rounded-lg text-gray-300 hover:text-white text-sm">Cancel</button>
                  <button type="submit" disabled={formSubmitting} className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-500 text-sm disabled:opacity-50">
                    {formSubmitting ? 'Adding...' : 'Add Room'}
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