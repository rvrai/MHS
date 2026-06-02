import { useEffect, useState } from 'react';
import DashboardShell from '../components/layout/DashboardShell';
import apiClient from '../api/client';
import { User, Save } from 'lucide-react';

export default function ProfilePage() {
  const [profile, setProfile] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ phone: '', address: '' });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const res = await apiClient.get('/staff/profile');
        if (res.data.success) { const d = res.data.data; setProfile(d); setForm({ phone: d.phone || '', address: d.address || '' }); }
      } catch { setError('Failed to load profile'); }
      finally { setLoading(false); }
    })();
  }, []);

  const handleSave = async () => {
    setSaving(true); setMsg('');
    try { await apiClient.put('/staff/profile', form); setEditing(false); setMsg('Profile updated!'); setTimeout(() => setMsg(''), 3000); } catch { setError('Failed to save'); } finally { setSaving(false); }
  };

  if (loading) return <DashboardShell><div className="text-gray-400 text-center py-12">Loading...</div></DashboardShell>;

  return (
    <DashboardShell>
      <div className="space-y-6 max-w-2xl">
        <div><h1 className="text-2xl font-bold text-white">My Profile</h1></div>
        {error && <div className="text-red-400 text-sm bg-red-500/10 p-3 rounded-lg">{error}</div>}
        {msg && <div className="text-green-400 text-sm bg-green-500/10 p-3 rounded-lg">{msg}</div>}
        <div className="glass-light rounded-xl p-6 border border-glass-border space-y-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div><span className="text-gray-400">First Name:</span> <span className="text-white ml-2">{profile.firstName}</span></div>
            <div><span className="text-gray-400">Last Name:</span> <span className="text-white ml-2">{profile.lastName}</span></div>
            <div><span className="text-gray-400">Email:</span> <span className="text-white ml-2">{profile.email}</span></div>
            <div><span className="text-gray-400">Department:</span> <span className="text-white ml-2">{profile.department || '—'}</span></div>
            <div><span className="text-gray-400">Position:</span> <span className="text-white ml-2">{profile.position || '—'}</span></div>
            <div><span className="text-gray-400">Joining Date:</span> <span className="text-white ml-2">{profile.joiningDate ? new Date(profile.joiningDate).toLocaleDateString() : '—'}</span></div>
          </div>
          {!editing ? (
            <>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div><span className="text-gray-400">Phone:</span> <span className="text-white ml-2">{profile.phone || '—'}</span></div>
                <div><span className="text-gray-400">Address:</span> <span className="text-white ml-2">{profile.address || '—'}</span></div>
              </div>
              <button onClick={() => setEditing(true)} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-500">Edit</button>
            </>
          ) : (
            <div className="space-y-3 pt-2 border-t border-glass-border">
              <div><label className="block text-xs text-gray-400 mb-1">Phone</label><input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm" /></div>
              <div><label className="block text-xs text-gray-400 mb-1">Address</label><input value={form.address} onChange={e => setForm({...form, address: e.target.value})} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm" /></div>
              <div className="flex gap-2">
                <button onClick={() => setEditing(false)} className="px-4 py-2 border border-glass-border rounded-lg text-gray-300 text-sm">Cancel</button>
                <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-500 disabled:opacity-50"><Save className="w-4 h-4" />{saving ? 'Saving...' : 'Save'}</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}