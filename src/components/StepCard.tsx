import React from 'react';

export function StepCard({ title, children, className = '' }: { title: string, children: React.ReactNode, className?: string }) {
  return (
    <div className={`glass-panel p-4 sm:p-5 ${className}`}>
      <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-4 border-b border-slate-100 dark:border-slate-800 pb-2">{title}</h3>
      <div className="space-y-4">
        {children}
      </div>
    </div>
  );
}
