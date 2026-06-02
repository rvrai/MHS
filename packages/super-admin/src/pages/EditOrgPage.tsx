import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import apiClient from '../api/client';
import { useAuthStore } from '../store/auth';
import { ArrowLeft, Save, Building2, User, Key, Eye, EyeOff, Upload, Image } from 'lucide-react';
import ThemeInput from '../components/ui/ThemeInput';
import ThemeSelect from '../components/ui/ThemeSelect';

interface OrgData {
  _id: string;
  name: string;
  code: string;
  status: string;
  subscription: { mode: string; rate: number };
  ownerUserId?: {
    _id: string;
    firstName: string;
    lastName: string;
    emailHash?: string;
  };
  settings?: {
    logo?: string | null;
    favicon?: string | null;
    primaryColor?: string;
    secondaryColor?: string;
    timezone?: string;
    dateFormat?: string;
    currency?: string;
    language?: string;
  };
}

const TIMEZONES = [
  'Asia/Kolkata', 'Asia/Dubai', 'Asia/Singapore', 'Asia/Tokyo',
  'Europe/London', 'Europe/Paris', 'Europe/Berlin',
  'America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles',
  'Australia/Sydney', 'Pacific/Auckland',
  'Africa/Cairo', 'Africa/Lagos', 'Africa/Nairobi',
];

const DATE_FORMATS = ['DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD'];
const LANGUAGES = ['en', 'fr', 'es', 'de', 'ar', 'hi', 'pt', 'zh'];

export default function EditOrgPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { token } = useAuthStore();

  const [org, setOrg] = useState<OrgData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Form state
  const [name, setName] = useState('');
  const [ownerFirstName, setOwnerFirstName] = useState('');
  const [ownerLastName, setOwnerLastName] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [ownerPhone, setOwnerPhone] = useState('');
  const [ownerPassword, setOwnerPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [logo, setLogo] = useState('');
  const [logoPreview, setLogoPreview] = useState('');
  const [faviconPreview, setFaviconPreview] = useState('');
  const [favicon, setFavicon] = useState('');
  const [primaryColor, setPrimaryColor] = useState('#3B82F6');
  const [secondaryColor, setSecondaryColor] = useState('#8B5CF6');
  const [timezone, setTimezone] = useState('Asia/Kolkata');
  const [dateFormat, setDateFormat] = useState('DD/MM/YYYY');
  const [currency, setCurrency] = useState('INR');
  const [language, setLanguage] = useState('en');

  const logoFileRef = useRef<HTMLInputElement>(null);
  const faviconFileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!token) { navigate('/login'); return; }
    fetchOrg();
  }, [token, id]);

  const fetchOrg = async () => {
    setLoading(true);
    try {
      const { data } = await apiClient.get(`/organizations/${id}`);
      if (data.success) {
        const orgData = data.data;
        setOrg(orgData);
        setName(orgData.name || '');
        setOwnerFirstName(orgData.ownerUserId?.firstName || '');
        setOwnerLastName(orgData.ownerUserId?.lastName || '');
        setOwnerEmail(orgData.ownerEmail || orgData.meta?.ownerEmail || '');
        setOwnerPhone('');
        setLogo(orgData.settings?.logo || '');
        setLogoPreview(orgData.settings?.logo || '');
        setFavicon(orgData.settings?.favicon || '');
        setFaviconPreview(orgData.settings?.favicon || '');
        setPrimaryColor(orgData.settings?.primaryColor || '#3B82F6');
        setSecondaryColor(orgData.settings?.secondaryColor || '#8B5CF6');
        setTimezone(orgData.settings?.timezone || 'Asia/Kolkata');
        setDateFormat(orgData.settings?.dateFormat || 'DD/MM/YYYY');
        setCurrency(orgData.settings?.currency || 'INR');
        setLanguage(orgData.settings?.language || 'en');
      }
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to load organization');
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (file: File, type: 'logo' | 'favicon') => {
    setUploadError(null);
    const fd = new FormData();
    fd.append('file', file);
    fd.append('orgCode', org?.code || 'ORG');
    fd.append('type', type);
    try {
      const res = await apiClient.post('/upload/organization-image', fd);
      if (res.data?.data?.url) {
        const url = res.data.data.url;
        if (type === 'logo') { setLogo(url); setLogoPreview(url); }
        else { setFavicon(url); setFaviconPreview(url); }
      } else {
        setUploadError(`Failed to upload ${type}. Server did not return a URL.`);
      }
    } catch (err: any) {
      const msg = err.response?.data?.error?.message || `Failed to upload ${type}. Check that the upload endpoint is running.`;
      setUploadError(msg);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSaveSuccess(false);

    try {
      const payload: any = {};
      if (name !== org?.name) payload.name = name;
      payload.ownerFirstName = ownerFirstName || undefined;
      payload.ownerLastName = ownerLastName || undefined;
      payload.ownerEmail = ownerEmail || undefined;
      payload.ownerPhone = ownerPhone || undefined;

      payload.settings = {
        logo: logo || null,
        favicon: favicon || null,
        primaryColor,
        secondaryColor,
        timezone,
        dateFormat,
        currency,
        language,
      };

      const { data } = await apiClient.put(`/organizations/${id}`, payload);
      if (data.success) {
        setSaveSuccess(true);
        setOrg({ ...org!, name, settings: payload.settings });
        setTimeout(() => setSaveSuccess(false), 3000);
      }
    } catch (err: any) {
      const msg = err.response?.data?.error?.message
        || err.response?.data?.error?.details?.map((d: any) => `${d.field}: ${d.message}`).join(', ')
        || 'Failed to save organization';
      setError(msg);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-bg-void flex items-center justify-center">
        <div className="text-text-tertiary">Loading organization...</div>
      </div>
    );
  }

  if (error && !org) {
    return (
      <div className="min-h-screen bg-bg-void flex items-center justify-center">
        <div className="text-center">
          <div className="text-error text-lg mb-4">{error}</div>
          <button onClick={() => navigate('/dashboard')} className="text-text-link hover:text-text-link-hover underline">
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-void">
      {/* Header */}
      <header className="h-14 bg-bg-deep/80 backdrop-blur-md border-b border-glass-border flex items-center px-6 gap-4">
        <h1 className="text-lg font-bold text-text-primary">MHS Super Admin</h1>
        <span className="text-xs text-text-tertiary">|</span>
        <button onClick={() => navigate('/portals')} className="text-sm text-text-link">Portals</button>
        <div className="flex-1" />
        <span className="text-sm text-text-secondary">Super Admin</span>
        <button onClick={() => navigate('/login')} className="text-sm text-text-link hover:text-text-link-hover">Sign Out</button>
      </header>

      <main className="p-6 max-w-4xl mx-auto">
        {/* Back */}
        <button
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-2 text-text-tertiary hover:text-text-primary transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm">Back to Dashboard</span>
        </button>

        {/* Title */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-text-primary flex items-center gap-3">
            <Building2 className="w-6 h-6 text-primary" />
            Edit Organization
          </h1>
          <p className="text-text-tertiary text-sm mt-1">
            Update organization details and branding settings
          </p>
        </div>

        {/* Error / Success alerts */}
        {error && (
          <div className="bg-error/10 border border-error/20 text-error text-sm rounded-md px-4 py-3 mb-4">
            {error}
          </div>
        )}
        {uploadError && (
          <div className="bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 text-sm rounded-md px-4 py-3 mb-4">
            {uploadError}
          </div>
        )}
        {saveSuccess && (
          <div className="bg-green-500/10 border border-green-500/20 text-green-400 text-sm rounded-md px-4 py-3 mb-4">
            Organization updated successfully!
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSave} className="space-y-6">
          {/* Basic Info */}
          <div className="bg-glass-medium border border-glass-border rounded-xl p-6">
            <h2 className="text-lg font-semibold text-text-primary mb-4">Basic Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <ThemeInput label="Organization Name" value={name}
                onChange={e => setName(e.target.value)} placeholder="Enter organization name" />
              <div>
                <label className="block text-xs text-gray-400 mb-1">Organization Code</label>
                <input type="text" value={org?.code || ''} disabled
                  className="w-full px-3 py-2.5 bg-[#1a1a2e]/50 border border-glass-border rounded-lg text-gray-500 text-sm cursor-not-allowed" />
                <span className="text-xs text-text-tertiary mt-1">Code cannot be changed</span>
              </div>
            </div>
          </div>

          {/* Owner / Login Details */}
          <div className="bg-glass-medium border border-glass-border rounded-xl p-6">
            <h2 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
              <User className="w-5 h-5 text-blue-400" /> Owner / Login Details
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <ThemeInput label="Owner First Name" value={ownerFirstName}
                onChange={e => setOwnerFirstName(e.target.value)} placeholder="First name" />
              <ThemeInput label="Owner Last Name" value={ownerLastName}
                onChange={e => setOwnerLastName(e.target.value)} placeholder="Last name" />
              <ThemeInput label="Owner Email (Login ID)" type="email" value={ownerEmail}
                onChange={e => setOwnerEmail(e.target.value)} placeholder="owner@hospital.com" />
              <ThemeInput label="Owner Phone" type="tel" value={ownerPhone}
                onChange={e => setOwnerPhone(e.target.value)} placeholder="+91 98765 43210" />
              <div>
                <label className="block text-xs text-gray-400 mb-1">Reset Password</label>
                <div className="relative">
                  <input type={showPassword ? 'text' : 'password'} value={ownerPassword}
                    onChange={e => setOwnerPassword(e.target.value)} placeholder="Leave blank to keep current"
                    className="w-full bg-[#1a1a2e] border border-glass-border rounded-lg px-3 py-2.5 pr-10 text-white text-sm placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/50" />
                  <button type="button" onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white p-1">
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-xs text-text-tertiary mt-1">Only fill if you want to reset the owner's password</p>
              </div>
            </div>
            <p className="text-xs text-text-tertiary mt-3">
              This is the hospital owner's login account. Changes here update the owner's credentials.
            </p>
          </div>

          {/* Branding */}
          <div className="bg-glass-medium border border-glass-border rounded-xl p-6">
            <h2 className="text-lg font-semibold text-text-primary mb-4">Branding</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-text-secondary mb-1.5">Logo</label>
                <div className="flex gap-2 mb-2">
                  <button type="button" onClick={() => logoFileRef.current?.click()}
                    className="flex items-center gap-2 px-4 py-2 border border-glass-border rounded-lg text-gray-300 hover:text-white text-sm">
                    <Upload className="w-4 h-4" />Choose File
                  </button>
                  <input ref={logoFileRef} type="file" accept="image/*" className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      setLogoPreview(URL.createObjectURL(file));
                      handleFileUpload(file, 'logo');
                    }} />
                  {(logoPreview || logo) && <img src={logoPreview || logo || ''} alt="Logo preview" className="h-10 w-auto rounded" />}
                </div>
                <ThemeInput type="url" value={logo}
                  onChange={e => { setLogo(e.target.value); setLogoPreview(e.target.value); }} placeholder="https://example.com/logo.png" />
                <p className="text-xs text-text-tertiary mt-1">Upload a file or paste a URL</p>
              </div>
              <div>
                <label className="block text-sm text-text-secondary mb-1.5">Favicon</label>
                <div className="flex gap-2 mb-2">
                  <button type="button" onClick={() => faviconFileRef.current?.click()}
                    className="flex items-center gap-2 px-4 py-2 border border-glass-border rounded-lg text-gray-300 hover:text-white text-sm">
                    <Image className="w-4 h-4" />Choose File
                  </button>
                  <input ref={faviconFileRef} type="file" accept="image/*" className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      setFaviconPreview(URL.createObjectURL(file));
                      handleFileUpload(file, 'favicon');
                    }} />
                  {(faviconPreview || favicon) && <img src={faviconPreview || favicon || ''} alt="Favicon preview" className="h-6 w-6 rounded" />}
                </div>
                <ThemeInput type="url" value={favicon}
                  onChange={e => { setFavicon(e.target.value); setFaviconPreview(e.target.value); }} placeholder="https://example.com/favicon.ico" />
                <p className="text-xs text-text-tertiary mt-1">Upload a file or paste a URL</p>
              </div>
              <div>
                <label className="block text-sm text-text-secondary mb-1.5">Primary Color</label>
                <div className="flex gap-2">
                  <input
                    type="color"
                    value={primaryColor}
                    onChange={e => setPrimaryColor(e.target.value)}
                    className="w-10 h-10 rounded-lg border border-glass-border cursor-pointer bg-transparent"
                  />
                  <input type="text" value={primaryColor}
                    onChange={e => setPrimaryColor(e.target.value)} placeholder="#3B82F6"
                    className="flex-1 px-3 py-2 bg-[#1a1a2e] border border-glass-border rounded-lg text-white text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/30" />
                </div>
              </div>
              <div>
                <label className="block text-sm text-text-secondary mb-1.5">Secondary Color</label>
                <div className="flex gap-2">
                  <input
                    type="color"
                    value={secondaryColor}
                    onChange={e => setSecondaryColor(e.target.value)}
                    className="w-10 h-10 rounded-lg border border-glass-border cursor-pointer bg-transparent"
                  />
                  <input type="text" value={secondaryColor}
                    onChange={e => setSecondaryColor(e.target.value)} placeholder="#8B5CF6"
                    className="flex-1 px-3 py-2 bg-[#1a1a2e] border border-glass-border rounded-lg text-white text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/30" />
                </div>
              </div>
            </div>
          </div>

          {/* Localization */}
          <div className="bg-glass-medium border border-glass-border rounded-xl p-6">
            <h2 className="text-lg font-semibold text-text-primary mb-4">Localization</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-text-secondary mb-1.5">Timezone</label>
                <ThemeSelect value={timezone}
                  onChange={e => setTimezone(e.target.value)}>
                  {TIMEZONES.map(tz => <option key={tz} value={tz}>{tz}</option>)}
                </ThemeSelect>
              </div>
              <div>
                <label className="block text-sm text-text-secondary mb-1.5">Date Format</label>
                <ThemeSelect value={dateFormat}
                  onChange={e => setDateFormat(e.target.value)}>
                  {DATE_FORMATS.map(df => <option key={df} value={df}>{df}</option>)}
                </ThemeSelect>
              </div>
              <div>
                <label className="block text-sm text-text-secondary mb-1.5">Currency</label>
                <ThemeInput value={currency}
                  onChange={e => setCurrency(e.target.value.toUpperCase())}
                  maxLength={3} placeholder="INR" />
              </div>
              <div>
                <label className="block text-sm text-text-secondary mb-1.5">Language</label>
                <ThemeSelect value={language}
                  onChange={e => setLanguage(e.target.value)}>
                  {LANGUAGES.map(lang => <option key={lang} value={lang}>{lang.toUpperCase()}</option>)}
                </ThemeSelect>
              </div>
            </div>
          </div>

          {/* Save */}
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="px-4 py-2 rounded-md bg-glass-light border border-glass-border text-text-secondary text-sm hover:text-text-primary transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 px-6 py-2 rounded-md bg-gradient-to-br from-primary to-primary-hover text-white text-sm font-medium hover:shadow-glow-primary transition-all disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}