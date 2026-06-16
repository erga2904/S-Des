import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, HelpCircle, Info } from 'lucide-react';

const S0 = [
  [1, 0, 3, 2],
  [3, 2, 1, 0],
  [0, 2, 1, 3],
  [3, 1, 3, 2]
];

const S1 = [
  [0, 1, 2, 3],
  [2, 0, 1, 3],
  [3, 0, 1, 0],
  [2, 1, 0, 3]
];

interface SBoxVisualizerProps {
  sboxName: 'S0' | 'S1';
  inputValue: string; // 4-bit binary, e.g. "1011"
  title: string;
}

export function SBoxVisualizer({ sboxName, inputValue, title }: SBoxVisualizerProps) {
  // Ensure the input is exactly 4-bit binary
  const displayInput = inputValue && inputValue.length === 4 ? inputValue : '0000';
  
  const b0 = displayInput[0] || '0';
  const b1 = displayInput[1] || '0';
  const b2 = displayInput[2] || '0';
  const b3 = displayInput[3] || '0';

  const rowBin = b0 + b3;
  const colBin = b1 + b2;

  const rowIndex = parseInt(rowBin, 2);
  const colIndex = parseInt(colBin, 2);

  const matrix = sboxName === 'S0' ? S0 : S1;
  const rawValue = matrix[rowIndex][colIndex];
  const binaryValue = rawValue.toString(2).padStart(2, '0');

  const rowLabels = ['00', '01', '10', '11'];
  const colLabels = ['00', '01', '10', '11'];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      className="w-full bg-slate-900/95 dark:bg-slate-950/95 border border-slate-800/80 rounded-2xl p-4 shadow-xl text-slate-100 flex flex-col sm:flex-row md:flex-col lg:flex-col xl:flex-row gap-4 items-stretch select-none"
    >
      {/* S-Box Grid Section */}
      <div className="flex-1 w-full min-w-0">
        <div className="flex items-center justify-between mb-3 border-b border-slate-800 pb-2">
          <div className="flex items-center gap-1.5">
            <span className="inline-flex items-center justify-center w-5 h-5 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-md text-[10px] font-bold text-white">
              {sboxName}
            </span>
            <span className="text-xs font-bold font-sans tracking-wide uppercase text-slate-300">
              Interactive Matrix {sboxName}
            </span>
          </div>
          <span className="text-[10px] font-mono text-slate-400">
            {title}
          </span>
        </div>

        {/* The Grid Table using 5 columns for perfect alignment */}
        <div className="grid grid-cols-[auto_1fr_1fr_1fr_1fr] gap-1.5 sm:gap-2 items-center w-full font-mono">
          {/* Row 0, Col 0: Spacer */}
          <div className="text-[9px] font-bold text-slate-500 uppercase tracking-widest text-center select-none font-sans shrink-0 border-b border-r border-slate-800/60 pb-1.5 pr-1 py-1">
            R \ C
          </div>

          {/* Row 0, Col 1-4: Column Labels */}
          {colLabels.map((val, idx) => {
            const isColSelected = idx === colIndex;
            return (
              <div 
                key={`col-${idx}`} 
                className={`text-[10px] font-mono tracking-wider transition-colors duration-200 pb-1.5 flex flex-col items-center justify-center border-b border-slate-800/60 h-full w-full text-center ${
                  isColSelected 
                    ? 'text-pink-400 font-extrabold scale-105' 
                    : 'text-slate-500'
                }`}
              >
                <span>C:{val}</span>
                {isColSelected && (
                  <motion.div 
                    layoutId={`colHeaderIndicator-${sboxName}`}
                    className="h-1 w-3 bg-pink-400 rounded-full mt-0.5" 
                  />
                )}
              </div>
            );
          })}

          {/* Rows 1-4 and Inner Grid cells */}
          {matrix.map((rowArr, rIdx) => {
            const isRowSelected = rIdx === rowIndex;
            const rowLabel = rowLabels[rIdx];
            return (
              <React.Fragment key={`row-frag-${rIdx}`}>
                {/* Col 0: Row Label */}
                <div 
                  className={`text-[10px] font-mono tracking-wider transition-colors duration-200 text-right pr-2 select-none border-r border-slate-800/60 h-8 flex items-center justify-end w-full ${
                    isRowSelected 
                      ? 'text-blue-400 font-extrabold scale-105' 
                      : 'text-slate-500'
                  }`}
                >
                  <span>R:{rowLabel}</span>
                  {isRowSelected && (
                    <motion.span 
                      layoutId={`rowHeaderIndicator-${sboxName}`}
                      className="w-1 h-3.5 bg-blue-400 rounded-full ml-1.5 inline-block" 
                    />
                  )}
                </div>

                {/* Col 1-4: Grid Cells */}
                {rowArr.map((cellVal, cIdx) => {
                  const isSelected = rIdx === rowIndex && cIdx === colIndex;
                  const isColSelected = cIdx === colIndex;

                  let cellClass = "bg-slate-800/40 border border-slate-800 text-slate-400";
                  if (isSelected) {
                    cellClass = "bg-gradient-to-br from-blue-500/30 to-pink-500/30 border-blue-400 text-white font-extrabold ring-2 ring-blue-500/40 ring-offset-2 ring-offset-slate-900 shadow-lg shadow-blue-500/20 scale-102";
                  } else if (isRowSelected) {
                    cellClass = "bg-blue-950/20 border-blue-950/40 text-blue-200/80";
                  } else if (isColSelected) {
                    cellClass = "bg-pink-950/20 border-pink-950/40 text-pink-200/80";
                  }

                  return (
                    <div 
                      key={`cell-${rIdx}-${cIdx}`}
                      className={`h-8 rounded-lg flex items-center justify-center font-mono text-xs transition-all duration-300 ${cellClass}`}
                    >
                      {cellVal}
                    </div>
                  );
                })}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Lookup Path Breakdown Section */}
      <div className="w-full sm:w-52 md:w-full xl:w-52 bg-slate-950/80 border border-slate-800/50 rounded-xl p-3 flex flex-col justify-between shrink-0 text-xs">
        <div className="space-y-3">
          <div className="flex items-center gap-1.5 text-slate-300">
            <Info size={13} className="text-blue-400" />
            <span className="font-bold tracking-wider uppercase text-[10px]">Alur Pemetaan</span>
          </div>

          {/* 4-bit representation */}
          <div className="bg-slate-900/60 border border-slate-800 p-2 rounded-lg text-[11px] font-mono text-center">
            <span className="text-slate-500">Input:</span>{' '}
            <span className="text-blue-400 font-bold">{b0}</span>
            <span className="text-pink-400 font-bold">{b1}{b2}</span>
            <span className="text-blue-400 font-bold">{b3}</span>
          </div>

          <div className="space-y-2 mt-1 font-sans">
            {/* Row extraction */}
            <div className="flex justify-between items-center bg-slate-900/40 p-1.5 rounded border border-slate-800">
              <span className="text-slate-400 text-[10px]">Baris (Luar):</span>
              <div className="flex items-center gap-1 font-mono text-[11px]">
                <span className="text-blue-400 font-semibold">{b0}</span>
                <span className="text-slate-500 text-[9px]">+</span>
                <span className="text-blue-400 font-semibold">{b3}</span>
                <span className="text-slate-500 font-sans">=</span>
                <span className="text-blue-400 font-bold bg-blue-950/60 px-1 rounded">R:{rowBin} ({rowIndex})</span>
              </div>
            </div>

            {/* Col extraction */}
            <div className="flex justify-between items-center bg-slate-900/40 p-1.5 rounded border border-slate-800">
              <span className="text-slate-400 text-[10px]">Kolom (Dalam):</span>
              <div className="flex items-center gap-1 font-mono text-[11px]">
                <span className="text-pink-400 font-semibold">{b1}{b2}</span>
                <span className="text-slate-500 font-sans">=</span>
                <span className="text-pink-400 font-bold bg-pink-950/60 px-1 rounded">C:{colBin} ({colIndex})</span>
              </div>
            </div>
          </div>
        </div>

        {/* Final output */}
        <div className="mt-3 pt-2.5 border-t border-slate-800 flex items-center justify-between">
          <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Hasil SBox:</span>
          <div className="flex items-center gap-1 font-mono">
            <span className="text-slate-300 font-bold text-sm bg-slate-900 px-1.5 py-0.5 rounded border border-slate-800">
              {rawValue}
            </span>
            <ArrowRight size={10} className="text-slate-500" />
            <motion.span 
              key={`${sboxName}-${binaryValue}`}
              initial={{ scale: 0.8, opacity: 0.5 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-emerald-400 font-black text-xs bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-900/30 shadow-sm shadow-emerald-500/10"
            >
              {binaryValue}
            </motion.span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
