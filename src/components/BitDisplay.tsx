import React from 'react';
import { motion } from 'motion/react';

interface BitDisplayProps {
  bits: string;
  label?: string;
  splitAt?: number;
  highlightIndices?: number[];
  showIndices?: boolean;
}

export function BitDisplay({ bits, label, splitAt, highlightIndices = [], showIndices = false }: BitDisplayProps) {
  return (
    <div className="flex flex-col gap-1 items-start font-sans">
      {label && <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">{label}</span>}
      <div className="flex gap-1.5 flex-wrap">
        {bits.split('').map((bit, idx) => (
          <React.Fragment key={idx}>
            {splitAt && idx === splitAt && <div className="w-2" />}
            <div className="flex flex-col items-center gap-0.5">
              <motion.span 
                key={idx + '-' + bit}
                initial={{ scale: 0.85, opacity: 0.6, filter: 'brightness(1.4)' }}
                animate={{ scale: 1, opacity: 1, filter: 'brightness(1)' }}
                transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                className={`
                  inline-flex items-center justify-center w-7.5 h-7.5 sm:w-8 sm:h-8 rounded-lg border font-mono font-medium text-sm sm:text-base shadow-sm transition-colors
                  ${highlightIndices.includes(idx) 
                    ? 'bg-blue-100 border-blue-300 dark:bg-blue-900/40 dark:border-blue-700 text-blue-900 dark:text-blue-100' 
                    : 'bg-white/80 border-slate-200 dark:bg-slate-800/80 dark:border-slate-700/80 text-slate-800 dark:text-slate-200'
                  }
                `}
              >
                {bit}
              </motion.span>
              {showIndices && (
                <span className="text-[10px] text-slate-400 font-mono select-none">{idx + 1}</span>
              )}
            </div>
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}
