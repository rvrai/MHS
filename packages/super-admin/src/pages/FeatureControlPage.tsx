import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import apiClient from '../api/client';
import {
  Check, Shield, Activity, BarChart3, Save, ArrowLeft,
  Stethoscope, Heart, Microscope, Truck, Users, Banknote,
  Cog, Bell, FileText, ClipboardList, Syringe, Building2,
  Receipt, Warehouse, Building, AlertTriangle, UserCheck,
} from 'lucide-react';

interface CatalogFeature {
  key: string;
  name: string;
  description: string;
  category: string;
  tier: 'basic' | 'professional' | 'enterprise';
}

interface OrgFeature {
  featureKey: string;
  enabled: boolean;
  settings?: any;
}

const TIER_COLORS: Record<string, string> = {
  basic: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  professional: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  enterprise: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
};

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  clinical: <Stethoscope className="w-4 h-4" />,
  diagnostic: <Microscope className="w-4 h-4" />,
  operations: <Building2 className="w-4 h-4" />,
  hr: <Users className="w-4 h-4" />,
  analytics: <BarChart3 className="w-4 h-4" />,
  system: <Cog className="w-4 h-4" />,
};

const CATEGORY_LABELS: Record<string, string> = {
  clinical: 'Clinical',
  diagnostic: 'Diagnostic',
  operations: 'Operations',
  hr: 'HR & Finance',
  analytics: 'Analytics',
  system: 'System',
};

export default function FeatureControlPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [catalog, setCatalog] = useState<CatalogFeature[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('clinical');
  const [enabledFeatures, setEnabledFeatures] = useState<Set<string>>(new Set());
  const [orgName, setOrgName] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Fetch feature catalog and org's current features
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const [catalogRes, orgRes] = await Promise.all([
        apiClient.get('/features/catalog'),
        apiClient.get(`/organizations/${id}/features`),
      ]);

      if (catalogRes.data.success) {
        const features = catalogRes.data.data.features || [];
        setCatalog(features);
        const cats: string[] = [...new Set(features.map((f: CatalogFeature) => f.category))] as string[];
        setCategories(cats);
        if (cats.length > 0 && !cats.includes(activeCategory)) {
          setActiveCategory(cats[0]);
        }
      }

      if (orgRes.data.success) {
        const enabled = new Set<string>();
        (orgRes.data.data || []).forEach((f: OrgFeature) => {
          if (f.enabled) enabled.add(f.featureKey);
        });
        setEnabledFeatures(enabled);
      }

      // Try to get org name
      try {
        const orgDetailRes = await apiClient.get(`/organizations/${id}`);
        if (orgDetailRes.data.success) {
          setOrgName(orgDetailRes.data.data.name || 'Organization');
        }
      } catch {
        // Org name is optional
      }
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to load feature data');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Toggle a single feature
  const toggleFeature = (key: string) => {
    setEnabledFeatures(prev => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
    setSaveSuccess(false);
  };

  // Toggle all features in a category
  const toggleCategory = (category: string, enable: boolean) => {
    const catFeatures = catalog.filter(f => f.category === category);
    setEnabledFeatures(prev => {
      const next = new Set(prev);
      catFeatures.forEach(f => {
        if (enable) next.add(f.key);
        else next.delete(f.key);
      });
      return next;
    });
    setSaveSuccess(false);
  };

  // Apply tier preset
  const applyPreset = (tier: 'basic' | 'professional' | 'enterprise') => {
    const tierLevels = { basic: 1, professional: 2, enterprise: 3 };
    const targetLevel = tierLevels[tier];

    const keys = catalog
      .filter(f => tierLevels[f.tier] <= targetLevel)
      .map(f => f.key);

    setEnabledFeatures(new Set(keys));
    setSaveSuccess(false);
  };

  // Save features
  const handleSave = async () => {
    try {
      setSaving(true);
      setError(null);

      const features = catalog.map(f => ({
        featureKey: f.key,
        enabled: enabledFeatures.has(f.key),
      }));

      const res = await apiClient.put(`/organizations/${id}/features`, { features });

      if (res.data.success) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      }
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to save features');
    } finally {
      setSaving(false);
    }
  };

  // Compute summary
  const enabledCount = catalog.filter(f => enabledFeatures.has(f.key)).length;
  const totalCount = catalog.length;
  const categoryFeatures = catalog.filter(f =>
    f.category === activeCategory &&
    (!searchQuery || f.name.toLowerCase().includes(searchQuery.toLowerCase()) || f.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );
  const catEnabledCount = catalog.filter(f => f.category === activeCategory && enabledFeatures.has(f.key)).length;
  const catTotalCount = catalog.filter(f => f.category === activeCategory).length;

  if (loading) {
    return (
      <div className="min-h-screen bg-void flex items-center justify-center">
        <div className="text-gray-400 text-lg">Loading feature controls...</div>
      </div>
    );
  }

  if (error && catalog.length === 0) {
    return (
      <div className="min-h-screen bg-void flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-400 text-lg mb-4">{error}</div>
          <button
            onClick={() => navigate('/dashboard')}
            className="text-blue-400 hover:text-blue-300 underline"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-void">
      {/* Header */}
      <div className="border-b border-glass-border bg-deep/50 backdrop-blur-xl px-6 py-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between">
            <div>
              <button
                onClick={() => navigate(`/dashboard?org=${id}&tab=features`)}
                className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-2"
              >
                <ArrowLeft className="w-4 h-4" />
                <span className="text-sm">Back to Organization Details</span>
              </button>
              <h1 className="text-2xl font-semibold text-white">
                Feature Control{orgName ? ` — ${orgName}` : ''}
              </h1>
              <p className="text-gray-400 text-sm mt-1">
                Enable or disable modules for this organization. Changes take effect immediately.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-6">
        {/* Summary Bar */}
        <div className="glass-light rounded-xl p-4 mb-6 border border-glass-border">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-6">
              <div>
                <div className="text-gray-400 text-xs uppercase tracking-wider">Features Enabled</div>
                <div className="text-white text-2xl font-bold">
                  {enabledCount} <span className="text-gray-500 text-lg">/ {totalCount}</span>
                </div>
              </div>
              <div className="w-px h-10 bg-glass-border" />
              <div className="flex items-center gap-2">
                <span className="text-gray-400 text-sm">Presets:</span>
                <button
                  onClick={() => applyPreset('basic')}
                  className="px-3 py-1.5 rounded-lg border border-emerald-500/30 text-emerald-400 text-sm hover:bg-emerald-500/10 transition-colors"
                >
                  Basic Suite
                </button>
                <button
                  onClick={() => applyPreset('professional')}
                  className="px-3 py-1.5 rounded-lg border border-blue-500/30 text-blue-400 text-sm hover:bg-blue-500/10 transition-colors"
                >
                  Professional Suite
                </button>
                <button
                  onClick={() => applyPreset('enterprise')}
                  className="px-3 py-1.5 rounded-lg border border-purple-500/30 text-purple-400 text-sm hover:bg-purple-500/10 transition-colors"
                >
                  Enterprise Suite
                </button>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {saveSuccess && (
                <span className="text-emerald-400 text-sm flex items-center gap-1">
                  <Check className="w-4 h-4" />
                  Saved successfully
                </span>
              )}
              {error && (
                <span className="text-red-400 text-sm">{error}</span>
              )}
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-xl font-medium hover:from-blue-500 hover:to-blue-400 transition-all disabled:opacity-50 shadow-glow-primary"
              >
                <Save className="w-4 h-4" />
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="mb-4">
          <input
            type="text"
            placeholder="Search features..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full max-w-md px-4 py-2.5 bg-[#1a1a2e] border border-glass-border rounded-lg text-white text-sm placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/50"
          />
        </div>

        {/* Category Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {categories.map(cat => {
            const catEnabled = catalog.filter(f => f.category === cat && enabledFeatures.has(f.key)).length;
            const catTotal = catalog.filter(f => f.category === cat).length;
            return (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                  activeCategory === cat
                    ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30'
                    : 'text-gray-400 border border-glass-border hover:text-white hover:border-gray-600'
                }`}
              >
                {CATEGORY_ICONS[cat]}
                {CATEGORY_LABELS[cat] || cat}
                <span className="text-xs opacity-60 ml-1">
                  ({catEnabled}/{catTotal})
                </span>
              </button>
            );
          })}
        </div>

        {/* Category Actions */}
        <div className="flex items-center gap-3 mb-4">
          <span className="text-xs text-gray-500">
            {catEnabledCount} of {catTotalCount} enabled in {CATEGORY_LABELS[activeCategory] || activeCategory}
          </span>
          <button
            onClick={() => toggleCategory(activeCategory, true)}
            className="text-xs text-blue-400 hover:text-blue-300"
          >
            Enable All
          </button>
          <button
            onClick={() => toggleCategory(activeCategory, false)}
            className="text-xs text-red-400 hover:text-red-300"
          >
            Disable All
          </button>
        </div>

        {/* Feature Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {categoryFeatures.map(feature => {
            const isEnabled = enabledFeatures.has(feature.key);
            return (
              <button
                key={feature.key}
                onClick={() => toggleFeature(feature.key)}
                className={`text-left p-5 rounded-xl border transition-all ${
                  isEnabled
                    ? 'bg-blue-600/10 border-blue-500/40 hover:border-blue-400/60'
                    : 'bg-deep/50 border-glass-border hover:border-gray-600 opacity-70 hover:opacity-100'
                }`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className={`w-6 h-6 rounded-md border-2 flex items-center justify-center transition-all flex-shrink-0 ${
                    isEnabled
                      ? 'bg-blue-500 border-blue-500'
                      : 'border-gray-600'
                  }`}>
                    {isEnabled && <Check className="w-4 h-4 text-white" />}
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full border capitalize ${TIER_COLORS[feature.tier]}`}>
                    {feature.tier}
                  </span>
                </div>
                <h3 className={`font-medium mb-1 ${isEnabled ? 'text-white' : 'text-gray-400'}`}>
                  {feature.name}
                </h3>
                <p className="text-gray-500 text-sm leading-relaxed">
                  {feature.description}
                </p>
              </button>
            );
          })}
        </div>

        {categoryFeatures.length === 0 && !searchQuery && (
          <div className="text-center py-12 text-gray-500">
            No features in this category
          </div>
        )}
        {categoryFeatures.length === 0 && searchQuery && (
          <div className="text-center py-12 text-gray-500">
            No features matching "{searchQuery}"
          </div>
        )}
      </div>
    </div>
  );
}
