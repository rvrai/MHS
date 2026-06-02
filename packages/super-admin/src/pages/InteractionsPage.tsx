import { useEffect, useState } from 'react';
import { MessageSquare, HelpCircle, Star, AlertCircle, Mail, Inbox } from 'lucide-react';

interface Interaction {
  _id: string; type: 'message' | 'query' | 'review' | 'request';
  from: string; fromType: 'staff' | 'admin' | 'customer'; organisation: string;
  subject: string; body: string; status: 'pending' | 'resolved'; createdAt: string;
}

const MOCK: Interaction[] = [
  { _id: '1', type: 'query', from: 'Dr. Sharma', fromType: 'staff', organisation: 'Test Hospital', subject: 'How to add new patient?', body: 'I need help adding a new patient record.', status: 'pending', createdAt: '2026-05-30T10:00:00Z' },
  { _id: '2', type: 'request', from: 'Admin John', fromType: 'admin', organisation: 'Test Hospital', subject: 'Feature activation request', body: 'Please enable the Radiology module.', status: 'pending', createdAt: '2026-05-30T09:30:00Z' },
  { _id: '3', type: 'review', from: 'Patient Ravi', fromType: 'customer', organisation: 'Test Hospital', subject: 'Great service', body: 'Very happy with the online booking.', status: 'resolved', createdAt: '2026-05-29T14:00:00Z' },
  { _id: '4', type: 'message', from: 'Dr. Patel', fromType: 'staff', organisation: 'Test Hospital', subject: 'Thank you', body: 'The system is working well.', status: 'resolved', createdAt: '2026-05-29T08:00:00Z' },
];

const TYPE_ICONS: Record<string, any> = { message: Mail, query: HelpCircle, review: Star, request: AlertCircle };
const TYPE_COLORS: Record<string, string> = { message: 'text-blue-400 bg-blue-500/10', query: 'text-yellow-400 bg-yellow-500/10', review: 'text-purple-400 bg-purple-500/10', request: 'text-red-400 bg-red-500/10' };

export default function InteractionsPage() {
  const [items, setItems] = useState<Interaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('all');

  useEffect(() => {
    setTimeout(() => { setItems(MOCK); setLoading(false); }, 500);
  }, []);

  const filtered = filter === 'all' ? items : items.filter(i => i.type === filter);
  const pending = items.filter(i => i.status === 'pending').length;

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Interactions</h1>
        <p className="text-gray-400 text-sm mt-1">{pending} pending · Messages, queries, reviews & requests from across the platform</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {(['all','message','query','review','request'] as const).map(t => {
          const Icon = TYPE_ICONS[t] || Inbox;
          const count = t === 'all' ? items.length : items.filter(i => i.type === t).length;
          return (
            <button key={t} onClick={() => setFilter(t)} className={`flex items-center gap-3 p-3 rounded-xl border text-sm capitalize transition-all ${filter === t ? 'border-blue-500/40 bg-blue-600/10 text-blue-400' : 'border-glass-border text-gray-400 hover:text-white'}`}>
              <Icon className="w-4 h-4" />{t} <span className="ml-auto text-xs opacity-60">{count}</span>
            </button>
          );
        })}
      </div>

      {loading ? <div className="text-gray-400 text-center py-12">Loading...</div>
      : filtered.length === 0 ? <div className="text-gray-400 text-center py-12"><Inbox className="w-12 h-12 text-gray-600 mx-auto mb-3" />No interactions found</div>
      : (
        <div className="space-y-3">
          {filtered.map(item => {
            const Icon = TYPE_ICONS[item.type] || Mail;
            return (
              <div key={item._id} className="glass-light rounded-xl p-5 border border-glass-border hover:border-glass-border-hover transition-all">
                <div className="flex items-start gap-4">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${TYPE_COLORS[item.type]}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-white font-medium">{item.subject}</span>
                      <span className={`px-2 py-0.5 text-xs rounded-full ${item.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' : 'bg-green-500/20 text-green-400'}`}>{item.status}</span>
                    </div>
                    <p className="text-gray-400 text-sm mb-2">{item.body}</p>
                    <div className="flex items-center gap-3 text-xs text-gray-500">
                      <span>{item.from} · {item.fromType}</span>
                      <span>{item.organisation}</span>
                      <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}