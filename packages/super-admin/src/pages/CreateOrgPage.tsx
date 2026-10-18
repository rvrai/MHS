import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/client';
import { uploadBrandImage, BrandImage } from '../api/upload';
import { ArrowLeft, Save, Building2, User, Eye, EyeOff, Upload, Image } from 'lucide-react';
import ThemeSelect from '../components/ui/ThemeSelect';
import ThemeInput from '../components/ui/ThemeInput';
import ColorField from '../components/ui/ColorField';

const TIMEZONES = ['Asia/Kolkata','Asia/Dubai','Asia/Singapore','Asia/Tokyo','Europe/London','Europe/Paris','Europe/Berlin','America/New_York','America/Chicago','America/Denver','America/Los_Angeles','Australia/Sydney','Pacific/Auckland','Africa/Cairo','Africa/Lagos','Africa/Nairobi'];
const DATE_FORMATS = ['DD/MM/YYYY','MM/DD/YYYY','YYYY-MM-DD'];
const LANGUAGES = ['en','fr','es','de','ar','hi','pt','zh'];

function generateCode(name: string): string {
  const base = name.replace(/[^A-Za-z0-9]/g, '').substring(0, 8).toUpperCase();
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${base}${rand}`;
}

export default function CreateOrgPage() {
  const navigate = useNavigate();
  const logoInputRef = useRef<HTMLInputElement>(null);
  const faviconInputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string|null>(null);
  const [uploadError, setUploadError] = useState<string|null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [logoFile, setLogoFile] = useState<File|null>(null);
  const [faviconFile, setFaviconFile] = useState<File|null>(null);
  const [logoPreview, setLogoPreview] = useState<string>('');
  const [faviconPreview, setFaviconPreview] = useState<string>('');
  const [logoUrl, setLogoUrl] = useState<string>('');
  const [faviconUrl, setFaviconUrl] = useState<string>('');
  const [codeManual, setCodeManual] = useState(false);

  const [form, setForm] = useState({
    name: '', code: '', ownerEmail: '', ownerFirstName: '', ownerLastName: '',
    ownerPhone: '', ownerPassword: '',
    subscriptionMode: 'monthly', rate: 5000,
    primaryColor: '#3B82F6', secondaryColor: '#8B5CF6', accentColor: '#06B6D4',
    successColor: '#10B981', errorColor: '#EF4444', warningColor: '#F59E0B', pendingColor: '#6B7280',
    backgroundColor: '#0A0E17', textPrimaryColor: '#F1F5F9', textSecondaryColor: '#94A3B8',
    timezone: 'Asia/Kolkata', dateFormat: 'DD/MM/YYYY', currency: 'INR', language: 'en',
    features: ['patients', 'appointments', 'clinicalNotes', 'prescriptions', 'billing', 'reports'] as string[],
  });

  const handleNameChange = (name: string) => {
    setForm(prev => ({
      ...prev,
      name,
      code: codeManual ? prev.code : generateCode(name),
    }));
  };

  const handleCodeChange = (code: string) => {
    setCodeManual(true);
    setForm(prev => ({ ...prev, code: code.toUpperCase() }));
  };

  const handleFileChange = (type: 'logo'|'favicon', file: File|null) => {
    if (!file) return;
    setUploadError(null);
    if (type === 'logo') {
      setLogoFile(file);
      setLogoPreview(URL.createObjectURL(file));
    } else {
      setFaviconFile(file);
      setFaviconPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError(null); setUploadError(null);
    const finalCode = form.code.toUpperCase() || generateCode(form.name);

    try {
      // Upload logo/favicon from a chosen file OR a pasted URL (both stored in S3/local)
      let logoImage: BrandImage | null = null;
      let faviconImage: BrandImage | null = null;
      try {
        if (logoFile) logoImage = await uploadBrandImage(logoFile, finalCode, 'logo');
        else if (logoUrl.trim()) logoImage = await uploadBrandImage(logoUrl.trim(), finalCode, 'logo');

        if (faviconFile) faviconImage = await uploadBrandImage(faviconFile, finalCode, 'favicon');
        else if (faviconUrl.trim()) faviconImage = await uploadBrandImage(faviconUrl.trim(), finalCode, 'favicon');
      } catch (err: any) {
        setUploadError(`Image upload failed: ${err.message}`);
        setLoading(false);
        return;
      }

      await apiClient.post('/organizations', {
        name: form.name, code: finalCode,
        ownerEmail: form.ownerEmail, ownerFirstName: form.ownerFirstName,
        ownerLastName: form.ownerLastName, ownerPhone: form.ownerPhone || undefined,
        ownerPassword: form.ownerPassword || undefined,
        subscription: { mode: form.subscriptionMode, rate: Number(form.rate) },
        features: form.features,
        settings: {
          logo: logoImage, favicon: faviconImage,
          primaryColor: form.primaryColor, secondaryColor: form.secondaryColor, accentColor: form.accentColor,
          successColor: form.successColor, errorColor: form.errorColor, warningColor: form.warningColor, pendingColor: form.pendingColor,
          backgroundColor: form.backgroundColor, textPrimaryColor: form.textPrimaryColor, textSecondaryColor: form.textSecondaryColor,
          timezone: form.timezone, dateFormat: form.dateFormat,
          currency: form.currency, language: form.language,
        },
      });
      navigate('/organisations');
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to create organization');
    } finally { setLoading(false); }
  };


  return (
    <div className="min-h-screen bg-bg-void">
      <header className="h-14 bg-bg-deep/80 backdrop-blur-md border-b border-glass-border flex items-center px-6 gap-4">
        <button onClick={() => navigate('/organisations')} className="text-sm text-text-link hover:text-text-link-hover flex items-center gap-1">
          <ArrowLeft className="w-4 h-4" />Back
        </button>
        <h1 className="text-lg font-bold text-text-primary">Add Organization</h1>
      </header>
      <main className="p-6 max-w-3xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-text-primary flex items-center gap-3">
            <Building2 className="w-6 h-6 text-primary" />Create New Organization
          </h1>
          <p className="text-text-tertiary text-sm mt-1">Set up a new hospital organization with all branding and localization</p>
        </div>

        {error && <div className="bg-error/10 border border-error/20 text-error text-sm rounded-md px-4 py-3 mb-4">{error}</div>}
        {uploadError && <div className="bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 text-sm rounded-md px-4 py-3 mb-4">{uploadError}</div>}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Info */}
          <div className="bg-glass-medium border border-glass-border rounded-xl p-6">
            <h2 className="text-lg font-semibold text-text-primary mb-4">Basic Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <ThemeInput label="Organization Name *" value={form.name}
                onChange={e => handleNameChange(e.target.value)} placeholder="Sharma Hospital" required />
              <div>
                <ThemeInput label="Organization Code *" value={form.code}
                  onChange={e => handleCodeChange(e.target.value)}
                  placeholder={codeManual ? 'Enter code' : 'Auto-generated from name'} maxLength={20} required />
                <span className="text-xs text-text-tertiary mt-1">Code auto-generates from name. Edit manually if needed.</span>
              </div>
            </div>
          </div>

          {/* Owner Details */}
          <div className="bg-glass-medium border border-glass-border rounded-xl p-6">
            <h2 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
              <User className="w-5 h-5 text-blue-400" />Owner / Login Details
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <ThemeInput label="First Name *" value={form.ownerFirstName}
                onChange={e => setForm({...form, ownerFirstName: e.target.value})} placeholder="John" required />
              <ThemeInput label="Last Name *" value={form.ownerLastName}
                onChange={e => setForm({...form, ownerLastName: e.target.value})} placeholder="Doe" required />
              <ThemeInput label="Email (Login ID) *" type="email" value={form.ownerEmail}
                onChange={e => setForm({...form, ownerEmail: e.target.value})} placeholder="owner@hospital.com" required />
              <ThemeInput label="Phone" type="tel" value={form.ownerPhone}
                onChange={e => setForm({...form, ownerPhone: e.target.value})} placeholder="+91 98765 43210" />
              <div className="md:col-span-2">
                <label className="block text-xs text-gray-400 mb-1">Password *</label>
                <div className="relative">
                  <input type={showPassword ? 'text' : 'password'} value={form.ownerPassword}
                    onChange={e => setForm({...form, ownerPassword: e.target.value})}
                    placeholder="Set owner password" required autoComplete="new-password"
                    className="w-full bg-[#1a1a2e] border border-glass-border rounded-lg px-3 py-2.5 pr-10 text-white text-sm placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/50" />
                  <button type="button" onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white p-1">
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Branding */}
          <div className="bg-glass-medium border border-glass-border rounded-xl p-6">
            <h2 className="text-lg font-semibold text-text-primary mb-4">Branding</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                <label className="block text-sm text-text-secondary mb-1.5">Logo (URL or Upload)</label>
                <ThemeInput type="url" value={logoUrl}
                  onChange={e => setLogoUrl(e.target.value)} placeholder="https://example.com/logo.png" />
                <div className="flex gap-2 items-center mt-2">
                  <button type="button" onClick={() => logoInputRef.current?.click()}
                    className="flex items-center gap-2 px-4 py-2 border border-glass-border rounded-lg text-gray-300 hover:text-white text-sm">
                    <Upload className="w-4 h-4" />Choose File
                  </button>
                  <input ref={logoInputRef} type="file" accept="image/*" className="hidden"
                    onChange={e => handleFileChange('logo', e.target.files?.[0] || null)} />
                  {logoFile && <img src={URL.createObjectURL(logoFile)} alt="Logo preview" className="h-10 w-auto rounded" />}
                  {logoFile && <span className="text-xs text-text-tertiary truncate max-w-[120px]">{logoFile.name}</span>}
                </div>
              </div>
              <div>
                <label className="block text-sm text-text-secondary mb-1.5">Favicon (URL or Upload)</label>
                <ThemeInput type="url" value={faviconUrl}
                  onChange={e => setFaviconUrl(e.target.value)} placeholder="https://example.com/favicon.ico" />
                <div className="flex gap-2 items-center mt-2">
                  <button type="button" onClick={() => faviconInputRef.current?.click()}
                    className="flex items-center gap-2 px-4 py-2 border border-glass-border rounded-lg text-gray-300 hover:text-white text-sm">
                    <Image className="w-4 h-4" />Choose File
                  </button>
                  <input ref={faviconInputRef} type="file" accept="image/*" className="hidden"
                    onChange={e => handleFileChange('favicon', e.target.files?.[0] || null)} />
                  {faviconFile && <img src={URL.createObjectURL(faviconFile)} alt="Favicon preview" className="h-6 w-6 rounded" />}
                  {faviconFile && <span className="text-xs text-text-tertiary truncate max-w-[120px]">{faviconFile.name}</span>}
                </div>
              </div>
              <ColorField label="Primary Color" value={form.primaryColor} onChange={v => setForm({...form, primaryColor: v})} />
              <ColorField label="Secondary Color" value={form.secondaryColor} onChange={v => setForm({...form, secondaryColor: v})} />
              <ColorField label="Accent Color" value={form.accentColor} onChange={v => setForm({...form, accentColor: v})} />
              <ColorField label="Success (Green)" value={form.successColor} onChange={v => setForm({...form, successColor: v})} />
              <ColorField label="Error (Red)" value={form.errorColor} onChange={v => setForm({...form, errorColor: v})} />
              <ColorField label="Processing (Yellow)" value={form.warningColor} onChange={v => setForm({...form, warningColor: v})} />
              <ColorField label="Created / Not Processing (Gray)" value={form.pendingColor} onChange={v => setForm({...form, pendingColor: v})} />
              <ColorField label="Background Color" value={form.backgroundColor} onChange={v => setForm({...form, backgroundColor: v})} />
              <ColorField label="Text Primary (Titles)" value={form.textPrimaryColor} onChange={v => setForm({...form, textPrimaryColor: v})} />
              <ColorField label="Text Secondary (Details)" value={form.textSecondaryColor} onChange={v => setForm({...form, textSecondaryColor: v})} />
            </div>
          </div>

          {/* Localization */}
          <div className="bg-glass-medium border border-glass-border rounded-xl p-6">
            <h2 className="text-lg font-semibold text-text-primary mb-4">Localization</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-text-secondary mb-1.5">Timezone</label>
                <ThemeSelect value={form.timezone}
                  onChange={e => setForm({...form, timezone: e.target.value})}>
                  {TIMEZONES.map(tz => <option key={tz} value={tz}>{tz}</option>)}
                </ThemeSelect>
              </div>
              <div>
                <label className="block text-sm text-text-secondary mb-1.5">Date Format</label>
                <ThemeSelect value={form.dateFormat}
                  onChange={e => setForm({...form, dateFormat: e.target.value})}>
                  {DATE_FORMATS.map(df => <option key={df} value={df}>{df}</option>)}
                </ThemeSelect>
              </div>
              <ThemeInput label="Currency" value={form.currency}
                onChange={e => setForm({...form, currency: e.target.value.toUpperCase()})}
                maxLength={3} placeholder="INR" />
              <div>
                <label className="block text-sm text-text-secondary mb-1.5">Language</label>
                <ThemeSelect value={form.language}
                  onChange={e => setForm({...form, language: e.target.value})}>
                  {LANGUAGES.map(l => <option key={l} value={l}>{l.toUpperCase()}</option>)}
                </ThemeSelect>
              </div>
            </div>
          </div>

          {/* Subscription */}
          <div className="bg-glass-medium border border-glass-border rounded-xl p-6">
            <h2 className="text-lg font-semibold text-text-primary mb-4">Subscription</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-text-secondary mb-1.5">Mode</label>
                <ThemeSelect value={form.subscriptionMode}
                  onChange={e => setForm({...form, subscriptionMode: e.target.value})}>
                  <option value="monthly">Monthly</option>
                  <option value="yearly">Yearly</option>
                  <option value="lifetime">Lifetime</option>
                  <option value="per_user">Per User</option>
                </ThemeSelect>
              </div>
              <ThemeInput label="Rate (₹)" type="number" min="0" value={form.rate}
                onChange={e => setForm({...form, rate: parseInt(e.target.value) || 0})} />
            </div>
          </div>

          {/* Feature/Module Assignment */}
          <div className="bg-glass-medium border border-glass-border rounded-xl p-6">
            <h2 className="text-lg font-semibold text-text-primary mb-4">Feature / Module Assignment</h2>
            <p className="text-sm text-text-tertiary mb-4">Toggle features on/off for this organization (PRD §7.1 US-SA-01 AC-04)</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {[
                { key: 'patients', label: 'Patient Registration' },
                { key: 'appointments', label: 'Appointments & Scheduling' },
                { key: 'clinicalNotes', label: 'Clinical Notes' },
                { key: 'prescriptions', label: 'E-Prescriptions' },
                { key: 'pharmacy', label: 'Pharmacy Management' },
                { key: 'billing', label: 'Billing & Invoicing' },
                { key: 'lab', label: 'Laboratory' },
                { key: 'radiology', label: 'Radiology' },
                { key: 'admissions', label: 'IP Admissions (ADT)' },
                { key: 'inventory', label: 'Inventory Management' },
                { key: 'suppliers', label: 'Supplier Management' },
                { key: 'hr', label: 'HR Management' },
                { key: 'attendance', label: 'Attendance Tracking' },
                { key: 'leave', label: 'Leave Management' },
                { key: 'payroll', label: 'Payroll Processing' },
                { key: 'reports', label: 'Reports & Analytics' },
                { key: 'rbac', label: 'RBAC & Role Management' },
                { key: 'branches', label: 'Branch Management' },
                { key: 'notifications', label: 'Notifications' },
                { key: 'templates', label: 'Report Templates' },
              ].map(f => (
                <label key={f.key} className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-white/5 cursor-pointer">
                  <input type="checkbox" defaultChecked={['patients','appointments','clinicalNotes','prescriptions','billing','reports'].includes(f.key)}
                    className="w-4 h-4 rounded border-glass-border bg-bg-deep text-blue-500 focus:ring-blue-500/30"
                    onChange={(e) => {
                      if (e.target.checked) {
                        if (!form.features?.includes(f.key)) {
                          setForm({...form, features: [...(form.features || ['patients','appointments','clinicalNotes','prescriptions','billing','reports']), f.key]});
                        }
                      } else {
                        setForm({...form, features: (form.features || []).filter(k => k !== f.key)});
                      }
                    }} />
                  <span className="text-sm text-text-secondary">{f.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Submit */}
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => navigate('/organisations')}
              className="px-6 py-2.5 rounded-md bg-glass-light border border-glass-border text-text-secondary text-sm hover:text-text-primary transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={loading}
              className="flex items-center gap-2 px-8 py-2.5 rounded-md bg-gradient-to-br from-primary to-primary-hover text-white text-sm font-medium hover:shadow-glow-primary transition-all disabled:opacity-50">
              <Save className="w-4 h-4" />
              {loading ? 'Creating...' : 'Create Organization'}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}