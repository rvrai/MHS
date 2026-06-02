import { InputHTMLAttributes } from 'react';

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
}

export default function ThemeInput({ label, error, icon, className = '', ...props }: Props) {
  return (
    <div>
      {label && <label className="block text-xs text-gray-400 mb-1">{label}</label>}
      <div className="relative">
        {icon && <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">{icon}</span>}
        <input
          className={`w-full bg-[#1a1a2e] dark:bg-[#1a1a2e] border border-glass-border rounded-lg px-3 py-2.5 text-white text-sm placeholder-gray-600
            focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/50
            disabled:opacity-50 disabled:cursor-not-allowed
            ${icon ? 'pl-10' : ''} ${className}`}
          {...props}
        />
      </div>
      {error && <p className="text-red-400 text-xs mt-1">{error}</p>}
    </div>
  );
}