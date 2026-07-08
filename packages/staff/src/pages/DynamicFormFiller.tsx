import { useEffect, useState, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import apiClient from '../api/client';
import { FileText, Save, Printer, AlertTriangle, ChevronDown, Eye, X, Search, Check } from 'lucide-react';

interface RangeSet {
  gender?: string; minAge?: number; maxAge?: number; ageUnit?: string;
  normalMin?: number; normalMax?: number; criticalMin?: number; criticalMax?: number;
  minValue?: number; maxValue?: number; // legacy support
}

interface Note {
  type?: string; condition?: string; text: string; severity?: string;
}

interface FormField {
  _id: string; order?: number; label: string;
  fieldType: 'text' | 'number' | 'select' | 'radio' | 'checkbox' | 'textarea' | 'date' | 'file' | 'calculated' | 'dropdown' | 'formula';
  options?: string[];
  unit?: string; unitAppearance?: 'none' | 'superscript' | 'subscript' | 'inline'; unitDisplay?: string;
  rangeSets?: RangeSet[];
  formula?: string; formulaExpression?: string;
  dependsOn?: string[]; dependsOnFields?: string[];
  notes?: (Note & { condition?: string; text: string })[];
  alwaysShowNote?: string; aboveRangeNote?: string; belowRangeNote?: string; inRangeNote?: string;
  defaultValue?: string;
  required?: boolean; dataType?: string;

  // Helper to get effective formula
  _effFormula?: string;
  _effDependsOn?: string[];
}

interface DynamicForm {
  _id: string;
  name: string;
  category?: string; type?: 'clinical' | 'lab';
  fields: FormField[];
  headerType?: string;
}

interface Template {
  _id: string; name: string; type: string;
}

export default function DynamicFormFiller() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preselectedPatientId = searchParams.get('patientId') || '';

  const [forms, setForms] = useState<DynamicForm[]>([]);
  const [selectedForm, setSelectedForm] = useState<DynamicForm | null>(null);
  const [loading, setLoading] = useState(true);
  const [patientId, setPatientId] = useState(preselectedPatientId);
  const [patientAge, setPatientAge] = useState<number | null>(null);
  const [patientGender, setPatientGender] = useState('');
  const [patientName, setPatientName] = useState('');
  const [patientLoading, setPatientLoading] = useState(false);
  const [values, setValues] = useState<Record<string, any>>({});
  const [calculatedValues, setCalculatedValues] = useState<Record<string, string>>({});
  const [fieldWarnings, setFieldWarnings] = useState<Record<string, { status: string; severity: string }>>({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [showPrintPreview, setShowPrintPreview] = useState(false);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState('');
  const [includePrevious, setIncludePrevious] = useState(false);
  const [previousObservations, setPreviousObservations] = useState<any[]>([]);

  // Fetch available forms
  useEffect(() => {
    (async () => {
      try {
        const { data } = await apiClient.get('/dynamic-forms?archived=false');
        if (data.success) setForms(data.data || []);
      } catch {} finally { setLoading(false); }
    })();
  }, []);

  // Auto-fetch patient info when patientId changes
  useEffect(() => {
    if (!patientId || patientId.length < 5) return;
    const timer = setTimeout(async () => {
      setPatientLoading(true);
      try {
        const { data } = await apiClient.get(`/patients/${patientId}`);
        if (data.success && data.data) {
          const p = data.data;
          setPatientName(`${p.firstName || ''} ${p.lastName || ''}`.trim());
          setPatientGender(p.gender || '');
          if (p.dateOfBirth) {
            const ageMs = Date.now() - new Date(p.dateOfBirth).getTime();
            setPatientAge(Math.floor(ageMs / (365.25 * 24 * 60 * 60 * 1000)));
          }
          // Fetch previous observations
          try {
            const prevRes = await apiClient.get(`/observations?patientId=${patientId}&formId=${selectedForm?._id || ''}`);
            if (prevRes.data.success) setPreviousObservations(prevRes.data.data || []);
          } catch {}
        }
      } catch {} finally { setPatientLoading(false); }
    }, 600);
    return () => clearTimeout(timer);
  }, [patientId, selectedForm?._id]);

  // Fetch templates for print preview
  useEffect(() => {
    (async () => {
      try {
        const { data } = await apiClient.get('/templates');
        if (data.success) setTemplates(data.data || []);
      } catch {}
    })();
  }, []);

  const selectForm = (form: DynamicForm) => {
    setSelectedForm(form);
    const defaults: Record<string, any> = {};
    form.fields.forEach(f => {
      if (f.defaultValue) defaults[f._id] = f.defaultValue;
      if (f.fieldType === 'checkbox') defaults[f._id] = false;
    });
    setValues(defaults);
    setSaveSuccess(false);
    setCalculatedValues({});
    setFieldWarnings({});
  };

  // Evaluate formulas and validate ranges
  useEffect(() => {
    if (!selectedForm) return;
    const newCalc: Record<string, string> = {};
    const newWarnings: Record<string, { status: string; severity: string }> = {};

    // Build a lookup of field values by label and by _id
    const valueByLabel: Record<string, number> = {};
    const valueById: Record<string, number> = {};
    selectedForm.fields.forEach(f => {
      const val = parseFloat(values[f._id]);
      if (!isNaN(val)) {
        valueById[f._id] = val;
        valueByLabel[f.label] = val;
        valueByLabel[f.label.replace(/\s+/g, '_').toLowerCase()] = val;
      }
    });

    selectedForm.fields.forEach(f => {
      const effFormula = f.formula || f.formulaExpression || '';
      const effDepends = f.dependsOn || f.dependsOnFields || [];

      // Evaluate formula
      if ((f.fieldType === 'formula' || f.fieldType === 'calculated' || effFormula) && effDepends.length > 0) {
        try {
          let expr = effFormula;
          effDepends.forEach((depId: string) => {
            const depField = selectedForm.fields.find(df => df._id === depId || df.label === depId);
            const depVal = depField ? (valueById[depField._id] ?? valueByLabel[depField.label] ?? 0) : 0;
            // Replace field references in expression
            const depLabel = depField?.label || depId;
            const escapedLabel = depLabel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            expr = expr.replace(new RegExp(escapedLabel, 'g'), String(depVal));
            expr = expr.replace(new RegExp(depId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), String(depVal));
          });
          // Safe evaluation: allow only math operations + numbers
          const sanitized = expr.replace(/[^0-9+\-*/().%\s]/g, '');
          if (sanitized && sanitized !== expr && sanitized.length > 0) {
            try {
              const result = Function(`"use strict"; return (${sanitized})`)();
              if (!isNaN(result) && isFinite(result)) {
                newCalc[f._id] = Number(result).toFixed(2);
              }
            } catch { /* invalid expression */ }
          } else if (sanitized) {
            try {
              const result = Function(`"use strict"; return (${sanitized})`)();
              if (!isNaN(result) && isFinite(result)) {
                newCalc[f._id] = Number(result).toFixed(2);
              }
            } catch { /* invalid */ }
          }
        } catch { /* formula eval failed */ }
      }

      // Validate against range sets
      const val = parseFloat(values[f._id]);
      if (!isNaN(val)) {
        const rangeSets = f.rangeSets || [];
        if (rangeSets.length > 0) {
          // Find applicable range set based on patient age/gender
          let applicableRange: RangeSet | null = null;
          for (const rs of rangeSets) {
            const genderMatch = !rs.gender || rs.gender === 'all' || rs.gender === patientGender;
            let ageMatch = true;
            if (patientAge !== null) {
              if (rs.minAge !== undefined && patientAge < rs.minAge) ageMatch = false;
              if (rs.maxAge !== undefined && patientAge > rs.maxAge) ageMatch = false;
            }
            if (genderMatch && ageMatch) {
              applicableRange = rs;
              break;
            }
          }
          // Fallback to first range set
          if (!applicableRange && rangeSets.length > 0) applicableRange = rangeSets[0];

          if (applicableRange) {
            const normalMin = applicableRange.normalMin ?? applicableRange.minValue ?? 0;
            const normalMax = applicableRange.normalMax ?? applicableRange.maxValue ?? Infinity;
            const criticalMin = applicableRange.criticalMin;
            const criticalMax = applicableRange.criticalMax;

            if (criticalMin !== undefined && val <= criticalMin) {
              newWarnings[f._id] = { status: 'critical_low', severity: 'critical' };
            } else if (criticalMax !== undefined && val >= criticalMax) {
              newWarnings[f._id] = { status: 'critical_high', severity: 'critical' };
            } else if (val < normalMin) {
              newWarnings[f._id] = { status: 'below_range', severity: 'warning' };
            } else if (val > normalMax) {
              newWarnings[f._id] = { status: 'above_range', severity: 'warning' };
            } else {
              newWarnings[f._id] = { status: 'in_range', severity: 'normal' };
            }
          }
        }
      }
    });

    setCalculatedValues(newCalc);
    setFieldWarnings(newWarnings);
  }, [values, selectedForm, patientAge, patientGender]);

  const getRangeDisplayText = (field: FormField): string => {
    if (!field.rangeSets || field.rangeSets.length === 0) return '';
    // Find applicable range for display
    let rs = field.rangeSets[0];
    for (const r of field.rangeSets) {
      const genderMatch = !r.gender || r.gender === 'all' || r.gender === patientGender;
      if (genderMatch && patientAge !== null) {
        if ((r.minAge === undefined || patientAge >= r.minAge) && (r.maxAge === undefined || patientAge <= r.maxAge)) {
          rs = r; break;
        }
      }
    }
    const lo = rs.normalMin ?? rs.minValue;
    const hi = rs.normalMax ?? rs.maxValue;
    if (lo === undefined || hi === undefined) return '';
    return `${lo}–${hi}`;
  };

  const getNote = (field: FormField): { text: string; severity: string } | null => {
    const warning = fieldWarnings[field._id];
    if (!warning || warning.status === 'in_range') {
      // Check always-show note
      if (field.alwaysShowNote) return { text: field.alwaysShowNote, severity: 'info' };
      if (field.inRangeNote) return null; // in range, don't show
      // Check notes array for 'always' type
      if (field.notes?.length) {
        const alwaysNote = field.notes.find(n => n.type === 'always' || n.condition === 'always');
        if (alwaysNote) return { text: alwaysNote.text, severity: alwaysNote.severity || 'info' };
      }
      return null;
    }

    // Check notes array
    if (field.notes?.length) {
      const matchingNote = field.notes.find(n =>
        n.type === warning.status || n.condition === warning.status ||
        (warning.status === 'critical_high' && (n.type === 'critical_high' || n.condition === 'critical_high')) ||
        (warning.status === 'critical_low' && (n.type === 'critical_low' || n.condition === 'critical_low'))
      );
      if (matchingNote) return { text: matchingNote.text, severity: matchingNote.severity || warning.severity };
    }

    // Check legacy note fields
    if (warning.status === 'above_range' && field.aboveRangeNote) return { text: field.aboveRangeNote, severity: 'warning' };
    if (warning.status === 'below_range' && field.belowRangeNote) return { text: field.belowRangeNote, severity: 'warning' };
    if (warning.status === 'in_range' && field.inRangeNote) return { text: field.inRangeNote, severity: 'info' };

    if (warning.severity === 'critical') {
      return { text: warning.status === 'critical_high' ? '⚠️ Critically HIGH — Immediate attention required' : '⚠️ Critically LOW — Immediate attention required', severity: 'critical' };
    }
    return { text: 'Out of normal range', severity: 'warning' };
  };

  const isOutOfRange = (field: FormField): boolean => {
    const w = fieldWarnings[field._id];
    return !!w && w.status !== 'in_range';
  };

  const getWarningClass = (field: FormField): string => {
    const w = fieldWarnings[field._id];
    if (!w || w.status === 'in_range') return 'border-gray-700 text-white';
    if (w.severity === 'critical') return 'border-red-500 text-red-300 font-bold bg-red-500/5';
    return 'border-yellow-500/50 text-yellow-300 font-semibold bg-yellow-500/5';
  };

  const renderUnit = (field: FormField) => {
    const unit = field.unit || field.unitDisplay;
    if (!unit) return null;
    const appearance = field.unitAppearance || (field.unitDisplay ? 'inline' : 'none');
    if (appearance === 'none') return null;
    const cls = appearance === 'superscript' ? 'text-[0.6em] align-super' :
      appearance === 'subscript' ? 'text-[0.6em] align-sub' : 'text-xs';
    return <span className={`${cls} text-gray-400 ml-1`}>{unit}</span>;
  };

  const handleSave = async (printAfter = false) => {
    if (!selectedForm) return;
    setSaving(true);
    setSaveError(null);
    try {
      const formValues = selectedForm.fields.map(f => ({
        fieldId: f._id,
        label: f.label,
        value: values[f._id] || (f.fieldType === 'checkbox' ? 'false' : ''),
        calculatedValue: calculatedValues[f._id] || undefined,
        outOfRange: isOutOfRange(f),
        rangeStatus: fieldWarnings[f._id]?.status || 'in_range',
      }));

      const payload = {
        formId: selectedForm._id,
        patientId,
        patientAge,
        patientGender: patientGender || undefined,
        values,
        formValues,
      };

      const { data } = await apiClient.post('/observations', payload);
      if (data.success) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
        if (printAfter) {
          const obsId = data.data?._id || data.data?.observation?._id;
          if (obsId) {
            const templateParam = selectedTemplate ? `&templateId=${selectedTemplate}` : '';
            const prevParam = includePrevious ? `&includePrevious=true` : '';
            window.open(`/api/observations/${obsId}/print?${templateParam}${prevParam}`, '_blank');
          }
        }
      } else {
        setSaveError(data.message || data.error?.message || 'Failed to save');
      }
    } catch (err: any) {
      setSaveError(err.response?.data?.error?.message || err.response?.data?.message || 'Failed to save observation');
    } finally {
      setSaving(false);
    }
  };

  const getFieldValue = (field: FormField): any => {
    if (field.fieldType === 'calculated' || field.fieldType === 'formula') {
      return calculatedValues[field._id] ?? '';
    }
    return values[field._id] ?? (field.fieldType === 'checkbox' ? false : '');
  };

  const setFieldValue = (field: FormField, value: any) => {
    setValues(prev => ({ ...prev, [field._id]: value }));
  };

  if (loading) return <div className="min-h-screen bg-gray-950 text-white p-6 flex items-center justify-center"><div className="text-gray-400">Loading forms...</div></div>;

  return (
    <div className="min-h-screen bg-gray-950 text-white p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Dynamic Form Filler</h1>
          <p className="text-gray-400 mt-1">Fill clinical and lab observation forms with real-time range validation</p>
        </div>

        {!selectedForm ? (
          <div className="space-y-4">
            <div className="flex items-center gap-4 flex-wrap">
              <div className="relative flex-1 min-w-[250px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input type="text" placeholder="Search forms..." className="w-full bg-gray-900 border border-gray-800 rounded-2xl pl-10 pr-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500/50"
                  onChange={e => {
                    const q = e.target.value.toLowerCase();
                    const filtered = forms.filter(f => f.name.toLowerCase().includes(q) || (f.category || f.type || '').toLowerCase().includes(q));
                    // No need to filter, just use visual
                  }} />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {forms.map(f => (
                <button key={f._id} onClick={() => selectForm(f)}
                  className="bg-gray-900 border border-gray-800 rounded-2xl p-5 text-left hover:border-blue-500/50 transition-all group">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${(f.type === 'lab' || f.category === 'lab') ? 'bg-purple-500/20 text-purple-400' : 'bg-blue-500/20 text-blue-400'}`}>
                    <FileText className="w-5 h-5" />
                  </div>
                  <h3 className="text-white font-semibold group-hover:text-blue-400 transition-colors">{f.name}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs px-2 py-0.5 rounded-full bg-gray-800 text-gray-400 capitalize">{f.type || f.category || 'clinical'}</span>
                    <span className="text-xs text-gray-500">{f.fields?.length || 0} fields</span>
                  </div>
                </button>
              ))}
              {forms.length === 0 && (
                <div className="col-span-3 text-center py-16">
                  <FileText className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                  <p className="text-gray-400">No forms available</p>
                  <p className="text-gray-500 text-sm mt-1">Forms must be created in the Super Admin panel first</p>
                </div>
              )}
            </div>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div>
                <button onClick={() => { setSelectedForm(null); setSaveSuccess(false); }} className="text-gray-400 hover:text-white text-sm mb-1">← Back to forms</button>
                <h2 className="text-xl font-bold">{selectedForm.name}</h2>
                <p className="text-gray-500 text-xs capitalize">{(selectedForm.type || selectedForm.category || 'clinical')} · {selectedForm.fields.length} fields</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => handleSave(false)} disabled={saving}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600/20 border border-blue-500/30 text-blue-400 rounded-lg text-sm hover:bg-blue-600/30 disabled:opacity-50 transition-colors">
                  <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save'}
                </button>
                <button onClick={() => handleSave(true)} disabled={saving}
                  className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg text-sm font-medium hover:from-blue-500 hover:to-purple-500 disabled:opacity-50 transition-colors">
                  <Printer className="w-4 h-4" /> Save & Print
                </button>
                <button onClick={() => setShowPrintPreview(true)}
                  className="flex items-center gap-2 px-4 py-2 border border-gray-700 rounded-lg text-gray-300 text-sm hover:text-white hover:border-gray-600 transition-colors">
                  <Eye className="w-4 h-4" /> Preview
                </button>
              </div>
            </div>

            {saveSuccess && <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-3 text-green-400 text-sm flex items-center gap-2"><Check className="w-4 h-4" /> Observation saved successfully!</div>}
            {saveError && <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 text-red-400 text-sm">{saveError}</div>}

            {/* Patient Info Card */}
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
              <h3 className="text-sm font-semibold text-gray-300 mb-4">Patient Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Patient ID *</label>
                  <div className="relative">
                    <input value={patientId} onChange={e => setPatientId(e.target.value)}
                      placeholder="Enter patient ID" className="w-full bg-gray-800 border border-gray-700 rounded-lg pl-3 pr-8 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" />
                    {patientLoading && <div className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />}
                  </div>
                  {patientName && <p className="text-xs text-green-400 mt-1">{patientName}</p>}
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Age</label>
                  <input type="number" value={patientAge || ''} onChange={e => setPatientAge(e.target.value ? parseInt(e.target.value) : null)}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" />
                  <p className="text-xs text-gray-600 mt-1">Auto-detected from DOB</p>
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Gender</label>
                  <select value={patientGender} onChange={e => setPatientGender(e.target.value)}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50">
                    <option value="">Select...</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                  <p className="text-xs text-gray-600 mt-1">For range validation</p>
                </div>
                <div className="flex items-end">
                  {previousObservations.length > 0 && (
                    <p className="text-xs text-blue-400">📋 {previousObservations.length} previous observation{previousObservations.length !== 1 ? 's' : ''}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Form Fields */}
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
              <h3 className="text-sm font-semibold text-gray-300 mb-6 flex items-center gap-2">
                <FileText className="w-4 h-4 text-blue-400" />
                {selectedForm.name} — Fields
              </h3>
              <div className="space-y-5">
                {selectedForm.fields
                  .sort((a, b) => (a.order ?? 999) - (b.order ?? 999))
                  .map(field => {
                  const warning = fieldWarnings[field._id];
                  const outOfRange = isOutOfRange(field);
                  const note = getNote(field);
                  const rangeText = getRangeDisplayText(field);
                  const calcVal = calculatedValues[field._id];
                  const val = getFieldValue(field);

                  return (
                    <div key={field._id} className={`${outOfRange && warning?.severity === 'critical' ? 'bg-red-500/5 border border-red-500/20 rounded-xl p-3 -mx-3' : ''}`}>
                      <label className={`flex items-center gap-1.5 text-sm mb-1.5 ${outOfRange ? (warning?.severity === 'critical' ? 'text-red-400 font-bold' : 'text-yellow-400 font-semibold') : 'text-gray-300'}`}>
                        {field.order != null && <span className="text-gray-600 text-xs">{field.order}.</span>}
                        {field.label}
                        {field.required && <span className="text-red-400">*</span>}
                        {renderUnit(field)}
                        {rangeText && <span className="text-gray-600 text-xs font-normal ml-2">({rangeText})</span>}
                        {outOfRange && <AlertTriangle className={`w-4 h-4 ml-1 ${warning?.severity === 'critical' ? 'text-red-400' : 'text-yellow-400'}`} />}
                      </label>

                      {/* Field input */}
                      {field.fieldType === 'select' || field.fieldType === 'dropdown' ? (
                        <select value={val || ''} onChange={e => setFieldValue(field, e.target.value)}
                          className={`w-full bg-gray-800 border rounded-lg px-3 py-2 text-sm ${getWarningClass(field)}`}>
                          <option value="">Select...</option>
                          {(field.options || []).map((o: string, i: number) => <option key={i} value={o}>{o}</option>)}
                        </select>
                      ) : field.fieldType === 'textarea' ? (
                        <textarea value={val || ''} onChange={e => setFieldValue(field, e.target.value)}
                          rows={3} placeholder={field.label}
                          className={`w-full bg-gray-800 border rounded-lg px-3 py-2 text-sm resize-none ${getWarningClass(field)}`} />
                      ) : field.fieldType === 'radio' ? (
                        <div className="flex gap-4 flex-wrap">
                          {(field.options || []).map((o: string, i: number) => (
                            <label key={i} className="flex items-center gap-1.5 text-sm text-gray-300 cursor-pointer">
                              <input type="radio" name={field._id} value={o} checked={val === o}
                                onChange={e => setFieldValue(field, e.target.value)} className="accent-blue-600" />{o}
                            </label>
                          ))}
                        </div>
                      ) : field.fieldType === 'checkbox' ? (
                        <label className="flex items-center gap-2 text-sm text-gray-300 cursor-pointer">
                          <input type="checkbox" checked={val === true || val === 'true'}
                            onChange={e => setFieldValue(field, e.target.checked)}
                            className="rounded accent-blue-600 w-4 h-4" /> {field.label}
                        </label>
                      ) : field.fieldType === 'date' ? (
                        <input type="date" value={val || ''}
                          onChange={e => setFieldValue(field, e.target.value)}
                          className={`w-full bg-gray-800 border rounded-lg px-3 py-2 text-sm ${getWarningClass(field)}`} />
                      ) : field.fieldType === 'calculated' || field.fieldType === 'formula' ? (
                        <div>
                          <input type="text" value={calcVal || ''} readOnly
                            className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-3 py-2 text-sm text-blue-400 font-mono cursor-not-allowed" />
                          <p className="text-xs text-gray-600 mt-0.5">Auto-calculated</p>
                        </div>
                      ) : field.fieldType === 'file' ? (
                        <input type="file" accept="image/*,.pdf"
                          onChange={e => {
                            const file = e.target.files?.[0];
                            if (file) {
                              setFieldValue(field, file.name);
                              // In production, upload file separately
                            }
                          }}
                          className="w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:bg-blue-600 file:text-white hover:file:bg-blue-500" />
                      ) : (
                        <input
                          type={field.fieldType === 'number' ? 'number' : 'text'}
                          value={val ?? ''}
                          onChange={e => setFieldValue(field, e.target.value)}
                          placeholder={field.label}
                          step={field.fieldType === 'number' ? 'any' : undefined}
                          className={`w-full bg-gray-800 border rounded-lg px-3 py-2 text-sm ${getWarningClass(field)}`} />
                      )}

                      {/* Calculated value display */}
                      {calcVal && field.fieldType !== 'calculated' && field.fieldType !== 'formula' && (
                        <p className="text-xs text-purple-400 mt-1 font-mono">= {calcVal}</p>
                      )}

                      {/* Out of range warning */}
                      {outOfRange && (
                        <p className={`text-xs mt-1 flex items-center gap-1 ${warning?.severity === 'critical' ? 'text-red-400 font-semibold' : 'text-yellow-400'}`}>
                          <AlertTriangle className="w-3 h-3" />
                          {warning?.status === 'critical_high' ? 'CRITICALLY HIGH' :
                           warning?.status === 'critical_low' ? 'CRITICALLY LOW' :
                           warning?.status === 'above_range' ? 'Above normal range' :
                           warning?.status === 'below_range' ? 'Below normal range' : 'Out of range'}
                          {rangeText && <span className="text-gray-500 ml-1">(expected: {rangeText})</span>}
                        </p>
                      )}

                      {/* Conditional note */}
                      {note && (
                        <div className={`mt-1.5 text-xs px-3 py-2 rounded-lg ${
                          note.severity === 'critical' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                          note.severity === 'warning' ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20' :
                          'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                        }`}>
                          {note.text}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {/* Print Preview Modal */}
        {showPrintPreview && selectedForm && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
            <div className="bg-gray-900 border border-gray-700 rounded-2xl w-full max-w-lg max-h-[80vh] overflow-y-auto">
              <div className="flex items-center justify-between p-5 border-b border-gray-700">
                <h3 className="text-lg font-semibold text-white">Print Preview Options</h3>
                <button onClick={() => setShowPrintPreview(false)} className="text-gray-400 hover:text-white"><X className="w-5 h-5" /></button>
              </div>
              <div className="p-5 space-y-5">
                <div>
                  <label className="block text-sm text-gray-300 mb-2">Template</label>
                  <div className="grid grid-cols-1 gap-2 max-h-40 overflow-y-auto">
                    {templates.length === 0 && <p className="text-gray-500 text-sm">No templates available (using default)</p>}
                    {templates.map(t => (
                      <label key={t._id} className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${selectedTemplate === t._id ? 'border-blue-500 bg-blue-500/10' : 'border-gray-700 hover:border-gray-600'}`}>
                        <input type="radio" name="template" value={t._id} checked={selectedTemplate === t._id}
                          onChange={e => setSelectedTemplate(e.target.value)} className="accent-blue-600" />
                        <div>
                          <p className="text-sm text-white">{t.name}</p>
                          <p className="text-xs text-gray-500 capitalize">{t.type || 'general'}</p>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input type="checkbox" checked={includePrevious} onChange={e => setIncludePrevious(e.target.checked)}
                      className="rounded accent-blue-600 w-4 h-4" />
                    <div>
                      <p className="text-sm text-gray-300">Include Previous Observations</p>
                      <p className="text-xs text-gray-500">Show previous observation data alongside current in the printed report</p>
                    </div>
                  </label>
                </div>

                {previousObservations.length > 0 && (
                  <div className="bg-gray-800 rounded-lg p-3">
                    <p className="text-xs text-gray-400 mb-2">Previous observations ({previousObservations.length})</p>
                    {previousObservations.slice(0, 3).map((obs: any) => (
                      <p key={obs._id} className="text-xs text-gray-500">• {new Date(obs.createdAt || obs.date).toLocaleDateString()}</p>
                    ))}
                  </div>
                )}

                <div className="flex gap-3 pt-2">
                  <button onClick={() => setShowPrintPreview(false)}
                    className="flex-1 px-4 py-2.5 border border-gray-700 rounded-lg text-gray-300 hover:text-white text-sm">
                    Cancel
                  </button>
                  <button onClick={() => { setShowPrintPreview(false); handleSave(true); }}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-medium text-sm hover:from-blue-500 hover:to-purple-500">
                    <Printer className="w-4 h-4" /> Print
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
