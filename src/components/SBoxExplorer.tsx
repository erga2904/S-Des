import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Layers, ArrowRight, Info, HelpCircle, Sparkles, Check, ToggleLeft } from 'lucide-react';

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

export function SBoxExplorer() {
  const [activeSBox, setActiveSBox] = useState<'S0' | 'S1'>('S0');
  
  // Keep track of currently explored row and column index
  const [selectedRow, setSelectedRow] = useState<number>(0);
  const [selectedCol, setSelectedCol] = useState<number>(0);

  // Compute 4-bit binary input based on our verified formula: 
  // b0 = MSB(row), b3 = LSB(row)
  // b1 = MSB(col), b2 = LSB(col)
  const current4BitInput = useMemo(() => {
    const rBin = selectedRow.toString(2).padStart(2, '0');
    const cBin = selectedCol.toString(2).padStart(2, '0');
    return `${rBin[0]}${cBin[0]}${cBin[1]}${rBin[1]}`;
  }, [selectedRow, selectedCol]);

  // Handle manual 4-bit changes from the toggle switches
  const handleBitToggle = (bitIdx: number) => {
    const bits = current4BitInput.split('');
    bits[bitIdx] = bits[bitIdx] === '0' ? '1' : '0';
    const newBits = bits.join('');
    
    // Convert back to row/col
    const b0 = newBits[0];
    const b1 = newBits[1];
    const b2 = newBits[2];
    const b3 = newBits[3];

    const rIdx = parseInt(`${b0}${b3}`, 2);
    const cIdx = parseInt(`${b1}${b2}`, 2);

    setSelectedRow(rIdx);
    setSelectedCol(cIdx);
  };

  const matrix = activeSBox === 'S0' ? S0 : S1;
  const decimalOutput = matrix[selectedRow][selectedCol];
  const binaryOutput = decimalOutput.toString(2).padStart(2, '0');

  const rowLabels = ['00', '01', '10', '11'];
  const colLabels = ['00', '01', '10', '11'];

  return (
    <div className="glass-panel p-4 sm:p-6 border border-slate-200/60 dark:border-slate-800/60 shadow-md rounded-2xl space-y-6">
      
      {/* Header section */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800/80">
        <div className="space-y-1">
          <h3 className="text-base font-extrabold text-slate-800 dark:text-white flex items-center gap-2">
            <Layers className="text-blue-500" size={18} />
            Eksplorasi S-Box Interaktif
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Jelajahi matriks substitusi S0 dan S1. Klik sel pada tabel atau ubah bit input di sebelah kanan untuk menganalisis pemetaan nilai biner S-DES.
          </p>
        </div>

        {/* S-Box Toggle Switch Container with layoutId */}
        <div className="flex bg-slate-100 dark:bg-slate-900/80 p-1 rounded-xl border border-slate-200/40 dark:border-slate-800">
          <button
            onClick={() => setActiveSBox('S0')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all relative cursor-pointer ${
              activeSBox === 'S0' ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-400'
            }`}
          >
            {activeSBox === 'S0' && (
              <motion.div
                layoutId="activeSBoxExplorerTab"
                className="absolute inset-0 bg-white dark:bg-slate-850 rounded-lg shadow-sm border border-slate-200/20"
                transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              />
            )}
            <span className="relative z-10">Tabel S0</span>
          </button>
          
          <button
            onClick={() => setActiveSBox('S1')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all relative cursor-pointer ${
              activeSBox === 'S1' ? 'text-pink-600 dark:text-pink-400' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-400'
            }`}
          >
            {activeSBox === 'S1' && (
              <motion.div
                layoutId="activeSBoxExplorerTab"
                className="absolute inset-0 bg-white dark:bg-slate-850 rounded-lg shadow-sm border border-slate-200/20"
                transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              />
            )}
            <span className="relative z-10">Tabel S1</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
        
        {/* Left column: S-Box Subtitle & Grid Selection */}
        <div className="flex flex-col justify-between space-y-4">
          <div className="space-y-1">
            <span className="text-[10px] uppercase tracking-widest font-extrabold text-slate-400">
              Matriks Substitusi {activeSBox}
            </span>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Silakan klik sel mana saja pada tabel di bawah ini untuk melihat perincian koordinat dan hasil substitusinya.
            </p>
          </div>

          <div className="bg-slate-900/95 dark:bg-slate-950 px-4 py-5 border border-slate-800 rounded-2xl shadow-inner select-none relative overflow-hidden flex-1 flex flex-col justify-center">
            {/* Ambient Background Glow */}
            <div className="absolute -right-12 -bottom-12 w-32 h-32 bg-indigo-500/10 blur-2xl rounded-full pointer-events-none" />
            
            {/* The Grid Table using 5 columns for perfect alignment */}
            <div className="grid grid-cols-[auto_1fr_1fr_1fr_1fr] gap-1.5 sm:gap-2 items-center w-full font-mono">
              {/* Row 0, Col 0: Spacer */}
              <div className="text-[9px] font-bold text-slate-500 uppercase tracking-widest text-center select-none font-sans shrink-0 border-b border-r border-slate-800/60 pb-1.5 pr-1 py-1">
                R \ C
              </div>

              {/* Row 0, Col 1-4: Column Labels */}
              {colLabels.map((val, idx) => {
                const isColSelected = idx === selectedCol;
                return (
                  <div
                    key={`explore-col-${idx}`}
                    className={`text-[10px] font-mono tracking-wider transition-all duration-200 pb-1.5 flex flex-col items-center justify-center border-b border-slate-800/60 h-full w-full text-center ${
                      isColSelected
                        ? 'text-pink-400 font-extrabold scale-105'
                        : 'text-slate-500'
                    }`}
                  >
                    <span>C:{val}</span>
                    {isColSelected && (
                      <motion.div
                        layoutId={`exploreColIndicator-${activeSBox}`}
                        className="h-1 w-3 bg-pink-400 rounded-full mt-0.5 shadow-[0_0_8px_rgba(244,114,182,0.6)]"
                      />
                    )}
                  </div>
                );
              })}

              {/* Rows 1-4 and Grid cells */}
              {matrix.map((rowArr, rIdx) => {
                const isRowSelected = rIdx === selectedRow;
                const rowLabel = rowLabels[rIdx];
                return (
                  <React.Fragment key={`explore-row-frag-${rIdx}`}>
                    {/* Col 0: Row Label */}
                    <div
                      className={`text-[10px] font-mono tracking-wider transition-all duration-200 text-right pr-2 select-none border-r border-slate-800/60 h-8 flex items-center justify-end w-full ${
                        isRowSelected
                          ? 'text-blue-400 font-extrabold scale-105'
                          : 'text-slate-500'
                      }`}
                    >
                      <span>R:{rowLabel}</span>
                      {isRowSelected && (
                        <motion.span
                          layoutId={`exploreRowIndicator-${activeSBox}`}
                          className="w-1 h-3.5 bg-blue-400 rounded-full ml-1.5 inline-block shadow-[0_0_8px_rgba(96,165,250,0.6)]"
                        />
                      )}
                    </div>

                    {/* Col 1-4: Grid Cells */}
                    {rowArr.map((cellVal, cIdx) => {
                      const isSelected = rIdx === selectedRow && cIdx === selectedCol;
                      const isColSelected = cIdx === selectedCol;

                      let cellClass = "bg-slate-800/25 border border-slate-800 hover:border-slate-700 hover:bg-slate-800/40 text-slate-400 text-center";
                      if (isSelected) {
                        cellClass = "bg-gradient-to-br from-blue-500/30 to-pink-500/30 border-blue-400 text-white font-extrabold ring-2 ring-blue-500/50 ring-offset-2 ring-offset-slate-900 shadow-lg shadow-blue-500/30 scale-102";
                      } else if (isRowSelected) {
                        cellClass = "bg-blue-950/15 border-blue-950/30 text-blue-200/80 cursor-pointer hover:bg-blue-950/25";
                      } else if (isColSelected) {
                        cellClass = "bg-pink-950/15 border-pink-950/30 text-pink-200/80 cursor-pointer hover:bg-pink-950/20";
                      } else {
                        cellClass += " cursor-pointer";
                      }

                      return (
                        <motion.button
                          whileHover={{ scale: isSelected ? 1.02 : 1.04 }}
                          whileTap={{ scale: 0.95 }}
                          key={`explore-cell-${rIdx}-${cIdx}`}
                          onClick={() => {
                            setSelectedRow(rIdx);
                            setSelectedCol(cIdx);
                          }}
                          className={`h-8 w-full rounded-lg flex items-center justify-center font-mono text-xs transition-colors duration-200 ${cellClass}`}
                          style={{ outline: 'none' }}
                        >
                          {cellVal}
                        </motion.button>
                      );
                    })}
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right column: Interactive Bit controller + Logic Flow breakdown */}
        <div className="flex flex-col justify-between bg-slate-50/50 dark:bg-slate-900/10 p-4 rounded-xl border border-slate-150/40 dark:border-slate-800/50 space-y-4">
          
          {/* Section title & Digital Inputs */}
          <div className="space-y-2">
            <div className="flex justify-between items-center sm:pb-1">
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                Generator Input Biner 4-Bit
              </span>
              <span className="text-[10px] text-slate-400">Hubungan Input ke Sel Matriks</span>
            </div>

            {/* Interactive Toggle Bit Chips - Beautiful Hardware-style Register */}
            <div className="flex flex-col items-center justify-center p-3 bg-slate-100/40 dark:bg-slate-900/35 border border-slate-200/40 dark:border-slate-800/40 rounded-xl space-y-2">
              <div className="flex gap-2 items-center justify-center">
                {current4BitInput.split('').map((bit, idx) => {
                  const isRowBit = idx === 0 || idx === 3;
                  return (
                    <div key={`toggle-${idx}`} className="flex flex-col items-center justify-center">
                      <button
                        type="button"
                        onClick={() => handleBitToggle(idx)}
                        className={`
                          w-9 h-9 sm:w-10 sm:h-10 rounded-lg font-mono font-black border-2 flex items-center justify-center transition-all cursor-pointer select-none text-sm sm:text-base
                          ${bit === '1'
                            ? 'bg-slate-900 text-yellow-400 border-yellow-500/60 shadow-md dark:bg-slate-950 shadow-yellow-500/5'
                            : 'bg-white text-slate-400 border-slate-200 dark:bg-slate-950 dark:border-slate-800'
                          }
                          hover:scale-105 active:scale-95
                        `}
                      >
                        {bit}
                      </button>
                      <span className={`text-[8px] sm:text-[9px] font-semibold font-sans mt-1 px-1 py-0.2 rounded leading-relaxed shrink-0 ${
                        isRowBit 
                          ? 'text-blue-600 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/50' 
                          : 'text-pink-600 dark:text-pink-300 bg-pink-50 dark:bg-pink-950/50'
                      }`}>
                        b{idx === 0 ? '₀' : idx === 1 ? '₁' : idx === 2 ? '₂' : '₃'} ({isRowBit ? 'Row' : 'Col'})
                      </span>
                    </div>
                  );
                })}
              </div>
              <span className="text-[9.5px] text-slate-400 text-center leading-normal">
                Klik tombol biner di atas untuk membolak-balik bit (0 ⇄ 1).
              </span>
            </div>
          </div>

          {/* Logic flow decomposition */}
          <div className="space-y-2 p-3.5 bg-white dark:bg-slate-950/40 rounded-xl border border-slate-100 dark:border-slate-800/85">
            <div className="flex items-center gap-1.5 border-b border-light-slate dark:border-slate-850 pb-1.5 mb-2">
              <Info size={13} className="text-blue-500" />
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">
                Rincian Pemetaan Langkah demi Langkah
              </span>
            </div>

            <div className="space-y-2.5 text-xs">
              
              {/* Step 1: Input Bits group */}
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="text-slate-500 font-sans leading-relaxed">
                  1. Input data 4-bit:
                </span>
                <div className="flex items-center gap-0.5 font-mono text-xs">
                  <span className="w-5 h-5 flex items-center justify-center rounded bg-blue-100/60 dark:bg-blue-900/40 text-blue-600 dark:text-blue-300 font-extrabold">{current4BitInput[0]}</span>
                  <span className="w-5 h-5 flex items-center justify-center rounded bg-pink-100/60 dark:bg-pink-900/40 text-pink-600 dark:text-pink-300 font-extrabold">{current4BitInput[1]}</span>
                  <span className="w-5 h-5 flex items-center justify-center rounded bg-pink-100/60 dark:bg-pink-900/40 text-pink-600 dark:text-pink-300 font-extrabold">{current4BitInput[2]}</span>
                  <span className="w-5 h-5 flex items-center justify-center rounded bg-blue-100/60 dark:bg-blue-900/40 text-blue-600 dark:text-blue-300 font-extrabold">{current4BitInput[3]}</span>
                </div>
              </div>

              {/* Step 2: Row assignment */}
              <div className="flex items-center justify-between gap-2 p-1.5 bg-blue-50/40 dark:bg-blue-950/20 rounded border border-blue-100/40 dark:border-blue-900/30">
                <div className="space-y-0.5">
                  <span className="font-sans text-slate-600 dark:text-slate-300 font-bold block leading-none text-[11px]">2. Tentukan Baris (Row)</span>
                  <p className="text-[9px] text-slate-400">Ambil bit luar (bit ke-1 & ke-4)</p>
                </div>
                <div className="font-mono text-right shrink-0">
                  <span className="text-blue-600 dark:text-blue-300 font-black text-xs">
                     {current4BitInput[0]} + {current4BitInput[3]} ➔ '{current4BitInput[0]}{current4BitInput[3]}' ({selectedRow})
                  </span>
                </div>
              </div>

              {/* Step 3: Column assignment */}
              <div className="flex items-center justify-between gap-2 p-1.5 bg-pink-50/40 dark:bg-pink-950/20 rounded border border-pink-100/40 dark:border-pink-900/30">
                <div className="space-y-0.5">
                  <span className="font-sans text-slate-600 dark:text-slate-300 font-bold block leading-none text-[11px]">3. Tentukan Kolom (Col)</span>
                  <p className="text-[9px] text-slate-400">Ambil bit tengah (bit ke-2 & ke-3)</p>
                </div>
                <div className="font-mono text-right shrink-0">
                  <span className="text-pink-600 dark:text-pink-300 font-black text-xs">
                    '{current4BitInput[1]}{current4BitInput[2]}' ➔ ({selectedCol})
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Output display with transition animations */}
          <div className="p-3 bg-gradient-to-r from-slate-900 to-slate-800 text-white rounded-xl shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-3 select-none">
            <div className="flex items-center gap-2">
              <Sparkles className="text-yellow-400 shrink-0 animate-pulse" size={13} />
              <div className="flex flex-col text-left">
                <span className="text-[9.5px] font-bold text-slate-400 uppercase tracking-widest leading-none">
                  Hasil Akhir Substitusi
                </span>
                <span className="text-[10.5px] text-slate-200 mt-1 leading-normal">
                  Baris {selectedRow} & Kolom {selectedCol}
                </span>
              </div>
            </div>
            
            <div className="flex items-center justify-between sm:justify-end gap-1.5 font-mono text-[11px] sm:text-xs">
              <span className="font-bold bg-white/10 px-2 py-0.5 rounded text-indigo-300 border border-white/5 whitespace-nowrap">
                Des {decimalOutput}
              </span>
              <ArrowRight size={10} className="text-slate-400 shrink-0" />
              
              <AnimatePresence mode="wait">
                <motion.span
                  key={`${activeSBox}-${selectedRow}-${selectedCol}-${binaryOutput}`}
                  initial={{ scale: 0.7, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.7, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 450, damping: 20 }}
                  className="px-2 py-0.5 font-black bg-emerald-500/25 border border-emerald-500/40 rounded text-emerald-300 whitespace-nowrap block"
                >
                  {binaryOutput} (2-bit)
                </motion.span>
              </AnimatePresence>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
