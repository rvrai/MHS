import { useEffect, useState } from 'react';
import DashboardShell from '../../components/layout/DashboardShell';
import apiClient from '../../api/client';
import { Settings, Building2, Palette, Globe, CreditCard, Save } from 'lucide-react';

interface OrgData {
  name: string; code: string;
  settings?: { primaryColor?: string; secondaryColor?: string; timezone?: string; dateFormat?: string; currency?: string; language?: string; };
  subscription?: { mode: string; rate: number; nextBillingAt?: string; startedAt?: string; };
}

export default function SettingsPage() {
  const [org, setOrg] = useState<OrgData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState<string | null>(null);

  const [primaryColor, setPrimaryColor] = useState('#3B82F6');
  const [secondaryColor, setSecondaryColor] = useState('#8B5CF6');
  const [timezone, setTimezone] = useState('Asia/Kolkata');
  const [dateFormat, setDateFormat] = useState('DD/MM/YYYY');
  const [currency, setCurrency] = useState('INR');
  const [language, setLanguage] = useState('en');

  useEffect(() => {
    (async () => {
      try {
        const res = await apiClient.get('/organizations/me');
        if (res.data.success) {
          const o = res.data.data;
          setOrg(o);
          setPrimaryColor(o.settings?.primaryColor || '#3B82F6');
          setSecondaryColor(o.settings?.secondaryColor || '#8B5CF6');
          setTimezone(o.settings?.timezone || 'Asia/Kolkata');
          setDateFormat(o.settings?.dateFormat || 'DD/MM/YYYY');
          setCurrency(o.settings?.currency || 'INR');
          setLanguage(o.settings?.language || 'en');
        }
      } catch (err: any) { setError('Failed to load settings'); }
      finally { setLoading(false); }
    })();
  }, []);

  const handleSaveBranding = async () => {
    setSaving(true); setSaveMsg(null);
    try {
      await apiClient.put('/organizations/me', { settings: { primaryColor, secondaryColor, timezone, dateFormat, currency, language } });
      setSaveMsg('Settings saved successfully');
      setTimeout(() => setSaveMsg(null), 3000);
    } catch (err: any) { setError('Failed to save settings'); }
    finally { setSaving(false); }
  };

  if (loading) return <DashboardShell><div className="text-gray-400 text-center py-12">Loading settings...</div></DashboardShell>;
  if (error) return <DashboardShell><div className="text-red-400 text-center py-12">{error}</div></DashboardShell>;

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div><h1 className="text-2xl font-bold text-white">Settings</h1><p className="text-gray-400 text-sm mt-1">Manage your organization configuration</p></div>
        {saveMsg && <div className="bg-green-500/10 border border-green-500/20 text-green-400 text-sm rounded-lg px-4 py-3">{saveMsg}</div>}

        {/* Organization Profile */}
        <div className="glass-light rounded-xl p-6 border border-glass-border">
          <div className="flex items-center gap-3 mb-4"><Building2 className="w-5 h-5 text-blue-400" /><h2 className="text-lg font-semibold text-white">Organization Profile</h2></div>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div><span className="text-gray-400">Name:</span> <span className="text-white ml-2">{org?.name}</span></div>
            <div><span className="text-gray-400">Code:</span> <span className="text-white ml-2 font-mono">{org?.code}</span></div>
          </div>
        </div>

        {/* Branding */}
        <div className="glass-light rounded-xl p-6 border border-glass-border">
          <div className="flex items-center gap-3 mb-4"><Palette className="w-5 h-5 text-purple-400" /><h2 className="text-lg font-semibold text-white">Branding</h2></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-xs text-gray-400 mb-1">Primary Color</label><div className="flex gap-2"><input type="color" value={primaryColor} onChange={e => setPrimaryColor(e.target.value)} className="w-10 h-10 rounded-lg border border-glass-border cursor-pointer bg-transparent" /><input value={primaryColor} onChange={e => setPrimaryColor(e.target.value)} className="flex-1 px-3 py-2 bg-surface border border-glass-border rounded-lg text-white text-sm font-mono" /></div></div>
            <div><label className="block text-xs text-gray-400 mb-1">Secondary Color</label><div className="flex gap-2"><input type="color" value={secondaryColor} onChange={e => setSecondaryColor(e.target.value)} className="w-10 h-10 rounded-lg border border-glass-border cursor-pointer bg-transparent" /><input value={secondaryColor} onChange={e => setSecondaryColor(e.target.value)} className="flex-1 px-3 py-2 bg-surface border border-glass-border rounded-lg text-white text-sm font-mono" /></div></div>
          </div>
        </div>

        {/* Localization */}
        <div className="glass-light rounded-xl p-6 border border-glass-border">
          <div className="flex items-center gap-3 mb-4"><Globe className="w-5 h-5 text-green-400" /><h2 className="text-lg font-semibold text-white">Localization</h2></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-xs text-gray-400 mb-1">Timezone</label><select value={timezone} onChange={e => setTimezone(e.target.value)} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm"><option>Asia/Kolkata</option><option>Asia/Dubai</option><option>Europe/London</option><option>America/New_York</option></select></div>
            <div><label className="block text-xs text-gray-400 mb-1">Date Format</label><select value={dateFormat} onChange={e => setDateFormat(e.target.value)} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm"><option>DD/MM/YYYY</option><option>MM/DD/YYYY</option><option>YYYY-MM-DD</option></select></div>
            <div><label className="block text-xs text-gray-400 mb-1">Currency</label><input value={currency} onChange={e => setCurrency(e.target.value.toUpperCase())} maxLength={3} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm font-mono" /></div>
            <div><label className="block text-xs text-gray-400 mb-1">Language</label><select value={language} onChange={e => setLanguage(e.target.value)} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm"><option value="en">EN</option><option value="fr">FR</option><option value="es">ES</option><option value="ar">AR</option><option value="hi">HI</option></select></div>
          </div>
        </div>

        {/* Subscription */}
        <div className="glass-light rounded-xl p-6 border border-glass-border">
          <div className="flex items-center gap-3 mb-4"><CreditCard className="w-5 h-5 text-yellow-400" /><h2 className="text-lg font-semibold text-white">Subscription</h2></div>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div><span className="text-gray-400">Mode:</span> <span className="text-white ml-2 capitalize">{org?.subscription?.mode}</span></div>
            <div><span className="text-gray-400">Rate:</span> <span className="text-white ml-2">₹{org?.subscription?.rate}</span></div>
            <div><span className="text-gray-400">Started:</span> <span className="text-white ml-2">{org?.subscription?.startedAt ? new Date(org.subscription.startedAt).toLocaleDateString() : '—'}</span></div>
            <div><span className="text-gray-400">Next Billing:</span> <span className="text-white ml-2">{org?.subscription?.nextBillingAt ? new Date(org.subscription.nextBillingAt).toLocaleDateString() : '—'}</span></div>
          </div>
        </div>

        <div className="flex justify-end">
          <button onClick={handleSaveBranding} disabled={saving} className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-500 transition-colors disabled:opacity-50">
            <Save className="w-4 h-4" />{saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </div>
    </DashboardShell>
  );
}