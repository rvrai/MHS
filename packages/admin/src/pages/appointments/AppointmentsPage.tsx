import { useEffect, useState, useCallback } from 'react';
import DashboardShell from '../../components/layout/DashboardShell';
import apiClient from '../../api/client';
import { Plus, X, CheckCircle, XCircle, Clock, Calendar } from 'lucide-react';

interface Appointment {
  _id: string;
  patientId: string;
  doctorId?: string;
  appointmentDate: string;
  startTime?: string;
  endTime?: string;
  type: string;
  status: string;
  notes?: string;
  queueNumber?: number;
}

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dateFilter, setDateFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ patientId: '', doctorId: '', appointmentDate: '', startTime: '', endTime: '', type: 'consultation', notes: '' });
  const [formSubmitting, setFormSubmitting] = useState(false);

  const perPage = 20;

  const fetchAppointments = useCallback(async () => {
    setLoading(true);
    try {
      const params: any = { page, limit: perPage };
      if (dateFilter) params.date = dateFilter;
      if (statusFilter) params.status = statusFilter;
      const res = await apiClient.get('/appointments', { params });
      if (res.data.success) {
        setAppointments(res.data.data);
        setTotal(res.data.meta?.total || 0);
      }
    } catch {
      setError('Failed to load appointments');
    } finally {
      setLoading(false);
    }
  }, [page, dateFilter, statusFilter]);

  useEffect(() => { fetchAppointments(); }, [fetchAppointments]);

  const handleCreate = async () => {
    setFormSubmitting(true);
    try {
      await apiClient.post('/appointments', form);
      setShowModal(false);
      setForm({ patientId: '', doctorId: '', appointmentDate: '', startTime: '', endTime: '', type: 'consultation', notes: '' });
      fetchAppointments();
    } catch (err: any) {
      alert(err.response?.data?.error?.message || 'Failed to create');
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleAction = async (id: string, action: string) => {
    try {
      if (action === 'checkIn') await apiClient.patch(`/appointments/${id}/check-in`);
      else if (action === 'cancel') await apiClient.patch(`/appointments/${id}/cancel`, { reason: 'Cancelled by admin' });
      else await apiClient.put(`/appointments/${id}`, { status: action });
      fetchAppointments();
    } catch {
      alert('Failed to update appointment');
    }
  };

  const statusBadge = (status: string) => {
    const colors: Record<string, string> = {
      scheduled: 'bg-blue-500/20 text-blue-400', confirmed: 'bg-emerald-500/20 text-emerald-400',
      checkedIn: 'bg-amber-500/20 text-amber-400', inProgress: 'bg-purple-500/20 text-purple-400',
      completed: 'bg-emerald-500/20 text-emerald-400', cancelled: 'bg-red-500/20 text-red-400',
      noShow: 'bg-gray-500/20 text-gray-400',
    };
    return <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${colors[status] || 'bg-gray-500/20 text-gray-400'}`}>{status}</span>;
  };

  const totalPages = Math.ceil(total / perPage);

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Appointments</h1>
            <p className="text-gray-400 text-sm mt-1">{total} total appointments</p>
          </div>
          <button onClick={() => setShowModal(true)} className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-500">
            <Plus className="w-4 h-4" /> New Appointment
          </button>
        </div>

        {/* Filters */}
        <div className="flex gap-3">
          <input type="date" value={dateFilter} onChange={e => { setDateFilter(e.target.value); setPage(1); }}
            className="bg-deep border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" />
          <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
            className="bg-deep border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50">
            <option value="">All Statuses</option>
            <option value="scheduled">Scheduled</option><option value="confirmed">Confirmed</option>
            <option value="checkedIn">Checked In</option><option value="inProgress">In Progress</option>
            <option value="completed">Completed</option><option value="cancelled">Cancelled</option>
          </select>
        </div>

        {loading ? <div className="text-gray-400 text-center py-12">Loading...</div>
        : error ? <div className="text-red-400 text-center py-12">{error}</div>
        : appointments.length === 0 ? <div className="text-gray-400 text-center py-12">No appointments found</div>
        : (
          <div className="space-y-3">
            {appointments.map(a => (
              <div key={a._id} className="glass-light rounded-xl p-4 border border-glass-border flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                    <Calendar className="w-5 h-5 text-blue-400" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-white font-medium">Patient #{a.patientId?.toString().slice(-6)}</span>
                      {statusBadge(a.status)}
                      {a.queueNumber && <span className="text-xs text-gray-500">Q#{a.queueNumber}</span>}
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-sm text-gray-400">
                      <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{a.startTime} - {a.endTime}</span>
                      <span className="capitalize">{a.type}</span>
                      <span>{new Date(a.appointmentDate).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  {a.status === 'scheduled' && (
                    <button onClick={() => handleAction(a._id, 'checkIn')} className="p-2 text-emerald-400 hover:bg-emerald-500/10 rounded-lg">
                      <CheckCircle className="w-4 h-4" />
                    </button>
                  )}
                  {a.status === 'checkedIn' && (
                    <button onClick={() => handleAction(a._id, 'completed')} className="p-2 text-blue-400 hover:bg-blue-500/10 rounded-lg">
                      <CheckCircle className="w-4 h-4" />
                    </button>
                  )}
                  {a.status !== 'cancelled' && a.status !== 'completed' && (
                    <button onClick={() => handleAction(a._id, 'cancel')} className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg">
                      <XCircle className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-400">Page {page} of {totalPages || 1}</span>
              <div className="flex gap-2">
                <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                  className="px-3 py-1.5 rounded border border-glass-border text-gray-400 text-sm disabled:opacity-30">Previous</button>
                <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page >= totalPages}
                  className="px-3 py-1.5 rounded border border-glass-border text-gray-400 text-sm disabled:opacity-30">Next</button>
              </div>
            </div>
          </div>
        )}

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
            <div className="bg-deep border border-glass-border rounded-2xl w-full max-w-md">
              <div className="flex items-center justify-between p-5 border-b border-glass-border">
                <h2 className="text-lg font-semibold text-white">New Appointment</h2>
                <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-white"><X className="w-5 h-5" /></button>
              </div>
              <form onSubmit={e => { e.preventDefault(); handleCreate(); }} className="p-5 space-y-4">
                <div><label className="block text-xs text-gray-400 mb-1">Patient ID *</label>
                  <input value={form.patientId} onChange={e => setForm({...form, patientId: e.target.value})} required
                    className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" />
                </div>
                <div><label className="block text-xs text-gray-400 mb-1">Doctor ID</label>
                  <input value={form.doctorId} onChange={e => setForm({...form, doctorId: e.target.value})}
                    className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" />
                </div>
                <div><label className="block text-xs text-gray-400 mb-1">Date *</label>
                  <input type="date" value={form.appointmentDate} onChange={e => setForm({...form, appointmentDate: e.target.value})} required
                    className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="block text-xs text-gray-400 mb-1">Start Time</label>
                    <input type="time" value={form.startTime} onChange={e => setForm({...form, startTime: e.target.value})}
                      className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" />
                  </div>
                  <div><label className="block text-xs text-gray-400 mb-1">End Time</label>
                    <input type="time" value={form.endTime} onChange={e => setForm({...form, endTime: e.target.value})}
                      className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" />
                  </div>
                </div>
                <div><label className="block text-xs text-gray-400 mb-1">Type</label>
                  <select value={form.type} onChange={e => setForm({...form, type: e.target.value})}
                    className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50">
                    <option value="consultation">Consultation</option><option value="followUp">Follow Up</option>
                    <option value="emergency">Emergency</option><option value="routine">Routine</option>
                  </select>
                </div>
                <div><label className="block text-xs text-gray-400 mb-1">Notes</label>
                  <textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} rows={2}
                    className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" />
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setShowModal(false)} className="flex-1 px-4 py-2.5 border border-glass-border rounded-lg text-gray-300 text-sm">Cancel</button>
                  <button type="submit" disabled={formSubmitting} className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg font-medium text-sm disabled:opacity-50">
                    {formSubmitting ? 'Creating...' : 'Create Appointment'}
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