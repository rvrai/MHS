import React from 'react';

interface SkeletonProps {
  lines?: number;
  width?: string;
  height?: string;
  className?: string;
}

export function Skeleton({ lines = 1, width = '100%', height = '16px', className = '' }: SkeletonProps) {
  return (
    <div className={`space-y-2 ${className}`}>
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className="bg-gray-700/50 rounded animate-pulse"
          style={{ width: i === lines - 1 && lines > 1 ? '60%' : width, height }}
        />
      ))}
    </div>
  );
}

export function SkeletonTable({ rows = 5, cols = 4 }: { rows?: number; cols?: number }) {
  return (
    <div className="space-y-3">
      <div className="grid grid-flow-col gap-4" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
        {Array.from({ length: cols }).map((_, i) => (
          <div key={i} className="h-4 bg-gray-700/50 rounded animate-pulse" />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="grid grid-flow-col gap-4" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
          {Array.from({ length: cols }).map((_, c) => (
            <div key={c} className="h-3 bg-gray-700/30 rounded animate-pulse" style={{ animationDelay: `${r * 100}ms` }} />
          ))}
        </div>
      ))}
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 space-y-3">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-gray-700/50 animate-pulse" />
        <div className="flex-1 space-y-1.5">
          <div className="h-3 bg-gray-700/50 rounded animate-pulse w-2/3" />
          <div className="h-2.5 bg-gray-700/30 rounded animate-pulse w-1/2" />
        </div>
      </div>
    </div>
  );
}
