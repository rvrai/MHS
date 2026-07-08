import { useEffect, useState, useCallback } from 'react';
import apiClient from '../api/client';
import { Search, BedDouble, Building2 } from 'lucide-react';

interface Bed {
  _id: string;
  bedNumber: string;
  status: 'available' | 'occupied' | 'maintenance';
  patientName?: string;
  admissionDate?: string;
}

interface Room {
  _id: string;
  roomNumber: string;
  roomType: string;
  wardName?: string;
  floorNumber?: number;
  bedCount: number;
  occupiedBeds: number;
  beds?: Bed[];
}

export default function BedOccupancyPage() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedRoom, setExpandedRoom] = useState<string | null>(null);
  const [bedsMap, setBedsMap] = useState<Record<string, Bed[]>>({});
  const [stats, setStats] = useState({ totalBeds: 0, occupied: 0, available: 0 });
  const [wardFilter, setWardFilter] = useState('all');

  const fetchRooms = useCallback(async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (wardFilter !== 'all') params.wardName = wardFilter;
      const { data } = await apiClient.get('/rooms/bed-occupancy', { params });
      if (data.success) {
        setRooms(data.data?.rooms || []);
        setStats(data.data?.stats || { totalBeds: 0, occupied: 0, available: 0 });
      }
    } catch {} finally { setLoading(false); }
  }, [wardFilter]);

  useEffect(() => { fetchRooms(); }, [fetchRooms]);

  const toggleExpand = async (roomId: string) => {
    if (expandedRoom === roomId) { setExpandedRoom(null); return; }
    setExpandedRoom(roomId);
    if (!bedsMap[roomId]) {
      try {
        const { data } = await apiClient.get(`/rooms/${roomId}/beds`);
        setBedsMap(prev => ({ ...prev, [roomId]: data.data || [] }));
      } catch {}
    }
  };

  const bedColor = (status: string) => {
    if (status === 'occupied') return 'bg-blue-500/30 border-blue-400 text-blue-200';
    if (status === 'maintenance') return 'bg-yellow-500/30 border-yellow-400 text-yellow-200';
    return 'bg-green-500/20 border-green-400 text-green-200';
  };

  const occupancyPct = stats.totalBeds > 0 ? Math.round((stats.occupied / stats.totalBeds) * 100) : 0;

  const wards = [...new Set(rooms.map(r => r.wardName).filter(Boolean))];

  return (
    <div className="min-h-screen bg-gray-950 text-white p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Bed Occupancy</h1>
          <p className="text-gray-400 mt-1">Real-time bed availability — view only</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
            <p className="text-gray-400 text-sm">Total Beds</p>
            <p className="text-3xl font-bold mt-1">{stats.totalBeds}</p>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
            <p className="text-gray-400 text-sm">Occupied</p>
            <p className="text-3xl font-bold text-blue-400 mt-1">{stats.occupied}</p>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
            <p className="text-gray-400 text-sm">Available</p>
            <p className="text-3xl font-bold text-green-400 mt-1">{stats.available}</p>
          </div>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-gray-400">Occupancy</span>
            <span className="text-sm font-medium text-white">{occupancyPct}%</span>
          </div>
          <div className="h-3 bg-gray-800 rounded-full overflow-hidden">
            <div className="h-full bg-blue-500 rounded-full transition-all" style={{ width: `${occupancyPct}%` }} />
          </div>
        </div>

        {wards.length > 0 && (
          <div className="flex gap-2 flex-wrap">
            <button onClick={() => setWardFilter('all')}
              className={`px-3 py-1.5 text-sm rounded-lg ${wardFilter === 'all' ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30' : 'text-gray-400 border border-gray-800 hover:text-white'}`}>
              All Wards
            </button>
            {wards.map(w => (
              <button key={w} onClick={() => setWardFilter(w || '')}
                className={`px-3 py-1.5 text-sm rounded-lg ${wardFilter === w ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30' : 'text-gray-400 border border-gray-800 hover:text-white'}`}>
                {w}
              </button>
            ))}
          </div>
        )}

        {loading ? <div className="text-gray-400 text-center py-12">Loading...</div> : rooms.length === 0 ? <div className="text-gray-400 text-center py-12">No rooms found</div> : (
          <div className="space-y-3">
            {rooms.map(room => (
              <div key={room._id} className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
                <button onClick={() => toggleExpand(room._id)} className="w-full p-4 flex items-center justify-between hover:bg-white/5 transition-colors text-left">
                  <div className="flex items-center gap-3">
                    <Building2 className="w-5 h-5 text-gray-500" />
                    <div>
                      <span className="text-white font-medium">{room.roomNumber}</span>
                      <span className="text-gray-400 text-sm ml-2 capitalize">{room.roomType}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-sm text-gray-400">{room.occupiedBeds}/{room.bedCount} occupied</span>
                    <div className="flex gap-1">
                      {Array.from({ length: room.bedCount }).map((_, i) => (
                        <div key={i} className={`w-2.5 h-2.5 rounded-full ${i < room.occupiedBeds ? 'bg-blue-500' : 'bg-gray-700'}`} />
                      ))}
                    </div>
                  </div>
                </button>

                {expandedRoom === room._id && (
                  <div className="px-4 pb-4 border-t border-gray-800 pt-4">
                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
                      {(bedsMap[room._id] || []).length === 0 ? (
                        <span className="text-gray-500 text-sm col-span-full">No beds configured</span>
                      ) : (
                        bedsMap[room._id]?.map(bed => (
                          <div key={bed._id} className={`rounded-xl p-3 text-center border ${bedColor(bed.status)}`}>
                            <BedDouble className="w-4 h-4 mx-auto mb-1" />
                            <span className="text-xs block font-medium">{bed.bedNumber}</span>
                            {(bed.patientName) && (
                              <span className="text-xs opacity-70 truncate block mt-0.5">{bed.patientName}</span>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}