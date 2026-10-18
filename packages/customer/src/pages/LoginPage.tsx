import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/client';
import { useAuthStore } from '../store/auth';
import { Phone, Key, Send, LogIn } from 'lucide-react';

export default function LoginPage() {
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'phone'|'otp'>('phone');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');
  const navigate = useNavigate();
  const login = useAuthStore((s) => s.login);

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      const { data } = await apiClient.post('/auth/send-otp', { phone });
      if (data.success) { setStep('otp'); setMsg('OTP sent to your phone!'); setTimeout(() => setMsg(''), 5000); }
    } catch (err: any) { setError(err.response?.data?.error?.message || 'Failed to send OTP'); }
    finally { setLoading(false); }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault(); setError(''); setLoading(true);
    try {
      const { data } = await apiClient.post('/auth/verify-otp', { phone, otp });
      if (data.success) { login(data.data.token, data.data.user); navigate('/dashboard'); }
    } catch (err: any) { setError(err.response?.data?.error?.message || 'Invalid OTP'); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-void flex items-center justify-center p-4">
      <div className="glass-light rounded-2xl p-8 w-full max-w-md border border-glass-border">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-white">Patient Portal</h1>
          <p className="text-gray-400 text-sm mt-1">{step === 'phone' ? 'Enter your phone to sign in' : 'Enter the OTP sent to your phone'}</p>
        </div>
        {error && <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-lg px-4 py-3 mb-4">{error}</div>}
        {msg && <div className="bg-green-500/10 border border-green-500/20 text-green-400 text-sm rounded-lg px-4 py-3 mb-4">{msg}</div>}

        {step === 'phone' ? (
          <form onSubmit={handleSendOTP} className="space-y-4">
            <div className="flex items-center gap-2 bg-surface border border-glass-border rounded-lg px-3 py-2.5">
              <Phone className="w-4 h-4 text-gray-500" />
              <input type="tel" value={phone} onChange={e => setPhone(e.target.value)} required autoComplete="tel" placeholder="Enter phone number" className="flex-1 bg-transparent text-white text-sm placeholder-gray-500 focus:outline-none" />
            </div>
            <button type="submit" disabled={loading} className="w-full flex items-center justify-center gap-2 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-500 disabled:opacity-50 text-sm">
              <Send className="w-4 h-4" />{loading ? 'Sending...' : 'Send OTP'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOTP} className="space-y-4">
            <div className="flex items-center gap-2 bg-surface border border-glass-border rounded-lg px-3 py-2.5">
              <Key className="w-4 h-4 text-gray-500" />
              <input type="text" value={otp} onChange={e => setOtp(e.target.value)} required autoComplete="one-time-code" placeholder="Enter 6-digit OTP" maxLength={6} className="flex-1 bg-transparent text-white text-sm placeholder-gray-500 focus:outline-none" />
            </div>
            <button type="submit" disabled={loading} className="w-full flex items-center justify-center gap-2 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-500 disabled:opacity-50 text-sm">
              <LogIn className="w-4 h-4" />{loading ? 'Verifying...' : 'Verify OTP'}
            </button>
            <button type="button" onClick={() => { setStep('phone'); setError(''); setMsg(''); }} className="w-full text-sm text-gray-400 hover:text-white">← Change phone number</button>
          </form>
        )}
      </div>
    </div>
  );
}