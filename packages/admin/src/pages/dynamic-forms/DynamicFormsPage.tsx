import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardShell from '../../components/layout/DashboardShell';
import apiClient from '../../api/client';
import { Search, Plus, FileText, ClipboardList, FlaskConical, Stethoscope, Edit, Trash2 } from 'lucide-react';

interface FormTemplate {
  _id: string;
  name: string;
  type: 'clinical' | 'lab';
  category: string;
  headerType: 'lab_report' | 'clinical_report';
  fields: any[];
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
}

export default function DynamicFormsPage() {
  const navigate = useNavigate();
  const [templates, setTemplates] = useState<FormTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');

  const fetchTemplates = useCallback(async () => {
    try {
      setLoading(true);
      const params: any = {};
      if (search) params.search = search;
      if (typeFilter !== 'all') params.type = typeFilter;
      const res = await apiClient.get('/dynamic-forms', { params });
      if (res.data.success) setTemplates(res.data.data || []);
    } catch { setError('Failed to load form templates'); }
    finally { setLoading(false); }
  }, [search, typeFilter]);

  useEffect(() => { fetchTemplates(); }, [fetchTemplates]);

  const handleDelete = async (id: string) => {
    if (!confirm('Archive this form template?')) return;
    try {
      await apiClient.patch(`/dynamic-forms/${id}/archive`);
      fetchTemplates();
    } catch { alert('Failed to archive form'); }
  };

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Dynamic Clinical & Lab Forms</h1>
            <p className="text-gray-400 text-sm mt-1">{templates.length} form templates</p>
          </div>
          <button onClick={() => navigate('/dynamic-forms/new')} className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-500 transition-colors">
            <Plus className="w-4 h-4" /> Create New Form
          </button>
        </div>

        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search forms..." className="w-full bg-deep border border-glass-border rounded-lg pl-10 pr-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500/50" />
          </div>
          <div className="flex gap-2">
            {['all', 'clinical', 'lab'].map(t => (
              <button key={t} onClick={() => setTypeFilter(t)}
                className={`px-4 py-2 text-sm rounded-lg capitalize ${typeFilter === t ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30' : 'text-gray-400 border border-glass-border hover:text-white'}`}>
                {t === 'all' ? 'All' : t}
              </button>
            ))}
          </div>
        </div>

        {loading ? <div className="text-gray-400 text-center py-12">Loading forms...</div>
        : error ? <div className="text-red-400 text-center py-12">{error}</div>
        : templates.length === 0 ? (
          <div className="glass-light rounded-xl p-12 text-center border border-glass-border">
            <ClipboardList className="w-12 h-12 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400 mb-4">No form templates yet</p>
            <button onClick={() => navigate('/dynamic-forms/new')} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm">Create Your First Form</button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {templates.map(tpl => (
              <div key={tpl._id} className="glass-light rounded-xl p-5 border border-glass-border hover:border-glass-border-hover transition-all">
                <div className="flex items-start justify-between mb-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${tpl.type === 'lab' ? 'bg-purple-500/10' : 'bg-blue-500/10'}`}>
                    {tpl.type === 'lab' ? <FlaskConical className="w-5 h-5 text-purple-400" /> : <Stethoscope className="w-5 h-5 text-blue-400" />}
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => navigate(`/dynamic-forms/${tpl._id}/edit`)} className="p-1.5 text-gray-400 hover:text-blue-400 rounded"><Edit className="w-4 h-4" /></button>
                    <button onClick={() => handleDelete(tpl._id)} className="p-1.5 text-gray-400 hover:text-red-400 rounded"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
                <h3 className="text-white font-semibold mb-1">{tpl.name}</h3>
                <p className="text-gray-400 text-sm mb-3 capitalize">{tpl.category} · {tpl.fields?.length || 0} fields</p>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 text-xs rounded-full ${tpl.type === 'lab' ? 'bg-purple-500/20 text-purple-400' : 'bg-blue-500/20 text-blue-400'}`}>{tpl.type}</span>
                  <span className="text-xs text-gray-500">{tpl.headerType === 'lab_report' ? 'Lab Header' : 'Clinical Header'}</span>
                  {tpl.isArchived && <span className="px-2 py-0.5 text-xs rounded-full bg-gray-500/20 text-gray-400">Archived</span>}
                </div>
                <div className="mt-4 flex gap-2">
                  <button onClick={() => navigate(`/dynamic-forms/${tpl._id}/fill`)} className="flex-1 px-3 py-1.5 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-500">Fill Form</button>
                  <button onClick={() => navigate(`/dynamic-forms/${tpl._id}/view`)} className="px-3 py-1.5 border border-glass-border text-gray-300 rounded-lg text-sm hover:text-white">View</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}