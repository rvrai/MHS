import { usePageBuilderStore } from './store';
import { BLOCK_BY_TYPE, BlockType } from './blocks';
import { Trash2, Copy } from 'lucide-react';

/**
 * Inspector — right-hand panel to edit the selected block's content + design.
 */
interface FieldDef {
  key: string;
  label: string;
  type?: 'text' | 'textarea' | 'color' | 'number' | 'select' | 'align';
  options?: { value: string; label: string }[];
}

const CONTENT_FIELDS: Partial<Record<BlockType, FieldDef[]>> = {
  hero: [
    { key: 'eyebrow', label: 'Eyebrow' },
    { key: 'headline', label: 'Headline' },
    { key: 'subheadline', label: 'Subheadline', type: 'textarea' },
    { key: 'button1Text', label: 'Button 1 text' },
    { key: 'button1Link', label: 'Button 1 link' },
    { key: 'button2Text', label: 'Button 2 text' },
    { key: 'button2Link', label: 'Button 2 link' },
    { key: 'background', label: 'Background (color/gradient)' },
    { key: 'textColor', label: 'Text color', type: 'color' },
    { key: 'align', label: 'Align', type: 'align' },
    { key: 'paddingY', label: 'Vertical padding', type: 'number' },
  ],
  heading: [
    { key: 'text', label: 'Text', type: 'textarea' },
    { key: 'level', label: 'Level', type: 'select', options: [{ value: 'h1', label: 'H1' }, { value: 'h2', label: 'H2' }, { value: 'h3', label: 'H3' }, { value: 'h4', label: 'H4' }] },
    { key: 'color', label: 'Color', type: 'color' },
    { key: 'fontSize', label: 'Font size (px)', type: 'number' },
    { key: 'align', label: 'Align', type: 'align' },
  ],
  text: [
    { key: 'content', label: 'Text', type: 'textarea' },
    { key: 'color', label: 'Color', type: 'color' },
    { key: 'fontSize', label: 'Font size (px)', type: 'number' },
    { key: 'align', label: 'Align', type: 'align' },
  ],
  image: [
    { key: 'src', label: 'Image URL' },
    { key: 'alt', label: 'Alt text' },
    { key: 'caption', label: 'Caption' },
    { key: 'maxWidth', label: 'Max width (px)', type: 'number' },
    { key: 'borderRadius', label: 'Border radius (px)', type: 'number' },
    { key: 'align', label: 'Align', type: 'align' },
  ],
  button: [
    { key: 'label', label: 'Label' },
    { key: 'link', label: 'Link' },
    { key: 'variant', label: 'Variant', type: 'select', options: [{ value: 'solid', label: 'Solid' }, { value: 'outline', label: 'Outline' }] },
    { key: 'size', label: 'Size', type: 'select', options: [{ value: 'small', label: 'Small' }, { value: 'medium', label: 'Medium' }, { value: 'large', label: 'Large' }] },
    { key: 'color', label: 'Color', type: 'color' },
    { key: 'align', label: 'Align', type: 'align' },
  ],
  testimonial: [
    { key: 'quote', label: 'Quote', type: 'textarea' },
    { key: 'author', label: 'Author' },
    { key: 'role', label: 'Role' },
    { key: 'avatar', label: 'Avatar URL' },
    { key: 'background', label: 'Background', type: 'color' },
    { key: 'align', label: 'Align', type: 'align' },
  ],
  video: [
    { key: 'url', label: 'Embed URL' },
    { key: 'aspectRatio', label: 'Aspect', type: 'select', options: [{ value: '16:9', label: '16:9' }, { value: '4:3', label: '4:3' }] },
    { key: 'maxWidth', label: 'Max width (px)', type: 'number' },
  ],
  cta: [
    { key: 'headline', label: 'Headline' },
    { key: 'subheadline', label: 'Subheadline' },
    { key: 'buttonText', label: 'Button text' },
    { key: 'buttonLink', label: 'Button link' },
    { key: 'background', label: 'Background (color/gradient)' },
    { key: 'textColor', label: 'Text color', type: 'color' },
    { key: 'paddingY', label: 'Vertical padding', type: 'number' },
    { key: 'align', label: 'Align', type: 'align' },
  ],
  newsletter: [
    { key: 'headline', label: 'Headline' },
    { key: 'subtext', label: 'Subtext' },
    { key: 'placeholder', label: 'Placeholder' },
    { key: 'buttonText', label: 'Button text' },
    { key: 'align', label: 'Align', type: 'align' },
  ],
  divider: [
    { key: 'color', label: 'Color', type: 'color' },
    { key: 'thickness', label: 'Thickness (px)', type: 'number' },
    { key: 'width', label: 'Width' },
  ],
  spacer: [{ key: 'height', label: 'Height (px)', type: 'number' }],
  pricing: [
    { key: 'title', label: 'Title' },
    { key: 'subtitle', label: 'Subtitle' },
    { key: 'align', label: 'Align', type: 'align' },
  ],
  faq: [
    { key: 'title', label: 'Title' },
    { key: 'align', label: 'Align', type: 'align' },
  ],
  logocloud: [
    { key: 'heading', label: 'Heading' },
    { key: 'align', label: 'Align', type: 'align' },
  ],
};

const inputClass =
  'w-full bg-[#1a1a2e] border border-glass-border rounded px-2.5 py-1.5 text-white text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/30';

function FieldRow({ def, value, onChange }: { def: FieldDef; value: any; onChange: (v: any) => void }) {
  return (
    <div>
      <label className="block text-xs text-gray-400 mb-1">{def.label}</label>
      {def.type === 'textarea' ? (
        <textarea value={value ?? ''} onChange={(e) => onChange(e.target.value)} rows={2} className={inputClass + ' resize-none'} />
      ) : def.type === 'select' ? (
        <select value={value ?? ''} onChange={(e) => onChange(e.target.value)} className={inputClass}>
          {def.options?.map((o) => <option key={o.value} value={o.value} className="bg-[#0F1420]">{o.label}</option>)}
        </select>
      ) : def.type === 'align' ? (
        <select value={value ?? 'center'} onChange={(e) => onChange(e.target.value)} className={inputClass}>
          <option value="left" className="bg-[#0F1420]">Left</option>
          <option value="center" className="bg-[#0F1420]">Center</option>
          <option value="right" className="bg-[#0F1420]">Right</option>
        </select>
      ) : def.type === 'number' ? (
        <input type="number" value={value ?? ''} onChange={(e) => onChange(e.target.value === '' ? '' : Number(e.target.value))} className={inputClass} />
      ) : def.type === 'color' ? (
        <div className="flex items-center gap-2">
          <input type="color" value={typeof value === 'string' && value.startsWith('#') ? value : '#111827'} onChange={(e) => onChange(e.target.value)} className="w-8 h-8 rounded cursor-pointer bg-transparent border border-glass-border" />
          <input value={value ?? ''} onChange={(e) => onChange(e.target.value)} className={inputClass} />
        </div>
      ) : (
        <input value={value ?? ''} onChange={(e) => onChange(e.target.value)} className={inputClass} />
      )}
    </div>
  );
}

function ColumnsEditor({ block, update }: { block: any; update: (patch: any) => void }) {
  const p = block.props;
  const setCount = (count: number) => {
    const cols = [...(p.columns || [])];
    while (cols.length < count) cols.push({ icon: '✨', title: 'Column', text: '' });
    while (cols.length > count) cols.pop();
    update({ count, columns: cols });
  };
  const updateCol = (i: number, key: string, value: string) => {
    const cols = [...p.columns];
    cols[i] = { ...cols[i], [key]: value };
    update({ columns: cols });
  };
  return (
    <div className="space-y-3 border-t border-glass-border pt-3">
      <label className="block text-xs text-gray-400">Columns</label>
      <select value={p.count} onChange={(e) => setCount(Number(e.target.value))} className={inputClass}>
        {[2, 3, 4].map((n) => <option key={n} value={n} className="bg-[#0F1420]">{n} columns</option>)}
      </select>
      {(p.columns || []).map((col: any, i: number) => (
        <div key={i} className="p-2 border border-glass-border rounded space-y-1.5">
          <div className="flex gap-1.5">
            <input value={col.icon} onChange={(e) => updateCol(i, 'icon', e.target.value)} className={inputClass + ' w-12'} />
            <input value={col.title} onChange={(e) => updateCol(i, 'title', e.target.value)} className={inputClass} />
          </div>
          <textarea value={col.text} onChange={(e) => updateCol(i, 'text', e.target.value)} rows={1} className={inputClass + ' resize-none'} />
        </div>
      ))}
    </div>
  );
}

function FeaturesEditor({ block, update }: { block: any; update: (patch: any) => void }) {
  const p = block.props;
  const updateFeature = (i: number, key: string, value: string) => {
    const features = [...p.features];
    features[i] = { ...features[i], [key]: value };
    update({ features });
  };
  return (
    <div className="space-y-3 border-t border-glass-border pt-3">
      <FieldRow def={{ key: 'title', label: 'Title' }} value={p.title} onChange={(v) => update({ title: v })} />
      <FieldRow def={{ key: 'subtitle', label: 'Subtitle' }} value={p.subtitle} onChange={(v) => update({ subtitle: v })} />
      {(p.features || []).map((f: any, i: number) => (
        <div key={i} className="p-2 border border-glass-border rounded space-y-1.5">
          <div className="flex gap-1.5">
            <input value={f.icon} onChange={(e) => updateFeature(i, 'icon', e.target.value)} className={inputClass + ' w-12'} />
            <input value={f.title} onChange={(e) => updateFeature(i, 'title', e.target.value)} className={inputClass} />
          </div>
          <textarea value={f.text} onChange={(e) => updateFeature(i, 'text', e.target.value)} rows={1} className={inputClass + ' resize-none'} />
          <button onClick={() => update({ features: p.features.filter((_: any, x: number) => x !== i) })} className="text-xs text-red-400 hover:text-red-300">Remove</button>
        </div>
      ))}
      <button onClick={() => update({ features: [...(p.features || []), { icon: '✨', title: 'Feature', text: '' }] })} className="w-full py-1.5 text-xs text-blue-400 border border-blue-500/30 rounded hover:bg-blue-500/10">+ Add feature</button>
    </div>
  );
}

function GalleryEditor({ block, update }: { block: any; update: (patch: any) => void }) {
  const p = block.props;
  return (
    <div className="space-y-3 border-t border-glass-border pt-3">
      <FieldRow def={{ key: 'columns', label: 'Columns', type: 'number' }} value={p.columns} onChange={(v) => update({ columns: v })} />
      <FieldRow def={{ key: 'gap', label: 'Gap (px)', type: 'number' }} value={p.gap} onChange={(v) => update({ gap: v })} />
      <div>
        <label className="block text-xs text-gray-400 mb-1">Images (one URL per line)</label>
        <textarea
          value={(p.images || []).join('\n')}
          onChange={(e) => update({ images: e.target.value.split('\n').filter(Boolean) })}
          rows={5}
          className={inputClass + ' resize-none font-mono'}
        />
      </div>
    </div>
  );
}

function PricingEditor({ block, update }: { block: any; update: (patch: any) => void }) {
  const p = block.props;
  const updatePlan = (i: number, key: string, value: any) => {
    const plans = [...p.plans];
    plans[i] = { ...plans[i], [key]: value };
    update({ plans });
  };
  return (
    <div className="space-y-3 border-t border-glass-border pt-3">
      {(p.plans || []).map((plan: any, i: number) => (
        <div key={i} className="p-2 border border-glass-border rounded space-y-1.5">
          <div className="flex gap-1.5">
            <input value={plan.name} onChange={(e) => updatePlan(i, 'name', e.target.value)} className={inputClass} placeholder="Name" />
            <input value={plan.price} onChange={(e) => updatePlan(i, 'price', e.target.value)} className={inputClass + ' w-20'} placeholder="Price" />
          </div>
          <div className="flex gap-1.5">
            <input value={plan.period} onChange={(e) => updatePlan(i, 'period', e.target.value)} className={inputClass + ' w-20'} placeholder="/mo" />
            <input value={plan.cta} onChange={(e) => updatePlan(i, 'cta', e.target.value)} className={inputClass} placeholder="CTA" />
          </div>
          <textarea value={(plan.features || []).join('\n')} onChange={(e) => updatePlan(i, 'features', e.target.value.split('\n').filter(Boolean))} rows={2} className={inputClass + ' resize-none'} placeholder="Features (one per line)" />
          <label className="flex items-center gap-2 text-xs text-gray-400">
            <input type="checkbox" checked={!!plan.featured} onChange={(e) => updatePlan(i, 'featured', e.target.checked)} /> Featured
          </label>
        </div>
      ))}
    </div>
  );
}

function FaqEditor({ block, update }: { block: any; update: (patch: any) => void }) {
  const p = block.props;
  const updateItem = (i: number, key: string, value: string) => {
    const items = [...p.items];
    items[i] = { ...items[i], [key]: value };
    update({ items });
  };
  return (
    <div className="space-y-3 border-t border-glass-border pt-3">
      {(p.items || []).map((item: any, i: number) => (
        <div key={i} className="p-2 border border-glass-border rounded space-y-1.5">
          <input value={item.q} onChange={(e) => updateItem(i, 'q', e.target.value)} className={inputClass} placeholder="Question" />
          <textarea value={item.a} onChange={(e) => updateItem(i, 'a', e.target.value)} rows={1} className={inputClass + ' resize-none'} placeholder="Answer" />
          <button onClick={() => update({ items: p.items.filter((_: any, x: number) => x !== i) })} className="text-xs text-red-400 hover:text-red-300">Remove</button>
        </div>
      ))}
      <button onClick={() => update({ items: [...(p.items || []), { q: 'New question', a: '' }] })} className="w-full py-1.5 text-xs text-blue-400 border border-blue-500/30 rounded hover:bg-blue-500/10">+ Add question</button>
    </div>
  );
}

function LogoCloudEditor({ block, update }: { block: any; update: (patch: any) => void }) {
  const p = block.props;
  return (
    <div className="space-y-3 border-t border-glass-border pt-3">
      <div>
        <label className="block text-xs text-gray-400 mb-1">Logos (emoji + name, one per line)</label>
        <textarea
          value={(p.logos || []).map((l: any) => `${l.emoji} ${l.name}`).join('\n')}
          onChange={(e) => update({ logos: e.target.value.split('\n').filter(Boolean).map((line: string) => { const [emoji, ...rest] = line.trim().split(' '); return { emoji, name: rest.join(' ') }; }) })}
          rows={5}
          className={inputClass + ' resize-none font-mono'}
        />
      </div>
    </div>
  );
}

export function Inspector() {
  const blocks = usePageBuilderStore((s) => s.blocks);
  const selectedId = usePageBuilderStore((s) => s.selectedId);
  const updateBlock = usePageBuilderStore((s) => s.updateBlock);
  const removeBlock = usePageBuilderStore((s) => s.removeBlock);
  const duplicateBlock = usePageBuilderStore((s) => s.duplicateBlock);

  const block = blocks.find((b) => b.id === selectedId);

  if (!block) {
    return (
      <aside className="w-72 flex-shrink-0 border-l border-glass-border bg-deep h-full">
        <div className="p-4 text-center text-gray-500 text-sm">
          <p className="mt-8">Select a block to edit its content and design.</p>
        </div>
      </aside>
    );
  }

  const def = BLOCK_BY_TYPE[block.type];
  const fields = CONTENT_FIELDS[block.type] || [];
  const update = (patch: any) => updateBlock(block.id, patch);

  return (
    <aside className="w-72 flex-shrink-0 border-l border-glass-border bg-deep flex flex-col h-full">
      <header className="h-12 flex-shrink-0 border-b border-glass-border flex items-center justify-between px-3">
        <span className="text-sm text-white font-medium">{def.label}</span>
        <div className="flex gap-1">
          <button onClick={() => duplicateBlock(block.id)} title="Duplicate" className="p-1.5 text-gray-400 hover:text-white rounded"><Copy size={14} /></button>
          <button onClick={() => removeBlock(block.id)} title="Delete" className="p-1.5 text-gray-400 hover:text-red-400 rounded"><Trash2 size={14} /></button>
        </div>
      </header>
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {fields.map((f) => (
          <FieldRow key={f.key} def={f} value={block.props[f.key]} onChange={(v) => update({ [f.key]: v })} />
        ))}
        {block.type === 'columns' && <ColumnsEditor block={block} update={update} />}
        {block.type === 'features' && <FeaturesEditor block={block} update={update} />}
        {block.type === 'gallery' && <GalleryEditor block={block} update={update} />}
        {block.type === 'pricing' && <PricingEditor block={block} update={update} />}
        {block.type === 'faq' && <FaqEditor block={block} update={update} />}
        {block.type === 'logocloud' && <LogoCloudEditor block={block} update={update} />}
      </div>
    </aside>
  );
}
