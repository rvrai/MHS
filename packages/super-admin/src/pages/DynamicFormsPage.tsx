import { useEffect, useState, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/client';
import { Search, Plus, ClipboardList, FlaskConical, Stethoscope, Edit, Trash2, X, Save, Eye, XCircle } from 'lucide-react';

interface FormTemplate {
  _id: string; name: string; type: 'clinical' | 'lab'; category: string;
  headerType: string; fields: any[]; isArchived: boolean; createdAt: string;
}

export default function DynamicFormsPage() {
  const navigate = useNavigate();
  const [templates, setTemplates] = useState<FormTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [showArchived, setShowArchived] = useState(false);
  const [previewForm, setPreviewForm] = useState<FormTemplate | null>(null);
  const [editForm, setEditForm] = useState<FormTemplate | null>(null);
  const [editName, setEditName] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editType, setEditType] = useState<'clinical' | 'lab'>('clinical');
  const [saving, setSaving] = useState(false);

  const fetchTemplates = useCallback(async () => {
    try { setLoading(true); const res = await apiClient.get('/dynamic-forms'); if (res.data.success) setTemplates(res.data.data || []); } catch { setError('Failed'); } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchTemplates(); }, [fetchTemplates]);

  const filtered = useMemo(() => {
    let list = templates;
    if (typeFilter !== 'all') list = list.filter(t => t.type === typeFilter);
    if (!showArchived) list = list.filter(t => !t.isArchived);
    if (search) { const q = search.toLowerCase(); list = list.filter(t => t.name.toLowerCase().includes(q) || t.category.toLowerCase().includes(q)); }
    return list;
  }, [templates, search, showArchived, typeFilter]);

  const openEditModal = (tpl: FormTemplate) => { setEditForm(tpl); setEditName(tpl.name); setEditCategory(tpl.category); setEditType(tpl.type); };

  const handleEditSave = async () => {
    if (!editForm) return; setSaving(true);
    try { await apiClient.put(`/dynamic-forms/${editForm._id}`, { name: editName, category: editCategory, type: editType }); setEditForm(null); fetchTemplates(); } catch { alert('Failed'); } finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Archive this form?')) return;
    try { await apiClient.patch(`/dynamic-forms/${id}/archive`); fetchTemplates(); } catch { alert('Failed'); }
  };

  return (
    <div className="p-6 space-y-6 relative min-h-full">
      <div className="flex items-center justify-between"><div><h1 className="text-2xl font-bold text-white">Dynamic Clinical & Lab Forms</h1><p className="text-gray-400 text-sm mt-1">{filtered.length} forms</p></div></div>
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or category..." className="w-full bg-[#1a1a2e] border border-glass-border rounded-lg pl-10 pr-10 py-2.5 text-white placeholder-gray-600 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/50" />{search && <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white p-0.5"><XCircle className="w-4 h-4" /></button>}</div>
        <div className="flex gap-2 items-center">
          {['all','clinical','lab'].map(t => (<button key={t} onClick={() => setTypeFilter(t)} className={`px-3 py-2 text-sm rounded-lg capitalize ${typeFilter===t?'bg-blue-600/20 text-blue-400 border border-blue-500/30':'text-gray-400 border border-glass-border hover:text-white'}`}>{t==='all'?'All':t}</button>))}
          <label className="flex items-center gap-2 text-xs text-gray-400"><input type="checkbox" checked={showArchived} onChange={e=>setShowArchived(e.target.checked)} className="accent-blue-500"/>Archived</label>
        </div>
      </div>
      {loading ? <div className="text-gray-400 text-center py-12">Loading...</div>
      : error ? <div className="text-red-400 text-center py-12">{error}</div>
      : filtered.length===0 ? (<div className="glass-light rounded-xl p-12 text-center border border-glass-border"><ClipboardList className="w-12 h-12 text-gray-600 mx-auto mb-4" /><p className="text-gray-400">No forms found</p></div>)
      : (<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pb-20">
        {filtered.map(tpl => (
          <div key={tpl._id} className="glass-light rounded-xl p-5 border border-glass-border hover:border-glass-border-hover transition-all">
            <div className="flex items-start justify-between mb-3">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${tpl.type==='lab'?'bg-purple-500/10':'bg-blue-500/10'}`}>{tpl.type==='lab'?<FlaskConical className="w-5 h-5 text-purple-400"/>:<Stethoscope className="w-5 h-5 text-blue-400"/>}</div>
              <div className="flex gap-1">
                <button onClick={()=>setPreviewForm(tpl)} className="p-1.5 text-gray-400 hover:text-blue-400" title="Preview form"><Eye className="w-4 h-4"/></button>
                <button onClick={()=>navigate(`/forms/${tpl._id}/edit`)} className="p-1.5 text-gray-400 hover:text-blue-400"><Edit className="w-4 h-4"/></button>
                {!tpl.isArchived && <button onClick={()=>handleDelete(tpl._id)} className="p-1.5 text-gray-400 hover:text-red-400"><Trash2 className="w-4 h-4"/></button>}
              </div>
            </div>
            <h3 className="text-white font-semibold">{tpl.name}</h3>
            <p className="text-gray-400 text-sm">{tpl.category} · {tpl.fields?.length||0} fields</p>
            <div className="flex items-center gap-2 mt-3">
              <span className={`px-2 py-0.5 text-xs rounded-full ${tpl.type==='lab'?'bg-purple-500/20 text-purple-400':'bg-blue-500/20 text-blue-400'}`}>{tpl.type}</span>
              <span className="text-xs text-gray-500">{tpl.headerType==='lab_report'?'Lab Header':'Clinical Header'}</span>
              {tpl.isArchived && <span className="px-2 py-0.5 text-xs rounded-full bg-gray-500/20 text-gray-400">Archived</span>}
            </div>
          </div>
        ))}
      </div>)}
      <button onClick={()=>navigate('/forms/new')} className="fixed bottom-8 right-8 w-14 h-14 bg-blue-600 text-white rounded-full shadow-lg shadow-blue-600/30 hover:bg-blue-500 hover:shadow-xl transition-all flex items-center justify-center z-40"><Plus className="w-6 h-6"/></button>

      {/* Form Preview — Right Sidebar */}
      {previewForm && (
        <div className="fixed inset-0 z-50 flex">
          <div className="flex-1 bg-black/60" onClick={() => setPreviewForm(null)} />
          <div className="w-full max-w-md bg-[#0F1420] border-l border-glass-border overflow-y-auto shadow-2xl">
            <div className="sticky top-0 bg-[#0F1420] border-b border-glass-border px-6 py-4 flex items-center justify-between z-10">
              <div><h2 className="text-lg font-semibold text-white">{previewForm.name}</h2><p className="text-gray-400 text-xs capitalize">{previewForm.type} · {previewForm.fields?.length||0} fields · {previewForm.headerType==='lab_report'?'Lab Header':'Clinical Header'}</p></div>
              <button onClick={() => setPreviewForm(null)} className="text-gray-400 hover:text-white p-1"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-5">
              {!previewForm.fields?.length ? <p className="text-gray-500 text-sm text-center py-8">No fields in this form</p> : previewForm.fields.map((f:any,i:number) => (
                <div key={f._id||i} className="border-b border-glass-border pb-4 last:border-0">
                  <div className="flex items-center gap-2 mb-1"><span className="text-xs font-mono text-gray-500">{f.order}.</span><span className="text-sm text-white font-medium">{f.label}</span>{f.required&&<span className="text-red-400 text-xs">*</span>}{f.unit&&(f.unitDisplay==='superscript'?<sup className="text-gray-500 text-xs">{f.unit}</sup>:f.unitDisplay==='subscript'?<sub className="text-gray-500 text-xs">{f.unit}</sub>:<span className="text-gray-500 text-xs ml-1">{f.unit}</span>)}</div>
                  <div className="flex items-center gap-3 text-xs"><span className="px-2 py-0.5 rounded bg-blue-500/20 text-blue-400">{f.fieldType}</span>{f.dataType&&<span className="text-gray-600">type: {f.dataType}</span>}</div>
                  {f.options?.length>0&&<div className="mt-2 flex flex-wrap gap-1">{f.options.map((o:any,oi:number)=>(<span key={oi} className="px-2 py-0.5 text-xs rounded bg-gray-500/20 text-gray-400">{typeof o==='string'?o:o.label}</span>))}</div>}
                  {f.rangeSets?.length>0&&<div className="mt-2 space-y-1">{f.rangeSets.map((rs:any,ri:number)=>(<div key={ri} className="text-xs text-gray-500">Range: {rs.normalMin??rs.minValue}–{rs.normalMax??rs.maxValue}{rs.gender&&rs.gender!=='all'?<span className="ml-1 capitalize">({rs.gender})</span>:''}{rs.minAge!=null?<span className="ml-1">{rs.minAge}–{rs.maxAge} {rs.ageUnit||'years'}</span>:''}</div>))}</div>}
                  {f.formulaExpression&&<div className="mt-1 text-xs text-purple-400 font-mono">= {f.formulaExpression}</div>}
                  {(f.alwaysShowNote||f.aboveRangeNote||f.belowRangeNote||f.inRangeNote)&&<div className="mt-2 flex flex-wrap gap-1">{f.alwaysShowNote&&<span className="px-2 py-0.5 text-xs rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">ℹ {f.alwaysShowNote}</span>}{f.aboveRangeNote&&<span className="px-2 py-0.5 text-xs rounded bg-yellow-500/10 text-yellow-400 border border-yellow-500/20">⚠ Above: {f.aboveRangeNote}</span>}{f.belowRangeNote&&<span className="px-2 py-0.5 text-xs rounded bg-red-500/10 text-red-400 border border-red-500/20">🔻 Below: {f.belowRangeNote}</span>}{f.inRangeNote&&<span className="px-2 py-0.5 text-xs rounded bg-green-500/10 text-green-400 border border-green-500/20">✅ Normal: {f.inRangeNote}</span>}</div>}
                </div>
              ))}
            </div>
            <div className="sticky bottom-0 bg-[#0F1420] border-t border-glass-border px-6 py-4 flex gap-3">
              <button onClick={()=>{setPreviewForm(null);navigate(`/forms/${previewForm._id}/fill`)}} className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-500">Fill This Form</button>
              <button onClick={()=>setPreviewForm(null)} className="px-4 py-2.5 border border-glass-border rounded-lg text-gray-300 text-sm hover:text-white">Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editForm && (<div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4"><div className="bg-[#0F1420] border border-glass-border rounded-2xl w-full max-w-md shadow-2xl"><div className="flex items-center justify-between p-5 border-b border-glass-border"><h2 className="text-lg font-semibold text-white">Edit Form</h2><button onClick={()=>setEditForm(null)} className="text-gray-400 hover:text-white"><X className="w-5 h-5"/></button></div><div className="p-5 space-y-4"><div><label className="block text-xs text-gray-400 mb-1">Name</label><input value={editName} onChange={e=>setEditName(e.target.value)} className="w-full bg-[#1a1a2e] border border-glass-border rounded-lg px-3 py-2 text-white text-sm placeholder-gray-500 focus:outline-none focus:border-blue-500/50"/></div><div><label className="block text-xs text-gray-400 mb-1">Category</label><select value={editCategory} onChange={e=>setEditCategory(e.target.value)} className="w-full bg-[#1a1a2e] border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50 [&>option]:bg-[#0F1420] [&>option]:text-white">{['hematology','biochemistry','urinalysis','microbiology','toxicology','molecular','vitals','general','pediatric','obstetric','cardiac','neurological'].map(c=><option key={c} value={c} className="bg-[#0F1420] text-white">{c}</option>)}</select></div><div><label className="block text-xs text-gray-400 mb-1">Type</label><select value={editType} onChange={e=>setEditType(e.target.value as any)} className="w-full bg-[#1a1a2e] border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50 [&>option]:bg-[#0F1420] [&>option]:text-white"><option value="clinical" className="bg-[#0F1420] text-white">Clinical</option><option value="lab" className="bg-[#0F1420] text-white">Lab</option></select></div><div className="flex gap-3 pt-2"><button onClick={()=>setEditForm(null)} className="flex-1 px-4 py-2.5 border border-glass-border rounded-lg text-gray-300 hover:text-white hover:bg-white/5 text-sm transition-colors">Cancel</button><button onClick={handleEditSave} disabled={saving} className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg font-medium text-sm hover:bg-blue-500 disabled:opacity-50 transition-colors"><Save className="w-4 h-4"/>{saving?'Saving...':'Save'}</button></div></div></div></div>)}
    </div>
  );
}