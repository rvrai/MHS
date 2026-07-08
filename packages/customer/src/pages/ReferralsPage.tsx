import { useEffect, useState, useCallback } from 'react';
import CustomerShell from '../components/layout/CustomerShell';
import apiClient from '../api/client';
import { Share2, Copy, Check, Link, Gift } from 'lucide-react';

interface Referral {
  _id?: string; code: string; referredName: string; referredContact: string;
  status: 'pending' | 'registered' | 'rewarded'; createdAt: string;
}

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-500/20 text-yellow-400', registered: 'bg-blue-500/20 text-blue-400', rewarded: 'bg-green-500/20 text-green-400',
};

export default function ReferralsPage() {
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [loading, setLoading] = useState(true);
  const [newName, setNewName] = useState('');
  const [newContact, setNewContact] = useState('');
  const [generatedCode, setGeneratedCode] = useState('');
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const fetchReferrals = useCallback(async () => {
    try {
      const { data } = await apiClient.get('/referrals');
      if (data.success) setReferrals(data.data || []);
    } catch {} finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchReferrals(); }, [fetchReferrals]);

  const generateReferral = async () => {
    if (!newName.trim()) return;
    setSubmitting(true);
    try {
      const { data } = await apiClient.post('/referrals', { name: newName, contact: newContact });
      if (data.success) {
        setGeneratedCode(data.data.code);
        setNewName(''); setNewContact('');
        fetchReferrals();
      }
    } catch {} finally { setSubmitting(false); }
  };

  const copyCode = () => {
    navigator.clipboard?.writeText(generatedCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const shareWhatsApp = () => {
    window.open(`https://wa.me/?text=Join%20me%20at%20MHS%20Hospital!%20Use%20my%20referral%20code:%20${generatedCode}`, '_blank');
  };

  return (
    <CustomerShell>
      <div className="space-y-6">
        <div><h1 className="text-2xl font-bold text-white">Referrals</h1><p className="text-gray-400 text-sm mt-1">Share with friends and earn rewards</p></div>

        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
          <h2 className="text-lg font-semibold text-white flex items-center gap-2 mb-4"><Share2 className="w-5 h-5 text-accent" /> Generate Referral Link</h2>
          <div className="space-y-3">
            <input value={newName} onChange={e => setNewName(e.target.value)}
              placeholder="Friend's name" className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm" />
            <input value={newContact} onChange={e => setNewContact(e.target.value)}
              placeholder="Friend's phone or email (optional)" className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm" />
            <button onClick={generateReferral} disabled={submitting || !newName.trim()}
              className="w-full py-2.5 bg-gradient-to-r from-accent to-cyan-600 text-white rounded-lg font-medium text-sm disabled:opacity-50">
              {submitting ? 'Generating...' : 'Generate Referral Code'}
            </button>
          </div>

          {generatedCode && (
            <div className="mt-4 p-4 bg-accent/10 border border-accent/30 rounded-xl">
              <p className="text-xs text-gray-400 mb-2">Your referral code:</p>
              <div className="flex items-center gap-2">
                <code className="flex-1 bg-gray-800 px-3 py-2 rounded-lg text-accent font-mono text-lg">{generatedCode}</code>
                <button onClick={copyCode} className="p-2 bg-gray-800 rounded-lg text-gray-400 hover:text-white" title="Copy">
                  {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
              <button onClick={shareWhatsApp} className="mt-3 w-full py-2 bg-green-600/20 text-green-400 rounded-lg text-sm hover:bg-green-600/30">
                📱 Share via WhatsApp
              </button>
            </div>
          )}
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
          <h2 className="text-lg font-semibold text-white flex items-center gap-2 mb-4"><Gift className="w-5 h-5 text-yellow-400" /> Referral History</h2>
          {loading ? <p className="text-gray-400 text-sm py-4">Loading...</p> :
           referrals.length === 0 ? <p className="text-gray-500 text-sm py-4">No referrals yet. Share with friends to earn rewards!</p> : (
            <div className="space-y-2">
              {referrals.map((r, i) => (
                <div key={r._id || i} className="flex items-center justify-between bg-gray-800/50 rounded-lg p-3">
                  <div>
                    <p className="text-white text-sm">{r.referredName || 'Friend'}</p>
                    <p className="text-gray-500 text-xs">{r.referredContact} · {new Date(r.createdAt).toLocaleDateString('en-IN')}</p>
                  </div>
                  <div className="text-right">
                    <span className={`px-2 py-0.5 text-xs rounded-full ${statusColors[r.status]}`}>{r.status}</span>
                    <p className="text-gray-600 text-xs mt-1 font-mono">{r.code}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </CustomerShell>
  );
}
