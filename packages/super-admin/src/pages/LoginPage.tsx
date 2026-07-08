import { useState } from 'react';
import { useAuthStore } from '../store/auth';
import { Navigate } from 'react-router-dom';

export default function LoginPage() {
  const { token, login, loading, error } = useAuthStore();
  const [userId, setUserId] = useState('admin');
  const [password, setPassword] = useState('');

  if (token) return <Navigate to="/dashboard" replace />;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login(userId, password);
  };

  return (
    <div className="min-h-screen bg-bg-void flex items-center justify-center p-4">
      <div className="bg-glass-medium backdrop-blur-glass-lg border border-glass-border rounded-2xl shadow-glass-xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-text-primary mb-2">MHS</h1>
          <p className="text-text-secondary">Super Admin Panel</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-text-secondary mb-1">User ID</label>
            <input
              type="text"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              className="w-full h-10 px-3 rounded-md bg-bg-deep/60 border border-glass-border text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              required
              autoComplete="username"
            />
          </div>

          <div>
            <label className="block text-sm text-text-secondary mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full h-10 px-3 rounded-md bg-bg-deep/60 border border-glass-border text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              required
              autoComplete="current-password"
            />
          </div>

          {error && (
            <div className="bg-error/10 border border-error/20 text-error text-sm rounded-md px-3 py-2">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full h-10 rounded-md bg-gradient-to-br from-primary to-primary-hover text-white font-medium hover:shadow-lg hover:shadow-primary/40 transition-all disabled:opacity-50"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
