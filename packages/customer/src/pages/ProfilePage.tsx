import { useEffect, useState } from 'react';
import CustomerShell from '../components/layout/CustomerShell';
import apiClient from '../api/client';
import { User, Save, Edit } from 'lucide-react';

export default function ProfilePage() {
  const [profile, setProfile] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ phone: '', address: '' });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const res = await apiClient.get('/customer/profile');
        if (res.data.success) { const d = res.data.data; setProfile(d); setForm({ phone: d.phone || '', address: d.address || '' }); }
      } catch {}
      finally { setLoading(false); }
    })();
  }, []);

  const handleSave = async () => {
    setSaving(true); setMsg('');
    try { await apiClient.put('/customer/profile', form); setEditing(false); setMsg('Profile updated!'); setTimeout(() => setMsg(''), 3000); } catch {}
    finally { setSaving(false); }
  };

  if (loading) return <CustomerShell><div className="text-gray-400 text-center py-12">Loading...</div></CustomerShell>;

  return (
    <CustomerShell>
      <div className="space-y-6 max-w-2xl">
        <div><h1 className="text-2xl font-bold text-white">My Profile</h1></div>
        {msg && <div className="bg-green-500/10 border border-green-500/20 text-green-400 text-sm rounded-lg px-4 py-3">{msg}</div>}
        <div className="glass-light rounded-xl p-6 border border-glass-border">
          <div className="flex items-center gap-3 mb-4"><div className="w-12 h-12 rounded-full bg-blue-500/20 flex items-center justify-center"><User className="w-6 h-6 text-blue-400" /></div><div><h2 className="text-white font-semibold">{profile.firstName} {profile.lastName}</h2><p className="text-gray-400 text-sm">Patient</p></div></div>
          <div className="grid grid-cols-2 gap-4 text-sm border-t border-glass-border pt-4">
            <div><span className="text-gray-400">Phone:</span> <span className="text-white ml-2">{profile.phone || '—'}</span></div>
            <div><span className="text-gray-400">DOB:</span> <span className="text-white ml-2">{profile.dateOfBirth ? new Date(profile.dateOfBirth).toLocaleDateString() : '—'}</span></div>
            <div><span className="text-gray-400">Gender:</span> <span className="text-white ml-2">{profile.gender || '—'}</span></div>
            <div><span className="text-gray-400">Blood Group:</span> <span className="text-white ml-2">{profile.bloodGroup || '—'}</span></div>
            <div className="col-span-2"><span className="text-gray-400">Address:</span> <span className="text-white ml-2">{profile.address || '—'}</span></div>
          </div>
          {!editing ? (
            <button onClick={() => setEditing(true)} className="mt-4 flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-500"><Edit className="w-4 h-4" />Edit Profile</button>
          ) : (
            <div className="mt-4 space-y-3 pt-4 border-t border-glass-border">
              <div><label className="block text-xs text-gray-400 mb-1">Phone</label><input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm" /></div>
              <div><label className="block text-xs text-gray-400 mb-1">Address</label><input value={form.address} onChange={e => setForm({...form, address: e.target.value})} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm" /></div>
              <div className="flex gap-2"><button onClick={() => setEditing(false)} className="px-4 py-2 border border-glass-border rounded-lg text-gray-300 text-sm">Cancel</button><button onClick={handleSave} disabled={saving} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-500 disabled:opacity-50"><Save className="w-4 h-4" />{saving ? 'Saving...' : 'Save'}</button></div>
            </div>
          )}
        </div>
      </div>
    </CustomerShell>
  );
}