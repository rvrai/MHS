import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { usePageBuilderStore } from '../features/page-builder/store';
import { BLOCK_DEFINITIONS, BLOCK_CATEGORIES, BLOCK_BY_TYPE, BlockType } from '../features/page-builder/blocks';
import { BlockRenderer } from '../features/page-builder/BlockRenderer';
import { Inspector } from '../features/page-builder/Inspector';
import apiClient from '../api/client';
import {
  ArrowLeft, Save, Eye, EyeOff, Undo2, Redo2, Download, FolderOpen,
  GripVertical, Copy, Trash2, Plus, Check, LayoutTemplate,
  Monitor, Tablet, Smartphone, Settings, Globe, Rocket,
} from 'lucide-react';

const DRAFT_KEY = 'mhs_page_builder_draft';

export default function PageBuilder() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const store = usePageBuilderStore();
  const canvasRef = useRef<HTMLDivElement>(null);
  const dragTypeRef = useRef<BlockType | null>(null);
  const dragIdRef = useRef<string | null>(null);

  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [templates, setTemplates] = useState<any[]>([]);
  const [showSettings, setShowSettings] = useState(false);

  // Load: server template (if editing) else the local draft.
  useEffect(() => {
    if (id) {
      apiClient
        .get(`/page-templates/${id}`)
        .then((res) => {
          if (res.data?.success && res.data.data) {
            store.load(res.data.data.name, res.data.data.blocks || []);
            store.setSeo({
              seoTitle: res.data.data.seoTitle || '',
              seoDescription: res.data.data.seoDescription || '',
              slug: res.data.data.slug || '',
            });
            store.setStatus(res.data.data.status || 'draft');
          }
        })
        .catch(() => {});
    } else {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) {
        try {
          const d = JSON.parse(raw);
          store.load(d.name || 'Untitled page', d.blocks || []);
        } catch {
          /* ignore corrupt draft */
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // Autosave draft to localStorage (debounced).
  useEffect(() => {
    const t = setTimeout(() => {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ name: store.name, blocks: store.blocks }));
    }, 500);
    return () => clearTimeout(t);
  }, [store.name, store.blocks]);

  const handleSave = async () => {
    setSaving(true);
    setSaved(false);
    try {
      const payload = { name: store.name, blocks: store.blocks, seoTitle: store.seoTitle, seoDescription: store.seoDescription, slug: store.slug, status: store.status };
      if (id) {
        await apiClient.put(`/page-templates/${id}`, payload);
      } else {
        const res = await apiClient.post('/page-templates', payload);
        if (res.data?.data?._id) navigate(`/templates/${res.data.data._id}/edit`, { replace: true });
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch {
      /* server save is best-effort; the local draft is always kept */
    } finally {
      setSaving(false);
    }
  };

  const openTemplates = async () => {
    try {
      const res = await apiClient.get('/page-templates');
      setTemplates(res.data?.data || []);
    } catch {
      setTemplates([]);
    }
    setShowTemplates(true);
  };

  const loadTemplate = (t: any) => {
    store.load(t.name, t.blocks || []);
    store.setSeo({ seoTitle: t.seoTitle || '', seoDescription: t.seoDescription || '', slug: t.slug || '' });
    store.setStatus(t.status || 'draft');
    setShowTemplates(false);
    if (t._id) navigate(`/templates/${t._id}/edit`, { replace: true });
  };

  const publishPage = async () => {
    store.setStatus('published');
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
    await handleSave();
  };

  const exportHtml = () => {
    const el = canvasRef.current;
    if (!el) return;
    const blocksHtml = Array.from(el.querySelectorAll('[data-block-content]'))
      .map((n) => n.innerHTML)
      .join('\n');
    const html = `<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="UTF-8" />\n<meta name="viewport" content="width=device-width, initial-scale=1.0" />\n<title>${store.seoTitle || store.name}</title>\n<meta name="description" content="${store.seoDescription || ''}" />\n<style>body{margin:0;font-family:system-ui,-apple-system,'Segoe UI',sans-serif;}</style>\n</head>\n<body>\n${blocksHtml}\n</body>\n</html>`;
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${store.name.replace(/\s+/g, '-').toLowerCase() || 'page'}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Drag from palette: register block type.
  const onPaletteDragStart = (e: React.DragEvent, type: BlockType) => {
    dragTypeRef.current = type;
    e.dataTransfer.setData('text/plain', type);
    e.dataTransfer.effectAllowed = 'copy';
  };

  // Drag to reorder: register block id.
  const onBlockDragStart = (e: React.DragEvent, blockId: string) => {
    dragIdRef.current = blockId;
    e.stopPropagation();
    e.dataTransfer.effectAllowed = 'move';
  };

  const onCanvasDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (dragTypeRef.current) {
      store.addBlock(dragTypeRef.current);
    }
    dragTypeRef.current = null;
    dragIdRef.current = null;
  };

  const onBlockDrop = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.stopPropagation();
    if (dragIdRef.current) {
      store.moveBlock(dragIdRef.current, index);
    } else if (dragTypeRef.current) {
      store.addBlock(dragTypeRef.current, index);
    }
    dragTypeRef.current = null;
    dragIdRef.current = null;
  };

  return (
    <div className="h-full flex flex-col bg-[#0A0E17]">
      {/* Toolbar */}
      <header className="h-14 flex-shrink-0 bg-deep border-b border-glass-border flex items-center gap-2 px-3">
        <button onClick={() => navigate('/templates')} title="Back" className="p-2 text-gray-400 hover:text-white rounded"><ArrowLeft size={18} /></button>
        <input
          value={store.name}
          onChange={(e) => store.setName(e.target.value)}
          className="bg-transparent text-white text-sm font-medium border-b border-transparent focus:border-blue-500 outline-none w-44"
          aria-label="Page name"
        />
        <span className="text-xs text-gray-500 hidden md:block">{store.blocks.length} blocks</span>
        <div className="flex-1" />

        {/* Device preview (breakpoints) */}
        <div className="flex items-center gap-0.5 bg-[#0F1420] border border-glass-border rounded-lg p-0.5">
          {(['desktop', 'tablet', 'mobile'] as const).map((d) => {
            const Icon = d === 'desktop' ? Monitor : d === 'tablet' ? Tablet : Smartphone;
            return (
              <button key={d} onClick={() => store.setDevice(d)} title={`${d} preview`}
                className={`p-1.5 rounded ${store.device === d ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'}`}>
                <Icon size={15} />
              </button>
            );
          })}
        </div>

        <button onClick={store.undo} disabled={store.past.length === 0} title="Undo" className="p-2 text-gray-400 hover:text-white disabled:opacity-30 rounded"><Undo2 size={18} /></button>
        <button onClick={store.redo} disabled={store.future.length === 0} title="Redo" className="p-2 text-gray-400 hover:text-white disabled:opacity-30 rounded"><Redo2 size={18} /></button>
        <div className="w-px h-6 bg-glass-border mx-1" />

        <button onClick={store.togglePreview} className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-300 border border-glass-border rounded-lg hover:bg-white/5">
          {store.preview ? <EyeOff size={16} /> : <Eye size={16} />} {store.preview ? 'Edit' : 'Preview'}
        </button>
        <button onClick={openTemplates} className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-300 border border-glass-border rounded-lg hover:bg-white/5">
          <FolderOpen size={16} /> Templates
        </button>
        <button onClick={exportHtml} className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-300 border border-glass-border rounded-lg hover:bg-white/5">
          <Download size={16} /> Export
        </button>
        <button onClick={() => setShowSettings(true)} title="Page settings" className="p-2 text-gray-400 hover:text-white rounded"><Settings size={18} /></button>
        <button onClick={handleSave} disabled={saving} className="flex items-center gap-1.5 px-4 py-1.5 text-sm bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-500 disabled:opacity-50">
          {saved ? <Check size={16} /> : <Save size={16} />} {saving ? 'Saving…' : saved ? 'Saved' : 'Save'}
        </button>
        <button onClick={publishPage} className="flex items-center gap-1.5 px-4 py-1.5 text-sm bg-emerald-600 text-white rounded-lg font-medium hover:bg-emerald-500">
          <Rocket size={16} /> {store.status === 'published' ? 'Published' : 'Publish'}
        </button>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Palette */}
        {!store.preview && (
          <aside className="w-60 flex-shrink-0 bg-deep border-r border-glass-border overflow-y-auto">
            <div className="px-3 py-3 border-b border-glass-border">
              <div className="flex items-center gap-2 text-white text-sm font-semibold"><LayoutTemplate size={16} /> Add blocks</div>
              <p className="text-gray-500 text-xs mt-1">Drag a block onto the canvas.</p>
            </div>
            {BLOCK_CATEGORIES.map((cat) => (
              <div key={cat} className="px-2 py-2">
                <div className="text-[11px] uppercase tracking-wider text-gray-500 px-1 mb-1">{cat}</div>
                <div className="space-y-1">
                  {BLOCK_DEFINITIONS.filter((d) => d.category === cat).map((def) => {
                    const Icon = def.icon;
                    return (
                      <div
                        key={def.type}
                        draggable
                        onDragStart={(e) => onPaletteDragStart(e, def.type)}
                        onDragEnd={() => { dragTypeRef.current = null; }}
                        className="flex items-center gap-2.5 px-2 py-2 rounded-lg border border-glass-border bg-[#0F1420] cursor-grab hover:border-blue-500/50 hover:bg-white/5 active:cursor-grabbing"
                        title={def.description}
                      >
                        <Icon size={16} className="text-blue-400 flex-shrink-0" />
                        <span className="text-sm text-gray-200">{def.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </aside>
        )}

        {/* Canvas */}
        <div
          ref={canvasRef}
          className={`flex-1 overflow-y-auto bg-[#0F1420] ${store.preview ? '' : 'pb-40'}`}
          style={{ maxWidth: store.device === 'desktop' ? '100%' : store.device === 'tablet' ? 768 : 390, margin: '0 auto', width: '100%', transition: 'max-width 0.3s ease' }}
          onDragOver={(e) => e.preventDefault()}
          onDrop={onCanvasDrop}
          onClick={() => store.select(null)}
        >
          {store.blocks.length === 0 && !store.preview ? (
            <div className="flex flex-col items-center justify-center h-full text-center px-6">
              <div className="w-16 h-16 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center mb-4"><Plus size={28} className="text-blue-400" /></div>
              <h2 className="text-white font-semibold text-lg">Start building your page</h2>
              <p className="text-gray-500 text-sm mt-1 max-w-xs">Drag a block from the left panel onto this canvas.</p>
            </div>
          ) : (
            store.blocks.map((block, i) => {
              const selected = store.selectedId === block.id;
              return (
                <div
                  key={block.id}
                  draggable={!store.preview}
                  onDragStart={(e) => onBlockDragStart(e, block.id)}
                  onDragEnd={() => { dragIdRef.current = null; }}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => onBlockDrop(e, i)}
                  onClick={(e) => { e.stopPropagation(); store.select(block.id); }}
                  className={`relative group border-2 ${selected ? 'border-blue-500' : 'border-transparent hover:border-blue-400/40'}`}
                >
                  {!store.preview && (
                    <div className="absolute top-1 left-1/2 -translate-x-1/2 z-10 flex items-center gap-0.5 bg-black/75 rounded px-1.5 py-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                      <GripVertical size={12} className="text-gray-300 cursor-grab" />
                      <span className="text-[10px] text-gray-300 px-1">{BLOCK_BY_TYPE[block.type].label}</span>
                      <button onClick={(e) => { e.stopPropagation(); store.duplicateBlock(block.id); }} className="p-0.5 text-gray-300 hover:text-white"><Copy size={12} /></button>
                      <button onClick={(e) => { e.stopPropagation(); store.removeBlock(block.id); }} className="p-0.5 text-gray-300 hover:text-red-400"><Trash2 size={12} /></button>
                    </div>
                  )}
                  <div data-block-content className={store.preview ? '' : 'pointer-events-none select-none'}>
                    <BlockRenderer block={block} />
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Inspector */}
        {!store.preview && <Inspector />}
      </div>

      {/* Templates modal */}
      {showTemplates && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={() => setShowTemplates(false)}>
          <div className="bg-[#0F1420] border border-glass-border rounded-xl w-full max-w-md max-h-[80vh] overflow-y-auto shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="sticky top-0 bg-[#0F1420] border-b border-glass-border px-5 py-4 flex items-center justify-between">
              <h3 className="text-white font-semibold">My saved templates</h3>
              <button onClick={() => setShowTemplates(false)} className="text-gray-400 hover:text-white"><Trash2 size={16} /></button>
            </div>
            <div className="p-4 space-y-2">
              {templates.length === 0 && (
                <p className="text-sm text-gray-500 text-center py-6">No saved templates yet. Save a page to see it here.</p>
              )}
              {templates.map((t) => (
                <button key={t._id} onClick={() => loadTemplate(t)} className="w-full text-left p-3 rounded-lg border border-glass-border hover:border-blue-500/50">
                  <span className="text-white text-sm font-medium">{t.name}</span>
                  <p className="text-gray-500 text-xs mt-1">{(t.blocks || []).length} blocks · {t.updatedAt ? new Date(t.updatedAt).toLocaleDateString() : ''}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Page settings (SEO) modal */}
      {showSettings && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={() => setShowSettings(false)}>
          <div className="bg-[#0F1420] border border-glass-border rounded-xl w-full max-w-md shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="border-b border-glass-border px-5 py-4 flex items-center justify-between">
              <h3 className="text-white font-semibold flex items-center gap-2"><Globe size={16} /> Page settings</h3>
              <button onClick={() => setShowSettings(false)} className="text-gray-400 hover:text-white"><Trash2 size={16} /></button>
            </div>
            <div className="p-4 space-y-3">
              <div>
                <label className="block text-xs text-gray-400 mb-1">SEO title</label>
                <input value={store.seoTitle} onChange={(e) => store.setSeo({ seoTitle: e.target.value })} placeholder="Page title for search engines" className="w-full bg-[#1a1a2e] border border-glass-border rounded px-2.5 py-1.5 text-white text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/30" />
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">Meta description</label>
                <textarea value={store.seoDescription} onChange={(e) => store.setSeo({ seoDescription: e.target.value })} rows={2} placeholder="Short description for search results" className="w-full bg-[#1a1a2e] border border-glass-border rounded px-2.5 py-1.5 text-white text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/30 resize-none" />
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">Slug (URL path)</label>
                <input value={store.slug} onChange={(e) => store.setSeo({ slug: e.target.value })} placeholder="/my-page" className="w-full bg-[#1a1a2e] border border-glass-border rounded px-2.5 py-1.5 text-white text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/30" />
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-glass-border">
                <span className="text-xs text-gray-400">Status</span>
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${store.status === 'published' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'}`}>{store.status}</span>
              </div>
              <button onClick={() => setShowSettings(false)} className="w-full py-2 text-sm bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-500">Done</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
