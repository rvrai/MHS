interface Props {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

/** Labeled color swatch + hex input for the org palette editor. */
export default function ColorField({ label, value, onChange }: Props) {
  return (
    <div>
      <label className="block text-sm text-text-secondary mb-1.5">{label}</label>
      <div className="flex gap-2">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-10 h-10 rounded-lg border border-glass-border cursor-pointer bg-transparent"
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="#3B82F6"
          className="flex-1 px-3 py-2 bg-[#1a1a2e] border border-glass-border rounded-lg text-white text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/30"
        />
      </div>
    </div>
  );
}
