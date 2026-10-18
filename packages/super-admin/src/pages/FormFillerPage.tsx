import { useEffect, useState, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import apiClient from '../api/client';
import { ArrowLeft, Save, Printer, AlertTriangle } from 'lucide-react';

interface RangeSet { gender?: string; minAge?: number; maxAge?: number; ageUnit?: string; normalMin: number; normalMax: number; criticalMin?: number; criticalMax?: number; }
interface FormField { _id: string; key?: string; order: number; label: string; fieldType: string; required: boolean; unit: string; unitDisplay?: string; options?: { label: string; value: any }[]; formulaExpression?: string; dependsOnFields?: string[]; rangeSets?: RangeSet[]; showWhen?: { fieldKey: string; operator: string; value?: any }; aboveRangeNote?: string; belowRangeNote?: string; inRangeNote?: string; alwaysShowNote?: string; criticalHighNote?: string; criticalLowNote?: string; referenceNotes?: { status: string; text: string; severity: string }[]; }
interface FormTemplate { _id: string; name: string; type: 'clinical' | 'lab'; headerType: string; fields: FormField[]; }

export default function FormFillerPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [template, setTemplate] = useState<FormTemplate | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [values, setValues] = useState<Record<string, string>>({});
  const [patientId, setPatientId] = useState('');
  const [patientAge, setPatientAge] = useState<number | null>(null);
  const [patientGender, setPatientGender] = useState<string>('');
  const [fieldWarnings, setFieldWarnings] = useState<Record<string, string>>({});

  useEffect(() => {
    (async () => { try { const res = await apiClient.get(`/dynamic-forms/${id}`); if (res.data.success) setTemplate(res.data.data); } catch { setError('Failed to load form'); } finally { setLoading(false); } })();
  }, [id]);

  const keyToValue = useMemo(() => {
    const m: Record<string, string> = {};
    if (!template) return m;
    template.fields.forEach(f => { if (f.key) m[f.key] = values[f._id] || ''; });
    return m;
  }, [values, template]);

  const computedValues = useMemo(() => {
    const out: Record<string, number | null> = {};
    if (!template) return out;
    template.fields.forEach(f => {
      if (f.fieldType === 'formula' && f.formulaExpression) {
        try {
          const expr = f.formulaExpression.replace(/\{([a-zA-Z0-9_]+)\}/g, (_m, k) => {
            const v = parseFloat(keyToValue[k] ?? '');
            return Number.isFinite(v) ? String(v) : '0';
          });
          const fn = new Function('Math', `"use strict"; return (${expr});`);
          const r = fn(Math);
          out[f._id] = typeof r === 'number' && Number.isFinite(r) ? Math.round(r * 100) / 100 : null;
        } catch { out[f._id] = null; }
      }
    });
    return out;
  }, [keyToValue, template]);

  const isVisible = (f: FormField) => {
    if (!f.showWhen || !f.showWhen.fieldKey) return true;
    const raw = keyToValue[f.showWhen.fieldKey];
    const op = f.showWhen.operator || 'equals';
    switch (op) {
      case 'not_empty': return raw !== undefined && raw !== null && raw !== '';
      case 'empty': return raw === undefined || raw === null || raw === '';
      case 'equals': return String(raw ?? '') === String(f.showWhen.value ?? '');
      case 'not_equals': return String(raw ?? '') !== String(f.showWhen.value ?? '');
      default: return true;
    }
  };

  useEffect(() => {
    if (!template) return;
    const newWarnings: Record<string, string> = {};
    template.fields.forEach(f => {
      const rawVal = f.fieldType === 'formula' ? (computedValues[f._id]?.toString() ?? '') : values[f._id];
      const val = parseFloat(rawVal);
      if (!isNaN(val) && f.rangeSets && f.rangeSets.length > 0) {
        const applicableRange = f.rangeSets.find(rs => {
          const genderMatch = !rs.gender || rs.gender === 'all' || rs.gender === patientGender;
          const ageMatch = !patientAge || ((!rs.minAge || patientAge >= rs.minAge) && (!rs.maxAge || patientAge <= rs.maxAge));
          return genderMatch && ageMatch;
        });
        if (applicableRange) {
          if (applicableRange.criticalMin != null && val < applicableRange.criticalMin) newWarnings[f._id] = 'critical_low';
          else if (applicableRange.criticalMax != null && val > applicableRange.criticalMax) newWarnings[f._id] = 'critical_high';
          else if (val < applicableRange.normalMin) newWarnings[f._id] = 'below_range';
          else if (val > applicableRange.normalMax) newWarnings[f._id] = 'above_range';
          else newWarnings[f._id] = 'in_range';
        }
      }
    });
    setFieldWarnings(newWarnings);
  }, [values, computedValues, template, patientAge, patientGender]);

  const renderUnit = (f: FormField) => {
    if (!f.unit) return null;
    if (f.unitDisplay === 'superscript') return <sup className="text-gray-500 text-xs">{f.unit}</sup>;
    if (f.unitDisplay === 'subscript') return <sub className="text-gray-500 text-xs">{f.unit}</sub>;
    return <span className="text-gray-500 text-xs ml-1">{f.unit}</span>;
  };

  const getNote = (f: FormField): { text: string; severity: string } | null => {
    const w = fieldWarnings[f._id];
    if (f.alwaysShowNote) return { text: f.alwaysShowNote, severity: 'info' };
    if (f.referenceNotes && f.referenceNotes.length > 0) {
      const match = f.referenceNotes.find(n => n.status === w) || f.referenceNotes.find(n => n.status === 'always');
      if (match?.text) return { text: match.text, severity: match.severity || 'info' };
    }
    if (w === 'critical_high' && f.criticalHighNote) return { text: f.criticalHighNote, severity: 'critical' };
    if (w === 'critical_low' && f.criticalLowNote) return { text: f.criticalLowNote, severity: 'critical' };
    if (w === 'above_range' && f.aboveRangeNote) return { text: f.aboveRangeNote, severity: 'warning' };
    if (w === 'below_range' && f.belowRangeNote) return { text: f.belowRangeNote, severity: 'critical' };
    if (w === 'in_range' && f.inRangeNote) return { text: f.inRangeNote, severity: 'info' };
    return null;
  };

  const handleSave = async (printAfter = false) => {
    if (!patientId.trim()) { setError('Patient ID is required'); return; }
    setSaving(true); setError(null); setSuccess(null);
    try {
      const formValues = template!.fields.map(f => ({
        fieldId: f._id, label: f.label, value: values[f._id] || '',
        outOfRange: fieldWarnings[f._id] && fieldWarnings[f._id] !== 'in_range',
        rangeStatus: fieldWarnings[f._id],
      }));
      const payload = { templateId: id, patientId, formValues };
      const res = await apiClient.post('/dynamic-forms/submissions', payload);
      if (res.data.success) {
        setSuccess('Form saved successfully!');
        setTimeout(() => setSuccess(null), 2000);
        if (printAfter) window.open(`/api/dynamic-forms/submissions/${res.data.data._id}/pdf`, '_blank');
      }
    } catch (err: any) { setError(err.response?.data?.error?.message || 'Failed to save'); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="text-gray-400 text-center py-12">Loading form...</div>;
  if (error && !template) return <div className="text-red-400 text-center py-12">{error}</div>;
  if (!template) return <div className="text-gray-400 text-center py-12">Form not found</div>;

  return (
    <div className="p-6 max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <button onClick={() => navigate('/forms')} className="flex items-center gap-2 text-gray-400 hover:text-white mb-2"><ArrowLeft className="w-4 h-4" /><span className="text-sm">Back</span></button>
          <h1 className="text-2xl font-bold text-white">{template.name}</h1>
          <p className="text-gray-400 text-sm capitalize">{template.type} Form · {template.fields.length} fields</p>
        </div>
      </div>
      {error && <div className="bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg px-4 py-3 text-sm">{error}</div>}
      {success && <div className="bg-green-500/10 border border-green-500/20 text-green-400 rounded-lg px-4 py-3 text-sm">{success}</div>}
      <div className="glass-light rounded-xl p-6 border border-glass-border">
        <h2 className="text-lg font-semibold text-white mb-4">Patient Information</h2>
        <div className="grid grid-cols-3 gap-4">
          <div><label className="block text-xs text-gray-400 mb-1">Patient ID *</label><input value={patientId} onChange={e => setPatientId(e.target.value)} className="w-full bg-[#1a1a2e] border border-glass-border rounded-lg px-3 py-2.5 text-white text-sm placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500/30" /></div>
          <div><label className="block text-xs text-gray-400 mb-1">Age</label><input type="number" value={patientAge || ''} onChange={e => setPatientAge(e.target.value ? parseInt(e.target.value) : null)} className="w-full bg-[#1a1a2e] border border-glass-border rounded-lg px-3 py-2.5 text-white text-sm placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500/30" /></div>
          <div><label className="block text-xs text-gray-400 mb-1">Gender</label><select value={patientGender} onChange={e => setPatientGender(e.target.value)} className="w-full bg-[#1a1a2e] border border-glass-border rounded-lg px-3 py-2.5 text-white text-sm [&>option]:bg-[#0F1420] [&>option]:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/30"><option value="">Select</option><option value="male">Male</option><option value="female">Female</option></select></div>
        </div>
      </div>
      <div className="glass-light rounded-xl p-6 border border-glass-border">
        <h2 className="text-lg font-semibold text-white mb-4">Form Fields</h2>
        <div className="space-y-4">
          {template.fields.filter(f => isVisible(f)).map(f => {
            const w = fieldWarnings[f._id];
            const isOut = w && w !== 'in_range';
            const note = getNote(f);
            const opt = f.options?.map(o => o.label) || [];
            return (
              <div key={f._id} className="space-y-1">
                <label className={`flex items-center gap-1 text-sm ${isOut ? 'text-red-400 font-bold' : 'text-gray-300'}`}>{f.order}. {f.label}{f.required && <span className="text-red-400 text-xs">*</span>}{renderUnit(f)}{isOut && <AlertTriangle className="w-3.5 h-3.5 text-red-400 ml-1" />}</label>
                {f.fieldType === 'dropdown' ? (
                  <select value={values[f._id] || ''} onChange={e => setValues({...values, [f._id]: e.target.value})} className={`w-full border rounded-lg px-3 py-2 text-sm [&>option]:bg-[#0F1420] [&>option]:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 ${isOut ? 'border-red-500/50 text-red-300 font-bold bg-[#1a1a2e]' : 'border-glass-border text-white bg-[#1a1a2e]'}`}>
                    <option value="">Select...</option>{opt.map((o: string, i: number) => <option key={i} value={o}>{o}</option>)}
                  </select>
                ) : f.fieldType === 'date' ? (
                  <input type="date" value={values[f._id] || ''} onChange={e => setValues({...values, [f._id]: e.target.value})} className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 ${isOut ? 'border-red-500/50 text-red-300 font-bold bg-[#1a1a2e]' : 'border-glass-border text-white bg-[#1a1a2e]'}`} />
                ) : f.fieldType === 'checkbox' ? (
                  <label className="flex items-center gap-2 text-sm text-gray-300"><input type="checkbox" checked={values[f._id] === 'true'} onChange={e => setValues({...values, [f._id]: e.target.checked ? 'true' : 'false'})} className="accent-blue-500" />{f.label}</label>
                ) : f.fieldType === 'radio' ? (
                  <div className="flex gap-4">{opt.map((o: string, i: number) => (<label key={i} className="flex items-center gap-1.5 text-sm text-gray-300"><input type="radio" name={f._id} value={o} checked={values[f._id] === o} onChange={e => setValues({...values, [f._id]: e.target.value})} className="accent-blue-500" />{o}</label>))}</div>
                ) : f.fieldType === 'formula' ? (
                  <input type="text" readOnly value={computedValues[f._id] ?? ''} className={`w-full bg-surface/50 border rounded-lg px-3 py-2 text-sm cursor-not-allowed ${isOut ? 'border-red-500/50 text-red-300 font-bold' : 'border-glass-border text-blue-400 font-mono'}`} />
                ) : f.fieldType === 'textarea' ? (
                  <textarea value={values[f._id] || ''} onChange={e => setValues({...values, [f._id]: e.target.value})} rows={3} className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 bg-[#1a1a2e] ${isOut ? 'border-red-500/50 text-red-300 font-bold' : 'border-glass-border text-white'}`} />
                ) : (
                  <input type={f.fieldType === 'number' ? 'number' : 'text'} value={values[f._id] || ''} onChange={e => setValues({...values, [f._id]: e.target.value})} className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 ${isOut ? 'border-red-500/50 text-red-300 font-bold bg-[#1a1a2e]' : 'border-glass-border text-white bg-[#1a1a2e]'}`} />
                )}
                {note && <div className={`text-xs px-3 py-1.5 rounded-lg mt-1 ${note.severity === 'critical' ? 'bg-red-500/10 text-red-400 border border-red-500/20' : note.severity === 'warning' ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20' : 'bg-blue-500/10 text-blue-400 border border-blue-500/20'}`}>{note.text}</div>}
              </div>
            );
          })}
        </div>
      </div>
      <div className="flex justify-end gap-3">
        <button onClick={() => navigate('/forms')} className="px-4 py-2.5 border border-glass-border rounded-lg text-gray-300 hover:text-white text-sm">Cancel</button>
        <button onClick={() => handleSave()} disabled={saving} className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-500 disabled:opacity-50 text-sm"><Save className="w-4 h-4" />{saving ? 'Saving...' : 'Save'}</button>
        <button onClick={() => handleSave(true)} disabled={saving} className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-medium hover:from-blue-500 hover:to-purple-500 disabled:opacity-50 text-sm"><Printer className="w-4 h-4" />Save & Print PDF</button>
      </div>
    </div>
  );
}