import React, { useState, useMemo } from 'react';
import { sdes } from '../sdes';
import { BitDisplay } from './BitDisplay';
import { Zap, AlertCircle, Info, ChevronRight, Sparkles, HelpCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Cell, ResponsiveContainer } from 'recharts';

interface AvalancheVisualizerProps {
  inputData: string;
  sdesKey: string;
  mode: 'encrypt' | 'decrypt';
  originalOutput: string;
}

interface AvalancheData {
  bitIndex: number; // 0-based
  bitLabel: string; // "Bit 1", etc
  originalBit: string;
  flippedBit: string;
  flippedInput: string;
  flippedOutput: string;
  hammingDistance: number;
  changedIndices: number[];
  avalanchePercentage: number;
}

export function AvalancheVisualizer({ inputData, sdesKey, mode, originalOutput }: AvalancheVisualizerProps) {
  const [selectedBitIdx, setSelectedBitIdx] = useState<number>(0);

  // Calculate avalanche effect data for each of the 8 bits of input
  const avalancheDataList = useMemo<AvalancheData[]>(() => {
    if (inputData.length !== 8 || sdesKey.length !== 10 || !originalOutput) {
      return [];
    }

    const data: AvalancheData[] = [];

    for (let i = 0; i < 8; i++) {
      // Flip the ith bit of input data
      const chars = inputData.split('');
      chars[i] = chars[i] === '0' ? '1' : '0';
      const flippedInput = chars.join('');

      // Run SDES with the flipped input
      let flippedOutput = '';
      try {
        const resultFlipped = sdes(flippedInput, sdesKey, mode);
        flippedOutput = resultFlipped.final;
      } catch (err) {
        flippedOutput = '00000000';
      }

      // Calculate Hamming Distance (number of differing bits) and their indices
      let hammingDistance = 0;
      const changedIndices: number[] = [];
      for (let j = 0; j < 8; j++) {
        if (originalOutput[j] !== flippedOutput[j]) {
          hammingDistance++;
          changedIndices.push(j);
        }
      }

      const avalanchePercentage = Math.round((hammingDistance / 8) * 100);

      data.push({
        bitIndex: i,
        bitLabel: `Bit ${i + 1}`,
        originalBit: inputData[i],
        flippedBit: chars[i],
        flippedInput,
        flippedOutput,
        hammingDistance,
        changedIndices,
        avalanchePercentage,
      });
    }

    return data;
  }, [inputData, sdesKey, mode, originalOutput]);

  const selectedData = avalancheDataList[selectedBitIdx];

  // Calculate average avalanche effect
  const averageHammingDistance = useMemo(() => {
    if (avalancheDataList.length === 0) return 0;
    const sum = avalancheDataList.reduce((acc, curr) => acc + curr.hammingDistance, 0);
    return parseFloat((sum / avalancheDataList.length).toFixed(2));
  }, [avalancheDataList]);

  const averagePercentage = Math.round((averageHammingDistance / 8) * 100);

  if (avalancheDataList.length === 0) {
    return null;
  }

  // Descriptions based on avalanche performance
  const getQualityLabel = (avg: number) => {
    if (avg >= 3.5 && avg <= 4.5) {
      return {
        text: 'Sangat Baik (Mendekati 50%)',
        color: 'text-emerald-500 dark:text-emerald-400',
        bgColor: 'bg-emerald-500/10 border-emerald-500/20',
        desc: 'Perubahan sekitar 50% merupakan kondisi ideal dalam kriptografi. Hal ini menunjukkan bahwa perubahan sekecil satu bit mampu memengaruhi setengah dari hasil akhir secara acak, sehingga pola data menjadi sangat sulit ditebak.',
      };
    } else if (avg > 0 && avg < 3) {
      return {
        text: 'Kurang Sensitif (Efek Rendah)',
        color: 'text-amber-500 dark:text-amber-400',
        bgColor: 'bg-amber-500/10 border-amber-500/20',
        desc: 'Hanya sedikit bit hasil yang berubah. Hal ini menunjukkan efek penyusupan informasi atau difusi biner masih cukup rendah untuk kombinasi kunci dan data ini.',
      };
    } else {
      return {
        text: 'Cukup Baik (Efek Sedang)',
        color: 'text-blue-500 dark:text-blue-400',
        bgColor: 'bg-blue-500/10 border-blue-500/20',
        desc: 'Perubahan bit hasil sudah tersebar secara memadai, meskipun efek sensitivitas berantainya belum mencapai keseimbangan teoretis ideal sebesar 50%.',
      };
    }
  };

  const quality = getQualityLabel(averageHammingDistance);

  const chartData = avalancheDataList.map((item) => ({
    name: item.bitLabel,
    'Bit Berubah': item.hammingDistance,
    percentage: item.avalanchePercentage,
    rawIdx: item.bitIndex,
  }));

  return (
    <div className="glass-panel p-4 sm:p-6 border border-slate-200/60 dark:border-slate-800/60 shadow-md rounded-2xl space-y-6">
      
      {/* Header section with description */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800/80">
        <div className="space-y-1">
          <h3 className="text-base font-extrabold text-slate-800 dark:text-white flex items-center gap-2">
            <Zap size={18} className="text-amber-500 fill-amber-500/20" />
            Analisis Efek Avalanche (Avalanche Effect)
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Mari kita uji seberapa sensitif algoritma S-DES saat kita sengaja mengubah satu bit saja pada data awal ({mode === 'encrypt' ? 'Plaintext' : 'Ciphertext'}).
          </p>
        </div>
        
        {/* Summary Card */}
        <div className={`p-3 rounded-xl border flex flex-col items-center sm:items-end ${quality.bgColor} min-w-[140px] text-center sm:text-right`}>
          <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Rata-rata Bit Berubah</span>
          <span className="text-xl font-black text-slate-800 dark:text-white font-mono mt-0.5">
            {averageHammingDistance} <span className="text-xs font-normal text-slate-400">/ 8 bit</span>
          </span>
          <span className={`text-[10px] font-semibold ${quality.color} mt-0.5`}>
            {averagePercentage}% ({quality.text})
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* Left Column: Summary of concept & Recharts Bar Chart */}
        <div className="lg:col-span-7 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Algoritma enkripsi yang tangguh biasanya memiliki <strong>Efek Avalanche (Avalanche Effect)</strong> yang kuat. Secara ideal, jika Anda mengubah <strong>1 bit saja</strong> pada input data, maka setengah dari bit hasil akhirnya (**50% atau sekitar 4 bit**) diharapkan ikut berubah secara acak dan tidak terprediksi.
            </p>
            <div className="flex items-start gap-2 bg-slate-50 dark:bg-slate-900/40 p-3 rounded-xl border border-slate-100 dark:border-slate-800/80">
              <Info size={14} className="text-blue-500 shrink-0 mt-0.5" />
              <p className="text-[10.5px] text-slate-500 dark:text-slate-400 leading-normal">
                {quality.desc} <span className="font-semibold block mt-1 text-slate-600 dark:text-slate-300">💡 Coba klik salah satu batang berwarna di grafik atau nomor tombol di samping kanan untuk membandingkan perubahannya secara instan!</span>
              </p>
            </div>
          </div>

          {/* Comparative Bar Chart */}
          <div className="space-y-2">
            <div className="flex justify-between items-center px-1">
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Grafik Perbandingan Rambatan Perubahan Bit</span>
              <span className="text-[10px] font-medium text-slate-400">Tinggi batang: Banyaknya bit hasil yang ikut berganti (skala 0-8)</span>
            </div>
            
            <div className="w-full h-52 p-2 bg-slate-50/50 dark:bg-slate-900/10 rounded-xl border border-slate-100 dark:border-slate-800/60 select-none">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart 
                  data={chartData} 
                  margin={{ top: 10, right: 10, left: -25, bottom: 0 }}
                  onClick={(state: any) => {
                    if (state) {
                      if (state.activePayload && state.activePayload.length > 0) {
                        const idx = state.activePayload[0].payload.rawIdx;
                        setSelectedBitIdx(idx);
                      } else if (typeof state.activeTooltipIndex === 'number') {
                        setSelectedBitIdx(state.activeTooltipIndex);
                      }
                    }
                  }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} className="stroke-slate-100 dark:stroke-slate-800/30" />
                  <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 8]} ticks={[0, 2, 4, 6, 8]} tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <RechartsTooltip
                    cursor={{ fill: 'rgba(148, 163, 184, 0.05)' }}
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="p-2 bg-slate-900 border border-slate-700 rounded-xl text-white font-sans text-xs shadow-lg space-y-0.5">
                            <p className="font-bold">{data.name}</p>
                            <p className="text-[10px] text-slate-300">Bit yang ikut berubah: <span className="font-mono font-bold text-amber-400">{payload[0].value} bit</span></p>
                            <p className="text-[10px] text-slate-300">Persentase keacakan: <span className="font-mono font-bold text-sky-400">{data.percentage}%</span></p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar 
                    dataKey="Bit Berubah" 
                    radius={[4, 4, 0, 0]} 
                    cursor="pointer"
                    onClick={(data, index) => {
                      if (typeof index === 'number') {
                        setSelectedBitIdx(index);
                      }
                    }}
                  >
                    {chartData.map((entry, index) => {
                      const isSelected = index === selectedBitIdx;
                      let barColor = '#3b82f6'; // default blue
                      if (entry['Bit Berubah'] >= 3.5 && entry['Bit Berubah'] <= 4.5) {
                        barColor = '#10b981'; // optimal green
                      } else if (entry['Bit Berubah'] < 3) {
                        barColor = '#f59e0b'; // warning amber
                      } else {
                        barColor = '#6366f1'; // indigo
                      }
                      return (
                        <Cell 
                          key={`cell-${index}`} 
                          fill={barColor}
                          opacity={isSelected ? 1.0 : 0.55}
                          stroke={isSelected ? '#f8fafc' : 'transparent'}
                          strokeWidth={isSelected ? 1.5 : 0}
                          onClick={() => setSelectedBitIdx(index)}
                          style={{ cursor: 'pointer' }}
                        />
                      );
                    })}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Right Column: Comparative Side-by-Side Playground */}
        <div className="lg:col-span-5 flex flex-col justify-between bg-slate-50/50 dark:bg-slate-900/10 p-5 rounded-2xl border border-slate-150/40 dark:border-slate-800/50 space-y-5">
          
          {/* Quick Click Selectors */}
          <div className="space-y-2">
            <span className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Pilih Bit yang Mau Diubah (Toggle Bit)</span>
            <div className="grid grid-cols-4 gap-1.5">
              {avalancheDataList.map((item, idx) => {
                const isSelected = idx === selectedBitIdx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedBitIdx(idx)}
                    className={`
                      py-1.5 rounded-lg text-xs font-mono font-black border transition-all cursor-pointer text-center
                      ${isSelected 
                        ? 'bg-blue-600 text-white border-blue-700 shadow-sm font-extrabold'
                        : 'bg-white hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                      }
                    `}
                  >
                    Bit {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interactive Comparison Panel */}
          {selectedData && (
            <div className="space-y-4 flex-1 flex flex-col justify-between">
              
              {/* Box 1: Input Comparison */}
              <div className="space-y-2.5 p-3 bg-white dark:bg-slate-950/40 rounded-xl border border-slate-100 dark:border-slate-800/80">
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-1.5 border-b border-slate-100 dark:border-slate-800/60 pb-1.5">
                  <span className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider leading-none">
                    Data Sebelum Diubah ({mode === 'encrypt' ? 'Plaintext' : 'Ciphertext'})
                  </span>
                  <span className="text-[9.5px] font-semibold text-blue-500 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/30 px-1.5 py-0.5 rounded w-fit">
                    Bit ke-{selectedBitIdx + 1} ({selectedData.originalBit} ➔ {selectedData.flippedBit})
                  </span>
                </div>
                
                <div className="space-y-2 font-sans text-xs pt-1">
                  <div className="flex flex-row justify-between items-center gap-1">
                    <span className="text-slate-400 text-[11px]">Kondisi Asli:</span>
                    <BitDisplay bits={inputData} showIndices={false} highlightIndices={[]} />
                  </div>
                  <div className="flex flex-row justify-between items-center gap-1 pt-1.5 border-t border-dashed border-slate-100 dark:border-slate-800/80">
                    <span className="text-slate-500 dark:text-slate-300 font-bold text-[11px]">Sesudah Diubah:</span>
                    <BitDisplay bits={selectedData.flippedInput} showIndices={false} highlightIndices={[selectedBitIdx]} />
                  </div>
                </div>
              </div>

              {/* Indicator Arrow */}
              <div className="flex items-center justify-center gap-2">
                <div className="h-px bg-slate-200 dark:bg-slate-800 flex-1" />
                <div className="flex items-center gap-1 py-1 px-3 rounded-full bg-amber-500/10 text-amber-500 text-[10px] font-extrabold uppercase font-sans border border-amber-500/15">
                  Proses {mode === 'encrypt' ? 'Enkripsi' : 'Dekripsi'} S-DES
                </div>
                <div className="h-px bg-slate-200 dark:bg-slate-800 flex-1" />
              </div>

              {/* Box 2: Output Comparison with change highlight */}
              <div className="space-y-2.5 p-3 bg-white dark:bg-slate-950/40 rounded-xl border border-slate-100 dark:border-slate-800/80">
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-1.5 border-b border-slate-100 dark:border-slate-800/60 pb-1.5">
                  <span className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider leading-none">
                    Hasil Akhir ({mode === 'encrypt' ? 'Ciphertext' : 'Plaintext'})
                  </span>
                  <span className="text-[9.5px] font-bold text-amber-600 dark:text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded w-fit">
                    {selectedData.hammingDistance} Bit Berubah ({selectedData.avalanchePercentage}%)
                  </span>
                </div>

                <div className="space-y-2 font-sans text-xs pt-1">
                  <div className="flex flex-row justify-between items-center gap-1">
                    <span className="text-slate-400 text-[11px]">Kondisi Asli:</span>
                    <BitDisplay bits={originalOutput} showIndices={false} highlightIndices={[]} />
                  </div>
                  <div className="flex flex-row justify-between items-center gap-1 pt-1.5 border-t border-dashed border-slate-100 dark:border-slate-800/80">
                    <span className="text-slate-500 dark:text-slate-300 font-bold text-[11px]">Sesudah Diubah:</span>
                    <BitDisplay bits={selectedData.flippedOutput} showIndices={false} highlightIndices={selectedData.changedIndices} />
                  </div>
                </div>
              </div>

              {/* Strict Avalanche Criterion Score card */}
              <div className="p-3 bg-gradient-to-r from-slate-900 to-slate-800 text-white rounded-xl shadow-inner flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles size={14} className="text-yellow-400" />
                  <span className="text-[10px] font-semibold text-slate-350 leading-tight">
                    Strict Avalanche Criterion (SAC):
                  </span>
                </div>
                <span className="text-xs font-black font-mono bg-white/10 px-2 py-0.5 rounded text-amber-300">
                  {selectedData.hammingDistance === 4 ? 'SANGAT IDEAL (4/8)' : `${selectedData.hammingDistance}/8`}
                </span>
              </div>

            </div>
          )}
        </div>

      </div>
    </div>
  );
}
