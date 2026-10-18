import { useState, useRef, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/client';
import { Save, Eye, Printer, Code, Layout, Plus, X, Copy, Check, FileText, ArrowLeft, Trash2 } from 'lucide-react';
import { TEMPLATE_TYPES, templateTypeLabel } from '../features/report-templates/templateTypes';

const VARIABLES = [
  { key: '${orgName}', label: 'Organization Name' },
  { key: '${orgCode}', label: 'Organization Code' },
  { key: '${orgAddress}', label: 'Address' },
  { key: '${orgPhone}', label: 'Phone' },
  { key: '${orgEmail}', label: 'Email' },
  { key: '${orgLogo}', label: 'Logo URL' },
  { key: '${doctorName}', label: 'Doctor Name' },
  { key: '${doctorRegNo}', label: 'Registration No.' },
  { key: '${patientName}', label: 'Patient Name' },
  { key: '${patientAge}', label: 'Patient Age' },
  { key: '${patientGender}', label: 'Patient Gender' },
  { key: '${date}', label: 'Current Date' },
  { key: '${reportTitle}', label: 'Report Title' },
];

const PRESETS = [
  {
    name: 'Classic Hospital Header',
    html: `<div style="border-bottom:3px solid #2563eb;padding-bottom:15px;margin-bottom:20px">
  <table width="100%"><tr>
    <td width="80"><img src="\${orgLogo}" style="width:70px;height:70px;border-radius:8px"/></td>
    <td style="text-align:center"><h1 style="color:#1e3a5f;margin:0;font-size:24px">\${orgName}</h1><p style="color:#666;margin:5px 0 0;font-size:12px">\${orgAddress} | 📞 \${orgPhone} | ✉ \${orgEmail}</p></td>
    <td width="120" style="text-align:right"><span style="background:#2563eb;color:white;padding:8px 16px;border-radius:6px;font-size:14px;font-weight:bold">\${reportTitle}</span></td>
  </tr></table>
</div>`
  },
  {
    name: 'Billing / Receipt Header',
    html: `<div style="border:2px solid #2563eb;padding:15px;margin-bottom:20px;position:relative">
  <div style="position:absolute;top:-12px;left:20px;background:#2563eb;color:white;padding:4px 20px;font-size:12px;font-weight:bold;border-radius:4px;letter-spacing:1px">TAX INVOICE</div>
  <table width="100%" style="margin-top:10px"><tr>
    <td width="80"><img src="\${orgLogo}" style="width:60px;height:60px;border-radius:6px"/></td>
    <td style="text-align:center"><h2 style="margin:0;color:#1a365d;font-size:20px">\${orgName}</h2><p style="margin:3px 0 0;color:#666;font-size:11px">\${orgAddress}</p><p style="margin:2px 0 0;color:#888;font-size:10px">📞 \${orgPhone} | ✉ \${orgEmail} | GST: \${orgCode}</p></td>
    <td width="150" style="text-align:right;background:#f8fafc;padding:10px;border-radius:6px"><div style="font-size:10px;color:#888">Invoice #</div><div style="font-size:16px;font-weight:bold;color:#1a365d">INV-2024-001</div><div style="font-size:10px;color:#888;margin-top:4px">Date: \${date}</div></td>
  </tr></table>
</div>`
  },
  {
    name: 'Prescription Pad Header',
    html: `<div style="border-top:4px solid #059669;padding:15px 0;margin-bottom:20px">
  <table width="100%"><tr>
    <td width="70"><img src="\${orgLogo}" style="width:55px;height:55px;border-radius:50%"/></td>
    <td><h2 style="margin:0;color:#065f46;font-size:20px">\${orgName}</h2><p style="margin:3px 0 0;color:#666;font-size:10px">\${orgAddress} | Reg. \${orgCode}</p></td>
    <td width="200" style="text-align:right;border-left:1px solid #059669;padding-left:15px">
      <div style="font-size:13px;font-weight:bold;color:#333">Dr. \${doctorName}</div>
      <div style="font-size:10px;color:#666">\${doctorRegNo}</div>
      <div style="font-size:9px;color:#999;margin-top:2px">\${date}</div>
    </td>
  </tr></table>
  <div style="margin-top:10px;border-bottom:1px dashed #d1d5db;padding-bottom:8px;display:flex;justify-content:space-between">
    <span style="font-size:10px;color:#666">Patient: \${patientName} | Age: \${patientAge} | Gender: \${patientGender}</span>
    <span style="color:#e11d48;font-size:11px;font-weight:bold">℞</span>
  </div>
</div>`
  },
  {
    name: 'Lab Report with Barcode',
    html: `<div style="border-bottom:3px solid #7c3aed;padding:15px 0;margin-bottom:20px">
  <table width="100%"><tr>
    <td width="90"><img src="\${orgLogo}" style="width:70px;height:70px;border-radius:8px"/></td>
    <td style="text-align:center">
      <h2 style="margin:0;color:#5b21b6;font-size:22px;letter-spacing:1px">\${orgName}</h2>
      <p style="margin:4px 0 0;color:#666;font-size:11px">\${orgAddress}</p>
      <div style="margin-top:6px;background:#f3f0ff;display:inline-block;padding:4px 12px;border-radius:4px;font-size:10px;color:#7c3aed;font-weight:600">NABL ACCREDITED LABORATORY | ISO 15189:2012</div>
    </td>
    <td width="150" style="text-align:right">
      <div style="background:white;padding:8px;border:1px solid #e5e7eb;display:inline-block;text-align:left">
        <div style="font-size:9px;color:#888">Report ID</div><div style="font-size:11px;font-weight:bold;font-family:monospace">RPT-240101-001</div>
        <div style="font-size:9px;color:#888;margin-top:4px">Collection</div><div style="font-size:10px">\${date}</div>
      </div>
    </td>
  </tr></table>
</div>`
  },
  {
    name: 'OPD Consultation Slip',
    html: `<div style="border:1px solid #e5e7eb;border-radius:8px;padding:12px;margin-bottom:15px;background:#fafafa">
  <table width="100%"><tr>
    <td><h3 style="margin:0;color:#1e40af;font-size:16px">\${orgName}</h3><p style="margin:2px 0 0;color:#888;font-size:10px">\${orgAddress} | \${orgPhone}</p></td>
    <td width="120" style="text-align:right;background:#dbeafe;padding:8px;border-radius:6px"><div style="font-size:10px;color:#1e40af;font-weight:bold">OPD SLIP</div><div style="font-size:9px;color:#666">Date: \${date}</div><div style="font-size:9px;color:#666">Token: A-042</div></td>
  </tr></table>
  <div style="margin-top:8px;padding-top:8px;border-top:1px solid #e5e7eb;display:flex;gap:20px;font-size:10px;color:#555">
    <span>Patient: \${patientName}</span><span>Age: \${patientAge}</span><span>Gender: \${patientGender}</span><span>Dr. \${doctorName}</span>
  </div>
</div>`
  },
  {
    name: 'Discharge Summary Header',
    html: `<div style="border:2px solid #1e293b;padding:20px;margin-bottom:20px;position:relative">
  <div style="position:absolute;top:-14px;left:50%;transform:translateX(-50%);background:#1e293b;color:white;padding:4px 24px;font-size:13px;font-weight:bold;letter-spacing:2px;white-space:nowrap">DISCHARGE SUMMARY</div>
  <table width="100%" style="margin-top:8px"><tr>
    <td width="80"><img src="\${orgLogo}" style="width:60px;height:60px;border-radius:6px"/></td>
    <td style="text-align:center"><h2 style="margin:0;color:#1e293b;font-size:20px">\${orgName}</h2><p style="margin:4px 0 0;color:#666;font-size:11px">\${orgAddress} | \${orgPhone} | \${orgEmail}</p></td>
    <td width="140" style="text-align:right;font-size:10px;color:#666"><div>IP No: IP-240101-001</div><div>Admitted: 01 Jan 2024</div><div>Discharged: \${date}</div></td>
  </tr></table>
</div>`
  },
  {
    name: 'Modern Clean',
    html: `<div style="display:flex;align-items:center;justify-content:space-between;padding:20px 0;border-bottom:2px solid #f0f0f0;margin-bottom:20px">
  <div style="display:flex;align-items:center;gap:15px">
    <img src="\${orgLogo}" style="width:60px;height:60px;border-radius:50%;object-fit:cover"/>
    <div><h2 style="margin:0;color:#111;font-size:22px;font-weight:700">\${orgName}</h2><p style="margin:4px 0 0;color:#888;font-size:12px">\${orgCode} | \${orgAddress}</p></div>
  </div>
  <div style="text-align:right"><span style="font-size:11px;color:#aaa">Dr. \${doctorName}</span><br/><span style="font-size:9px;color:#999">Reg. \${doctorRegNo}</span></div>
</div>`
  },
  {
    name: 'Minimal Lab Report',
    html: `<div style="text-align:center;padding:10px 0;margin-bottom:15px">
  <img src="\${orgLogo}" style="width:50px;height:50px;margin-bottom:8px"/>
  <h3 style="margin:0;color:#333;font-size:18px;letter-spacing:1px">\${orgName}</h3>
  <p style="margin:4px 0 0;color:#999;font-size:11px">\${orgAddress} | Reg. \${orgCode}</p>
  <div style="margin-top:10px;width:100%;height:2px;background:linear-gradient(90deg,#2563eb,#10b981,#2563eb)"></div>
</div>`
  },
  {
    name: 'Apollo Hospitals Style',
    html: `<div style="border:1px solid #e5e7eb;padding:0;margin-bottom:20px;font-family:Arial">
  <div style="background:#003d7a;padding:12px 20px;display:flex;justify-content:space-between;align-items:center">
    <div style="display:flex;align-items:center;gap:12px">
      <img src="\${orgLogo}" style="width:45px;height:45px;background:white;border-radius:6px;padding:3px"/>
      <div><h1 style="margin:0;color:white;font-size:20px;font-weight:700;letter-spacing:1px">\${orgName}</h1><p style="margin:2px 0 0;color:#a8d0f0;font-size:10px">\${orgAddress} | \${orgCode}</p></div>
    </div>
    <div style="text-align:right;color:white"><div style="font-size:10px;opacity:0.8">\${date}</div><div style="font-size:14px;font-weight:bold;margin-top:2px">\${reportTitle}</div></div>
  </div>
  <div style="padding:12px 20px;border-bottom:1px solid #e5e7eb;display:flex;gap:30px;font-size:11px;color:#555">
    <span>📞 \${orgPhone}</span><span>✉ \${orgEmail}</span><span>Dr. \${doctorName}</span><span>Reg: \${doctorRegNo}</span>
  </div>
  <div style="background:#f8fbff;padding:4px 20px;font-size:9px;color:#888">NABH Accredited | ISO 9001:2015 | NABL Certified Lab</div>
</div>`
  },
  {
    name: 'AIIMS / Government Hospital Style',
    html: `<div style="border-top:5px solid #0d4f8b;border-bottom:2px solid #0d4f8b;padding:20px 0;margin-bottom:20px;font-family:Georgia,serif">
  <table width="100%"><tr>
    <td width="100"><img src="\${orgLogo}" style="width:80px;height:80px"/></td>
    <td style="text-align:center">
      <div style="font-size:10px;color:#0d4f8b;font-weight:bold;letter-spacing:3px;text-transform:uppercase;margin-bottom:4px">Government of India</div>
      <h2 style="margin:0;color:#1a1a1a;font-size:24px;font-weight:bold;letter-spacing:1px">\${orgName}</h2>
      <p style="margin:4px 0 0;color:#555;font-size:12px">\${orgAddress}</p>
      <p style="margin:2px 0 0;color:#777;font-size:10px">Phone: \${orgPhone} | Email: \${orgEmail} | Reg No: \${orgCode}</p>
      <div style="margin-top:6px;border:1px solid #0d4f8b;display:inline-block;padding:4px 16px;font-size:10px;color:#0d4f8b;font-weight:bold">\${reportTitle}</div>
    </td>
    <td width="120" style="text-align:right;font-size:9px;color:#999"><div>Date: \${date}</div><div>Ref No: \${orgCode}/OPD/2024</div><div>Dr. \${doctorName}</div><div>Reg: \${doctorRegNo}</div></td>
  </tr></table>
</div>`
  },
  {
    name: 'Progressive Green Letterhead',
    html: `<div style="background:linear-gradient(135deg,#006400,#228B22);padding:20px 25px;border-radius:12px;margin-bottom:20px;color:white;font-family:Arial">
  <table width="100%"><tr>
    <td>
      <div style="display:flex;align-items:center;gap:15px">
        <div style="background:white;border-radius:50%;width:55px;height:55px;display:flex;align-items:center;justify-content:center"><img src="\${orgLogo}" style="width:40px;height:40px"/></div>
        <div><h1 style="margin:0;font-size:22px;font-weight:800">\${orgName}</h1><p style="margin:2px 0 0;opacity:0.9;font-size:11px">\${orgAddress}</p></div>
      </div>
    </td>
    <td style="text-align:right">
      <div style="background:rgba(255,255,255,0.2);display:inline-block;padding:8px 16px;border-radius:8px;text-align:center">
        <div style="font-size:9px;opacity:0.8">\${date}</div>
        <div style="font-size:14px;font-weight:bold">\${reportTitle}</div>
      </div>
    </td>
  </tr></table>
  <div style="margin-top:12px;padding-top:12px;border-top:1px solid rgba(255,255,255,0.3);display:flex;gap:20px;font-size:10px;opacity:0.85">
    <span>📞 \${orgPhone}</span><span>✉ \${orgEmail}</span><span>Dr. \${doctorName} | \${doctorRegNo}</span><span>\${orgCode}</span>
  </div>
</div>`
  },
  {
    name: 'Medanta / Max Premium Letterhead',
    html: `<div style="font-family:'Segoe UI',Arial;margin-bottom:20px">
  <div style="display:flex;height:4px"><div style="flex:3;background:#1e3a8a"></div><div style="flex:1;background:#d97706"></div></div>
  <div style="padding:15px 20px;border-left:1px solid #e5e7eb;border-right:1px solid #e5e7eb">
    <table width="100%"><tr>
      <td width="80"><img src="\${orgLogo}" style="width:65px;height:65px;border-radius:8px;box-shadow:0 2px 8px rgba(0,0,0,0.1)"/></td>
      <td><h1 style="margin:0;color:#1e3a8a;font-size:22px;font-weight:800;letter-spacing:0.5px">\${orgName}</h1><p style="margin:3px 0 0;color:#666;font-size:11px">Super Speciality Hospital & Research Center</p><p style="margin:2px 0 0;color:#888;font-size:10px">\${orgAddress} | \${orgPhone} | \${orgEmail}</p></td>
      <td width="140" style="text-align:right;background:#f8fafc;padding:10px;border-radius:6px">
        <div style="color:#1e3a8a;font-weight:bold;font-size:12px">Dr. \${doctorName}</div>
        <div style="color:#666;font-size:10px;margin-top:2px">\${doctorRegNo}</div>
        <div style="color:#999;font-size:9px;margin-top:4px">\${date}</div>
        <div style="background:#1e3a8a;color:white;padding:2px 8px;border-radius:3px;display:inline-block;margin-top:4px;font-size:9px">\${reportTitle}</div>
      </td>
    </tr></table>
  </div>
  <div style="display:flex;height:2px"><div style="flex:1;background:#1e3a8a"></div><div style="flex:3;background:#d97706"></div></div>
  <div style="padding:3px 20px;background:#f8fafc;border-left:1px solid #e5e7eb;border-right:1px solid #e5e7eb;border-bottom:1px solid #e5e7eb;font-size:9px;color:#999;display:flex;justify-content:space-between">
    <span>NABH Accredited | NABL Certified Lab | JCI Gold Seal</span><span>Patient: \${patientName} | \${patientAge} | \${patientGender}</span>
  </div>
</div>`
  },
  {
    name: 'Manipal / University Hospital Style',
    html: `<div style="font-family:'Segoe UI',Arial;margin-bottom:20px">
  <div style="background:#ffffff;border:1px solid #d1d5db;border-radius:8px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,0.06)">
    <div style="background:#7928ca;padding:8px 20px;display:flex;justify-content:space-between;align-items:center">
      <div style="display:flex;align-items:center;gap:10px">
        <img src="\${orgLogo}" style="width:35px;height:35px;background:white;border-radius:4px;padding:2px"/>
        <span style="color:white;font-size:12px;font-weight:600">\${orgName}</span>
      </div>
      <span style="color:rgba(255,255,255,0.8);font-size:10px">Teaching Hospital & Medical College</span>
    </div>
    <div style="padding:15px 20px">
      <div style="display:flex;justify-content:space-between;align-items:flex-start">
        <div>
          <h2 style="margin:0;color:#333;font-size:18px;font-weight:700">\${orgName}</h2>
          <p style="margin:4px 0 0;color:#666;font-size:10px;max-width:350px">\${orgAddress}</p>
          <div style="display:flex;gap:15px;margin-top:6px;font-size:9px;color:#888">
            <span>📞 \${orgPhone}</span><span>✉ \${orgEmail}</span><span>🏥 \${orgCode}</span>
          </div>
        </div>
        <div style="text-align:right;border:1px solid #e5e7eb;padding:8px 12px;border-radius:6px;background:#fafafa">
          <div style="font-size:9px;color:#888">\${reportTitle}</div>
          <div style="font-size:14px;font-weight:bold;color:#7928ca">Dr. \${doctorName}</div>
          <div style="font-size:9px;color:#999">\${doctorRegNo}</div>
          <div style="font-size:9px;color:#999;margin-top:4px">\${date}</div>
        </div>
      </div>
      <div style="margin-top:10px;padding-top:8px;border-top:1px dashed #e5e7eb;display:flex;justify-content:space-between;font-size:9px;color:#aaa">
        <span>Patient: \${patientName} | \${patientAge} | \${patientGender}</span>
        <span>NABH Accredited | ISO 14001:2015</span>
      </div>
    </div>
  </div>
</div>`
  },
  {
    name: 'Professional Letterhead',
    html: `<div style="padding:10px 0;margin-bottom:20px">
  <div style="display:flex;justify-content:space-between;align-items:flex-start">
    <div><h2 style="color:#1a365d;margin:0;font-size:20px;font-weight:800;text-transform:uppercase;letter-spacing:2px">\${orgName}</h2><p style="color:#718096;margin:4px 0 0;font-size:11px">\${orgAddress}, \${orgCode}</p><p style="color:#a0aec0;margin:2px 0 0;font-size:10px">📞 \${orgPhone} | ✉ \${orgEmail}</p></div>
    <div style="text-align:right"><img src="\${orgLogo}" style="width:80px;height:80px"/><p style="color:#2563eb;font-size:10px;font-weight:bold;margin:4px 0 0">\${reportTitle}</p></div>
  </div>
  <div style="margin-top:12px;border-top:1px solid #2563eb;border-bottom:1px solid #2563eb;padding:6px 0;text-align:center"><span style="color:#2563eb;font-size:10px;font-weight:600">DEPARTMENT OF LABORATORY MEDICINE | \${date}</span></div>
</div>`
  },
];

const PRESET_TYPE_MAP: Record<string, string> = {
  'Classic Hospital Header': 'report',
  'Billing / Receipt Header': 'billing',
  'Prescription Pad Header': 'prescription',
  'OPD Consultation Slip': 'opd',
  'Discharge Summary Header': 'dischargeSummary',
  'Minimal Lab Report': 'labReport',
  'Lab Report with Barcode': 'labReport',
};

export default function TemplatesPage() {
  const navigate = useNavigate();
  const [templates, setTemplates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTemplate, setActiveTemplate] = useState<any>(null);
  const [htmlCode, setHtmlCode] = useState('');
  const [cssCode, setCssCode] = useState('');
  const [name, setName] = useState('');
  const [showPreview, setShowPreview] = useState(false);
  const [showPresets, setShowPresets] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const previewRef = useRef<HTMLIFrameElement>(null);
  const [sortOrder, setSortOrder] = useState<'newest'|'oldest'|'name'>('newest');
  const [filterType, setFilterType] = useState('all');

  const fetchTemplates = async () => {
    try { const res = await apiClient.get('/templates'); if (res.data.success) setTemplates(res.data.data || []); } catch {}
  };

  useEffect(() => {
    (async () => {
      try {
        const res = await apiClient.get('/templates');
        if (!res.data.success) return;
        let data = res.data.data || [];

        // Auto-seed presets if no templates exist yet
        // Deduplicate templates by name (Issue #4 — prevent duplicates from global/org-scoped copies)
        const seen = new Set<string>();
        data = data.filter((t: any) => {
          const key = t.name.toLowerCase().trim();
          if (seen.has(key)) return false;
          seen.add(key);
          return true;
        });

        if (data.length === 0) {
          setMessage('Seeding default templates...');
          for (const preset of PRESETS) {
            try {
              const createRes = await apiClient.post('/templates', {
                name: preset.name,
                htmlCode: preset.html,
                cssCode: '',
                variables: VARIABLES.map(v => v.key),
                templateType: PRESET_TYPE_MAP[preset.name] || 'letterhead',
              });
              if (createRes.data.success) data.push(createRes.data.data);
            } catch {}
          }
          setMessage('');
        }

        setTemplates(data);
        // Restore previously selected template so the "Edit in Builder" button
        // persists when navigating back from the builder.
        try {
          const savedId = localStorage.getItem('reportTemplateSelectedId');
          if (savedId) {
            const tpl = data.find((t: any) => t._id === savedId);
            if (tpl) {
              setActiveTemplate(tpl);
              setName(tpl.name || '');
              setHtmlCode(tpl.content || '');
              setCssCode(tpl.cssCode || '');
              setShowPreview(true);
            }
          }
        } catch {}
      } catch {} finally { setLoading(false); }
    })();
  }, []);

  const selectTemplate = (tpl: any) => {
    setActiveTemplate(tpl);
    setName(tpl.name || '');
    setHtmlCode(tpl.content || '');
    setCssCode(tpl.cssCode || '');
    setShowPreview(true);
    try { localStorage.setItem('reportTemplateSelectedId', tpl._id); } catch {}
  };

  const deleteTemplate = async (tpl: any) => {
    if (!confirm(`Delete "${tpl.name}"?`)) return;
    try {
      await apiClient.delete(`/templates/${tpl._id}`);
      setMessage('Deleted!');
      setTimeout(() => setMessage(''), 3000);
      fetchTemplates();
    } catch { setMessage('Failed to delete'); }
  };

  const sortedTemplates = useMemo(() => {
    const list = [...templates];
    if (sortOrder === 'newest') list.sort((a,b) => new Date(b.updatedAt || b.createdAt).getTime() - new Date(a.updatedAt || a.createdAt).getTime());
    else if (sortOrder === 'oldest') list.sort((a,b) => new Date(a.updatedAt || a.createdAt).getTime() - new Date(b.updatedAt || b.createdAt).getTime());
    else list.sort((a,b) => a.name.localeCompare(b.name));
    return list;
  }, [templates, sortOrder]);

  const filteredTemplates = useMemo(() => {
    if (filterType === 'all') return sortedTemplates;
    return sortedTemplates.filter(t => t.templateType === filterType);
  }, [sortedTemplates, filterType]);

  const createNew = () => {
    navigate('/report-templates/new');
  };

  const applyPreset = (preset: typeof PRESETS[0]) => {
    setHtmlCode(preset.html);
    setShowPresets(false);
    setMessage(`Applied "${preset.name}" preset`);
    setTimeout(() => setMessage(''), 3000);
  };

  const insertVariable = (variable: string) => {
    setHtmlCode(prev => prev + variable);
  };

  const buildPreviewHtml = () => {
    const sampleData = {
      orgName: 'Sharma Hospital & Research Center',
      orgCode: 'SHRM001',
      orgAddress: '123 Medical Road, Healthcare City',
      orgPhone: '+91-98765-43210',
      orgEmail: 'info@sharmahospital.com',
      orgLogo: 'https://via.placeholder.com/80/2563eb/FFFFFF?text=SH',
      doctorName: 'Dr. Anil Sharma',
      doctorRegNo: 'MCI-2024-001234',
      patientName: 'Ravi Kumar',
      patientAge: '35 Years',
      patientGender: 'Male',
      date: new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' }),
      reportTitle: 'LABORATORY REPORT',
    };
    let rendered = htmlCode || '';
    Object.entries(sampleData).forEach(([key, value]) => {
      rendered = rendered.replace(new RegExp(`\\$\\{${key}\\}`, 'g'), value);
    });
    return `<!DOCTYPE html><html><head><style>body{font-family:Arial,sans-serif;margin:0;padding:20px;background:white}${cssCode || ''}</style></head><body>${rendered}</body></html>`;
  };

  const handleSave = async () => {
    if (!name.trim()) { setMessage('Name is required'); return; }
    setSaving(true); setMessage('');
    try {
      const payload = { name, htmlCode, cssCode };
      if (activeTemplate._id === 'new') {
        const res = await apiClient.post('/templates', payload);
        if (res.data.success) { setMessage('Template created!'); fetchTemplates(); setActiveTemplate(res.data.data); }
      } else {
        await apiClient.put(`/templates/${activeTemplate._id}`, payload);
        setMessage('Template updated!');
      }
      setTimeout(() => setMessage(''), 3000);
    } catch { setMessage('Failed to save'); }
    finally { setSaving(false); }
  };

  const handlePrint = () => {
    if (!showPreview) setShowPreview(true);
    setTimeout(() => {
      if (previewRef.current?.contentWindow) previewRef.current.contentWindow.print();
    }, 400);
  };

  return (
    <div className="flex h-full">
      {/* Left sidebar — template list */}
      <div className="w-60 bg-[#0F1420] border-r border-glass-border flex flex-col flex-shrink-0">
        <div className="p-4 border-b border-glass-border">
          <button onClick={() => navigate('/dashboard')} className="flex items-center gap-2 text-gray-400 hover:text-white text-sm mb-3"><ArrowLeft className="w-4 h-4"/>Back</button>
          <h2 className="text-white font-semibold">Templates</h2>
          <button onClick={createNew} className="mt-3 w-full flex items-center justify-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-500"><Plus className="w-4 h-4"/>New Template</button>
          <div className="flex gap-1 mt-2">
            {(['newest','oldest','name'] as const).map(o => (
              <button key={o} onClick={() => setSortOrder(o)} className={`flex-1 text-xs py-1 rounded ${sortOrder===o?'bg-blue-600/20 text-blue-400':'text-gray-500 hover:text-gray-300'}`}>
                {o==='newest'?'New':o==='oldest'?'Old':'A‑Z'}
              </button>
            ))}
          </div>
          <select value={filterType} onChange={e => setFilterType(e.target.value)} className="mt-2 w-full bg-[#1a1a2e] border border-glass-border rounded px-2 py-1.5 text-white text-xs [&>option]:bg-[#0F1420]">
            <option value="all">All types</option>
            {TEMPLATE_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        </div>
        <div className="flex-1 overflow-y-auto py-2">
          {loading ? <div className="text-gray-500 text-sm text-center py-8">Loading...</div>
          : templates.length === 0 ? <div className="text-gray-500 text-sm text-center py-8">No templates yet</div>
          : filteredTemplates.map(t => (
            <div key={t._id} className="group flex items-center">
              <button onClick={() => selectTemplate(t)}
                className={`flex-1 text-left px-4 py-3 text-sm transition-colors ${activeTemplate?._id === t._id ? 'bg-blue-600/20 text-blue-400 border-l-2 border-blue-500' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}>
                <FileText className="w-3.5 h-3.5 inline mr-2"/>{t.name}
                <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-400">{templateTypeLabel(t.templateType)}</span>
              </button>
              <button onClick={() => deleteTemplate(t)} className="px-2 py-3 text-gray-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity" title="Delete template">
                <Trash2 className="w-3.5 h-3.5"/>
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Main editor area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <div className="h-14 bg-[#0F1420]/90 backdrop-blur-md border-b border-glass-border flex items-center justify-between px-4 flex-shrink-0">
          <div className="flex items-center gap-3">
            {activeTemplate && <span className="text-white font-medium">{name || 'Untitled'}</span>}
            {message && <span className="text-green-400 text-xs">{message}</span>}
          </div>
          <div className="flex items-center gap-2">
            {activeTemplate && activeTemplate._id && activeTemplate._id !== 'new' && (
              <button onClick={() => navigate(`/report-templates/${activeTemplate._id}/edit`, { state: { template: activeTemplate } })} className="flex items-center gap-1.5 px-3 py-1.5 text-xs border border-purple-500/40 text-purple-300 rounded-lg hover:bg-purple-500/10"><Layout className="w-3.5 h-3.5"/>Edit in Builder</button>
            )}
            <button onClick={() => setShowPresets(!showPresets)} className="flex items-center gap-1.5 px-3 py-1.5 text-xs border border-glass-border rounded-lg text-gray-300 hover:text-white"><Layout className="w-3.5 h-3.5"/>Presets</button>
            <button onClick={() => setShowPreview(!showPreview)} className={`flex items-center gap-1.5 px-3 py-1.5 text-xs border rounded-lg ${showPreview ? 'bg-blue-600/20 text-blue-400 border-blue-500/30' : 'border-glass-border text-gray-300 hover:text-white'}`}><Eye className="w-3.5 h-3.5"/>Preview</button>
            <button onClick={handlePrint} className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-green-600 text-white rounded-lg hover:bg-green-500"><Printer className="w-3.5 h-3.5"/>Print</button>
            <button onClick={handleSave} disabled={saving} className="flex items-center gap-1.5 px-4 py-1.5 text-xs bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-500 disabled:opacity-50"><Save className="w-3.5 h-3.5"/>{saving ? 'Saving...' : 'Save'}</button>
          </div>
        </div>

        {!activeTemplate ? (
          <div className="flex-1 flex items-center justify-center text-gray-500">Select a template or create a new one</div>
        ) : (
          <div className="flex-1 flex overflow-hidden">
            {/* Editor */}
            <div className={`flex-1 flex flex-col ${showPreview ? 'w-1/2' : 'w-full'} transition-all`}>
              <div className="flex-1 flex flex-col p-4 gap-4 overflow-hidden">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Template Name</label>
                  <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Lab Report Header" className="w-full bg-[#1a1a2e] border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"/>
                </div>
                <div className="flex-1 flex gap-4 overflow-hidden">
                  <div className="flex-1 flex flex-col">
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs text-gray-400">HTML</label>
                      <span className="text-xs text-gray-600">Variables: click to insert ↓</span>
                    </div>
                    <textarea value={htmlCode} onChange={e => setHtmlCode(e.target.value)}
                      className="flex-1 bg-[#1a1a2e] border border-glass-border rounded-lg p-3 text-white text-xs font-mono resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                      placeholder="<div>...</div>" spellCheck={false}/>
                  </div>
                  <div className="w-40 flex-shrink-0">
                    <label className="block text-xs text-gray-400 mb-1">CSS</label>
                    <textarea value={cssCode} onChange={e => setCssCode(e.target.value)}
                      className="w-full h-full bg-[#1a1a2e] border border-glass-border rounded-lg p-3 text-white text-xs font-mono resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                      placeholder="body { ... }" spellCheck={false}/>
                  </div>
                </div>
                {/* Variable chips */}
                <div className="flex flex-wrap gap-1.5">
                  {VARIABLES.map(v => (
                    <button key={v.key} onClick={() => insertVariable(v.key)}
                      className="px-2 py-0.5 text-xs rounded bg-blue-500/10 text-blue-400 border border-blue-500/20 hover:bg-blue-500/20 cursor-pointer" title={v.label}>
                      {v.key.split('{')[1]?.replace('}','')}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Preview panel */}
            {showPreview && (
              <div className="w-1/2 border-l border-glass-border flex flex-col">
                <div className="h-8 bg-[#0F1420] border-b border-glass-border flex items-center px-3">
                  <span className="text-xs text-gray-400">Preview (sample data)</span>
                </div>
                <iframe key={activeTemplate?._id || 'preview'} ref={previewRef} className="flex-1 w-full bg-white" title="Preview" srcDoc={buildPreviewHtml()}/>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Presets popover */}
      {showPresets && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-20" onClick={() => setShowPresets(false)}>
          <div className="bg-[#0F1420] border border-glass-border rounded-xl p-4 w-full max-w-md shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-3"><h3 className="text-white font-semibold text-sm">Standard Layouts</h3><button onClick={() => setShowPresets(false)} className="text-gray-400 hover:text-white"><X className="w-4 h-4"/></button></div>
            <div className="space-y-2">
              {PRESETS.map((p, i) => (
                <button key={i} onClick={() => applyPreset(p)}
                  className="w-full text-left p-3 rounded-lg border border-glass-border hover:border-blue-500/50 transition-colors group">
                  <span className="text-white text-sm font-medium group-hover:text-blue-400">{p.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}