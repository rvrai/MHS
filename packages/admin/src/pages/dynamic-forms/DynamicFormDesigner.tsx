import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import DashboardShell from '../../components/layout/DashboardShell';
import apiClient from '../../api/client';
import { ArrowLeft, Save, Plus, Trash2, GripVertical, Wand2 } from 'lucide-react';

interface RangeSet {
  gender?: string;
  minAge?: number;
  maxAge?: number;
  ageUnit?: 'days' | 'months' | 'years';
  minValue: number;
  maxValue: number;
  criticalLow?: number;
  criticalHigh?: number;
}

interface Note {
  type: 'always' | 'above_range' | 'below_range' | 'in_range';
  text: string;
  severity: 'info' | 'warning' | 'critical';
}

interface FormField {
  _id?: string;
  order: number;
  label: string;
  fieldType: 'text' | 'number' | 'select' | 'date' | 'textarea' | 'checkbox' | 'radio' | 'calculated';
  required: boolean;
  unit: string;
  unitAppearance: 'superscript' | 'subscript' | 'inline' | 'none';
  options: string[];
  defaultValue: string;
  formula: string;
  dependsOn: string[];
  rangeSets: RangeSet[];
  notes: Note[];
}

interface FormData {
  name: string;
  type: 'clinical' | 'lab';
  category: string;
  headerType: 'lab_report' | 'clinical_report';
  fields: FormField[];
}

const FIELD_TYPES = ['text', 'number', 'select', 'date', 'textarea', 'checkbox', 'radio', 'calculated'];
const CATEGORIES = ['vitals', 'hematology', 'biochemistry', 'microbiology', 'serology', 'urinalysis', 'radiology', 'general', 'cardiac', 'respiratory', 'neurological', 'obstetric', 'pediatric', 'surgical'];

export default function DynamicFormDesigner() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [form, setForm] = useState<FormData>({
    name: '', type: 'clinical', category: 'general', headerType: 'clinical_report', fields: [],
  });
  const [loading, setLoading] = useState(!!id);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [expandedField, setExpandedField] = useState<number | null>(null);

  useEffect(() => {
    if (id) {
      (async () => {
        try {
          const res = await apiClient.get(`/dynamic-forms/${id}`);
          if (res.data.success) {
            const d = res.data.data;
            setForm({ name: d.name, type: d.type, category: d.category, headerType: d.headerType, fields: d.fields || [] });
          }
        } catch { setError('Failed to load form'); }
        finally { setLoading(false); }
      })();
    }
  }, [id]);

  const addField = () => {
    const newField: FormField = {
      order: form.fields.length + 1,
      label: '', fieldType: 'text', required: false, unit: '', unitAppearance: 'none',
      options: [], defaultValue: '', formula: '', dependsOn: [], rangeSets: [], notes: [],
    };
    setForm(prev => ({ ...prev, fields: [...prev.fields, newField] }));
    setExpandedField(form.fields.length);
  };

  const removeField = (idx: number) => {
    setForm(prev => ({ ...prev, fields: prev.fields.filter((_, i) => i !== idx).map((f, i) => ({ ...f, order: i + 1 })) }));
    setExpandedField(null);
  };

  const updateField = (idx: number, updates: Partial<FormField>) => {
    setForm(prev => ({
      ...prev,
      fields: prev.fields.map((f, i) => i === idx ? { ...f, ...updates } : f),
    }));
  };

  const addRangeSet = (fieldIdx: number) => {
    const newRange: RangeSet = { minValue: 0, maxValue: 100 };
    const updated = [...form.fields];
    updated[fieldIdx].rangeSets = [...(updated[fieldIdx].rangeSets || []), newRange];
    setForm(prev => ({ ...prev, fields: updated }));
  };

  const removeRangeSet = (fieldIdx: number, rangeIdx: number) => {
    const updated = [...form.fields];
    updated[fieldIdx].rangeSets = updated[fieldIdx].rangeSets.filter((_, i) => i !== rangeIdx);
    setForm(prev => ({ ...prev, fields: updated }));
  };

  const updateRangeSet = (fieldIdx: number, rangeIdx: number, updates: Partial<RangeSet>) => {
    const updated = [...form.fields];
    updated[fieldIdx].rangeSets[rangeIdx] = { ...updated[fieldIdx].rangeSets[rangeIdx], ...updates };
    setForm(prev => ({ ...prev, fields: updated }));
  };

  const addNote = (fieldIdx: number) => {
    const newNote: Note = { type: 'always', text: '', severity: 'info' };
    const updated = [...form.fields];
    updated[fieldIdx].notes = [...(updated[fieldIdx].notes || []), newNote];
    setForm(prev => ({ ...prev, fields: updated }));
  };

  const removeNote = (fieldIdx: number, noteIdx: number) => {
    const updated = [...form.fields];
    updated[fieldIdx].notes = updated[fieldIdx].notes.filter((_, i) => i !== noteIdx);
    setForm(prev => ({ ...prev, fields: updated }));
  };

  const updateNote = (fieldIdx: number, noteIdx: number, updates: Partial<Note>) => {
    const updated = [...form.fields];
    updated[fieldIdx].notes[noteIdx] = { ...updated[fieldIdx].notes[noteIdx], ...updates };
    setForm(prev => ({ ...prev, fields: updated }));
  };

  const handleSave = async () => {
    if (!form.name.trim()) { setError('Form name is required'); return; }
    setSaving(true); setError(null);
    try {
      const payload = { ...form, fields: form.fields.map(f => ({ ...f, options: f.options.filter(Boolean) })) };
      if (isEdit) await apiClient.put(`/dynamic-forms/${id}`, payload);
      else await apiClient.post('/dynamic-forms', payload);
      setSaveSuccess(true);
      setTimeout(() => { setSaveSuccess(false); if (!isEdit) navigate('/dynamic-forms'); }, 2000);
    } catch (err: any) { setError(err.response?.data?.error?.message || 'Failed to save'); }
    finally { setSaving(false); }
  };

  if (loading) return <DashboardShell><div className="text-gray-400 text-center py-12">Loading form designer...</div></DashboardShell>;

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <button onClick={() => navigate('/dynamic-forms')} className="flex items-center gap-2 text-gray-400 hover:text-white mb-2">
              <ArrowLeft className="w-4 h-4" /><span className="text-sm">Back to Forms</span>
            </button>
            <h1 className="text-2xl font-bold text-white">{isEdit ? 'Edit Form' : 'Create New Form'}</h1>
          </div>
          <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-500 disabled:opacity-50">
            <Save className="w-4 h-4" />{saving ? 'Saving...' : 'Save Form'}
          </button>
        </div>
        {error && <div className="text-red-400 text-sm bg-red-500/10 p-3 rounded-lg">{error}</div>}
        {saveSuccess && <div className="text-green-400 text-sm bg-green-500/10 p-3 rounded-lg">Form saved successfully!</div>}

        {/* Form Meta */}
        <div className="glass-light rounded-xl p-6 border border-glass-border">
          <h2 className="text-lg font-semibold text-white mb-4">Form Settings</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className="block text-xs text-gray-400 mb-1">Form Name *</label><input value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="e.g. Fever Assessment" className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" /></div>
            <div><label className="block text-xs text-gray-400 mb-1">Category</label><select value={form.category} onChange={e => setForm({...form, category: e.target.value})} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm"><option value="">Select...</option>{CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}</select></div>
            <div><label className="block text-xs text-gray-400 mb-1">Form Type</label><select value={form.type} onChange={e => setForm({...form, type: e.target.value as 'clinical'|'lab'})} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm"><option value="clinical">Clinical Form</option><option value="lab">Lab Report</option></select></div>
            <div><label className="block text-xs text-gray-400 mb-1">Print Header</label><select value={form.headerType} onChange={e => setForm({...form, headerType: e.target.value as 'lab_report'|'clinical_report'})} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm"><option value="lab_report">Lab Report Header</option><option value="clinical_report">Clinical Report Header</option></select></div>
          </div>
        </div>

        {/* Fields */}
        <div className="glass-light rounded-xl p-6 border border-glass-border">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white">Form Fields ({form.fields.length})</h2>
            <button onClick={addField} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-500"><Plus className="w-4 h-4" /> Add Field</button>
          </div>

          {form.fields.length === 0 ? (
            <div className="text-center py-8 text-gray-500">No fields yet. Click "Add Field" to start building your form.</div>
          ) : (
            <div className="space-y-2">
              {form.fields.map((field, idx) => (
                <div key={idx} className="bg-deep/60 border border-glass-border rounded-xl overflow-hidden">
                  {/* Field Header */}
                  <button onClick={() => setExpandedField(expandedField === idx ? null : idx)} className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/5 transition-colors text-left">
                    <GripVertical className="w-4 h-4 text-gray-600" />
                    <span className="text-sm text-gray-500 font-mono w-6">{field.order}.</span>
                    <span className="text-white text-sm flex-1">{field.label || 'Untitled Field'}</span>
                    <span className="text-xs px-2 py-0.5 rounded bg-blue-500/20 text-blue-400">{field.fieldType}</span>
                    {field.required && <span className="text-xs text-red-400">*req</span>}
                    <button onClick={(e) => { e.stopPropagation(); removeField(idx); }} className="p-1 text-gray-500 hover:text-red-400"><Trash2 className="w-3.5 h-3.5" /></button>
                  </button>

                  {/* Field Editor */}
                  {expandedField === idx && (
                    <div className="px-4 pb-4 space-y-4 border-t border-glass-border pt-4">
                      {/* Basic */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        <div><label className="block text-xs text-gray-500 mb-1">Label *</label><input value={field.label} onChange={e => updateField(idx, { label: e.target.value })} className="w-full bg-surface border border-glass-border rounded px-2 py-1.5 text-white text-xs" /></div>
                        <div><label className="block text-xs text-gray-500 mb-1">Type</label><select value={field.fieldType} onChange={e => updateField(idx, { fieldType: e.target.value as any })} className="w-full bg-surface border border-glass-border rounded px-2 py-1.5 text-white text-xs">{FIELD_TYPES.map(t => <option key={t} value={t}>{t}</option>)}</select></div>
                        <div><label className="block text-xs text-gray-500 mb-1">Unit</label><input value={field.unit} onChange={e => updateField(idx, { unit: e.target.value })} placeholder="e.g. mg/dL" className="w-full bg-surface border border-glass-border rounded px-2 py-1.5 text-white text-xs" /></div>
                        <div><label className="block text-xs text-gray-500 mb-1">Unit Style</label><select value={field.unitAppearance} onChange={e => updateField(idx, { unitAppearance: e.target.value as any })} className="w-full bg-surface border border-glass-border rounded px-2 py-1.5 text-white text-xs"><option value="none">None</option><option value="superscript">Superscript</option><option value="subscript">Subscript</option><option value="inline">Inline</option></select></div>
                      </div>

                      <div className="flex items-center gap-4">
                        <label className="flex items-center gap-2 text-xs text-gray-400"><input type="checkbox" checked={field.required} onChange={e => updateField(idx, { required: e.target.checked })} className="accent-blue-500" /> Required</label>
                      </div>

                      {/* Options (for select/radio) */}
                      {(field.fieldType === 'select' || field.fieldType === 'radio') && (
                        <div><label className="block text-xs text-gray-500 mb-1">Options (comma-separated)</label><input value={field.options.join(', ')} onChange={e => updateField(idx, { options: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })} placeholder="Option A, Option B, Option C" className="w-full bg-surface border border-glass-border rounded px-2 py-1.5 text-white text-xs" /></div>
                      )}

                      {/* Formula (for calculated fields) */}
                      {field.fieldType === 'calculated' && (
                        <div className="grid grid-cols-2 gap-3">
                          <div><label className="block text-xs text-gray-500 mb-1">Formula</label><input value={field.formula} onChange={e => updateField(idx, { formula: e.target.value })} placeholder="e.g. field1 + field2" className="w-full bg-surface border border-glass-border rounded px-2 py-1.5 text-white text-xs font-mono" /></div>
                          <div><label className="block text-xs text-gray-500 mb-1">Depends On (field labels)</label><input value={field.dependsOn.join(', ')} onChange={e => updateField(idx, { dependsOn: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })} placeholder="Systolic BP, Diastolic BP" className="w-full bg-surface border border-glass-border rounded px-2 py-1.5 text-white text-xs" /></div>
                        </div>
                      )}

                      {/* Range Sets */}
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <label className="text-xs text-gray-500 font-medium">Age & Gender Range Sets</label>
                          <button onClick={() => addRangeSet(idx)} className="text-xs text-blue-400 hover:text-blue-300">+ Add Range</button>
                        </div>
                        {field.rangeSets.map((rs, ri) => (
                          <div key={ri} className="flex items-center gap-2 mb-2 p-2 bg-surface/50 rounded-lg border border-glass-border">
                            <select value={rs.gender || ''} onChange={e => updateRangeSet(idx, ri, { gender: e.target.value || undefined })} className="bg-deep border border-glass-border rounded px-2 py-1 text-white text-xs w-20"><option value="">Any</option><option value="male">Male</option><option value="female">Female</option></select>
                            <span className="text-xs text-gray-500">Age</span>
                            <input type="number" placeholder="Min" value={rs.minAge || ''} onChange={e => updateRangeSet(idx, ri, { minAge: e.target.value ? parseInt(e.target.value) : undefined })} className="w-14 bg-surface border border-glass-border rounded px-1 py-1 text-white text-xs" />
                            <span className="text-gray-500 text-xs">-</span>
                            <input type="number" placeholder="Max" value={rs.maxAge || ''} onChange={e => updateRangeSet(idx, ri, { maxAge: e.target.value ? parseInt(e.target.value) : undefined })} className="w-14 bg-surface border border-glass-border rounded px-1 py-1 text-white text-xs" />
                            <select value={rs.ageUnit || 'years'} onChange={e => updateRangeSet(idx, ri, { ageUnit: e.target.value as any })} className="bg-deep border border-glass-border rounded px-1 py-1 text-white text-xs w-18"><option value="days">Days</option><option value="months">Months</option><option value="years">Years</option></select>
                            <span className="text-xs text-gray-500">Range</span>
                            <input type="number" placeholder="Min" value={rs.minValue} onChange={e => updateRangeSet(idx, ri, { minValue: parseFloat(e.target.value) || 0 })} className="w-16 bg-surface border border-glass-border rounded px-1 py-1 text-white text-xs" />
                            <span className="text-gray-500 text-xs">-</span>
                            <input type="number" placeholder="Max" value={rs.maxValue} onChange={e => updateRangeSet(idx, ri, { maxValue: parseFloat(e.target.value) || 0 })} className="w-16 bg-surface border border-glass-border rounded px-1 py-1 text-white text-xs" />
                            <button onClick={() => removeRangeSet(idx, ri)} className="text-gray-500 hover:text-red-400"><Trash2 className="w-3 h-3" /></button>
                          </div>
                        ))}
                      </div>

                      {/* Notes */}
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <label className="text-xs text-gray-500 font-medium">Conditional & Always Notes</label>
                          <button onClick={() => addNote(idx)} className="text-xs text-blue-400 hover:text-blue-300">+ Add Note</button>
                        </div>
                        {field.notes.map((note, ni) => (
                          <div key={ni} className="flex items-start gap-2 mb-2 p-2 bg-surface/50 rounded-lg border border-glass-border">
                            <select value={note.type} onChange={e => updateNote(idx, ni, { type: e.target.value as any })} className="bg-deep border border-glass-border rounded px-2 py-1 text-white text-xs w-28">
                              <option value="always">Always</option><option value="above_range">Above Range</option><option value="below_range">Below Range</option><option value="in_range">In Range</option>
                            </select>
                            <select value={note.severity} onChange={e => updateNote(idx, ni, { severity: e.target.value as any })} className="bg-deep border border-glass-border rounded px-2 py-1 text-white text-xs w-20">
                              <option value="info">Info</option><option value="warning">Warning</option><option value="critical">Critical</option>
                            </select>
                            <input value={note.text} onChange={e => updateNote(idx, ni, { text: e.target.value })} placeholder="Note text..." className="flex-1 bg-surface border border-glass-border rounded px-2 py-1 text-white text-xs" />
                            <button onClick={() => removeNote(idx, ni)} className="text-gray-500 hover:text-red-400 flex-shrink-0"><Trash2 className="w-3 h-3" /></button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Bottom Save */}
        <div className="flex justify-end">
          <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 px-8 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-500 disabled:opacity-50">
            <Save className="w-4 h-4" />{saving ? 'Saving...' : `Save ${isEdit ? 'Changes' : 'Form'}`}
          </button>
        </div>
      </div>
    </DashboardShell>
  );
}