import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/client';
import { useAuthStore } from '../store/auth';
import { LogIn } from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const login = useAuthStore(s => s.login);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      const { data } = await apiClient.post('/auth/login', { email, password });
      if (data.success) { login(data.data.token, data.data.user); navigate('/dashboard'); }
    } catch (err: any) { setError(err.response?.data?.error?.message || 'Login failed'); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-void flex items-center justify-center p-4">
      <div className="glass-light rounded-2xl p-8 w-full max-w-md border border-glass-border">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-white">Staff Portal</h1>
          <p className="text-gray-400 text-sm mt-1">Sign in to your account</p>
        </div>
        {error && <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-lg px-4 py-3 mb-4">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div><label className="block text-xs text-gray-400 mb-1">Email</label><input type="email" value={email} onChange={e => setEmail(e.target.value)} required className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-blue-500/50" /></div>
          <div><label className="block text-xs text-gray-400 mb-1">Password</label><input type="password" value={password} onChange={e => setPassword(e.target.value)} required autoComplete="current-password" className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-blue-500/50" /></div>
          <button type="submit" disabled={loading} className="w-full flex items-center justify-center gap-2 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-500 disabled:opacity-50"><LogIn className="w-4 h-4" />{loading ? 'Signing in...' : 'Sign In'}</button>
        </form>
      </div>
    </div>
  );
}