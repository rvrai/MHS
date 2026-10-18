import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import DashboardShell from '../../components/layout/DashboardShell';
import apiClient from '../../api/client';
import { ArrowLeft, Save, Printer, FileText, AlertTriangle } from 'lucide-react';

interface RangeSet {
  gender?: string; minAge?: number; maxAge?: number; ageUnit?: string;
  minValue: number; maxValue: number; criticalLow?: number; criticalHigh?: number;
}

interface Note {
  type: 'always' | 'above_range' | 'below_range' | 'in_range';
  text: string;
  severity: 'info' | 'warning' | 'critical';
}

interface FormField {
  _id: string;
  order: number;
  label: string;
  fieldType: string;
  required: boolean;
  unit: string;
  unitAppearance: string;
  options: string[];
  defaultValue: string;
  formula: string;
  dependsOn: string[];
  rangeSets: RangeSet[];
  notes: Note[];
}

interface FormTemplate {
  _id: string;
  name: string;
  type: 'clinical' | 'lab';
  headerType: 'lab_report' | 'clinical_report';
  fields: FormField[];
}

export default function DynamicFormFiller() {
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
  const [calculatedValues, setCalculatedValues] = useState<Record<string, number>>({});
  const [fieldWarnings, setFieldWarnings] = useState<Record<string, string>>({});

  useEffect(() => {
    (async () => {
      try {
        const res = await apiClient.get(`/dynamic-forms/${id}`);
        if (res.data.success) setTemplate(res.data.data);
      } catch { setError('Failed to load form'); }
      finally { setLoading(false); }
    })();
  }, [id]);

  // Compute calculated fields and validate ranges
  useEffect(() => {
    if (!template) return;
    const newCalc: Record<string, number> = {};
    const newWarnings: Record<string, string> = {};

    template.fields.forEach(f => {
      if (f.fieldType === 'calculated' && f.formula && f.dependsOn.length > 0) {
        try {
          const expr = f.formula;
          let result = 0;
          const deps = f.dependsOn.map(d => {
            const depField = template.fields.find(f2 => f2.label === d || f2._id === d);
            return depField ? parseFloat(values[depField._id] || values[depField.label] || '0') || 0 : 0;
          });
          // Simple formula evaluator (supports +, -, *, /)
          try { result = Function('return ' + expr.replace(/[a-zA-Z_]\w*/g, (m: string) => String(deps[f.dependsOn.indexOf(m)] || 0)))(); } catch { result = 0; }
          newCalc[f._id] = result;
        } catch { newCalc[f._id] = 0; }
      }

      // Validate against range sets
      const val = values[f._id] ? parseFloat(values[f._id]) : NaN;
      if (!isNaN(val) && f.rangeSets.length > 0) {
        const applicableRange = f.rangeSets.find(rs => {
          const genderMatch = !rs.gender || rs.gender === patientGender;
          const ageMatch = !patientAge || (!rs.minAge || patientAge >= rs.minAge) && (!rs.maxAge || patientAge <= rs.maxAge);
          return genderMatch && ageMatch;
        });
        if (applicableRange) {
          if (val < applicableRange.minValue) newWarnings[f._id] = 'below_range';
          else if (val > applicableRange.maxValue) newWarnings[f._id] = 'above_range';
          else newWarnings[f._id] = 'in_range';
        }
      }
    });

    setCalculatedValues(newCalc);
    setFieldWarnings(newWarnings);
  }, [values, template, patientAge, patientGender]);

  const renderUnit = (field: FormField) => {
    if (!field.unit) return null;
    if (field.unitAppearance === 'superscript') return <sup className="text-gray-500 text-xs">{field.unit}</sup>;
    if (field.unitAppearance === 'subscript') return <sub className="text-gray-500 text-xs">{field.unit}</sub>;
    return <span className="text-gray-500 text-xs ml-1">{field.unit}</span>;
  };

  const getRelevantNotes = (field: FormField): Note[] => {
    if (!field.notes.length) return [];
    const warning = fieldWarnings[field._id];
    return field.notes.filter(n => n.type === 'always' || n.type === warning);
  };

  const getWarningColor = (fieldId: string): string => {
    const w = fieldWarnings[fieldId];
    if (w === 'above_range') return 'text-red-400';
    if (w === 'below_range') return 'text-yellow-400';
    return '';
  };

  const handleSaveAndPrint = async () => {
    await handleSave(true);
  };

  const handleSave = async (printAfter = false) => {
    if (!patientId.trim()) { setError('Patient ID is required'); return; }
    setSaving(true); setError(null); setSuccess(null);
    try {
      const formValues = template!.fields.map(f => ({
        fieldId: f._id,
        label: f.label,
        value: values[f._id] || '',
        calculatedValue: calculatedValues[f._id],
        outOfRange: fieldWarnings[f._id] && fieldWarnings[f._id] !== 'in_range',
        rangeStatus: fieldWarnings[f._id],
      }));

      const payload = { templateId: id, patientId, formValues };
      const res = await apiClient.post('/dynamic-forms/submissions', payload);
      if (res.data.success) {
        setSuccess('Form saved successfully!');
        setTimeout(() => setSuccess(null), 2000);
        if (printAfter) {
          window.open(`/api/dynamic-forms/submissions/${res.data.data._id}/pdf`, '_blank');
        }
      }
    } catch (err: any) { setError(err.response?.data?.error?.message || 'Failed to save form'); }
    finally { setSaving(false); }
  };

  if (loading) return <DashboardShell><div className="text-gray-400 text-center py-12">Loading form...</div></DashboardShell>;
  if (error && !template) return <DashboardShell><div className="text-red-400 text-center py-12">{error}</div></DashboardShell>;
  if (!template) return <DashboardShell><div className="text-gray-400 text-center py-12">Form not found</div></DashboardShell>;

  return (
    <DashboardShell>
      <div className="space-y-6 max-w-3xl">
        <div className="flex items-center justify-between">
          <div>
            <button onClick={() => navigate('/dynamic-forms')} className="flex items-center gap-2 text-gray-400 hover:text-white mb-2">
              <ArrowLeft className="w-4 h-4" /><span className="text-sm">Back</span>
            </button>
            <h1 className="text-2xl font-bold text-white">{template.name}</h1>
            <p className="text-gray-400 text-sm capitalize">{template.type} Form · {template.fields.length} fields</p>
          </div>
        </div>

        {error && <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-lg px-4 py-3">{error}</div>}
        {success && <div className="bg-green-500/10 border border-green-500/20 text-green-400 text-sm rounded-lg px-4 py-3">{success}</div>}

        {/* Patient Info */}
        <div className="glass-light rounded-xl p-6 border border-glass-border">
          <h2 className="text-lg font-semibold text-white mb-4">Patient Information</h2>
          <div className="grid grid-cols-3 gap-4">
            <div><label className="block text-xs text-gray-400 mb-1">Patient ID *</label><input value={patientId} onChange={e => setPatientId(e.target.value)} placeholder="Enter patient ID" className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm" /></div>
            <div><label className="block text-xs text-gray-400 mb-1">Age (for range validation)</label><input type="number" value={patientAge || ''} onChange={e => setPatientAge(e.target.value ? parseInt(e.target.value) : null)} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm" /></div>
            <div><label className="block text-xs text-gray-400 mb-1">Gender</label><select value={patientGender} onChange={e => setPatientGender(e.target.value)} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm"><option value="">Select</option><option value="male">Male</option><option value="female">Female</option></select></div>
          </div>
        </div>

        {/* Dynamic Fields */}
        <div className="glass-light rounded-xl p-6 border border-glass-border">
          <h2 className="text-lg font-semibold text-white mb-4">Form Fields</h2>
          <div className="space-y-4">
            {template.fields.map(field => {
              const warning = fieldWarnings[field._id];
              const isOutOfRange = warning && warning !== 'in_range';
              return (
                <div key={field._id} className="space-y-1">
                  <label className={`flex items-center gap-1 text-sm ${isOutOfRange ? 'text-red-400 font-bold' : 'text-gray-300'}`}>
                    {field.order}. {field.label}
                    {field.required && <span className="text-red-400 text-xs">*</span>}
                    {renderUnit(field)}
                    {isOutOfRange && <AlertTriangle className="w-3.5 h-3.5 text-red-400 ml-1" />}
                  </label>

                  {/* Field input based on type */}
                  {field.fieldType === 'select' ? (
                    <select value={values[field._id] || field.defaultValue || ''} onChange={e => setValues({ ...values, [field._id]: e.target.value })}
                      className={`w-full bg-surface border rounded-lg px-3 py-2 text-sm ${isOutOfRange ? 'border-red-500/50 text-red-300 font-bold' : 'border-glass-border text-white'}`}>
                      <option value="">Select...</option>
                      {field.options.map((o, i) => <option key={i} value={o}>{o}</option>)}
                    </select>
                  ) : field.fieldType === 'textarea' ? (
                    <textarea value={values[field._id] || ''} onChange={e => setValues({ ...values, [field._id]: e.target.value })}
                      rows={3} className={`w-full bg-surface border rounded-lg px-3 py-2 text-sm resize-none ${isOutOfRange ? 'border-red-500/50 text-red-300 font-bold' : 'border-glass-border text-white'}`} />
                  ) : field.fieldType === 'checkbox' ? (
                    <label className="flex items-center gap-2 text-sm text-gray-300">
                      <input type="checkbox" checked={values[field._id] === 'true'} onChange={e => setValues({ ...values, [field._id]: e.target.checked ? 'true' : 'false' })} className="accent-blue-500" />
                      {field.label}
                    </label>
                  ) : field.fieldType === 'radio' ? (
                    <div className="flex gap-4">
                      {field.options.map((o, i) => (
                        <label key={i} className="flex items-center gap-1.5 text-sm text-gray-300">
                          <input type="radio" name={field._id} value={o} checked={values[field._id] === o} onChange={e => setValues({ ...values, [field._id]: e.target.value })} className="accent-blue-500" />{o}
                        </label>
                      ))}
                    </div>
                  ) : field.fieldType === 'date' ? (
                    <input type="date" value={values[field._id] || ''} onChange={e => setValues({ ...values, [field._id]: e.target.value })}
                      className={`w-full bg-surface border rounded-lg px-3 py-2 text-sm ${isOutOfRange ? 'border-red-500/50 text-red-300 font-bold' : 'border-glass-border text-white'}`} />
                  ) : field.fieldType === 'calculated' ? (
                    <input type="text" value={calculatedValues[field._id] ?? ''} readOnly
                      className={`w-full bg-surface/50 border rounded-lg px-3 py-2 text-sm cursor-not-allowed ${isOutOfRange ? 'border-red-500/50 text-red-300 font-bold' : 'border-glass-border text-blue-400 font-mono'}`} />
                  ) : (
                    <input type={field.fieldType === 'number' ? 'number' : 'text'} value={values[field._id] || field.defaultValue || ''}
                      onChange={e => setValues({ ...values, [field._id]: e.target.value })} placeholder={field.label}
                      className={`w-full bg-surface border rounded-lg px-3 py-2 text-sm ${isOutOfRange ? 'border-red-500/50 text-red-300 font-bold' : 'border-glass-border text-white'}`} />
                  )}

                  {/* Conditional notes */}
                  {getRelevantNotes(field).length > 0 && (
                    <div className="mt-1 space-y-1">
                      {getRelevantNotes(field).map((note, ni) => (
                        <div key={ni} className={`text-xs px-3 py-1.5 rounded-lg ${
                          note.severity === 'critical' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                          note.severity === 'warning' ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20' :
                          'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                        }`}>
                          {note.text}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end gap-3">
          <button onClick={() => navigate('/dynamic-forms')} className="px-4 py-2.5 border border-glass-border rounded-lg text-gray-300 hover:text-white text-sm">Cancel</button>
          <button onClick={() => handleSave()} disabled={saving} className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-500 disabled:opacity-50 text-sm">
            <Save className="w-4 h-4" />{saving ? 'Saving...' : 'Save'}
          </button>
          <button onClick={handleSaveAndPrint} disabled={saving} className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-medium hover:from-blue-500 hover:to-purple-500 disabled:opacity-50 text-sm">
            <Printer className="w-4 h-4" />Save & Print PDF
          </button>
        </div>
      </div>
    </DashboardShell>
  );
}