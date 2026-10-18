import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/client';
import { Plus, LayoutTemplate, Trash2, Pencil } from 'lucide-react';

/**
 * Templates — list of drag-and-drop website page templates.
 * Each row opens the PageBuilder (drag & drop) editor.
 */
export default function PageTemplatesPage() {
  const navigate = useNavigate();
  const [templates, setTemplates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient
      .get('/page-templates')
      .then((res) => setTemplates(res.data?.data || []))
      .catch(() => setTemplates([]))
      .finally(() => setLoading(false));
  }, []);

  const remove = async (id: string) => {
    if (!confirm('Delete this template?')) return;
    try {
      await apiClient.delete(`/page-templates/${id}`);
      setTemplates((t) => t.filter((x) => x._id !== id));
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Templates</h1>
          <p className="text-gray-400 text-sm mt-1">Design website pages with drag-and-drop blocks.</p>
        </div>
        <button
          onClick={() => navigate('/templates/new')}
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg font-medium text-sm hover:bg-blue-500"
        >
          <Plus size={16} /> New Template
        </button>
      </div>

      {loading ? (
        <p className="text-gray-500 text-center py-12">Loading…</p>
      ) : templates.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-glass-border rounded-2xl">
          <LayoutTemplate size={32} className="mx-auto text-gray-600 mb-3" />
          <p className="text-gray-400">No templates yet.</p>
          <p className="text-gray-600 text-sm mt-1">Create your first template to get started.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {templates.map((t) => (
            <div key={t._id} className="bg-deep border border-glass-border rounded-xl p-4 hover:border-blue-500/50 transition-colors">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-white font-medium text-sm">{t.name}</h3>
                  <p className="text-gray-500 text-xs mt-1">{(t.blocks || []).length} blocks</p>
                </div>
                <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${t.status === 'published' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'}`}>
                  {t.status || 'draft'}
                </span>
              </div>
              <div className="flex gap-2 mt-4">
                <button
                  onClick={() => navigate(`/templates/${t._id}/edit`)}
                  className="flex-1 flex items-center justify-center gap-1.5 py-1.5 text-xs text-blue-400 border border-blue-500/30 rounded hover:bg-blue-500/10"
                >
                  <Pencil size={12} /> Edit
                </button>
                <button onClick={() => remove(t._id)} className="p-1.5 text-xs text-gray-400 hover:text-red-400 border border-glass-border rounded">
                  <Trash2 size={12} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
