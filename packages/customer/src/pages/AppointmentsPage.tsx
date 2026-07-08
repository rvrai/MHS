import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import CustomerShell from '../components/layout/CustomerShell';
import apiClient from '../api/client';
import { Plus, Calendar, Clock, X, AlertCircle } from 'lucide-react';

interface Appointment {
  _id: string; doctorId?: { _id: string; firstName: string; lastName: string };
  appointmentDate: string; timeSlot: string; reason: string;
  status: 'scheduled' | 'confirmed' | 'checked_in' | 'completed' | 'cancelled';
  cancellationReason?: string;
}

const statusColors: Record<string, string> = {
  scheduled: 'bg-blue-500/20 text-blue-400', confirmed: 'bg-green-500/20 text-green-400',
  checked_in: 'bg-purple-500/20 text-purple-400', completed: 'bg-gray-500/20 text-gray-400',
  cancelled: 'bg-red-500/20 text-red-400',
};

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showBook, setShowBook] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ doctorId: '', departmentId: '', appointmentDate: '', timeSlot: '', reason: '' });
  const [step, setStep] = useState(1);
  const [hospitals, setHospitals] = useState<any[]>([]);
  const [selectedHospital, setSelectedHospital] = useState('');
  const navigate = useNavigate();

  const fetchAppointments = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await apiClient.get('/appointments');
      if (data.success) setAppointments(data.data || []);
    } catch { setError('Failed to load appointments'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchAppointments(); }, [fetchAppointments]);

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault(); setSubmitting(true); setError(null);
    try {
      await apiClient.post('/appointments', form);
      setShowBook(false); fetchAppointments();
    } catch (err: any) { setError(err.response?.data?.error?.message || 'Booking failed'); }
    finally { setSubmitting(false); }
  };

  const handleCancel = async (id: string) => {
    if (!confirm('Cancel this appointment?')) return;
    try { await apiClient.delete(`/appointments/${id}`); fetchAppointments(); }
    catch { alert('Failed to cancel'); }
  };

  const timeSlots = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00'];

  return (
    <CustomerShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div><h1 className="text-2xl font-bold text-white">My Appointments</h1><p className="text-gray-400 text-sm mt-1">{appointments.length} appointments</p></div>
          <button onClick={() => setShowBook(true)} className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-accent to-cyan-600 text-white rounded-lg font-medium text-sm hover:shadow-glow-accent transition-all">
            <Plus className="w-4 h-4" /> Book Appointment
          </button>
        </div>

        {error && <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 text-red-400 text-sm flex items-center gap-2"><AlertCircle className="w-4 h-4" /> {error}</div>}

        {loading ? <div className="text-gray-400 text-center py-12">Loading...</div> :
         appointments.length === 0 ? (
          <div className="text-center py-16"><Calendar className="w-12 h-12 text-gray-600 mx-auto mb-3" /><p className="text-gray-400">No appointments yet</p><button onClick={() => setShowBook(true)} className="mt-4 px-4 py-2 bg-accent/20 text-accent rounded-lg text-sm hover:bg-accent/30">Book your first appointment</button></div>
        ) : (
          <div className="space-y-3">
            {appointments.map(a => (
              <div key={a._id} className="bg-gray-900 border border-gray-800 rounded-xl p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white font-medium">{a.doctorId ? `Dr. ${a.doctorId.firstName} ${a.doctorId.lastName}` : 'General Consultation'}</p>
                    <p className="text-gray-400 text-sm mt-0.5">{a.reason || 'No reason provided'}</p>
                    <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                      <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {new Date(a.appointmentDate).toLocaleDateString('en-IN')}</span>
                      <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {a.timeSlot}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2.5 py-1 text-xs rounded-full ${statusColors[a.status]}`}>{a.status.replace('_', ' ')}</span>
                    {a.status === 'scheduled' && (
                      <button onClick={() => handleCancel(a._id)} className="text-red-400 hover:text-red-300 text-xs underline">Cancel</button>
                    )}
                  </div>
                </div>
                {a.cancellationReason && <p className="text-xs text-gray-600 mt-2">Reason: {a.cancellationReason}</p>}
              </div>
            ))}
          </div>
        )}

        {showBook && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
            <div className="bg-gray-900 border border-gray-700 rounded-2xl w-full max-w-md">
              <div className="flex items-center justify-between p-5 border-b border-gray-700">
                <h2 className="text-lg font-semibold text-white">Book Appointment</h2>
                <button onClick={() => { setShowBook(false); setStep(1); }} className="text-gray-400 hover:text-white"><X className="w-5 h-5" /></button>
              </div>
              {/* Progress */}
              <div className="flex items-center px-5 pt-4 gap-1">
                {[1,2,3,4].map(s => (
                  <div key={s} className="flex items-center flex-1">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${step >= s ? 'bg-accent text-white' : 'bg-gray-700 text-gray-500'}`}>{s}</div>
                    {s < 4 && <div className={`flex-1 h-0.5 mx-1 ${step > s ? 'bg-accent' : 'bg-gray-700'}`} />}
                  </div>
                ))}
              </div>
              <div className="flex px-5 pt-1 pb-4 text-[10px] text-gray-500 justify-between">
                <span className={step >= 1 ? 'text-accent' : ''}>Hospital</span>
                <span className={step >= 2 ? 'text-accent' : ''}>Doctor</span>
                <span className={step >= 3 ? 'text-accent' : ''}>Date/Time</span>
                <span className={step >= 4 ? 'text-accent' : ''}>Confirm</span>
              </div>

              <div className="p-5 space-y-4 max-h-96 overflow-y-auto">
                {step === 1 && (<>
                  <div><label className="block text-sm text-gray-300 mb-2">Select Hospital</label>
                    <div className="space-y-2">
                      {[{ _id: 'mhs', name: 'MHS Main Hospital', code: 'MHS' }, { _id: 'city', name: 'MHS City Clinic', code: 'CITY' }].map((h: any) => (
                        <button key={h._id} onClick={() => { setSelectedHospital(h._id); setStep(2); }}
                          className={`w-full text-left p-3 rounded-lg border transition-colors ${selectedHospital === h._id ? 'border-accent bg-accent/10' : 'border-gray-700 hover:border-gray-600'}`}>
                          <p className="text-white text-sm font-medium">{h.name}</p><p className="text-gray-500 text-xs">{h.code}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                </>)}

                {step === 2 && (<>
                  <div><label className="block text-sm text-gray-300 mb-2">Select Department</label>
                    <div className="space-y-2">
                      {['General Medicine', 'Pediatrics', 'Cardiology', 'Orthopedics', 'Gynecology', 'Dermatology', 'ENT', 'Ophthalmology'].map(dept => (
                        <button key={dept} onClick={() => { setForm({...form, departmentId: dept}); setStep(3); }}
                          className="w-full text-left p-3 rounded-lg border border-gray-700 hover:border-gray-600 text-white text-sm">{dept}</button>
                      ))}
                    </div>
                  </div>
                </>)}

                {step === 3 && (<>
                  <div className="grid grid-cols-2 gap-3">
                    <div><label className="block text-xs text-gray-400 mb-1">Date *</label><input type="date" value={form.appointmentDate} onChange={e => setForm({...form, appointmentDate: e.target.value})} required className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm" /></div>
                    <div><label className="block text-xs text-gray-400 mb-1">Time Slot</label><select value={form.timeSlot} onChange={e => setForm({...form, timeSlot: e.target.value})} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm">{timeSlots.map(t => <option key={t} value={t}>{t}</option>)}</select></div>
                  </div>
                  <div><label className="block text-xs text-gray-400 mb-1">Doctor (ID)</label><input value={form.doctorId} onChange={e => setForm({...form, doctorId: e.target.value})} placeholder="Enter doctor ID" className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm" /></div>
                  <button onClick={() => setStep(4)} disabled={!form.appointmentDate} className="w-full py-2.5 bg-accent text-white rounded-lg text-sm font-medium disabled:opacity-50">Continue</button>
                </>)}

                {step === 4 && (<>
                  <div className="bg-gray-800 rounded-xl p-4 space-y-2 text-sm">
                    <div className="flex justify-between"><span className="text-gray-400">Hospital</span><span className="text-white">{selectedHospital === 'mhs' ? 'MHS Main' : 'MHS City'}</span></div>
                    <div className="flex justify-between"><span className="text-gray-400">Department</span><span className="text-white">{form.departmentId}</span></div>
                    <div className="flex justify-between"><span className="text-gray-400">Date</span><span className="text-white">{form.appointmentDate}</span></div>
                    <div className="flex justify-between"><span className="text-gray-400">Time</span><span className="text-white">{form.timeSlot || 'Not selected'}</span></div>
                  </div>
                  <div><label className="block text-xs text-gray-400 mb-1">Reason for Visit</label><textarea value={form.reason} onChange={e => setForm({...form, reason: e.target.value})} rows={2} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm resize-none" /></div>
                  <button onClick={handleBook} disabled={submitting} className="w-full py-2.5 bg-gradient-to-r from-accent to-cyan-600 text-white rounded-lg text-sm font-medium disabled:opacity-50">{submitting ? 'Booking...' : 'Confirm & Book'}</button>
                </>)}
              </div>

              <div className="p-5 pt-0 flex gap-3">
                {step > 1 && <button onClick={() => setStep(s => s - 1)} className="flex-1 px-4 py-2.5 border border-gray-700 rounded-lg text-gray-300 text-sm">Back</button>}
                <button onClick={() => { setShowBook(false); setStep(1); }} className="flex-1 px-4 py-2.5 border border-gray-700 rounded-lg text-gray-300 text-sm">Cancel</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </CustomerShell>
  );
}
