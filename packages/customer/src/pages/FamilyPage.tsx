import { useEffect, useState } from 'react';
import apiClient from '../api/client';
import { Users, UserPlus, Shield, Link, Unlink, Mail, Phone } from 'lucide-react';

interface FamilyMember {
  _id: string; firstName: string; lastName: string; relationship: string;
  emailHash?: string; phoneHash?: string; consentStatus: 'pending' | 'approved' | 'rejected';
}

export default function FamilyPage() {
  const [members, setMembers] = useState<FamilyMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [showLink, setShowLink] = useState(false);
  const [linkEmail, setLinkEmail] = useState('');
  const [linkRelation, setLinkRelation] = useState('spouse');
  const [linkLoading, setLinkLoading] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => { fetchMembers(); }, []);

  const fetchMembers = async () => {
    try { const { data } = await apiClient.get('/family'); setMembers(data.data || []); }
    catch {} finally { setLoading(false); }
  };

  const sendLinkRequest = async (e: React.FormEvent) => {
    e.preventDefault(); setLinkLoading(true); setMsg('');
    try {
      const { data } = await apiClient.post('/family/link', { email: linkEmail, relationship: linkRelation });
      setMsg(data.message || 'Link request sent!'); setShowLink(false); setLinkEmail('');
      fetchMembers();
    } catch (err: any) { setMsg(err.response?.data?.error?.message || 'Failed to send request'); }
    finally { setLinkLoading(false); }
  };

  const handleUnlink = async (id: string) => {
    if (!confirm('Remove this family member?')) return;
    try { await apiClient.delete('/family/' + id); fetchMembers(); }
    catch { alert('Failed to unlink'); }
  };

  const cs: Record<string,string> = { pending: 'bg-yellow-500/20 text-yellow-400', approved: 'bg-green-500/20 text-green-400', rejected: 'bg-red-500/20 text-red-400' };

  return (
    <div className="min-h-screen bg-gray-950 text-white p-6">
      <div className="max-w-3xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div><h1 className="text-3xl font-bold">Family Members</h1><p className="text-gray-400 mt-1">Manage linked family accounts</p></div>
          <button onClick={()=>setShowLink(true)} className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl font-semibold flex items-center gap-2"><UserPlus size={20} /> Link Member</button>
        </div>

        {loading && <p className="text-center py-12 text-gray-400">Loading...</p>}

        {!loading && members.length === 0 && (
          <div className="text-center py-12 bg-gray-900 rounded-2xl">
            <Users size={48} className="mx-auto mb-4 text-gray-600" />
            <h3 className="text-xl font-semibold text-gray-300">No Family Members</h3>
            <p className="text-gray-500 mt-2">Link your family members to access their records</p>
          </div>
        )}

        <div className="space-y-3">
          {members.map(m => (
            <div key={m._id} className="bg-gray-900 border border-gray-800 rounded-2xl p-5 flex justify-between items-center">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-600/20 rounded-full flex items-center justify-center text-blue-400 font-bold text-lg">
                  {m.firstName[0]}{m.lastName[0]}
                </div>
                <div>
                  <h3 className="font-semibold text-lg">{m.firstName} {m.lastName}</h3>
                  <p className="text-gray-400 text-sm capitalize">{m.relationship}</p>
                  <span className={'px-2 py-0.5 rounded-full text-xs mt-1 inline-block ' + (cs[m.consentStatus] || '')}>{m.consentStatus}</span>
                </div>
              </div>
              <button onClick={()=>handleUnlink(m._id)} className="p-2 hover:bg-red-500/10 rounded-lg text-red-400" title="Unlink"><Unlink size={18} /></button>
            </div>
          ))}
        </div>

        {showLink && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={()=>setShowLink(false)}>
            <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6 w-full max-w-md mx-4" onClick={e=>e.stopPropagation()}>
              <div className="flex justify-between mb-4"><h2 className="text-xl font-bold">Link Family Member</h2><button onClick={()=>setShowLink(false)}>✕</button></div>
              {msg && <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-3 text-blue-400 text-sm mb-4">{msg}</div>}
              <form onSubmit={sendLinkRequest}>
                <label className="block text-sm text-gray-400 mb-2">Family Member Email</label>
                <div className="flex items-center bg-gray-800 rounded-xl px-3 mb-4"><Mail size={16} className="text-gray-500" /><input type="email" required value={linkEmail} onChange={e=>setLinkEmail(e.target.value)} className="w-full bg-transparent p-3 text-white outline-none" placeholder="family@example.com" /></div>
                <label className="block text-sm text-gray-400 mb-2">Relationship</label>
                <select value={linkRelation} onChange={e=>setLinkRelation(e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded-xl p-3 text-white mb-4">
                  <option value="spouse">Spouse</option><option value="child">Child</option><option value="parent">Parent</option><option value="sibling">Sibling</option><option value="other">Other</option>
                </select>
                <button type="submit" disabled={linkLoading} className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2">
                  <Link size={18} /> {linkLoading ? 'Sending...' : 'Send Link Request'}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}