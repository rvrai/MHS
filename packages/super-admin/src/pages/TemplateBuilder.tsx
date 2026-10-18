import { useState, useRef, useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import apiClient from '../api/client';
import { TEMPLATE_TYPES } from '../features/report-templates/templateTypes';
import {
  ArrowLeft, Save, Eye, Printer, Plus, X, GripVertical, Type, Image, Table2, Minus, Badge,
  Trash2, Copy, Columns, FileText, Square, QrCode, Undo2, Redo2, Settings2,
} from 'lucide-react';

interface ElementStyle extends React.CSSProperties {
  [key: string]: any;
}
interface TemplateElement {
  id: string; type: 'text'|'image'|'table'|'divider'|'badge'|'grid'|'shape'|'barcode';
  content: string; style: ElementStyle;
  src?: string; alt?: string;
  tableData?: string[][];
  cells?: GridCell[];
  shapeKind?: 'rectangle'|'line';
  barcodeValue?: string;
  rows?: number;
  columns?: number;
  gap?: number;
  rowHeights?: string[];
  columnWidths?: string[];
}
interface GridCell { elements: TemplateElement[]; span?: number; }

interface PageSettings {
  size: 'a4'|'letter';
  orientation: 'portrait'|'landscape';
  margin: number;
  background: string;
  watermark: string;
}

const VARIABLES = [
  '${orgName}','${orgCode}','${orgAddress}','${orgPhone}','${orgEmail}','${orgLogo}',
  '${doctorName}','${doctorRegNo}','${patientName}','${patientAge}','${patientGender}',
  '${date}','${reportTitle}',
];

const SAMPLE_DATA: Record<string,string> = {
  orgName:'Sharma Hospital & Research Center',orgCode:'SHRM001',orgAddress:'123 Medical Road, Healthcare City',
  orgPhone:'+91-98765-43210',orgEmail:'info@sharmahospital.com',
  orgLogo:'https://via.placeholder.com/80/2563eb/FFFFFF?text=SH',
  doctorName:'Dr. Anil Sharma',doctorRegNo:'MCI-2024-001234',
  patientName:'Ravi Kumar',patientAge:'35 Years',patientGender:'Male',
  date:new Date().toLocaleDateString('en-IN',{year:'numeric',month:'long',day:'numeric'}),
  reportTitle:'LABORATORY REPORT',
};

const RESIZE_HANDLES: Record<string, React.CSSProperties> = {
  nw: { top: -5, left: -5, cursor: 'nwse-resize' },
  n:  { top: -5, left: '50%', marginLeft: -5, cursor: 'ns-resize' },
  ne: { top: -5, right: -5, cursor: 'nesw-resize' },
  e:  { top: '50%', right: -5, marginTop: -5, cursor: 'ew-resize' },
  se: { bottom: -5, right: -5, cursor: 'nwse-resize' },
  s:  { bottom: -5, left: '50%', marginLeft: -5, cursor: 'ns-resize' },
  sw: { bottom: -5, left: -5, cursor: 'nesw-resize' },
  w:  { top: '50%', left: -5, marginTop: -5, cursor: 'ew-resize' },
};

const PRESETS = [
  {name:'Classic Hospital Header',html:`<div style="border-bottom:3px solid #2563eb;padding-bottom:15px;margin-bottom:20px"><table width="100%"><tr><td width="80"><img src="\${orgLogo}" style="width:70px;height:70px;border-radius:8px"/></td><td style="text-align:center"><h1 style="color:#1e3a5f;margin:0;font-size:24px">\${orgName}</h1><p style="color:#666;margin:5px 0 0;font-size:12px">\${orgAddress} | 📞 \${orgPhone} | ✉ \${orgEmail}</p></td><td width="120" style="text-align:right"><span style="background:#2563eb;color:white;padding:8px 16px;border-radius:6px;font-size:14px;font-weight:bold">\${reportTitle}</span></td></tr></table></div>`},
  {name:'Billing / Receipt',html:`<div style="border:2px solid #2563eb;padding:15px;margin-bottom:20px;position:relative"><div style="position:absolute;top:-12px;left:20px;background:#2563eb;color:white;padding:4px 20px;font-size:12px;font-weight:bold;border-radius:4px">TAX INVOICE</div><table width="100%" style="margin-top:10px"><tr><td width="80"><img src="\${orgLogo}" style="width:60px;height:60px;border-radius:6px"/></td><td style="text-align:center"><h2 style="margin:0;color:#1a365d;font-size:20px">\${orgName}</h2><p style="margin:3px 0 0;color:#666;font-size:11px">\${orgAddress}</p><p style="margin:2px 0 0;color:#888;font-size:10px">📞 \${orgPhone} | ✉ \${orgEmail} | GST: \${orgCode}</p></td><td width="150" style="text-align:right;background:#f8fafc;padding:10px;border-radius:6px"><div style="font-size:10px;color:#888">Invoice #</div><div style="font-size:16px;font-weight:bold;color:#1a365d">INV-2024-001</div><div style="font-size:10px;color:#888;margin-top:4px">Date: \${date}</div></td></tr></table></div>`},
  {name:'Prescription Pad',html:`<div style="border-top:4px solid #059669;padding:15px 0;margin-bottom:20px"><table width="100%"><tr><td width="70"><img src="\${orgLogo}" style="width:55px;height:55px;border-radius:50%"/></td><td><h2 style="margin:0;color:#065f46;font-size:20px">\${orgName}</h2><p style="margin:3px 0 0;color:#666;font-size:10px">\${orgAddress} | Reg. \${orgCode}</p></td><td width="200" style="text-align:right;border-left:1px solid #059669;padding-left:15px"><div style="font-size:13px;font-weight:bold;color:#333">Dr. \${doctorName}</div><div style="font-size:10px;color:#666">\${doctorRegNo}</div><div style="font-size:9px;color:#999;margin-top:2px">\${date}</div></td></tr></table><div style="margin-top:10px;border-bottom:1px dashed #d1d5db;padding-bottom:8px;display:flex;justify-content:space-between"><span style="font-size:10px;color:#666">Patient: \${patientName} | Age: \${patientAge} | Gender: \${patientGender}</span><span style="color:#e11d48;font-size:11px;font-weight:bold">℞</span></div></div>`},
  {name:'Lab Report with Barcode',html:`<div style="border-bottom:3px solid #7c3aed;padding:15px 0;margin-bottom:20px"><table width="100%"><tr><td width="90"><img src="\${orgLogo}" style="width:70px;height:70px;border-radius:8px"/></td><td style="text-align:center"><h2 style="margin:0;color:#5b21b6;font-size:22px;letter-spacing:1px">\${orgName}</h2><p style="margin:4px 0 0;color:#666;font-size:11px">\${orgAddress}</p><div style="margin-top:6px;background:#f3f0ff;display:inline-block;padding:4px 12px;border-radius:4px;font-size:10px;color:#7c3aed;font-weight:600">NABL ACCREDITED LABORATORY | ISO 15189:2012</div></td><td width="150" style="text-align:right"><div style="background:white;padding:8px;border:1px solid #e5e7eb;display:inline-block;text-align:left"><div style="font-size:9px;color:#888">Report ID</div><div style="font-size:11px;font-weight:bold;font-family:monospace">RPT-240101-001</div><div style="font-size:9px;color:#888;margin-top:4px">Collection</div><div style="font-size:10px">\${date}</div></div></td></tr></table></div>`},
  {name:'Professional Letterhead',html:`<div style="padding:10px 0;margin-bottom:20px"><div style="display:flex;justify-content:space-between;align-items:flex-start"><div><h2 style="color:#1a365d;margin:0;font-size:20px;font-weight:800;text-transform:uppercase;letter-spacing:2px">\${orgName}</h2><p style="color:#718096;margin:4px 0 0;font-size:11px">\${orgAddress}, \${orgCode}</p><p style="color:#a0aec0;margin:2px 0 0;font-size:10px">📞 \${orgPhone} | ✉ \${orgEmail}</p></div><div style="text-align:right"><img src="\${orgLogo}" style="width:80px;height:80px"/><p style="color:#2563eb;font-size:10px;font-weight:bold;margin:4px 0 0">\${reportTitle}</p></div></div><div style="margin-top:12px;border-top:1px solid #2563eb;border-bottom:1px solid #2563eb;padding:6px 0;text-align:center"><span style="color:#2563eb;font-size:10px;font-weight:600">DEPARTMENT OF LABORATORY MEDICINE | \${date}</span></div></div>`},
  {name:'Apollo Hospitals Style',html:`<div style="border:1px solid #e5e7eb;padding:0;margin-bottom:20px;font-family:Arial"><div style="background:#003d7a;padding:12px 20px;display:flex;justify-content:space-between;align-items:center"><div style="display:flex;align-items:center;gap:12px"><img src="\${orgLogo}" style="width:45px;height:45px;background:white;border-radius:6px;padding:3px"/><div><h1 style="margin:0;color:white;font-size:20px;font-weight:700;letter-spacing:1px">\${orgName}</h1><p style="margin:2px 0 0;color:#a8d0f0;font-size:10px">\${orgAddress} | \${orgCode}</p></div></div><div style="text-align:right;color:white"><div style="font-size:10px;opacity:0.8">\${date}</div><div style="font-size:14px;font-weight:bold;margin-top:2px">\${reportTitle}</div></div></div><div style="padding:12px 20px;border-bottom:1px solid #e5e7eb;display:flex;gap:30px;font-size:11px;color:#555"><span>📞 \${orgPhone}</span><span>✉ \${orgEmail}</span><span>Dr. \${doctorName}</span><span>Reg: \${doctorRegNo}</span></div><div style="background:#f8fbff;padding:4px 20px;font-size:9px;color:#888">NABH Accredited | ISO 9001:2015 | NABL Certified Lab</div></div>`},
  {name:'AIIMS / Government Style',html:`<div style="border-top:5px solid #0d4f8b;border-bottom:2px solid #0d4f8b;padding:20px 0;margin-bottom:20px;font-family:Georgia,serif"><table width="100%"><tr><td width="100"><img src="\${orgLogo}" style="width:80px;height:80px"/></td><td style="text-align:center"><div style="font-size:10px;color:#0d4f8b;font-weight:bold;letter-spacing:3px;text-transform:uppercase;margin-bottom:4px">Government of India</div><h2 style="margin:0;color:#1a1a1a;font-size:24px;font-weight:bold;letter-spacing:1px">\${orgName}</h2><p style="margin:4px 0 0;color:#555;font-size:12px">\${orgAddress}</p><p style="margin:2px 0 0;color:#777;font-size:10px">Phone: \${orgPhone} | Email: \${orgEmail} | Reg No: \${orgCode}</p><div style="margin-top:6px;border:1px solid #0d4f8b;display:inline-block;padding:4px 16px;font-size:10px;color:#0d4f8b;font-weight:bold">\${reportTitle}</div></td><td width="120" style="text-align:right;font-size:9px;color:#999"><div>Date: \${date}</div><div>Ref No: \${orgCode}/OPD/2024</div><div>Dr. \${doctorName}</div><div>Reg: \${doctorRegNo}</div></td></tr></table></div>`},
];

const uid = () => Math.random().toString(36).substring(2,10);

// Recursive tree helpers — support elements nested inside grid cells at any depth.
const findDeep = (list: TemplateElement[], id: string): TemplateElement | null => {
  for (const el of list) {
    if (el.id === id) return el;
    if (el.type === 'grid' && el.cells) {
      for (const c of el.cells) {
        const f = findDeep(c.elements || [], id);
        if (f) return f;
      }
    }
  }
  return null;
};

const updateDeep = (list: TemplateElement[], id: string, fn: (el: TemplateElement) => TemplateElement): TemplateElement[] =>
  list.map(el => {
    if (el.id === id) return fn(el);
    if (el.type === 'grid' && el.cells) return { ...el, cells: el.cells.map(c => ({ ...c, elements: updateDeep(c.elements || [], id, fn) })) };
    return el;
  });

const removeDeep = (list: TemplateElement[], id: string): TemplateElement[] =>
  list.filter(el => el.id !== id).map(el => el.type === 'grid' && el.cells ? { ...el, cells: el.cells.map(c => ({ ...c, elements: removeDeep(c.elements || [], id) })) } : el);

const addToCellDeep = (list: TemplateElement[], gridId: string, ci: number, newEl: TemplateElement): TemplateElement[] =>
  list.map(el => {
    if (el.id === gridId && el.type === 'grid') {
      const cells = (el.cells || []).map((c, i) => i === ci ? { ...c, elements: [...(c.elements || []), newEl] } : c);
      return { ...el, cells };
    }
    if (el.type === 'grid' && el.cells) return { ...el, cells: el.cells.map(c => ({ ...c, elements: addToCellDeep(c.elements || [], gridId, ci, newEl) })) };
    return el;
  });

const removeFromCellDeep = (list: TemplateElement[], gridId: string, ci: number, ceId: string): TemplateElement[] =>
  list.map(el => {
    if (el.id === gridId && el.type === 'grid') {
      const cells = (el.cells || []).map((c, i) => i === ci ? { ...c, elements: (c.elements || []).filter(x => x.id !== ceId) } : c);
      return { ...el, cells };
    }
    if (el.type === 'grid' && el.cells) return { ...el, cells: el.cells.map(c => ({ ...c, elements: removeFromCellDeep(c.elements || [], gridId, ci, ceId) })) };
    return el;
  });

const cloneElementDeep = (el: TemplateElement): TemplateElement => ({
  ...el,
  id: uid(),
  style: { ...el.style },
  cells: el.cells ? el.cells.map(c => ({ ...c, elements: (c.elements || []).map(cloneElementDeep) })) : undefined,
});

const duplicateDeep = (list: TemplateElement[], id: string): { list: TemplateElement[]; newId: string | null } => {
  const topIdx = list.findIndex(e => e.id === id);
  if (topIdx !== -1) {
    const copy = cloneElementDeep(list[topIdx]);
    const res = [...list];
    res.splice(topIdx + 1, 0, copy);
    return { list: res, newId: copy.id };
  }
  for (let i = 0; i < list.length; i++) {
    const el = list[i];
    if (el.type === 'grid' && el.cells) {
      for (let c = 0; c < el.cells.length; c++) {
        const cell = el.cells[c];
        const ci = (cell.elements || []).findIndex(x => x.id === id);
        if (ci !== -1) {
          const copy = cloneElementDeep(cell.elements[ci]);
          const els = [...cell.elements];
          els.splice(ci + 1, 0, copy);
          const newCells = el.cells.map((cc, ccIdx) => ccIdx === c ? { ...cc, elements: els } : cc);
          const newList = [...list];
          newList[i] = { ...el, cells: newCells };
          return { list: newList, newId: copy.id };
        }
      }
    }
  }
  return { list, newId: null };
};

export default function TemplateBuilder() {
  const { id } = useParams<{id:string}>();
  const navigate = useNavigate();
  const location = useLocation();
  const [name,setName] = useState('Untitled');
  const [elements,setElements] = useState<TemplateElement[]>([]);
  const [templateType,setTemplateType] = useState('letterhead');
  const [selectedId,setSelectedId] = useState<string|null>(null);
  const [showPreview,setShowPreview] = useState(false);
  const [saving,setSaving] = useState(false);
  const [message,setMessage] = useState('');
  const [dragIndex,setDragIndex] = useState<number|null>(null);
  const [showPresets,setShowPresets] = useState(false);
  const previewRef = useRef<HTMLIFrameElement>(null);
  const [loading,setLoading] = useState(!!id);
  const [pageSettings,setPageSettings] = useState<PageSettings>({ size:'a4', orientation:'portrait', margin:12, background:'#ffffff', watermark:'' });
  const [showPageSettings,setShowPageSettings] = useState(false);
  const [past,setPast] = useState<TemplateElement[][]>([]);
  const [future,setFuture] = useState<TemplateElement[][]>([]);
  const [selectedCell,setSelectedCell] = useState<{gridId:string;ci:number}|null>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const moveRef = useRef<{id:string;offX:number;offY:number}|null>(null);
  const resizeRef = useRef<{id:string;dir:string;startX:number;startY:number;left:number;top:number;width:number;height:number}|null>(null);

  const applyTemplateData = (d:any)=>{
    setName(d.name||'Untitled');
    setTemplateType(d.templateType||'letterhead');
    try{
      const parsed=JSON.parse(d.content||'[]');
      if(Array.isArray(parsed)){setElements(parsed)}
      else{setElements(parsed.elements||[]);if(parsed.pageSettings)setPageSettings(prev=>({...prev,...parsed.pageSettings}))}
    }catch{
      const raw=(d.content||'').trim();
      if(raw.startsWith('<')){setElements([{id:uid(),type:'text',content:d.content,style:{left:0,top:0,width:'100%',padding:'0',fontSize:'14px',color:'#000',backgroundColor:'transparent'}}])}
      else{setElements([])}
    }
  };

  useEffect(()=>{
    const fromState=(location.state as any)?.template;
    if(fromState&&fromState.content!==undefined){applyTemplateData(fromState);setLoading(false);return;}
    if(id){(async()=>{try{const res=await apiClient.get(`/templates/${id}`);if(res.data.success)applyTemplateData(res.data.data)}catch{}finally{setLoading(false)}})()}
  },[id]);

  const selectedEl = selectedId ? findDeep(elements, selectedId) : null;

  const loadPreset = (preset:typeof PRESETS[0])=>{
    setName(preset.name);
    const el:TemplateElement = {id:uid(),type:'text',content:preset.html,style:{padding:'0',fontSize:'14px',color:'#000',backgroundColor:'transparent'}};
    setElements([el]);setSelectedId(el.id);
    setShowPresets(false);
    setMessage(`Loaded "${preset.name}" — edit freely!`);
    setTimeout(()=>setMessage(''),3000);
  };

  const addElement = (type:TemplateElement['type'])=>{
    const el:TemplateElement = {
      id:uid(),type,content:type==='text'?'Click to edit...':type==='badge'?'BADGE':'',
      style: type==='shape' ? {width:'120px',height:'60px',backgroundColor:'#e5e7eb',borderRadius:'4px'} : type==='table' ? {width:'420px',padding:'8px',fontSize:'14px',color:'#000',backgroundColor:'transparent'} : {padding:'8px',fontSize:'14px',color:'#000',backgroundColor:'transparent'},
      src:'',alt:'',tableData:[['Header 1','Header 2'],['Data 1','Data 2']],
      cells: type==='grid' ? [{elements:[]},{elements:[]},{elements:[]},{elements:[]}] : [],
      rows: type==='grid'?2:undefined, columns: type==='grid'?2:undefined, gap: type==='grid'?8:undefined,
      rowHeights: type==='grid'?['1fr','1fr']:undefined, columnWidths: type==='grid'?['1fr','1fr']:undefined,
      shapeKind:'rectangle',barcodeValue:'1234567890',
    };
    // Add into the selected grid cell (flow inside the cell).
    if(selectedCell){
      setPast(p=>[...p,elements]);setFuture([]);
      setElements(prev=>addToCellDeep(prev,selectedCell.gridId,selectedCell.ci,el));
      setSelectedId(el.id);
      return;
    }
    // Top-level element: free position with a cascade offset.
    const positioned = {...el,style:{...el.style,left:40+((elements.length)%6)*24,top:40+((elements.length)%8)*28}};
    setPast(p=>[...p,elements]);setFuture([]);
    setElements(prev=>[...prev,positioned]);setSelectedId(el.id);
  };

  const removeElement = (eid:string)=>{setPast(p=>[...p,elements]);setFuture([]);setElements(prev=>removeDeep(prev,eid));if(selectedId===eid)setSelectedId(null)};
  const duplicateElement = (eid:string)=>{const {list,newId}=duplicateDeep(elements,eid);if(newId){setPast(p=>[...p,elements]);setFuture([]);setElements(list);setSelectedId(newId)}};
  const updateElement = (eid:string,updates:Partial<TemplateElement>)=>{setElements(prev=>updateDeep(prev,eid,e=>({...e,...updates})))};
  const updateStyle = (eid:string,key:string,value:string)=>{setElements(prev=>updateDeep(prev,eid,e=>({...e,style:{...e.style,[key]:value}})))};

  const moveElement = (from:number,to:number)=>{
    const list=[...elements];const[item]=list.splice(from,1);list.splice(to,0,item);setPast(p=>[...p,elements]);setFuture([]);setElements(list);
  };

  const undo = ()=>{ if(!past.length)return; const prev=past[past.length-1]; setPast(p=>p.slice(0,-1)); setFuture(f=>[elements,...f]); setElements(prev); setSelectedId(null); };
  const redo = ()=>{ if(!future.length)return; const [next,...rest]=future; setFuture(rest); setPast(p=>[...p,elements]); setElements(next); setSelectedId(null); };

  const startDrag = (e: React.MouseEvent, el: TemplateElement) => {
    setSelectedId(el.id);
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    moveRef.current = { id: el.id, offX: e.clientX - rect.left, offY: e.clientY - rect.top };
  };

  const startResize = (e: React.MouseEvent, el: TemplateElement, dir: string) => {
    if (!canvasRef.current) return;
    const canvasRect = canvasRef.current.getBoundingClientRect();
    const wrapper = (e.currentTarget as HTMLElement).parentElement;
    if (!wrapper) return;
    const rect = wrapper.getBoundingClientRect();
    resizeRef.current = {
      id: el.id, dir,
      startX: e.clientX, startY: e.clientY,
      left: rect.left - canvasRect.left,
      top: rect.top - canvasRect.top,
      width: rect.width, height: rect.height,
    };
    setSelectedId(el.id);
  };

  const onCanvasMouseMove = (e: React.MouseEvent) => {
    if (moveRef.current && canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect();
      const left = Math.max(0, Math.round(e.clientX - rect.left - moveRef.current.offX));
      const top = Math.max(0, Math.round(e.clientY - rect.top - moveRef.current.offY));
      updateStyle(moveRef.current.id, 'left', `${left}px`);
      updateStyle(moveRef.current.id, 'top', `${top}px`);
      return;
    }
    const r = resizeRef.current;
    if (!r) return;
    const dx = e.clientX - r.startX;
    const dy = e.clientY - r.startY;
    let left = r.left, top = r.top, width = r.width, height = r.height;
    if (r.dir.includes('e')) width = r.width + dx;
    if (r.dir.includes('w')) width = r.width - dx;
    if (r.dir.includes('s')) height = r.height + dy;
    if (r.dir.includes('n')) height = r.height - dy;
    width = Math.max(20, width);
    height = Math.max(20, height);
    if (r.dir.includes('w')) left = r.left + (r.width - width);
    if (r.dir.includes('n')) top = r.top + (r.height - height);
    updateStyle(r.id, 'left', `${Math.round(left)}px`);
    updateStyle(r.id, 'top', `${Math.round(top)}px`);
    updateStyle(r.id, 'width', `${Math.round(width)}px`);
    updateStyle(r.id, 'height', `${Math.round(height)}px`);
  };

  const endDrag = () => { moveRef.current = null; resizeRef.current = null; };

  const removeCellElement = (gridId: string, ci: number, ceId: string) => {
    setElements(prev=>removeFromCellDeep(prev,gridId,ci,ceId));
  };

  const updateGrid = (gridId: string, rows: number, columns: number) => {
    setElements(prev=>updateDeep(prev,gridId,e=>{
      const old = e.cells || [];
      const cells: GridCell[] = [];
      for(let i=0;i<rows*columns;i++) cells.push({ elements: (old[i]?.elements) || [] });
      const rowHeights = Array.from({length: rows}, (_, i) => (e.rowHeights||[])[i] || '1fr');
      const columnWidths = Array.from({length: columns}, (_, i) => (e.columnWidths||[])[i] || '1fr');
      return { ...e, rows, columns, cells, rowHeights, columnWidths, style: { ...e.style, width: `${columns*150}px`, minHeight: `${rows*70}px` } };
    }));
  };

  const updateRowHeight = (gridId: string, ri: number, value: string) => {
    setElements(prev=>updateDeep(prev,gridId,e=>{
      const rowHeights = [...(e.rowHeights || Array(e.rows||2).fill('1fr'))];
      rowHeights[ri] = value || '1fr';
      return { ...e, rowHeights };
    }));
  };

  const updateColumnWidth = (gridId: string, ci: number, value: string) => {
    setElements(prev=>updateDeep(prev,gridId,e=>{
      const columnWidths = [...(e.columnWidths || Array(e.columns||2).fill('1fr'))];
      columnWidths[ci] = value || '1fr';
      return { ...e, columnWidths };
    }));
  };

  const widthMode = (el: TemplateElement): 'auto'|'full'|'px' => {
    const w = el.style?.width;
    if (w === '100%') return 'full';
    if (w && w !== 'auto') return 'px';
    return 'auto';
  };
  const heightMode = (el: TemplateElement): 'auto'|'full'|'px' => {
    const h = el.style?.height;
    if (h === '100%') return 'full';
    if (h && h !== 'auto') return 'px';
    return 'auto';
  };
  const setWidthMode = (id: string, mode: string) => {
    if (mode === 'auto') updateStyle(id, 'width', 'auto');
    else if (mode === 'full') updateStyle(id, 'width', '100%');
    else updateStyle(id, 'width', '200px');
  };
  const setHeightMode = (id: string, mode: string) => {
    if (mode === 'auto') updateStyle(id, 'height', 'auto');
    else if (mode === 'full') updateStyle(id, 'height', '100%');
    else updateStyle(id, 'height', '80px');
  };

  const renderElementContent = (el: TemplateElement): React.ReactNode => {
    switch(el.type){
      case 'text': return <div contentEditable suppressContentEditableWarning onBlur={(e:any)=>{updateElement(el.id,{content:e.target.innerHTML})}} dangerouslySetInnerHTML={{__html:el.content}} className="outline-none min-h-[20px]" style={{width:'100%',height:'100%'}}/>;
      case 'image': return <img src={el.src||'https://via.placeholder.com/200x100/e5e7eb/999?text=Image'} alt={el.alt||''} style={{...el.style,minWidth:'50px',minHeight:'20px'}}/>;
      case 'divider': return <hr style={{...el.style,minHeight:'2px'}}/>;
      case 'badge': return <span style={{...el.style,minWidth:'50px',minHeight:'20px',display:'inline-block'}} contentEditable suppressContentEditableWarning onBlur={(e:any)=>{updateElement(el.id,{content:e.target.innerText})}}>{el.content}</span>;
      case 'table': return <table style={{...el.style,width:'100%',tableLayout:'fixed',borderCollapse:'collapse',minHeight:'40px'}}><tbody>{(el.tableData||[]).map((row,ri)=>(<tr key={ri}>{row.map((cell,ci)=>(<td key={ci} style={{border:'1px solid #ddd',padding:'6px',wordBreak:'break-word'}} contentEditable suppressContentEditableWarning onBlur={(e:any)=>{const td=[...((el.tableData)||[])];td[ri][ci]=e.target.innerText;updateElement(el.id,{tableData:td})}}>{cell}</td>))}</tr>))}</tbody></table>;
      case 'grid': return (
        <div style={{display:'grid',gridTemplateColumns:(el.columnWidths||Array(el.columns||2).fill('1fr')).join(' '),gridTemplateRows:(el.rowHeights||Array(el.rows||2).fill('1fr')).join(' '),gap:el.gap||8,width:(el.columns||2)*150,minHeight:'120px',...el.style}} onClick={(e)=>e.stopPropagation()}>
          {(el.cells||[]).map((cell,ci)=>(
            <div key={ci}
              onClick={(e)=>{e.stopPropagation();setSelectedId(el.id);setSelectedCell({gridId:el.id,ci});}}
              style={{minWidth:0, overflow:'hidden'}}
              className={`border border-dashed p-2 min-h-[60px] ${selectedCell?.gridId===el.id&&selectedCell.ci===ci?'border-blue-500 bg-blue-50':'border-gray-300'}`}>
              {(cell.elements||[]).map(ce=>(
                <div key={ce.id} onClick={(e)=>{e.stopPropagation();setSelectedId(ce.id);setSelectedCell(null);}} className="relative group mb-1">
                  {renderElementContent(ce)}
                  <button onClick={(e)=>{e.stopPropagation();removeCellElement(el.id,ci,ce.id);}} className="absolute -top-1 -right-1 hidden group-hover:flex bg-red-500 text-white rounded-full w-4 h-4 items-center justify-center text-[10px]">×</button>
                </div>
              ))}
            </div>
          ))}
        </div>
      );
      case 'shape': return el.shapeKind==='line'?<hr style={{...el.style,border:'none',borderTop:'2px solid #000',minHeight:'2px'}}/>:<div style={{...el.style,minWidth:'40px',minHeight:'40px'}}/>;
      case 'barcode': return <div style={{...el.style,minWidth:'80px',minHeight:'30px',fontFamily:'monospace',display:'inline-block',letterSpacing:'2px'}} contentEditable suppressContentEditableWarning onBlur={(e:any)=>{updateElement(el.id,{barcodeValue:e.target.innerText})}}>▌▌▌ ▌▌▌ {el.barcodeValue||''}</div>;
      default: return <div>{el.content}</div>;
    }
  };

  const renderElementWrapper = (el: TemplateElement) => (
    <div key={el.id}
      onMouseDown={(e)=>startDrag(e, el)}
      onClick={(e)=>{e.stopPropagation();setSelectedId(el.id)}}
      className={`absolute group cursor-move ${selectedId===el.id?'ring-2 ring-blue-500 rounded':''}`}
      style={{...el.style, position:'absolute', resize:'both', overflow:'auto', minWidth:'40px', minHeight:'20px'}}
    >
      <div className={`absolute top-0 left-0 flex items-center gap-1 bg-blue-600 text-white rounded px-2 py-0.5 text-xs z-10 transition-opacity ${selectedId===el.id?'opacity-100':'opacity-0 group-hover:opacity-100'}`}>
        <GripVertical className="w-3 h-3 cursor-grab"/><span className="text-xs">{el.type}</span>
        <button onClick={(e)=>{e.stopPropagation();duplicateElement(el.id)}} className="hover:text-blue-200"><Copy className="w-3 h-3"/></button>
        <button onClick={(e)=>{e.stopPropagation();removeElement(el.id)}} className="hover:text-red-300"><Trash2 className="w-3 h-3"/></button>
      </div>
      {renderElementContent(el)}
    </div>
  );

  const insertVariable = (variable:string)=>{if(selectedId){const el=findDeep(elements,selectedId);if(el)updateElement(selectedId,{content:(el.content||'')+variable})}};

  const renderElementHTML = (el:TemplateElement):string=>{
    const s = el.style;
    const sty = Object.entries(s).filter(([,v])=>v).map(([k,v])=>`${k.replace(/([A-Z])/g,'-$1').toLowerCase()}:${v}`).join(';');
    const attrs = sty ? ` style="${sty}"` : '';
    const cnt = el.content||'';
    switch(el.type){
      case 'text': return `<div${attrs}>${cnt}</div>`;
      case 'image': return `<img src="${el.src||''}" alt="${el.alt||''}"${attrs}/>`;
      case 'divider': return `<hr${attrs}/>`;
      case 'badge': return `<span${attrs}>${cnt}</span>`;
      case 'table': return `<table${attrs}>${(el.tableData||[]).map(row=>`<tr>${row.map(cell=>`<td style="border:1px solid #ddd;padding:6px">${cell}</td>`).join('')}</tr>`).join('')}</table>`;
      case 'grid': return `<div style="display:grid;grid-template-columns:${(el.columnWidths||Array(el.columns||2).fill('1fr')).join(' ')};grid-template-rows:${(el.rowHeights||Array(el.rows||2).fill('1fr')).join(' ')};gap:${el.gap||8}px;${sty}">${(el.cells||[]).map((cell,ci)=>`<div style="border:1px dashed #ddd;padding:8px;min-height:60px">${(cell.elements||[]).map(ce=>renderElementHTML(ce)).join('')}</div>`).join('')}</div>`;
      case 'shape': return el.shapeKind==='line' ? `<hr style="border:none;border-top:2px solid #000;${sty}"/>` : `<div style="min-height:40px;${sty}"></div>`;
      case 'barcode': return `<div style="display:inline-block;font-family:monospace;${sty}">▌▌▌ ▌▌▌ ${el.barcodeValue||''}</div>`;
      default: return `<div${attrs}>${cnt}</div>`;
    }
  };

  const getFullHTML = ()=>{const rendered=elements.map(el=>{const s:any=el.style||{};const left=s.left||0,top=s.top||0;return `<div style="position:absolute;left:${left}px;top:${top}px">${renderElementHTML(el)}</div>`}).join('\n');const w=pageSettings.orientation==='portrait'?(pageSettings.size==='a4'?794:816):1123;const h=pageSettings.orientation==='portrait'?1123:794;return `<!DOCTYPE html><html><head><style>body{font-family:Arial,sans-serif;margin:0;padding:${pageSettings.margin*3.78}px;background:${pageSettings.background}}*{box-sizing:border-box}@media print{body{-webkit-print-color-adjust:exact;print-color-adjust:exact}}</style></head><body><div style="position:relative;width:${w}px;min-height:${h}px">${rendered}</div></body></html>`};

  const updatePreview = ()=>{
    if(!previewRef.current)return;
    let html = getFullHTML();
    Object.entries(SAMPLE_DATA).forEach(([k,v])=>{html=html.replace(new RegExp(`\\$\\{${k}\\}`,'g'),v)});
    const doc=previewRef.current.contentDocument||previewRef.current.contentWindow?.document;
    if(doc){doc.open();doc.write(html);doc.close()}
  };

  const handleSave = async()=>{
    setSaving(true);setMessage('');
    try{
      const payload = {name,content:JSON.stringify({elements,pageSettings}),templateType,isGlobal:true};
      if(id)await apiClient.put(`/templates/${id}`,payload);else{const res=await apiClient.post('/templates',payload);if(res.data.success)navigate(`/report-templates/${res.data.data._id}/edit`)}
      setMessage('Saved!');setTimeout(()=>setMessage(''),3000);
    }catch(err:any){setMessage(err?.response?.data?.error?.message||err?.message||'Failed to save')}finally{setSaving(false)}
  };

  const handlePrint = ()=>{updatePreview();setTimeout(()=>previewRef.current?.contentWindow?.print(),200)};

  const handleDragStart = (index:number)=>{setDragIndex(index)};
  const handleDragOver = (e:React.DragEvent)=>{e.preventDefault()};
  const handleDrop = (index:number)=>{
    if(dragIndex===null||dragIndex===index)return;
    moveElement(dragIndex,index);setDragIndex(null);
  };

  if(loading)return <div className="flex items-center justify-center h-full text-gray-400">Loading...</div>;

  return (
    <div className="flex h-full">
      {/* Left Sidebar */}
      <div className="w-52 bg-[#0F1420] border-r border-glass-border flex flex-col flex-shrink-0">
        <div className="p-4 border-b border-glass-border">
          <button onClick={()=>navigate('/report-templates')} className="flex items-center gap-2 text-gray-400 hover:text-white text-sm mb-3"><ArrowLeft className="w-4 h-4"/>Back</button>
          <h2 className="text-white font-semibold text-sm">Elements</h2>
        </div>
        <div className="flex-1 py-2 space-y-1 px-2">
          {[{type:'text'as const,icon:Type,label:'Text'},{type:'image'as const,icon:Image,label:'Image'},{type:'table'as const,icon:Table2,label:'Table'},{type:'divider'as const,icon:Minus,label:'Divider'},{type:'badge'as const,icon:Badge,label:'Badge'},{type:'grid'as const,icon:Columns,label:'Grid'},{type:'shape'as const,icon:Square,label:'Shape'},{type:'barcode'as const,icon:QrCode,label:'Barcode'}].map(item=>(
            <button key={item.type} onClick={()=>addElement(item.type)} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 text-sm transition-colors"><item.icon className="w-4 h-4"/>{item.label}</button>
          ))}
        </div>
        <button onClick={()=>setShowPresets(true)} className="mx-2 mb-2 flex items-center justify-center gap-2 px-3 py-2 bg-purple-600 text-white rounded-lg text-sm hover:bg-purple-500"><FileText className="w-4 h-4"/>Load Preset</button>
        <div className="p-3 border-t border-glass-border"><h3 className="text-xs text-gray-500 mb-2">Variables (click)</h3><div className="flex flex-wrap gap-1">{VARIABLES.map(v=>(<button key={v} onClick={()=>insertVariable(v)} className="px-2 py-0.5 text-xs rounded bg-blue-500/10 text-blue-400 border border-blue-500/20 hover:bg-blue-500/20" title={v}>{v.replace('${','').replace('}','')}</button>))}</div></div>
      </div>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="h-12 bg-[#0F1420]/90 border-b border-glass-border flex items-center justify-between px-4 flex-shrink-0">
          <div className="flex items-center gap-3">
            <select value={templateType} onChange={e=>setTemplateType(e.target.value)} className="bg-[#1a1a2e] border border-glass-border rounded px-2 py-1 text-white text-xs [&>option]:bg-[#0F1420]">
              {TEMPLATE_TYPES.map(t=><option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
            <input value={name} onChange={e=>setName(e.target.value)} className="bg-transparent text-white text-sm font-medium border-none focus:outline-none w-40"/>
            {message&&<span className="text-green-400 text-xs">{message}</span>}
          </div>
          <div className="flex items-center gap-2">
            <button onClick={undo} disabled={!past.length} title="Undo" className="p-1.5 text-gray-400 hover:text-white disabled:opacity-30 rounded"><Undo2 className="w-4 h-4"/></button>
            <button onClick={redo} disabled={!future.length} title="Redo" className="p-1.5 text-gray-400 hover:text-white disabled:opacity-30 rounded"><Redo2 className="w-4 h-4"/></button>
            <button onClick={()=>setShowPageSettings(true)} className="flex items-center gap-1.5 px-3 py-1.5 text-xs border rounded-lg border-glass-border text-gray-300 hover:text-white"><Settings2 className="w-3.5 h-3.5"/>Page</button>
            <button onClick={()=>{setShowPreview(!showPreview);if(!showPreview)setTimeout(updatePreview,100)}} className={`flex items-center gap-1.5 px-3 py-1.5 text-xs border rounded-lg ${showPreview?'bg-blue-600/20 text-blue-400 border-blue-500/30':'border-glass-border text-gray-300 hover:text-white'}`}><Eye className="w-3.5 h-3.5"/>Preview</button>
            <button onClick={handlePrint} className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-green-600 text-white rounded-lg hover:bg-green-500"><Printer className="w-3.5 h-3.5"/>Print</button>
            <button onClick={handleSave} disabled={saving} className="flex items-center gap-1.5 px-4 py-1.5 text-xs bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-500 disabled:opacity-50"><Save className="w-3.5 h-3.5"/>{saving?'Saving...':'Save'}</button>
          </div>
        </div>

        <div className="flex-1 flex overflow-hidden">
          <div className={`flex-1 overflow-y-auto p-6 ${showPreview?'w-1/2':'w-full'} transition-all`}>
            <div ref={canvasRef} onMouseMove={onCanvasMouseMove} onMouseUp={endDrag} onMouseLeave={endDrag} className="bg-white rounded-lg shadow-md mx-auto relative" style={{
              width: pageSettings.orientation === 'portrait' ? (pageSettings.size === 'a4' ? '210mm' : '216mm') : '297mm',
              minHeight: pageSettings.orientation === 'portrait' ? '297mm' : '210mm',
              padding: `${pageSettings.margin}mm`,
              background: pageSettings.background,
            }}>
              {pageSettings.watermark && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <span style={{ fontSize: 72, fontWeight: 700, color: '#000', opacity: 0.06, transform: 'rotate(-30deg)', whiteSpace: 'nowrap' }}>{pageSettings.watermark}</span>
                </div>
              )}
              {elements.length===0?(
                <div className="flex items-center justify-center h-64 text-gray-300 border-2 border-dashed border-gray-200 rounded-lg">
                  <p className="text-center text-sm">Add elements from the palette, or click "Load Preset" to start from a template</p>
                </div>
              ):(
                elements.map((el,index)=>(
                  <div key={el.id}
                    onMouseDown={(e)=>startDrag(e, el)}
                    onClick={(e)=>{e.stopPropagation();setSelectedId(el.id)}}
                    className={`absolute group cursor-move ${selectedId===el.id?'ring-2 ring-blue-500 rounded':''}`}
                    style={{...el.style, position:'absolute', minWidth:'20px', minHeight:'20px'}}
                  >
                    <div className={`absolute top-0 left-0 flex items-center gap-1 bg-blue-600 text-white rounded px-2 py-0.5 text-xs z-10 transition-opacity ${selectedId===el.id?'opacity-100':'opacity-0 group-hover:opacity-100'}`}>
                      <GripVertical className="w-3 h-3 cursor-grab"/><span className="text-xs">{el.type}</span>
                      <button onClick={(e)=>{e.stopPropagation();duplicateElement(el.id)}} className="hover:text-blue-200"><Copy className="w-3 h-3"/></button>
                      <button onClick={(e)=>{e.stopPropagation();removeElement(el.id)}} className="hover:text-red-300"><Trash2 className="w-3 h-3"/></button>
                    </div>
                    {selectedId===el.id && Object.keys(RESIZE_HANDLES).map(dir=>(
                      <div key={dir} onMouseDown={(e)=>{e.stopPropagation();e.preventDefault();startResize(e, el, dir);}} className="absolute w-2.5 h-2.5 bg-white border border-blue-500 rounded-sm z-20" style={RESIZE_HANDLES[dir]} />
                    ))}
                    {el.type==='text'&&<div contentEditable suppressContentEditableWarning onBlur={(e:any)=>{updateElement(el.id,{content:e.target.innerHTML})}} dangerouslySetInnerHTML={{__html:el.content}} className="outline-none min-h-[20px]" style={{width:'100%',height:'100%'}}/>}
                    {el.type==='image'&&<img src={el.src||'https://via.placeholder.com/200x100/e5e7eb/999?text=Image'} alt={el.alt||''} style={{...el.style,minWidth:'50px',minHeight:'20px'}}/>}
                    {el.type==='divider'&&<hr style={{...el.style,minHeight:'2px'}}/>}
                    {el.type==='badge'&&<span style={{...el.style,minWidth:'50px',minHeight:'20px',display:'inline-block'}} contentEditable suppressContentEditableWarning onBlur={(e:any)=>{updateElement(el.id,{content:e.target.innerText})}}>{el.content}</span>}
                    {el.type==='table'&&<table style={{...el.style,minWidth:'100px',minHeight:'40px'}}><tbody>{(el.tableData||[]).map((row,ri)=>(<tr key={ri}>{row.map((cell,ci)=>(<td key={ci} style={{border:'1px solid #ddd',padding:'6px'}} contentEditable suppressContentEditableWarning onBlur={(e:any)=>{const td=[...((el.tableData)||[])];td[ri][ci]=e.target.innerText;updateElement(el.id,{tableData:td})}}>{cell}</td>))}</tr>))}</tbody></table>}
                    {el.type==='grid'&&renderElementContent(el)}
                    {el.type==='shape'&&(el.shapeKind==='line'?<hr style={{...el.style,border:'none',borderTop:'2px solid #000',minHeight:'2px'}}/>:<div style={{...el.style,minWidth:'40px',minHeight:'40px'}}/>)}
                    {el.type==='barcode'&&<div style={{...el.style,minWidth:'80px',minHeight:'30px',fontFamily:'monospace',display:'inline-block',letterSpacing:'2px'}} contentEditable suppressContentEditableWarning onBlur={(e:any)=>{updateElement(el.id,{barcodeValue:e.target.innerText})}}>▌▌▌ ▌▌▌ {el.barcodeValue||''}</div>}
                  </div>
                ))
              )}
            </div>
          </div>

          {showPreview&&(
            <div className="w-1/2 border-l border-glass-border flex flex-col">
              <div className="h-8 bg-[#0F1420] border-b border-glass-border flex items-center px-3"><span className="text-xs text-gray-400">Preview (sample data)</span></div>
              <iframe ref={previewRef} className="flex-1 w-full bg-white" title="Preview" onLoad={updatePreview}/>
            </div>
          )}

          {selectedEl&&(
            <div className="w-56 bg-[#0F1420] border-l border-glass-border overflow-y-auto flex flex-col flex-shrink-0">
              <div className="p-3 border-b border-glass-border flex items-center justify-between"><h3 className="text-white text-sm font-medium">Properties</h3><button onClick={()=>setSelectedId(null)} className="text-gray-400 hover:text-white"><X className="w-4 h-4"/></button></div>
              <div className="p-3 space-y-3 flex-1 overflow-y-auto">
                {selectedEl.type==='image'&&(<><div><label className="text-xs text-gray-400">Image URL</label><input value={selectedEl.src||''} onChange={e=>updateElement(selectedEl.id,{src:e.target.value})} className="w-full bg-[#1a1a2e] border border-glass-border rounded px-2 py-1 text-white text-xs mt-1"/></div><div><label className="text-xs text-gray-400">Alt Text</label><input value={selectedEl.alt||''} onChange={e=>updateElement(selectedEl.id,{alt:e.target.value})} className="w-full bg-[#1a1a2e] border border-glass-border rounded px-2 py-1 text-white text-xs mt-1"/></div></>)}
                {selectedEl.type==='badge'&&<div><label className="text-xs text-gray-400">Label</label><input value={selectedEl.content||''} onChange={e=>updateElement(selectedEl.id,{content:e.target.value})} className="w-full bg-[#1a1a2e] border border-glass-border rounded px-2 py-1 text-white text-xs mt-1"/></div>}
                {selectedEl.type==='shape'&&<div><label className="text-xs text-gray-400">Shape</label><select value={selectedEl.shapeKind||'rectangle'} onChange={e=>updateElement(selectedEl.id,{shapeKind:e.target.value as any})} className="w-full bg-[#1a1a2e] border border-glass-border rounded px-2 py-1 text-white text-xs mt-1 [&>option]:bg-[#0F1420]"><option value="rectangle">Rectangle</option><option value="line">Line</option></select></div>}
                {selectedEl.type==='barcode'&&<div><label className="text-xs text-gray-400">Barcode Value</label><input value={selectedEl.barcodeValue||''} onChange={e=>updateElement(selectedEl.id,{barcodeValue:e.target.value})} className="w-full bg-[#1a1a2e] border border-glass-border rounded px-2 py-1 text-white text-xs mt-1"/></div>}
                {selectedEl.type==='grid'&&(<>
                  <div><label className="text-xs text-gray-400">Rows</label><input type="number" min={1} value={selectedEl.rows||2} onChange={e=>updateGrid(selectedEl.id, Number(e.target.value)||1, selectedEl.columns||2)} className="w-full bg-[#1a1a2e] border border-glass-border rounded px-2 py-1 text-white text-xs mt-1"/></div>
                  <div><label className="text-xs text-gray-400">Columns</label><input type="number" min={1} value={selectedEl.columns||2} onChange={e=>updateGrid(selectedEl.id, selectedEl.rows||2, Number(e.target.value)||1)} className="w-full bg-[#1a1a2e] border border-glass-border rounded px-2 py-1 text-white text-xs mt-1"/></div>
                  <div><label className="text-xs text-gray-400">Gap (px)</label><input type="number" min={0} value={selectedEl.gap||8} onChange={e=>updateElement(selectedEl.id,{gap:Number(e.target.value)||0})} className="w-full bg-[#1a1a2e] border border-glass-border rounded px-2 py-1 text-white text-xs mt-1"/></div>
                  <div>
                    <label className="text-xs text-gray-400">Row heights</label>
                    <div className="space-y-1 mt-1">
                      {(selectedEl.rowHeights||Array(selectedEl.rows||2).fill('1fr')).map((h,i)=>(
                        <div key={i} className="flex items-center gap-1">
                          <span className="text-[10px] text-gray-500 w-9 shrink-0">Row {i+1}</span>
                          <input value={h} onChange={e=>updateRowHeight(selectedEl.id,i,e.target.value)} placeholder="1fr / 80px" className="flex-1 bg-[#1a1a2e] border border-glass-border rounded px-2 py-1 text-white text-xs"/>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="text-xs text-gray-400">Column widths</label>
                    <div className="space-y-1 mt-1">
                      {(selectedEl.columnWidths||Array(selectedEl.columns||2).fill('1fr')).map((w,i)=>(
                        <div key={i} className="flex items-center gap-1">
                          <span className="text-[10px] text-gray-500 w-9 shrink-0">Col {i+1}</span>
                          <input value={w} onChange={e=>updateColumnWidth(selectedEl.id,i,e.target.value)} placeholder="1fr / 150px" className="flex-1 bg-[#1a1a2e] border border-glass-border rounded px-2 py-1 text-white text-xs"/>
                        </div>
                      ))}
                    </div>
                  </div>
                </>)}
                <div className="space-y-1.5 pt-2 border-t border-glass-border">
                  <div className="grid grid-cols-2 gap-1.5">
                    <div><label className="text-xs text-gray-500">Width</label><select value={widthMode(selectedEl)} onChange={e=>setWidthMode(selectedEl.id,e.target.value)} className="w-full bg-[#1a1a2e] border border-glass-border rounded px-1.5 py-1 text-white text-xs mt-0.5 [&>option]:bg-[#0F1420]"><option value="auto">Wrap content</option><option value="full">Match parent</option><option value="px">Fixed px</option></select></div>
                    {widthMode(selectedEl)==='px'&&<div><label className="text-xs text-gray-500">Width px</label><input type="number" value={parseInt(String(selectedEl.style?.width))||0} onChange={e=>updateStyle(selectedEl.id,'width',`${e.target.value}px`)} className="w-full bg-[#1a1a2e] border border-glass-border rounded px-2 py-1 text-white text-xs mt-0.5"/></div>}
                    <div><label className="text-xs text-gray-500">Height</label><select value={heightMode(selectedEl)} onChange={e=>setHeightMode(selectedEl.id,e.target.value)} className="w-full bg-[#1a1a2e] border border-glass-border rounded px-1.5 py-1 text-white text-xs mt-0.5 [&>option]:bg-[#0F1420]"><option value="auto">Wrap content</option><option value="full">Match parent</option><option value="px">Fixed px</option></select></div>
                    {heightMode(selectedEl)==='px'&&<div><label className="text-xs text-gray-500">Height px</label><input type="number" value={parseInt(String(selectedEl.style?.height))||0} onChange={e=>updateStyle(selectedEl.id,'height',`${e.target.value}px`)} className="w-full bg-[#1a1a2e] border border-glass-border rounded px-2 py-1 text-white text-xs mt-0.5"/></div>}
                  </div>
                </div>
                <div className="space-y-1.5 pt-2 border-t border-glass-border">
                  <div><label className="text-xs text-gray-500">Background Color</label><div className="flex items-center gap-1 mt-0.5"><input type="color" value={typeof selectedEl.style?.backgroundColor==='string'&&selectedEl.style.backgroundColor.startsWith('#')?selectedEl.style.backgroundColor:'#ffffff'} onChange={e=>updateStyle(selectedEl.id,'backgroundColor',e.target.value)} className="w-8 h-7 rounded cursor-pointer bg-transparent border border-glass-border"/><input value={selectedEl.style?.backgroundColor||''} onChange={e=>updateStyle(selectedEl.id,'backgroundColor',e.target.value)} placeholder="#f0f0f0" className="flex-1 bg-[#1a1a2e] border border-glass-border rounded px-2 py-1 text-white text-xs"/></div></div>
                  {[{key:'backgroundImage',label:'Background Image',placeholder:'url(https://...)'},{key:'boxShadow',label:'Shadow',placeholder:'0 2px 8px rgba(0,0,0,0.2)'},{key:'fontSize',label:'Font Size',placeholder:'14px'},{key:'color',label:'Text Color',placeholder:'#000'},{key:'padding',label:'Padding',placeholder:'8px'},{key:'margin',label:'Margin',placeholder:'0'},{key:'borderRadius',label:'Border Radius',placeholder:'4px'},{key:'border',label:'Border',placeholder:'1px solid #ddd'},{key:'textAlign',label:'Text Align',placeholder:'left'},{key:'fontWeight',label:'Font Weight',placeholder:'normal'},{key:'fontFamily',label:'Font Family',placeholder:'Arial'},{key:'letterSpacing',label:'Letter Spacing',placeholder:'1px'},{key:'textTransform',label:'Text Transform',placeholder:'uppercase'},{key:'opacity',label:'Opacity',placeholder:'1'},].map(p=>(<div key={p.key}><label className="text-xs text-gray-500">{p.label}</label><input value={selectedEl.style?.[p.key]||''} onChange={e=>updateStyle(selectedEl.id,p.key,e.target.value)} placeholder={p.placeholder} className="w-full bg-[#1a1a2e] border border-glass-border rounded px-2 py-1 text-white text-xs mt-0.5"/></div>))}
                </div>
                <div className="pt-2 border-t border-glass-border">
                  <div className="text-xs text-gray-400 mb-1 flex items-center gap-1">💡 Tip</div>
                  <p className="text-xs text-gray-500">Drag the bottom-right corner of any element to resize it by dragging the border.</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Presets Modal */}
      {showPresets&&(
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={()=>setShowPresets(false)}>
          <div className="bg-[#0F1420] border border-glass-border rounded-xl w-full max-w-md max-h-[80vh] overflow-y-auto shadow-2xl" onClick={e=>e.stopPropagation()}>
            <div className="sticky top-0 bg-[#0F1420] border-b border-glass-border px-5 py-4 flex items-center justify-between"><h3 className="text-white font-semibold">Load a Template Preset</h3><button onClick={()=>setShowPresets(false)} className="text-gray-400 hover:text-white"><X className="w-5 h-5"/></button></div>
            <div className="p-4 space-y-2">
              <p className="text-xs text-gray-400 mb-2">Select a preset to load as your starting template. All variables and formatting are included. You can then customize everything.</p>
              {PRESETS.map((p,i)=>(
                <button key={i} onClick={()=>loadPreset(p)} className="w-full text-left p-3 rounded-lg border border-glass-border hover:border-blue-500/50 transition-colors group">
                  <span className="text-white text-sm font-medium group-hover:text-blue-400">{p.name}</span>
                  <p className="text-gray-500 text-xs mt-1 truncate">Click to load this template...</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Page Settings Modal */}
      {showPageSettings&&(
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={()=>setShowPageSettings(false)}>
          <div className="bg-[#0F1420] border border-glass-border rounded-xl w-full max-w-sm shadow-2xl" onClick={e=>e.stopPropagation()}>
            <div className="sticky top-0 bg-[#0F1420] border-b border-glass-border px-5 py-4 flex items-center justify-between"><h3 className="text-white font-semibold">Page Settings</h3><button onClick={()=>setShowPageSettings(false)} className="text-gray-400 hover:text-white"><X className="w-5 h-5"/></button></div>
            <div className="p-4 space-y-3">
              <div><label className="text-xs text-gray-400">Page Size</label><select value={pageSettings.size} onChange={e=>setPageSettings({...pageSettings,size:e.target.value as any})} className="w-full bg-[#1a1a2e] border border-glass-border rounded px-2 py-1.5 text-white text-xs mt-1 [&>option]:bg-[#0F1420]"><option value="a4">A4</option><option value="letter">Letter</option></select></div>
              <div><label className="text-xs text-gray-400">Orientation</label><select value={pageSettings.orientation} onChange={e=>setPageSettings({...pageSettings,orientation:e.target.value as any})} className="w-full bg-[#1a1a2e] border border-glass-border rounded px-2 py-1.5 text-white text-xs mt-1 [&>option]:bg-[#0F1420]"><option value="portrait">Portrait</option><option value="landscape">Landscape</option></select></div>
              <div><label className="text-xs text-gray-400">Margin (mm)</label><input type="number" value={pageSettings.margin} onChange={e=>setPageSettings({...pageSettings,margin:Number(e.target.value)||0})} className="w-full bg-[#1a1a2e] border border-glass-border rounded px-2 py-1.5 text-white text-xs mt-1"/></div>
              <div><label className="text-xs text-gray-400">Background</label><div className="flex items-center gap-2 mt-1"><input type="color" value={pageSettings.background} onChange={e=>setPageSettings({...pageSettings,background:e.target.value})} className="w-8 h-8 rounded cursor-pointer bg-transparent border border-glass-border"/><input value={pageSettings.background} onChange={e=>setPageSettings({...pageSettings,background:e.target.value})} className="flex-1 bg-[#1a1a2e] border border-glass-border rounded px-2 py-1.5 text-white text-xs"/></div></div>
              <div><label className="text-xs text-gray-400">Watermark text</label><input value={pageSettings.watermark} onChange={e=>setPageSettings({...pageSettings,watermark:e.target.value})} placeholder="e.g. DRAFT / CONFIDENTIAL" className="w-full bg-[#1a1a2e] border border-glass-border rounded px-2 py-1.5 text-white text-xs mt-1"/></div>
              <button onClick={()=>setShowPageSettings(false)} className="w-full py-2 text-sm bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-500">Done</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}