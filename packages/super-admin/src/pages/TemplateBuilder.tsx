import { useState, useRef, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import apiClient from '../api/client';
import {
  ArrowLeft, Save, Eye, Printer, Plus, X, GripVertical, Type, Image, Table2, Minus, Badge,
  Trash2, Copy, Columns, FileText,
} from 'lucide-react';

interface ElementStyle {
  width?: string; height?: string; backgroundColor?: string; color?: string;
  fontSize?: string; fontWeight?: string; textAlign?: string; padding?: string;
  margin?: string; borderRadius?: string; border?: string; fontFamily?: string;
  letterSpacing?: string; textTransform?: string; opacity?: string;
}
interface TemplateElement {
  id: string; type: 'text'|'image'|'table'|'divider'|'badge'|'grid';
  content: string; style: ElementStyle;
  src?: string; alt?: string;
  tableData?: string[][];
  cells?: GridCell[];
}
interface GridCell { elements: TemplateElement[]; span?: number; }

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

export default function TemplateBuilder() {
  const { id } = useParams<{id:string}>();
  const navigate = useNavigate();
  const [name,setName] = useState('Untitled');
  const [elements,setElements] = useState<TemplateElement[]>([]);
  const [selectedId,setSelectedId] = useState<string|null>(null);
  const [showPreview,setShowPreview] = useState(false);
  const [saving,setSaving] = useState(false);
  const [message,setMessage] = useState('');
  const [dragIndex,setDragIndex] = useState<number|null>(null);
  const [showPresets,setShowPresets] = useState(false);
  const previewRef = useRef<HTMLIFrameElement>(null);
  const [loading,setLoading] = useState(!!id);

  useEffect(()=>{ if(id){(async()=>{try{const res=await apiClient.get(`/templates/${id}`);if(res.data.success){const d=res.data.data;setName(d.name||'Untitled');try{setElements(JSON.parse(d.content||'[]'))}catch{setElements([])}}}catch{}finally{setLoading(false)}})()}},[id]);

  const selectedEl = elements.find(e=>e.id===selectedId)||null;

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
      style:{padding:'8px',fontSize:'14px',color:'#000',backgroundColor:'transparent'},
      src:'',alt:'',tableData:[['Header 1','Header 2'],['Data 1','Data 2']],cells:[],
    };
    setElements(prev=>[...prev,el]);setSelectedId(el.id);
  };

  const removeElement = (eid:string)=>{setElements(prev=>prev.filter(e=>e.id!==eid));if(selectedId===eid)setSelectedId(null)};
  const duplicateElement = (eid:string)=>{const el=elements.find(e=>e.id===eid);if(el){const copy={...el,id:uid(),content:el.content,style:{...el.style}};setElements(prev=>[...prev,copy]);setSelectedId(copy.id)}};
  const updateElement = (eid:string,updates:Partial<TemplateElement>)=>{setElements(prev=>prev.map(e=>e.id===eid?{...e,...updates}:e))};
  const updateStyle = (eid:string,key:string,value:string)=>{setElements(prev=>prev.map(e=>e.id===eid?{...e,style:{...e.style,[key]:value}}:e))};

  const moveElement = (from:number,to:number)=>{
    const list=[...elements];const[item]=list.splice(from,1);list.splice(to,0,item);setElements(list);
  };

  const insertVariable = (variable:string)=>{if(selectedId){const el=elements.find(e=>e.id===selectedId);if(el)updateElement(selectedId,{content:el.content+variable})}};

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
      case 'grid': return `<div style="display:flex;flex-wrap:wrap;${sty}">${(el.cells||[]).map((cell,ci)=>`<div style="flex:${cell.span||1};min-width:100px;padding:8px">${(cell.elements||[]).map(ce=>renderElementHTML(ce)).join('')}</div>`).join('')}</div>`;
      default: return `<div${attrs}>${cnt}</div>`;
    }
  };

  const getFullHTML = ()=>{const rendered=elements.map(renderElementHTML).join('\n');return `<!DOCTYPE html><html><head><style>body{font-family:Arial,sans-serif;margin:0;padding:20px;background:white}*{box-sizing:border-box}</style></head><body>${rendered}</body></html>`};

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
      const payload = {name,content:JSON.stringify(elements),templateType:'letterhead',isGlobal:true};
      if(id)await apiClient.put(`/templates/${id}`,payload);else{const res=await apiClient.post('/templates',payload);if(res.data.success)navigate(`/templates/${res.data.data._id}/edit`)}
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
          <button onClick={()=>navigate('/templates')} className="flex items-center gap-2 text-gray-400 hover:text-white text-sm mb-3"><ArrowLeft className="w-4 h-4"/>Back</button>
          <h2 className="text-white font-semibold text-sm">Elements</h2>
        </div>
        <div className="flex-1 py-2 space-y-1 px-2">
          {[{type:'text'as const,icon:Type,label:'Text'},{type:'image'as const,icon:Image,label:'Image'},{type:'table'as const,icon:Table2,label:'Table'},{type:'divider'as const,icon:Minus,label:'Divider'},{type:'badge'as const,icon:Badge,label:'Badge'},{type:'grid'as const,icon:Columns,label:'Grid'}].map(item=>(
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
            <input value={name} onChange={e=>setName(e.target.value)} className="bg-transparent text-white text-sm font-medium border-none focus:outline-none w-40"/>
            {message&&<span className="text-green-400 text-xs">{message}</span>}
          </div>
          <div className="flex items-center gap-2">
            <button onClick={()=>{setShowPreview(!showPreview);if(!showPreview)setTimeout(updatePreview,100)}} className={`flex items-center gap-1.5 px-3 py-1.5 text-xs border rounded-lg ${showPreview?'bg-blue-600/20 text-blue-400 border-blue-500/30':'border-glass-border text-gray-300 hover:text-white'}`}><Eye className="w-3.5 h-3.5"/>Preview</button>
            <button onClick={handlePrint} className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-green-600 text-white rounded-lg hover:bg-green-500"><Printer className="w-3.5 h-3.5"/>Print</button>
            <button onClick={handleSave} disabled={saving} className="flex items-center gap-1.5 px-4 py-1.5 text-xs bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-500 disabled:opacity-50"><Save className="w-3.5 h-3.5"/>{saving?'Saving...':'Save'}</button>
          </div>
        </div>

        <div className="flex-1 flex overflow-hidden">
          <div className={`flex-1 overflow-y-auto p-6 ${showPreview?'w-1/2':'w-full'} transition-all`}>
            <div className="bg-white min-h-[800px] rounded-lg shadow-md p-8 mx-auto max-w-[210mm]" style={{minHeight:'297mm'}}>
              {elements.length===0?(
                <div className="flex items-center justify-center h-64 text-gray-300 border-2 border-dashed border-gray-200 rounded-lg">
                  <p className="text-center text-sm">Add elements from the palette, or click "Load Preset" to start from a template</p>
                </div>
              ):(
                elements.map((el,index)=>(
                  <div key={el.id}
                    draggable onDragStart={()=>handleDragStart(index)} onDragOver={handleDragOver} onDrop={()=>handleDrop(index)}
                    onClick={(e)=>{e.stopPropagation();setSelectedId(el.id)}}
                    className={`relative group cursor-pointer transition-all ${selectedId===el.id?'ring-2 ring-blue-500 rounded':''}`}
                    style={{...el.style,position:'relative',resize:'both',overflow:'auto',minWidth:'40px',minHeight:'20px'}}
                  >
                    <div className={`absolute -top-3 -left-1 flex items-center gap-1 bg-blue-600 text-white rounded px-2 py-0.5 text-xs z-10 transition-opacity ${selectedId===el.id?'opacity-100':'opacity-0 group-hover:opacity-100'}`}>
                      <GripVertical className="w-3 h-3 cursor-grab"/><span className="text-xs">{el.type}</span>
                      <button onClick={(e)=>{e.stopPropagation();duplicateElement(el.id)}} className="hover:text-blue-200"><Copy className="w-3 h-3"/></button>
                      <button onClick={(e)=>{e.stopPropagation();removeElement(el.id)}} className="hover:text-red-300"><Trash2 className="w-3 h-3"/></button>
                    </div>
                    {el.type==='text'&&<div contentEditable suppressContentEditableWarning onBlur={(e:any)=>{updateElement(el.id,{content:e.target.innerHTML})}} dangerouslySetInnerHTML={{__html:el.content}} className="outline-none min-h-[20px]" style={{width:'100%',height:'100%'}}/>}
                    {el.type==='image'&&<img src={el.src||'https://via.placeholder.com/200x100/e5e7eb/999?text=Image'} alt={el.alt||''} style={{...el.style,minWidth:'50px',minHeight:'20px'}}/>}
                    {el.type==='divider'&&<hr style={{...el.style,minHeight:'2px'}}/>}
                    {el.type==='badge'&&<span style={{...el.style,minWidth:'50px',minHeight:'20px',display:'inline-block'}} contentEditable suppressContentEditableWarning onBlur={(e:any)=>{updateElement(el.id,{content:e.target.innerText})}}>{el.content}</span>}
                    {el.type==='table'&&<table style={{...el.style,minWidth:'100px',minHeight:'40px'}}><tbody>{(el.tableData||[]).map((row,ri)=>(<tr key={ri}>{row.map((cell,ci)=>(<td key={ci} style={{border:'1px solid #ddd',padding:'6px'}} contentEditable suppressContentEditableWarning onBlur={(e:any)=>{const td=[...((el.tableData)||[])];td[ri][ci]=e.target.innerText;updateElement(el.id,{tableData:td})}}>{cell}</td>))}</tr>))}</tbody></table>}
                    {el.type==='grid'&&<div style={{display:'flex',flexWrap:'wrap',gap:'8px',minWidth:'100px',minHeight:'60px',...el.style}}>{(el.cells||[]).map((cell,ci)=>(<div key={ci} style={{flex:cell.span||1,minWidth:'100px',padding:'8px',border:'1px dashed #ddd',minHeight:'60px'}}>{(cell.elements||[]).map(ce=>{let html='';if(ce.type==='text')html=`<div>${ce.content}</div>`;else if(ce.type==='image')html=`<img src="${ce.src||''}" alt="${ce.alt||''}"/>`;return <div key={ce.id} dangerouslySetInnerHTML={{__html:html}}/>})}</div>))}</div>}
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
                <div className="space-y-1.5 pt-2 border-t border-glass-border">
                  {[{key:'width',label:'Width',placeholder:'100% or 200px'},{key:'height',label:'Height',placeholder:'auto or 100px'},{key:'fontSize',label:'Font Size',placeholder:'14px'},{key:'color',label:'Text Color',placeholder:'#000'},{key:'backgroundColor',label:'Background',placeholder:'#f0f0f0'},{key:'padding',label:'Padding',placeholder:'8px'},{key:'margin',label:'Margin',placeholder:'0'},{key:'borderRadius',label:'Border Radius',placeholder:'4px'},{key:'border',label:'Border',placeholder:'1px solid #ddd'},{key:'textAlign',label:'Text Align',placeholder:'left'},{key:'fontWeight',label:'Font Weight',placeholder:'normal'},{key:'fontFamily',label:'Font Family',placeholder:'Arial'},{key:'letterSpacing',label:'Letter Spacing',placeholder:'1px'},{key:'textTransform',label:'Text Transform',placeholder:'uppercase'},{key:'opacity',label:'Opacity',placeholder:'1'},].map(p=>(<div key={p.key}><label className="text-xs text-gray-500">{p.label}</label><input value={selectedEl.style?.[p.key]||''} onChange={e=>updateStyle(selectedEl.id,p.key,e.target.value)} placeholder={p.placeholder} className="w-full bg-[#1a1a2e] border border-glass-border rounded px-2 py-1 text-white text-xs mt-0.5"/></div>))}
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
    </div>
  );
}