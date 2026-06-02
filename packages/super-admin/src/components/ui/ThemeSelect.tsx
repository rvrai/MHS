import { SelectHTMLAttributes } from 'react';

interface Props extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
}

export default function ThemeSelect({ label, error, children, className = '', ...props }: Props) {
  return (
    <div>
      {label && <label className="block text-xs text-gray-400 mb-1">{label}</label>}
      <select
        className={`w-full bg-[#1a1a2e] dark:bg-[#1a1a2e] light:bg-white light:border-gray-300 light:text-gray-900 border border-glass-border rounded-lg px-3 py-2 text-white text-sm appearance-none cursor-pointer
          focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/50
          [&>option]:bg-[#0F1420] [&>option]:text-white
          light:[&>option]:bg-white light:[&>option]:text-gray-900
          ${className}`}
        {...props}
      >
        {children}
      </select>
      {error && <p className="text-red-400 text-xs mt-1">{error}</p>}
    </div>
  );
}