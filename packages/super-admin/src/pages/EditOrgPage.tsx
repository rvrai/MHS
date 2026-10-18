import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import apiClient from '../api/client';
import { uploadBrandImage, BrandImage } from '../api/upload';
import { useAuthStore } from '../store/auth';
import { ArrowLeft, Save, Building2, User, Eye, EyeOff, Upload, Image } from 'lucide-react';
import ThemeInput from '../components/ui/ThemeInput';
import ThemeSelect from '../components/ui/ThemeSelect';
import ColorField from '../components/ui/ColorField';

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
    logo?: string | { key?: string | null; url?: string | null } | null;
    favicon?: string | { key?: string | null; url?: string | null } | null;
    primaryColor?: string;
    secondaryColor?: string;
    backgroundColor?: string;
    textPrimaryColor?: string;
    textSecondaryColor?: string;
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

  const [name, setName] = useState('');
  const [ownerFirstName, setOwnerFirstName] = useState('');
  const [ownerLastName, setOwnerLastName] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [ownerPhone, setOwnerPhone] = useState('');
  const [ownerPassword, setOwnerPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [logo, setLogo] = useState<BrandImage | null>(null);
  const [favicon, setFavicon] = useState<BrandImage | null>(null);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [faviconFile, setFaviconFile] = useState<File | null>(null);
  const [logoUrl, setLogoUrl] = useState('');
  const [faviconUrl, setFaviconUrl] = useState('');
  const [primaryColor, setPrimaryColor] = useState('#3B82F6');
  const [secondaryColor, setSecondaryColor] = useState('#8B5CF6');
  const [accentColor, setAccentColor] = useState('#06B6D4');
  const [successColor, setSuccessColor] = useState('#10B981');
  const [errorColor, setErrorColor] = useState('#EF4444');
  const [warningColor, setWarningColor] = useState('#F59E0B');
  const [pendingColor, setPendingColor] = useState('#6B7280');
  const [backgroundColor, setBackgroundColor] = useState('#0A0E17');
  const [textPrimaryColor, setTextPrimaryColor] = useState('#F1F5F9');
  const [textSecondaryColor, setTextSecondaryColor] = useState('#94A3B8');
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
        const l = orgData.settings?.logo;
        const f = orgData.settings?.favicon;
        setLogo(typeof l === 'string' ? { key: '', url: l } : (l?.url ? { key: l.key || '', url: l.url } : null));
        setLogoUrl(typeof l === 'string' ? l : (l?.url || ''));
        setFavicon(typeof f === 'string' ? { key: '', url: f } : (f?.url ? { key: f.key || '', url: f.url } : null));
        setFaviconUrl(typeof f === 'string' ? f : (f?.url || ''));
        setPrimaryColor(orgData.settings?.primaryColor || '#3B82F6');
        setSecondaryColor(orgData.settings?.secondaryColor || '#8B5CF6');
        setAccentColor(orgData.settings?.accentColor || '#06B6D4');
        setSuccessColor(orgData.settings?.successColor || '#10B981');
        setErrorColor(orgData.settings?.errorColor || '#EF4444');
        setWarningColor(orgData.settings?.warningColor || '#F59E0B');
        setPendingColor(orgData.settings?.pendingColor || '#6B7280');
        setBackgroundColor(orgData.settings?.backgroundColor || '#0A0E17');
        setTextPrimaryColor(orgData.settings?.textPrimaryColor || '#F1F5F9');
        setTextSecondaryColor(orgData.settings?.textSecondaryColor || '#94A3B8');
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

  const handleFileChange = (type: 'logo' | 'favicon', file: File | null) => {
    setUploadError(null);
    if (type === 'logo') setLogoFile(file);
    else setFaviconFile(file);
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

      // Resolve logo/favicon: upload a newly chosen file or a changed URL (stored in S3/local)
      let logoImage = logo;
      let faviconImage = favicon;
      try {
        if (logoFile) logoImage = await uploadBrandImage(logoFile, org?.code || 'ORG', 'logo');
        else if (logoUrl.trim() && logoUrl.trim() !== logo?.url) logoImage = await uploadBrandImage(logoUrl.trim(), org?.code || 'ORG', 'logo');
        else if (!logoUrl.trim()) logoImage = null;

        if (faviconFile) faviconImage = await uploadBrandImage(faviconFile, org?.code || 'ORG', 'favicon');
        else if (faviconUrl.trim() && faviconUrl.trim() !== favicon?.url) faviconImage = await uploadBrandImage(faviconUrl.trim(), org?.code || 'ORG', 'favicon');
        else if (!faviconUrl.trim()) faviconImage = null;
      } catch (err: any) {
        setUploadError(err.message || 'Image upload failed');
        setSaving(false);
        return;
      }

      payload.settings = {
        logo: logoImage,
        favicon: faviconImage,
        primaryColor, secondaryColor, accentColor,
        successColor, errorColor, warningColor, pendingColor,
        backgroundColor, textPrimaryColor, textSecondaryColor,
        timezone,
        dateFormat,
        currency,
        language,
      };

      const { data } = await apiClient.put(`/organizations/${id}`, payload);
      if (data.success) {
        setSaveSuccess(true);
        setOrg({ ...org!, name, settings: payload.settings });
        setLogo(logoImage);
        setLogoUrl(logoImage?.url || '');
        setFavicon(faviconImage);
        setFaviconUrl(faviconImage?.url || '');
        setLogoFile(null);
        setFaviconFile(null);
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
      <header className="h-14 bg-bg-deep/80 backdrop-blur-md border-b border-glass-border flex items-center px-6 gap-4">
        <h1 className="text-lg font-bold text-text-primary">MHS Super Admin</h1>
        <span className="text-xs text-text-tertiary">|</span>
        <button onClick={() => navigate('/portals')} className="text-sm text-text-link">Portals</button>
        <div className="flex-1" />
        <span className="text-sm text-text-secondary">Super Admin</span>
        <button onClick={() => navigate('/login')} className="text-sm text-text-link hover:text-text-link-hover">Sign Out</button>
      </header>

      <main className="p-6 max-w-4xl mx-auto">
        <button
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-2 text-text-tertiary hover:text-text-primary transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm">Back to Dashboard</span>
        </button>

        <div className="mb-8">
          <h1 className="text-2xl font-bold text-text-primary flex items-center gap-3">
            <Building2 className="w-6 h-6 text-primary" />
            Edit Organization
          </h1>
          <p className="text-text-tertiary text-sm mt-1">
            Update organization details and branding settings
          </p>
        </div>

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

        <form onSubmit={handleSave} className="space-y-6">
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
                    onChange={e => setOwnerPassword(e.target.value)} placeholder="Leave blank to keep current" autoComplete="new-password"
                    className="w-full bg-[#1a1a2e] border border-glass-border rounded-lg px-3 py-2.5 pr-10 text-white text-sm placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/50" />
                  <button type="button" onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white p-1">
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-xs text-text-tertiary mt-1">Only fill if you want to reset the owner's password</p>
              </div>
            </div>
          </div>

          <div className="bg-glass-medium border border-glass-border rounded-xl p-6">
            <h2 className="text-lg font-semibold text-text-primary mb-4">Branding</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-text-secondary mb-1.5">Logo (Upload or URL)</label>
                <div className="flex gap-2 mb-2">
                  <button type="button" onClick={() => logoFileRef.current?.click()}
                    className="flex items-center gap-2 px-4 py-2 border border-glass-border rounded-lg text-gray-300 hover:text-white text-sm">
                    <Upload className="w-4 h-4" />Choose File
                  </button>
                  <input ref={logoFileRef} type="file" accept="image/*" className="hidden"
                    onChange={(e) => { handleFileChange('logo', e.target.files?.[0] || null); }} />
                  {(logoFile || logoUrl || logo?.url) && <img src={logoFile ? URL.createObjectURL(logoFile) : (logoUrl || logo?.url || '')} alt="Logo preview" className="h-10 w-auto rounded" />}
                  {uploadError && <span className="text-xs text-yellow-400 truncate max-w-[120px]">{uploadError}</span>}
                </div>
                <div className="flex gap-2 items-center">
                  <ThemeInput type="url" value={logoUrl}
                    onChange={e => setLogoUrl(e.target.value)} placeholder="https://example.com/logo.png" />
                  <span className="text-xs text-text-tertiary shrink-0">or paste URL</span>
                </div>
              </div>
              <div>
                <label className="block text-sm text-text-secondary mb-1.5">Favicon (Upload or URL)</label>
                <div className="flex gap-2 mb-2">
                  <button type="button" onClick={() => faviconFileRef.current?.click()}
                    className="flex items-center gap-2 px-4 py-2 border border-glass-border rounded-lg text-gray-300 hover:text-white text-sm">
                    <Image className="w-4 h-4" />Choose File
                  </button>
                  <input ref={faviconFileRef} type="file" accept="image/*" className="hidden"
                    onChange={(e) => { handleFileChange('favicon', e.target.files?.[0] || null); }} />
                  {(faviconFile || faviconUrl || favicon?.url) && <img src={faviconFile ? URL.createObjectURL(faviconFile) : (faviconUrl || favicon?.url || '')} alt="Favicon preview" className="h-6 w-6 rounded" />}
                </div>
                <div className="flex gap-2 items-center">
                  <ThemeInput type="url" value={faviconUrl}
                    onChange={e => setFaviconUrl(e.target.value)} placeholder="https://example.com/favicon.ico" />
                  <span className="text-xs text-text-tertiary shrink-0">or paste URL</span>
                </div>
              </div>
              <ColorField label="Primary Color" value={primaryColor} onChange={setPrimaryColor} />
              <ColorField label="Secondary Color" value={secondaryColor} onChange={setSecondaryColor} />
              <ColorField label="Accent Color" value={accentColor} onChange={setAccentColor} />
              <ColorField label="Success (Green)" value={successColor} onChange={setSuccessColor} />
              <ColorField label="Error (Red)" value={errorColor} onChange={setErrorColor} />
              <ColorField label="Processing (Yellow)" value={warningColor} onChange={setWarningColor} />
              <ColorField label="Created / Not Processing (Gray)" value={pendingColor} onChange={setPendingColor} />
              <ColorField label="Background Color" value={backgroundColor} onChange={setBackgroundColor} />
              <ColorField label="Text Primary (Titles)" value={textPrimaryColor} onChange={setTextPrimaryColor} />
              <ColorField label="Text Secondary (Details)" value={textSecondaryColor} onChange={setTextSecondaryColor} />
            </div>
          </div>

          <div className="bg-glass-medium border border-glass-border rounded-xl p-6">
            <h2 className="text-lg font-semibold text-text-primary mb-4">Localization</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-text-secondary mb-1.5">Timezone</label>
                <ThemeSelect value={timezone} onChange={e => setTimezone(e.target.value)}>
                  {TIMEZONES.map(tz => <option key={tz} value={tz}>{tz}</option>)}
                </ThemeSelect>
              </div>
              <div>
                <label className="block text-sm text-text-secondary mb-1.5">Date Format</label>
                <ThemeSelect value={dateFormat} onChange={e => setDateFormat(e.target.value)}>
                  {DATE_FORMATS.map(df => <option key={df} value={df}>{df}</option>)}
                </ThemeSelect>
              </div>
              <div>
                <label className="block text-sm text-text-secondary mb-1.5">Currency</label>
                <ThemeInput value={currency} onChange={e => setCurrency(e.target.value.toUpperCase())}
                  maxLength={3} placeholder="INR" />
              </div>
              <div>
                <label className="block text-sm text-text-secondary mb-1.5">Language</label>
                <ThemeSelect value={language} onChange={e => setLanguage(e.target.value)}>
                  {LANGUAGES.map(lang => <option key={lang} value={lang}>{lang.toUpperCase()}</option>)}
                </ThemeSelect>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => navigate('/dashboard')}
              className="px-4 py-2 rounded-md bg-glass-light border border-glass-border text-text-secondary text-sm hover:text-text-primary transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={saving}
              className="flex items-center gap-2 px-6 py-2 rounded-md bg-gradient-to-br from-primary to-primary-hover text-white text-sm font-medium hover:shadow-glow-primary transition-all disabled:opacity-50">
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}