import { useEffect, useState, useCallback } from 'react';
import DashboardShell from '../../components/layout/DashboardShell';
import apiClient from '../../api/client';
import { Search, Plus, ChevronLeft, ChevronRight, X, Phone, Mail } from 'lucide-react';

interface Patient {
  _id: string;
  medicalRecordNumber: string;
  firstName: string;
  lastName: string;
  gender?: string;
  bloodGroup?: string;
  dateOfBirth?: string;
  contactInfo?: { phone?: string; email?: string };
  registeredAt?: string;
}

export default function PatientsPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    firstName: '', lastName: '', dateOfBirth: '', gender: '', bloodGroup: '',
    maritalStatus: '', phone: '', email: '',
    street: '', city: '', state: '', emergencyName: '', emergencyRelation: '', emergencyPhone: '',
  });
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const perPage = 20;

  const fetchPatients = useCallback(async () => {
    try {
      setLoading(true);
      const params: any = { page, limit: perPage };
      if (search) params.search = search;
      const res = await apiClient.get('/patients', { params });
      if (res.data.success) {
        setPatients(res.data.data);
        setTotal(res.data.meta?.total || 0);
      }
    } catch (err: any) {
      setError('Failed to load patients');
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => { fetchPatients(); }, [fetchPatients]);

  const handleAddPatient = async () => {
    setFormError(null);
    setFormSubmitting(true);
    try {
      await apiClient.post('/patients', {
        firstName: form.firstName,
        lastName: form.lastName,
        dateOfBirth: form.dateOfBirth || undefined,
        gender: form.gender || undefined,
        bloodGroup: form.bloodGroup || undefined,
        maritalStatus: form.maritalStatus || undefined,
        contactInfo: { phone: form.phone, email: form.email },
        address: { street: form.street, city: form.city, state: form.state },
        emergencyContact: { name: form.emergencyName, relationship: form.emergencyRelation, phone: form.emergencyPhone },
      });
      setShowModal(false);
      setForm({ firstName: '', lastName: '', dateOfBirth: '', gender: '', bloodGroup: '', maritalStatus: '', phone: '', email: '', street: '', city: '', state: '', emergencyName: '', emergencyRelation: '', emergencyPhone: '' });
      fetchPatients();
    } catch (err: any) {
      setFormError(err.response?.data?.error?.message || 'Failed to add patient');
    } finally {
      setFormSubmitting(false);
    }
  };

  const totalPages = Math.ceil(total / perPage);

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Patients</h1>
            <p className="text-gray-400 text-sm mt-1">{total} registered patients</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-500 transition-colors"
          >
            <Plus className="w-4 h-4" /> Register Patient
          </button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search by name, MRN, or phone..."
            className="w-full bg-deep border border-glass-border rounded-lg pl-10 pr-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500/50"
          />
        </div>

        {/* Table */}
        {loading ? (
          <div className="text-gray-400 text-center py-12">Loading patients...</div>
        ) : error ? (
          <div className="text-red-400 text-center py-12">{error}</div>
        ) : patients.length === 0 ? (
          <div className="text-gray-400 text-center py-12">No patients found</div>
        ) : (
          <>
            <div className="glass-light rounded-xl overflow-hidden border border-glass-border">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-glass-border text-left">
                    <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">MRN</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Name</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Gender</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Blood</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Phone</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Registered</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-glass-border">
                  {patients.map((p) => (
                    <tr key={p._id} className="hover:bg-white/5 transition-colors cursor-pointer">
                      <td className="px-4 py-3 text-sm text-blue-400 font-mono">{p.medicalRecordNumber}</td>
                      <td className="px-4 py-3 text-sm text-white">{p.firstName} {p.lastName}</td>
                      <td className="px-4 py-3 text-sm text-gray-300 capitalize">{p.gender || '—'}</td>
                      <td className="px-4 py-3 text-sm text-gray-300">{p.bloodGroup || '—'}</td>
                      <td className="px-4 py-3 text-sm text-gray-300">{p.contactInfo?.phone || '—'}</td>
                      <td className="px-4 py-3 text-sm text-gray-400">
                        {p.registeredAt ? new Date(p.registeredAt).toLocaleDateString() : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-400">
                Page {page} of {totalPages || 1}
              </span>
              <div className="flex gap-2">
                <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                  className="p-2 rounded-lg border border-glass-border text-gray-400 hover:text-white disabled:opacity-30">
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page >= totalPages}
                  className="p-2 rounded-lg border border-glass-border text-gray-400 hover:text-white disabled:opacity-30">
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </>
        )}

        {/* Add Patient Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
            <div className="bg-deep border border-glass-border rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between p-5 border-b border-glass-border">
                <h2 className="text-lg font-semibold text-white">Register New Patient</h2>
                <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={(e) => { e.preventDefault(); handleAddPatient(); }} className="p-5 space-y-4">
                {formError && <div className="text-red-400 text-sm bg-red-500/10 p-3 rounded-lg">{formError}</div>}
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="block text-xs text-gray-400 mb-1">First Name *</label>
                    <input value={form.firstName} onChange={e => setForm({...form, firstName: e.target.value})} required
                      className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" />
                  </div>
                  <div><label className="block text-xs text-gray-400 mb-1">Last Name *</label>
                    <input value={form.lastName} onChange={e => setForm({...form, lastName: e.target.value})} required
                      className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div><label className="block text-xs text-gray-400 mb-1">DOB</label>
                    <input type="date" value={form.dateOfBirth} onChange={e => setForm({...form, dateOfBirth: e.target.value})}
                      className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" />
                  </div>
                  <div><label className="block text-xs text-gray-400 mb-1">Gender</label>
                    <select value={form.gender} onChange={e => setForm({...form, gender: e.target.value})}
                      className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50">
                      <option value="">Select</option><option value="male">Male</option><option value="female">Female</option><option value="other">Other</option>
                    </select>
                  </div>
                  <div><label className="block text-xs text-gray-400 mb-1">Blood Group</label>
                    <select value={form.bloodGroup} onChange={e => setForm({...form, bloodGroup: e.target.value})}
                      className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50">
                      <option value="">Select</option>
                      {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(g => <option key={g} value={g}>{g}</option>)}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="block text-xs text-gray-400 mb-1">Phone</label>
                    <input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})}
                      className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" />
                  </div>
                  <div><label className="block text-xs text-gray-400 mb-1">Email</label>
                    <input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})}
                      className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" />
                  </div>
                </div>
                <div><label className="block text-xs text-gray-400 mb-1">Street</label>
                  <input value={form.street} onChange={e => setForm({...form, street: e.target.value})}
                    className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="block text-xs text-gray-400 mb-1">City</label>
                    <input value={form.city} onChange={e => setForm({...form, city: e.target.value})}
                      className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" />
                  </div>
                  <div><label className="block text-xs text-gray-400 mb-1">State</label>
                    <input value={form.state} onChange={e => setForm({...form, state: e.target.value})}
                      className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" />
                  </div>
                </div>
                <p className="text-xs text-gray-500 font-medium pt-2">Emergency Contact</p>
                <div className="grid grid-cols-3 gap-4">
                  <div><label className="block text-xs text-gray-400 mb-1">Name</label>
                    <input value={form.emergencyName} onChange={e => setForm({...form, emergencyName: e.target.value})}
                      className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" />
                  </div>
                  <div><label className="block text-xs text-gray-400 mb-1">Relation</label>
                    <input value={form.emergencyRelation} onChange={e => setForm({...form, emergencyRelation: e.target.value})}
                      className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" />
                  </div>
                  <div><label className="block text-xs text-gray-400 mb-1">Phone</label>
                    <input value={form.emergencyPhone} onChange={e => setForm({...form, emergencyPhone: e.target.value})}
                      className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" />
                  </div>
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setShowModal(false)}
                    className="flex-1 px-4 py-2.5 border border-glass-border rounded-lg text-gray-300 hover:text-white text-sm">Cancel</button>
                  <button type="submit" disabled={formSubmitting}
                    className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-500 text-sm disabled:opacity-50">
                    {formSubmitting ? 'Registering...' : 'Register Patient'}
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