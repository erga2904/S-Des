import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Lock, Unlock, RefreshCw, ChevronDown, ChevronUp, CheckCircle2, ShieldCheck, BookOpen, Layers, Cpu, HelpCircle, Sun, Moon, BarChart2, Shuffle, AlertCircle, Key, Table } from 'lucide-react';
import { sdes, Mode, SDESSteps } from './sdes';
import { BitDisplay } from './components/BitDisplay';
import { StepCard } from './components/StepCard';
import { InteractiveDots } from './components/InteractiveDots';
import { SBoxVisualizer } from './components/SBoxVisualizer';
import { AvalancheVisualizer } from './components/AvalancheVisualizer';
import { SBoxExplorer } from './components/SBoxExplorer';
import { CheatSheetModal } from './components/CheatSheetModal';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer } from 'recharts';

const MotionShieldCheck = motion(ShieldCheck);

const countBits = (bits: string, char: '0' | '1'): number => {
  let count = 0;
  for (let i = 0; i < bits.length; i++) {
    if (bits[i] === char) count++;
  }
  return count;
};

interface XorComparisonChartProps {
  ep: string;
  subkey: string;
  xorRes: string;
}

function XorComparisonChart({ ep, subkey, xorRes }: XorComparisonChartProps) {
  const data = Array.from({ length: 8 }, (_, i) => ({
    name: `Bit ${i + 1}`,
    'EP': parseInt(ep[i] || '0', 10),
    'Kunci': parseInt(subkey[i] || '0', 10),
    'Hasil XOR': parseInt(xorRes[i] || '0', 10),
  }));

  return (
    <div className="w-full h-44 mt-3.5 p-2 rounded-xl bg-slate-50/50 dark:bg-slate-900/20 border border-slate-100 dark:border-slate-800/60 select-none">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} className="stroke-slate-100 dark:stroke-slate-800/30" />
          <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 9 }} axisLine={false} tickLine={false} />
          <YAxis domain={[0, 1]} ticks={[0, 1]} tick={{ fill: '#94a3b8', fontSize: 9 }} axisLine={false} tickLine={false} />
          <RechartsTooltip
            contentStyle={{
              backgroundColor: 'rgba(15, 23, 42, 0.95)',
              borderColor: '#334155',
              borderRadius: '8px',
              color: '#f8fafc',
              fontSize: '10px',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
            }}
            cursor={{ fill: 'rgba(148, 163, 184, 0.05)' }}
          />
          <Legend iconType="circle" iconSize={6} wrapperStyle={{ fontSize: '9px', paddingTop: '4px' }} />
          <Bar dataKey="EP" fill="#6366f1" radius={[2, 2, 0, 0]} />
          <Bar dataKey="Kunci" fill="#f59e0b" radius={[2, 2, 0, 0]} />
          <Bar dataKey="Hasil XOR" fill="#10b981" radius={[2, 2, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export default function App() {
  const [mode, setMode] = useState<Mode>('encrypt');
  const [inputData, setInputData] = useState('10100101');
  const [key, setKey] = useState('1010000010');
  const [result, setResult] = useState<SDESSteps | null>(null);
  const [showSteps, setShowSteps] = useState(true);
  const [showTheory, setShowTheory] = useState(false);
  const [isCheatSheetOpen, setIsCheatSheetOpen] = useState(false);
  const [error, setError] = useState('');
  const [isDarkMode, setIsDarkMode] = useState(false);
  
  const [activeR1SBox, setActiveR1SBox] = useState<'S0' | 'S1'>('S0');
  const [activeR2SBox, setActiveR2SBox] = useState<'S0' | 'S1'>('S0');

  const isInputDataEmpty = inputData.length === 0;
  const isInputDataValid = inputData.length === 8;
  const isInputDataIncomplete = !isInputDataEmpty && !isInputDataValid;

  const isKeyEmpty = key.length === 0;
  const isKeyValid = key.length === 10;
  const isKeyIncomplete = !isKeyEmpty && !isKeyValid;

  // Auto Dark Mode
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    setIsDarkMode(mediaQuery.matches);
    
    if (mediaQuery.matches) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }

    const handler = (e: MediaQueryListEvent) => {
      setIsDarkMode(e.matches);
      if (e.matches) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    };
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  const toggleDarkMode = () => {
    const nextDark = !isDarkMode;
    setIsDarkMode(nextDark);
    if (nextDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const handleInputDataChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/[^01]/g, '').slice(0, 8);
    setInputData(val);
  };

  const handleKeyChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/[^01]/g, '').slice(0, 10);
    setKey(val);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (inputData.length !== 8) {
      setError('Input data wajib bernilai 8-bit (biner 0 atau 1).');
      return;
    }
    if (key.length !== 10) {
      setError('Kunci wajib bernilai 10-bit (biner 0 atau 1).');
      return;
    }
    try {
      const res = sdes(inputData, key, mode);
      setResult(res);
      setError('');
    } catch (err) {
      setError('Terjadi kesalahan saat melakukan perhitungan S-DES.');
    }
  };

  const handleReset = () => {
    setInputData('');
    setKey('');
    setResult(null);
    setError('');
  };

  return (
    <div className="min-h-screen py-5 sm:py-8 px-3 sm:px-6 lg:px-8 relative overflow-x-hidden">
      {/* Interactive Dots Background */}
      <InteractiveDots />

      <main className="max-w-5xl mx-auto space-y-5 sm:space-y-8 relative z-10">
        
        {/* Header Section */}
        <header className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white/40 dark:bg-slate-900/40 backdrop-blur-md p-4 sm:p-5 rounded-2xl border border-white/40 dark:border-slate-800/40 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="relative group p-3 bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-xl overflow-visible flex items-center justify-center cursor-help" title="Simulator S-DES Edukatif & Aman">
              <MotionShieldCheck
                id="header_logo_check"
                size={28}
                initial={{ rotate: -180, scale: 0, opacity: 0 }}
                animate={{ rotate: 0, scale: 1, opacity: 1 }}
                transition={{
                  type: "spring",
                  stiffness: 140,
                  damping: 12,
                  delay: 0.15,
                }}
              />
              
              {/* Tooltip Edukatif */}
              <div className="absolute top-full mt-3 left-1/2 -translate-x-1/2 w-48 p-2.5 bg-slate-900/95 dark:bg-slate-950/95 backdrop-blur-md text-white text-[10px] sm:text-xs rounded-xl shadow-xl border border-slate-800/80 opacity-0 pointer-events-none group-hover:opacity-100 transition-all duration-300 transform scale-95 group-hover:scale-100 z-50 text-center font-medium leading-relaxed">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1 w-2 h-2 bg-slate-900/95 dark:bg-slate-950/95 rotate-45 border-t border-l border-slate-800/80"></div>
                <span className="flex items-center justify-center gap-1.5">
                  <ShieldCheck size={14} className="text-blue-400 shrink-0 inline-block" />
                  <span>Simulator S-DES yang aman, interaktif, dan 100% edukatif!</span>
                </span>
              </div>
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight text-slate-800 dark:text-white font-sans flex items-center gap-2">
                S-DES <span className="text-xs bg-blue-100 dark:bg-blue-900/50 text-blue-800 dark:text-blue-300 px-2 py-0.5 rounded-full font-bold">SIMULATOR</span>
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                Belajar Kriptografi S-DES Jadi Lebih Mudah dan Seru
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsCheatSheetOpen(true)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 text-xs font-bold transition-all border border-amber-500/35 dark:border-amber-500/25 cursor-pointer"
            >
              <Table size={14} />
              Cheat Sheet
            </button>
            <button
              onClick={() => setShowTheory(!showTheory)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100/80 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold transition-all border border-slate-200/50 dark:border-slate-700 cursor-pointer"
            >
              <BookOpen size={14} />
              {showTheory ? 'Sembunyikan Panduan' : 'Pelajari Teori Dasar'}
            </button>
            <button
              onClick={toggleDarkMode}
              className="p-2.5 rounded-xl bg-slate-100/80 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-all border border-slate-200/50 dark:border-slate-700"
              title="Ganti Mode Tampilan"
            >
              {isDarkMode ? <Sun size={15} /> : <Moon size={15} />}
            </button>
          </div>
        </header>

        {/* Theory & Explanation collapsible card */}
        {showTheory && (
          <div className="glass-panel p-6 border-l-4 border-l-blue-500 space-y-6 animate-in fade-in slide-in-from-top-4 duration-300">
            <div className="flex items-center gap-2 text-slate-900 dark:text-white">
              <Layers className="text-blue-500" size={20} />
              <h2 className="text-base font-extrabold">Cara Kerja & Aturan Main S-DES</h2>
            </div>
            <div className="text-sm text-slate-600 dark:text-slate-300 space-y-3 leading-relaxed">
              <p>
                <strong>Simplified DES (S-DES)</strong> adalah versi ringkas dari standar enkripsi DES (Data Encryption Standard) yang aslinya cukup rumit. S-DES ini dibuat khusus untuk mempermudah kita memahami bagaimana konsep enkripsi kunci simetris (Feistel Network) bekerja langkah demi langkah tanpa harus pusing dengan hitungan-hitungan yang terlalu rumit.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div className="bg-slate-50 dark:bg-slate-900/80 p-3.5 rounded-xl border border-slate-100 dark:border-slate-800">
                  <h4 className="font-bold text-slate-800 dark:text-slate-200 mb-2 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500" /> Aturan Utama S-DES
                  </h4>
                  <ul className="list-disc pl-4 space-y-1 text-xs">
                    <li>Panjang Plaintext (input): <strong>8-bit</strong></li>
                    <li>Panjang Ciphertext (output): <strong>8-bit</strong></li>
                    <li>Kunci Utama (Key) yang dipakai: <strong>10-bit</strong></li>
                    <li>S-DES menghasilkan <strong>2 Kunci Putaran</strong> (K1 & K2 @8-bit)</li>
                    <li>Proses berjalan dalam <strong>2 Ronde utama</strong></li>
                  </ul>
                </div>

                <div className="bg-slate-50 dark:bg-slate-900/80 p-3.5 rounded-xl border border-slate-100 dark:border-slate-800">
                  <h4 className="font-bold text-slate-800 dark:text-slate-200 mb-2 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500" /> Komponen Utama
                  </h4>
                  <ul className="list-disc pl-4 space-y-1 text-xs">
                    <li><strong>IP (Initial Permutation):</strong> Mengacak posisi bit di awal proses.</li>
                    <li><strong>EP (Expansion Permutation):</strong> Memperlebar info sisi kanan dari 4-bit jadi 8-bit.</li>
                    <li><strong>S-Boxes (S0 & S1):</strong> Memetakan/menukar input 4-bit jadi output 2-bit.</li>
                    <li><strong>P4 Permutation:</strong> Mengacak kembali gabungan hasil S-Box.</li>
                    <li><strong>SW (Swap):</strong> Menukar posisi kiri dan kanan setelah ronde pertama selesai.</li>
                  </ul>
                </div>
              </div>

              <div className="bg-slate-50 dark:bg-slate-900/80 p-4 rounded-xl border border-slate-100 dark:border-slate-800 space-y-3">
                <h4 className="font-bold text-xs text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                  Cara Mengocok Posisi Bit (Aturan Tabel Permutasi):
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs font-mono">
                  <div>
                    <span className="font-sans block text-slate-400">P10 (10-bit)</span>
                    [3, 5, 2, 7, 4, 10, 1, 9, 8, 6]
                  </div>
                  <div>
                    <span className="font-sans block text-slate-400">P8 (8-bit)</span>
                    [6, 3, 7, 4, 8, 5, 10, 9]
                  </div>
                  <div>
                    <span className="font-sans block text-slate-400">IP (8-bit)</span>
                    [2, 6, 3, 1, 4, 8, 5, 7]
                  </div>
                  <div>
                    <span className="font-sans block text-slate-400">IP-1 (Balikan IP)</span>
                    [4, 1, 3, 5, 7, 2, 8, 6]
                  </div>
                  <div>
                    <span className="font-sans block text-slate-400">EP (Ekspansi 4→8)</span>
                    [4, 1, 2, 3, 2, 3, 4, 1]
                  </div>
                  <div>
                    <span className="font-sans block text-slate-400">P4 (4-bit)</span>
                    [2, 4, 3, 1]
                  </div>
                </div>
              </div>

              <div className="bg-slate-50 dark:bg-slate-900/80 p-4 rounded-xl border border-slate-100 dark:border-slate-800 space-y-2">
                <h4 className="font-bold text-xs text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                  Cara Membaca Tabel Substitusi (S-Box):
                </h4>
                <p className="text-xs">
                  Misalnya kamu punya pecahan input 4-bit (Sebut saja: <code>b1, b2, b3, b4</code>):
                  <br />
                  • Ambil bit terluar (<code>b1</code> dan <code>b4</code>) gabungkan untuk menentukan baris (0 s.d. 3).
                  <br />
                  • Ambil bit bagian dalam (<code>b2</code> dan <code>b3</code>) gabungkan untuk menentukan kolom (0 s.d. 3).
                  <br />
                  • Temukan kotak pertemuannya di tabel S-Box, lalu ubah angkanya kembali menjadi biner 2-bit.
                </p>
              </div>
            </div>
          </div>
        )}
          <motion.section layout="position" className="grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-6">
          {/* Form input data */}
          <motion.div layout className="glass-panel p-4 sm:p-5 md:col-span-5 h-fit shadow-md border-slate-200/60 dark:border-slate-800/60">
            <h2 className="text-base font-bold text-slate-800 dark:text-slate-200 mb-4 flex items-center gap-2">
              <Cpu size={16} className="text-blue-500" /> Yuk, Masukkan Data!
            </h2>
            <form onSubmit={handleSubmit} className="space-y-5">
              
              <div className="space-y-2.5">
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Pilih Operasi</label>
                <div className="flex rounded-xl bg-slate-100/50 dark:bg-slate-800/50 p-1 border border-slate-200/60 dark:border-slate-700/60 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => { setMode('encrypt'); setResult(null); }}
                    className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-semibold rounded-lg transition-all ${mode === 'encrypt' ? 'bg-white dark:bg-slate-700 shadow-sm text-slate-900 dark:text-white border border-slate-200/20' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
                  >
                    <Lock size={14} /> Enkripsi
                  </button>
                  <button
                    type="button"
                    onClick={() => { setMode('decrypt'); setResult(null); }}
                    className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-semibold rounded-lg transition-all ${mode === 'decrypt' ? 'bg-white dark:bg-slate-700 shadow-sm text-slate-900 dark:text-white border border-slate-200/20' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
                  >
                    <Unlock size={14} /> Dekripsi
                  </button>
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider hover:cursor-pointer" htmlFor="inputData">
                    {mode === 'encrypt' ? 'Plaintext (8-bit Biner)' : 'Ciphertext (8-bit Biner)'}
                  </label>
                  {isInputDataValid && (
                    <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-500 dark:text-emerald-400 font-sans animate-in fade-in zoom-in-90 duration-200">
                      <CheckCircle2 size={12} /> VALID
                    </span>
                  )}
                  {isInputDataIncomplete && (
                    <span className="flex items-center gap-1 text-[10px] font-bold text-amber-500 dark:text-amber-400 font-sans animate-in fade-in duration-200">
                      <AlertCircle size={12} /> BELUM PENUH
                    </span>
                  )}
                </div>
                <div className="relative">
                  <input
                    id="inputData"
                    type="text"
                    value={inputData}
                    onChange={handleInputDataChange}
                    placeholder="Contoh: 10100101"
                    className={`w-full px-4 py-2.5 rounded-xl transition-all duration-300 font-mono text-center tracking-wider text-lg ${
                      isInputDataValid
                        ? 'bg-emerald-50/5 dark:bg-emerald-950/5 border-2 border-emerald-500/80 shadow-[0_0_15px_rgba(16,185,129,0.2)] dark:shadow-[0_0_20px_rgba(16,185,129,0.12)] focus:ring-2 focus:ring-emerald-500/30 focus:outline-none focus:border-emerald-500'
                        : isInputDataIncomplete
                        ? 'bg-amber-50/5 dark:bg-amber-950/5 border-2 border-amber-500/80 shadow-[0_0_15px_rgba(245,158,11,0.2)] dark:shadow-[0_0_20px_rgba(245,158,11,0.12)] focus:ring-2 focus:ring-amber-500/30 focus:outline-none focus:border-amber-500'
                        : 'bg-white/50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 outline-none'
                    }`}
                  />
                </div>
                <div className="flex justify-between mt-1 text-[10px] font-mono">
                  <span className={`${
                    isInputDataValid
                      ? 'text-emerald-600 dark:text-emerald-400 font-medium'
                      : isInputDataIncomplete
                      ? 'text-amber-600 dark:text-amber-400 font-medium'
                      : 'text-slate-400 dark:text-slate-500'
                  }`}>
                    {isInputDataValid
                      ? 'Sempurna! Format 8-bit terisi penuh.'
                      : isInputDataIncomplete
                      ? `Kurang ${8 - inputData.length} bit lagi!`
                      : 'Gunakan angka 0 atau 1 saja'}
                  </span>
                  <span className={`${
                    isInputDataValid
                      ? 'text-emerald-600 dark:text-emerald-400 font-bold'
                      : isInputDataIncomplete
                      ? 'text-amber-600 dark:text-amber-400 font-bold'
                      : 'text-slate-400'
                  }`}>{inputData.length}/8 bit</span>
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider hover:cursor-pointer" htmlFor="inputKey">
                    Kunci Rahasia (10-bit Biner)
                  </label>
                  {isKeyValid && (
                    <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-500 dark:text-emerald-400 font-sans animate-in fade-in zoom-in-90 duration-200">
                      <CheckCircle2 size={12} /> VALID
                    </span>
                  )}
                  {isKeyIncomplete && (
                    <span className="flex items-center gap-1 text-[10px] font-bold text-amber-500 dark:text-amber-400 font-sans animate-in fade-in duration-200">
                      <AlertCircle size={12} /> BELUM PENUH
                    </span>
                  )}
                </div>
                <div className="relative">
                  <input
                    id="inputKey"
                    type="text"
                    value={key}
                    onChange={handleKeyChange}
                    placeholder="Contoh: 1010000010"
                    className={`w-full px-4 py-2.5 rounded-xl transition-all duration-300 font-mono text-center tracking-wider text-lg ${
                      isKeyValid
                        ? 'bg-emerald-50/5 dark:bg-emerald-950/5 border-2 border-emerald-500/80 shadow-[0_0_15px_rgba(16,185,129,0.2)] dark:shadow-[0_0_20px_rgba(16,185,129,0.12)] focus:ring-2 focus:ring-emerald-500/30 focus:outline-none focus:border-emerald-500'
                        : isKeyIncomplete
                        ? 'bg-amber-50/5 dark:bg-amber-950/5 border-2 border-amber-500/80 shadow-[0_0_15px_rgba(245,158,11,0.2)] dark:shadow-[0_0_20px_rgba(245,158,11,0.12)] focus:ring-2 focus:ring-amber-500/30 focus:outline-none focus:border-amber-500'
                        : 'bg-white/50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 outline-none'
                    }`}
                  />
                </div>
                <div className="flex justify-between mt-1 text-[10px] font-mono">
                  <span className={`${
                    isKeyValid
                      ? 'text-emerald-600 dark:text-emerald-400 font-medium'
                      : isKeyIncomplete
                      ? 'text-amber-600 dark:text-amber-400 font-medium'
                      : 'text-slate-400 dark:text-slate-500'
                  }`}>
                    {isKeyValid
                      ? 'Sempurna! Kunci 10-bit terisi penuh.'
                      : isKeyIncomplete
                      ? `Kurang ${10 - key.length} bit lagi!`
                      : 'Gunakan angka 0 atau 1 saja'}
                  </span>
                  <span className={`${
                    isKeyValid
                      ? 'text-emerald-600 dark:text-emerald-400 font-bold'
                      : isKeyIncomplete
                      ? 'text-amber-600 dark:text-amber-400 font-bold'
                      : 'text-slate-400'
                  }`}>{key.length}/10 bit</span>
                </div>
              </div>

              <div className="space-y-2 bg-slate-50/50 dark:bg-slate-900/30 p-3 rounded-xl border border-slate-100 dark:border-slate-800/80">
                <span className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Butuh Contoh Data Cepat?</span>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('encrypt');
                      setInputData('11010110');
                      setKey('1011100101');
                      setResult(null);
                      setError('');
                    }}
                    className="flex-1 min-w-[90px] px-2 py-1.5 bg-blue-50/80 hover:bg-blue-100 dark:bg-blue-950/30 dark:hover:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg text-[10px] font-bold transition-all border border-blue-200/30 dark:border-blue-900/30 cursor-pointer text-center"
                  >
                    Contoh Enkripsi
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('decrypt');
                      setInputData('01101101');
                      setKey('1001110101');
                      setResult(null);
                      setError('');
                    }}
                    className="flex-1 min-w-[90px] px-2 py-1.5 bg-indigo-50/80 hover:bg-indigo-100 dark:bg-indigo-950/30 dark:hover:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-lg text-[10px] font-bold transition-all border border-indigo-200/30 dark:border-indigo-900/30 cursor-pointer text-center"
                  >
                    Contoh Dekripsi
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const randomInput = Array.from({ length: 8 }, () => Math.round(Math.random()).toString()).join('');
                      const randomKey = Array.from({ length: 10 }, () => Math.round(Math.random()).toString()).join('');
                      setInputData(randomInput);
                      setKey(randomKey);
                      setResult(null);
                      setError('');
                    }}
                    className="px-2 py-1.5 bg-slate-100/80 hover:bg-slate-200/80 dark:bg-slate-800/60 dark:hover:bg-slate-700/60 text-slate-600 dark:text-slate-300 rounded-lg text-[10px] font-bold transition-all border border-slate-200/60 dark:border-slate-700/60 cursor-pointer text-center"
                    title="Acak data biner secara otomatis"
                  >
                    <span className="flex items-center gap-1 justify-center">
                      <Shuffle size={12} className="text-slate-500 dark:text-slate-400" />
                      <span>Acak Bebas</span>
                    </span>
                  </button>
                </div>
              </div>

              {error && (
                <div className="text-red-500 dark:text-red-400 text-xs font-medium bg-red-50 dark:bg-red-500/10 p-3 rounded-xl border border-red-100 dark:border-red-900/30 font-sans">
                  {error}
                </div>
              )}

              <div className="pt-2 flex gap-3">
                <button
                  type="submit"
                  className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white py-2.5 rounded-xl text-xs font-bold shadow-md transition-all flex items-center justify-center gap-2 hover:cursor-pointer"
                >
                  <CheckCircle2 size={15} /> Mulai Hitung
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 border border-slate-200/50 dark:border-slate-700 hover:cursor-pointer"
                  title="Hapus input dan mulai dari awal"
                >
                  <RefreshCw size={15} />
                </button>
              </div>
            </form>
          </motion.div>

          {/* Kolom Hasil Ringkasan */}
          <motion.div layout className="md:col-span-7 flex flex-col h-full justify-start overflow-hidden">
            <AnimatePresence mode="wait">
              {result ? (
                <motion.div
                  key="result"
                  layoutId="morph-output-card"
                  initial={{ opacity: 0, scale: 0.98, y: 5 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.98, y: -5 }}
                  transition={{ type: "spring", stiffness: 280, damping: 24 }}
                  className="glass-panel p-4 sm:p-6 md:p-8 flex flex-col items-center justify-center h-full border border-slate-200 dark:border-slate-800/80 shadow-md"
                >
                  <div className="mb-2 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest text-center">
                    Hasil Perhitungan Akhir ({mode === 'encrypt' ? 'ENKRIPSI' : 'DEKRIPSI'})
                  </div>
                  
                  <div className="my-6">
                    <BitDisplay bits={result.final} splitAt={4} />
                  </div>

                  <div className="grid grid-cols-2 gap-4 w-full max-w-sm mb-6 text-center text-xs border-t border-b border-slate-100 dark:border-slate-800 py-4">
                    <div>
                      <span className="block font-medium text-slate-400 dark:text-slate-500">Input asli:</span>
                      <span className="font-mono text-base font-bold text-slate-700 dark:text-slate-300">{inputData}</span>
                    </div>
                    <div>
                      <span className="block font-medium text-slate-400 dark:text-slate-500">Kunci:</span>
                      <span className="font-mono text-base font-bold text-slate-700 dark:text-slate-300">{key}</span>
                    </div>
                  </div>

                  {/* Visualisasi Distribusi Bit */}
                  <div className="w-full border-b border-slate-100 dark:border-slate-800 pb-5 mb-6">
                    <h4 className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider text-center flex items-center justify-center gap-1.5 mb-1 font-sans">
                      <BarChart2 size={14} className="text-blue-500" /> Distribusi Nilai Bit (Perspektif Difusi)
                    </h4>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 text-center mb-3 max-w-xs mx-auto leading-relaxed">
                      Mengamati perubahan frekuensi bit 0 dan 1 pada setiap tahap ronde untuk mengukur pemerataan data (efek difusi S-DES).
                    </p>
                    
                    <div className="w-full h-44 mt-2 select-none">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={[
                            { name: 'Input', 'Bit 0': countBits(inputData, '0'), 'Bit 1': countBits(inputData, '1') },
                            { name: 'IP', 'Bit 0': countBits(result.ip, '0'), 'Bit 1': countBits(result.ip, '1') },
                            { name: 'Ronde 1', 'Bit 0': countBits(result.swap, '0'), 'Bit 1': countBits(result.swap, '1') },
                            { name: 'Ronde 2', 'Bit 0': countBits(result.r2_newL + result.r2_R, '0'), 'Bit 1': countBits(result.r2_newL + result.r2_R, '1') },
                            { name: 'Output', 'Bit 0': countBits(result.final, '0'), 'Bit 1': countBits(result.final, '1') }
                          ]}
                          margin={{ top: 5, right: 5, left: -25, bottom: 0 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" vertical={false} className="stroke-slate-100 dark:stroke-slate-800/50" />
                          <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={false} tickLine={false} />
                          <YAxis domain={[0, 8]} tick={{ fill: '#94a3b8', fontSize: 10 }} tickCount={5} allowDecimals={false} axisLine={false} tickLine={false} />
                          <RechartsTooltip 
                            contentStyle={{ 
                              backgroundColor: 'rgba(15, 23, 42, 0.95)', 
                              borderColor: '#334155', 
                              borderRadius: '12px',
                              color: '#f8fafc',
                              fontSize: '11px',
                              boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
                            }}
                            cursor={{ fill: 'rgba(148, 163, 184, 0.1)' }}
                          />
                          <Legend iconType="circle" wrapperStyle={{ fontSize: '10px', paddingTop: '8px' }} />
                          <Bar dataKey="Bit 0" fill="#3b82f6" radius={[4, 4, 0, 0]} maxBarSize={30} />
                          <Bar dataKey="Bit 1" fill="#ec4899" radius={[4, 4, 0, 0]} maxBarSize={30} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                  
                  <button
                    onClick={() => setShowSteps(!showSteps)}
                    className="flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-50 hover:bg-blue-100 dark:bg-blue-900/30 dark:hover:bg-blue-900/40 text-blue-700 dark:text-blue-300 text-xs font-bold transition-all border border-blue-200/50 dark:border-blue-900/30 shadow-sm"
                  >
                    {showSteps ? 'Sembunyikan detail langkah' : 'Lihat detail langkah demi langkah'}
                    {showSteps ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  key="empty"
                  layoutId="morph-output-card"
                  initial={{ opacity: 0, scale: 0.98, y: 5 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.98, y: -5 }}
                  transition={{ type: "spring", stiffness: 280, damping: 24 }}
                  className="glass-panel p-4 sm:p-5 md:p-6 flex flex-col items-center justify-center h-full text-slate-400 dark:text-slate-500 border border-slate-200/50 dark:border-slate-800/50 min-h-[250px]"
                >
                  <div className="p-4 bg-slate-100/50 dark:bg-slate-800/50 rounded-2xl mb-4 text-blue-500/70">
                    <HelpCircle size={32} />
                  </div>
                  <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">Simulator Siap Membantu</h3>
                  <p className="text-center text-xs leading-relaxed max-w-sm">
                    Silakan isi data biner dan kunci rahasia di sebelah kiri terlebih dahulu, lalu klik tombol <strong>Mulai Hitung</strong>!
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.section>

        {/* Section Analisis Efek Avalanche */}
        {result && (
          <motion.section
            layout
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 220, damping: 22 }}
            className="w-full"
          >
            <AvalancheVisualizer
              inputData={inputData}
              sdesKey={key}
              mode={mode}
              originalOutput={result.final}
            />
          </motion.section>
        )}

        {/* Section Eksplorer S-Box Interaktif */}
        {result && (
          <motion.section
            layout
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 220, damping: 22 }}
            className="w-full"
          >
            <SBoxExplorer />
          </motion.section>
        )}

        {/* Steps Section */}
        {result && showSteps && (
          <section className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 mt-8">
            <h2 className="text-xl font-black text-slate-800 dark:text-slate-100 text-center mb-8 flex items-center justify-center before:flex-1 before:h-px before:bg-slate-200 dark:before:bg-slate-800 before:mr-4 after:flex-1 after:h-px after:bg-slate-200 dark:after:bg-slate-800 after:ml-4">
              DETAIL LANGKAH PENYELESAIAN
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative">
                     {/* Step 1: Key Generation */}
              <StepCard title="Langkah 1: Membuat Kunci Ronde (Key Generation)">
                <div className="space-y-4">
                  <div>
                    <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-2 font-sans">A. Kunci Rahasia Awal</h4>
                    <BitDisplay bits={key} label="Kunci 10-bit Pilihanmu" showIndices />
                  </div>
                  
                  <div className="pt-2 border-t border-slate-100/60 dark:border-slate-800/60">
                    <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-2 font-sans">B. Pengacakan P10</h4>
                    <p className="text-xs text-slate-500 mb-2">Kita urutkan kembali 10 bit kunci tadi menggunakan pola acak dari Tabel P10: [3, 5, 2, 7, 4, 10, 1, 9, 8, 6]</p>
                    <BitDisplay bits={result.keyGen.p10} label="Hasil Acak P10" splitAt={5} showIndices />
                  </div>

                  <div className="pt-2 border-t border-slate-100/60 dark:border-slate-800/60">
                    <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-2 font-sans">C. Geser Kiri Tahap 1 (LS-1)</h4>
                    <p className="text-xs text-slate-500 mb-2">Bagi kunci di atas jadi 2 bagian (kiri dan kanan @5-bit), lalu geser masing-masing blok sebanyak 1 bit ke kiri.</p>
                    <div className="flex gap-4 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800">
                      <BitDisplay bits={result.keyGen.ls1_left} label="Bagian Kiri" />
                      <BitDisplay bits={result.keyGen.ls1_right} label="Bagian Kanan" />
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100/60 dark:border-slate-800/60">
                    <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-2 font-sans">D. Membuat Kunci Ronde 1 (Sub-Key K1)</h4>
                    <p className="text-xs text-slate-500 mb-2">Gabung kembali hasil gesekan LS-1 di atas, lalu saring menjadi 8-bit menggunakan Tabel P8: [6, 3, 7, 4, 8, 5, 10, 9].</p>
                    <div className="p-3 bg-blue-50/50 dark:bg-blue-900/10 rounded-xl ring-1 ring-blue-100 dark:ring-blue-900/40">
                      <BitDisplay bits={result.keyGen.k1} label="Kunci K1 (8-bit)" showIndices highlightIndices={[0,1,2,3,4,5,6,7]} />
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100/60 dark:border-slate-800/60">
                    <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-2 font-sans">E. Geser Kiri Tahap 2 (LS-2)</h4>
                    <p className="text-xs text-slate-500 mb-2">Ambil hasil geser pertama tadi (LS-1), kemudian geser masing-masing bagian ke kiri sebanyak 2 bit.</p>
                    <div className="flex gap-4 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800">
                      <BitDisplay bits={result.keyGen.ls2_left} label="Bagian Kiri" />
                      <BitDisplay bits={result.keyGen.ls2_right} label="Bagian Kanan" />
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100/60 dark:border-slate-800/60">
                    <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-2 font-sans">F. Membuat Kunci Ronde 2 (Sub-Key K2)</h4>
                    <p className="text-xs text-slate-500 mb-2">Gabung kembali hasil gesekan LS-2 di atas, lalu saring menjadi 8-bit menggunakan Tabel P8: [6, 3, 7, 4, 8, 5, 10, 9].</p>
                    <div className="p-3 bg-blue-50/50 dark:bg-blue-900/10 rounded-xl ring-1 ring-blue-100 dark:ring-blue-900/40">
                      <BitDisplay bits={result.keyGen.k2} label="Kunci K2 (8-bit)" showIndices highlightIndices={[0,1,2,3,4,5,6,7]} />
                    </div>
                  </div>
                </div>
              </StepCard>

              {/* Step 2: Initial Permutation */}
              <StepCard title="Langkah 2: Pengacakan Awal (Initial Permutation - IP)">
                <div className="space-y-4">
                  <div>
                    <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-2 font-sans">Input Data</h4>
                    <BitDisplay bits={inputData} label={`Data awal ${mode === 'encrypt' ? '(Plaintext)' : '(Ciphertext)'}`} showIndices />
                  </div>
                  
                  <div className="pt-2 border-t border-slate-100/60 dark:border-slate-800/60">
                    <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-2 font-sans">Hasil Acakan IP</h4>
                    <p className="text-xs text-slate-500 mb-2">Kita kocok posisi susunan bit-bit di atas mengikuti aturan Tabel IP: [2, 6, 3, 1, 4, 8, 5, 7]</p>
                    <BitDisplay bits={result.ip} label="Hasil IP (8-bit)" splitAt={4} showIndices />
                  </div>
                </div>
              </StepCard>

              {/* Step 3: Round 1 */}
              <StepCard title="Langkah 3: Ronde Pertama (Fungsi fK - Ronde 1)">
                <div className="space-y-4">
                  <div className="flex gap-4">
                    <BitDisplay bits={result.r1_L} label="Blok Kiri Awal (L)" />
                    <BitDisplay bits={result.r1_R} label="Blok Kanan Awal (R)" />
                  </div>

                  <div className="pt-2 border-t border-slate-100/60 dark:border-slate-800/60">
                    <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-2">Ekspansi EP (Memperlebar Bit)</h4>
                    <p className="text-xs text-slate-500 mb-2">Kita perlebar blok kanan (R) dari 4-bit jadi 8-bit memakai aturan Tabel EP: [4, 1, 2, 3, 2, 3, 4, 1]</p>
                    <BitDisplay bits={result.r1_EP} label="Hasil EP (8-bit)" showIndices />
                  </div>

                  <div className="pt-2 border-t border-slate-100/60 dark:border-slate-800/60">
                    <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-2">Operasi XOR dengan Kunci Ronde</h4>
                    <p className="text-xs text-slate-500 mb-2">
                      Kita XOR-kan (bandingkan bit) hasil EP tadi dengan kunci putaran pertama <strong>{mode === 'encrypt' ? 'K1' : 'K2'}</strong>.
                    </p>
                    <div className="space-y-2 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800 font-mono">
                      <div className="flex justify-between text-xs"><span>Hasil EP:</span><span>{result.r1_EP}</span></div>
                      <div className="flex justify-between text-xs border-b border-slate-200 dark:border-slate-700 pb-1"><span>Kunci {mode === 'encrypt' ? 'Sub-Key K1' : 'Sub-Key K2'}:</span><span>{mode === 'encrypt' ? result.keyGen.k1 : result.keyGen.k2}</span></div>
                      <div className="flex justify-between text-xs pt-1 font-bold text-blue-600 dark:text-blue-400"><span>Hasil Ter-XOR:</span><span>{result.r1_XOR}</span></div>
                    </div>
                    <XorComparisonChart 
                      ep={result.r1_EP} 
                      subkey={mode === 'encrypt' ? result.keyGen.k1 : result.keyGen.k2} 
                      xorRes={result.r1_XOR} 
                    />
                  </div>

                  <div className="pt-2 border-t border-slate-100/60 dark:border-slate-800/60">
                    <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-1">Penyaringan S-Box (Substitusi)</h4>
                    <p className="text-xs text-slate-500 mb-3 leading-relaxed">
                      Kita bagi hasil XOR di atas menjadi dua bagian. Sisi kiri diolah memakai tabel S S-Box S0, sedangkan sisi kanan diolah memakai tabel S-Box S1. 
                      <span className="block mt-1 text-[10px] text-blue-500/90 dark:text-blue-400 font-medium italic">*Arahkan kursor ke atas salah satu kartu S-Box untuk melihat visualisasi matriks lookup di bawah secara langsung!*</span>
                    </p>
                    <div className="grid grid-cols-2 gap-3 mb-3">
                      <div 
                        onMouseEnter={() => setActiveR1SBox('S0')}
                        onClick={() => setActiveR1SBox('S0')}
                        className={`p-3 rounded-xl border transition-all duration-300 cursor-pointer ${
                          activeR1SBox === 'S0' 
                            ? 'bg-blue-50/50 dark:bg-blue-950/20 border-blue-400 shadow-[0_0_12px_rgba(96,165,250,0.15)] ring-1 ring-blue-500/20' 
                            : 'bg-slate-50 dark:bg-slate-800/50 border-slate-100 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                        }`}
                      >
                        <span className="block text-[11px] font-bold text-slate-400">S0 (Blok Kiri):</span>
                        <div className="font-mono text-sm font-semibold">{result.r1_XOR.substring(0, 4)} → <span className="text-blue-600 dark:text-blue-400">{result.r1_S0}</span></div>
                      </div>
                      <div 
                        onMouseEnter={() => setActiveR1SBox('S1')}
                        onClick={() => setActiveR1SBox('S1')}
                        className={`p-3 rounded-xl border transition-all duration-300 cursor-pointer ${
                          activeR1SBox === 'S1' 
                            ? 'bg-pink-50/50 dark:bg-pink-950/20 border-pink-400 shadow-[0_0_12px_rgba(244,114,182,0.15)] ring-1 ring-pink-500/20' 
                            : 'bg-slate-50 dark:bg-slate-800/50 border-slate-100 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                        }`}
                      >
                        <span className="block text-[11px] font-bold text-slate-400">S1 (Blok Kanan):</span>
                        <div className="font-mono text-sm font-semibold">{result.r1_XOR.substring(4, 8)} → <span className="text-blue-600 dark:text-blue-400">{result.r1_S1}</span></div>
                      </div>
                    </div>

                    <SBoxVisualizer
                      sboxName={activeR1SBox}
                      inputValue={activeR1SBox === 'S0' ? result.r1_XOR.substring(0, 4) : result.r1_XOR.substring(4, 8)}
                      title={`Ronde 1 - ${activeR1SBox === 'S0' ? 'Blok Kiri (S0)' : 'Blok Kanan (S1)'}`}
                    />
                  </div>

                  <div className="pt-2 border-t border-slate-100/60 dark:border-slate-800/60">
                    <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-2">Pengacakan P4</h4>
                    <p className="text-xs text-slate-500 mb-2">Gabungkan hasil dari kedua S-Box tadi ({result.r1_S0 + result.r1_S1}), lalu kocok urutannya memakai aturan Tabel P4: [2, 4, 3, 1]</p>
                    <BitDisplay bits={result.r1_P4} label="Hasil P4 (4-bit)" showIndices />
                  </div>

                  <div className="pt-2 border-t border-slate-100/60 dark:border-slate-800/60">
                    <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-2">Menghasilkan Blok Kiri Baru</h4>
                    <p className="text-xs text-slate-500 mb-2">XOR-kan hasil P4 tadi dengan blok kiri awal (L) untuk mendapatkan sisi kiri baru.</p>
                    <div className="p-3 bg-emerald-50/50 dark:bg-emerald-950/20 rounded-xl ring-1 ring-emerald-100 dark:ring-emerald-900/40">
                      <BitDisplay bits={result.r1_newL} label="Kiri Baru Ronde Ini" />
                    </div>
                  </div>
                </div>
              </StepCard>

              {/* Step 4: Swap & Round 2 */}
              <StepCard title="Langkah 4: Tukar Sisi (SW) & Masuk Ronde Kedua">
                <div className="space-y-4">
                  <div>
                    <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-2">A. Pertukaran Posisi (Swap - SW)</h4>
                    <p className="text-xs text-slate-500 mb-2">Sebelum masuk ronde ke-2, kita tukar posisi blok kiri yang baru kita dapatkan tadi dengan blok kanan awal (R1) agar bisa diproses selanjutnya.</p>
                    <BitDisplay bits={result.swap} label="Hasil Gabungan setelah SW" splitAt={4} />
                  </div>

                  <div className="pt-2 border-t border-slate-100/60 dark:border-slate-800/60">
                    <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-2">B. Memisahkan Sisi Baru</h4>
                    <div className="flex gap-4">
                      <BitDisplay bits={result.r2_L} label="Blok Kiri Baru (L2)" />
                      <BitDisplay bits={result.r2_R} label="Blok Kanan Baru (R2)" />
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100/60 dark:border-slate-800/60">
                    <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-2">C. Ekspansi EP Sisi Kanan</h4>
                    <p className="text-xs text-slate-500 mb-2">Kita perlebar lagi blok kanan baru (R2) dari 4-bit jadi 8-bit memakai aturan EP sebelumnya.</p>
                    <BitDisplay bits={result.r2_EP} label="Hasil EP (8-bit)" />
                  </div>

                  <div className="pt-2 border-t border-slate-100/60 dark:border-slate-800/60">
                    <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-2">D. XOR dengan Kunci Ronde 2</h4>
                    <p className="text-xs text-slate-500 mb-2">
                      Hubungkan hasil EP tadi dengan kunci ronde ke-2 <strong>{mode === 'encrypt' ? 'K2' : 'K1'}</strong> memakai operasi XOR.
                    </p>
                    <div className="space-y-2 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800 font-mono">
                      <div className="flex justify-between text-xs"><span>Hasil EP:</span><span>{result.r2_EP}</span></div>
                      <div className="flex justify-between text-xs border-b border-slate-200 dark:border-slate-700 pb-1"><span>Kunci {mode === 'encrypt' ? 'Sub-Key K2' : 'Sub-Key K1'}:</span><span>{mode === 'encrypt' ? result.keyGen.k2 : result.keyGen.k1}</span></div>
                      <div className="flex justify-between text-xs pt-1 font-bold text-blue-600 dark:text-blue-400"><span>Hasil XOR Ronde 2:</span><span>{result.r2_XOR}</span></div>
                    </div>
                    <XorComparisonChart 
                      ep={result.r2_EP} 
                      subkey={mode === 'encrypt' ? result.keyGen.k2 : result.keyGen.k1} 
                      xorRes={result.r2_XOR} 
                    />
                  </div>

                  <div className="pt-2 border-t border-slate-100/60 dark:border-slate-800/60">
                    <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-1">E. S-Box Substitusi (Ronde 2)</h4>
                    <p className="text-xs text-slate-500 mb-3 leading-relaxed">
                      Bagi hasil XOR di atas kembali menjadi blok kiri (masuk S0) dan kanan (masuk S1).
                      <span className="block mt-1 text-[10px] text-blue-500/90 dark:text-blue-400 font-medium italic">*Arahkan kursor ke atas salah satu kartu S-Box untuk melihat visualisasi matriks lookup di bawah secara langsung!*</span>
                    </p>
                    <div className="grid grid-cols-2 gap-3 mb-3">
                      <div 
                        onMouseEnter={() => setActiveR2SBox('S0')}
                        onClick={() => setActiveR2SBox('S0')}
                        className={`p-3 rounded-xl border transition-all duration-300 cursor-pointer ${
                          activeR2SBox === 'S0' 
                            ? 'bg-blue-50/50 dark:bg-blue-950/20 border-blue-400 shadow-[0_0_12px_rgba(96,165,250,0.15)] ring-1 ring-blue-500/20' 
                            : 'bg-slate-50 dark:bg-slate-800/50 border-slate-100 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                        }`}
                      >
                        <span className="block text-[11px] font-bold text-slate-400">S0 (Blok Kiri):</span>
                        <div className="font-mono text-sm font-semibold">{result.r2_XOR.substring(0, 4)} → <span className="text-blue-600 dark:text-blue-400">{result.r2_S0}</span></div>
                      </div>
                      <div 
                        onMouseEnter={() => setActiveR2SBox('S1')}
                        onClick={() => setActiveR2SBox('S1')}
                        className={`p-3 rounded-xl border transition-all duration-300 cursor-pointer ${
                          activeR2SBox === 'S1' 
                            ? 'bg-pink-50/50 dark:bg-pink-950/20 border-pink-400 shadow-[0_0_12px_rgba(244,114,182,0.15)] ring-1 ring-pink-500/20' 
                            : 'bg-slate-50 dark:bg-slate-800/50 border-slate-100 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                        }`}
                      >
                        <span className="block text-[11px] font-bold text-slate-400">S1 (Blok Kanan):</span>
                        <div className="font-mono text-sm font-semibold">{result.r2_XOR.substring(4, 8)} → <span className="text-blue-600 dark:text-blue-400">{result.r2_S1}</span></div>
                      </div>
                    </div>

                    <SBoxVisualizer
                      sboxName={activeR2SBox}
                      inputValue={activeR2SBox === 'S0' ? result.r2_XOR.substring(0, 4) : result.r2_XOR.substring(4, 8)}
                      title={`Ronde 2 - ${activeR2SBox === 'S0' ? 'Blok Kiri (S0)' : 'Blok Kanan (S1)'}`}
                    />
                  </div>

                  <div className="pt-2 border-t border-slate-100/60 dark:border-slate-800/60">
                    <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-2">F. Pengacakan P4 Ronde 2</h4>
                    <BitDisplay bits={result.r2_P4} label="Hasil P4 (4-bit)" />
                  </div>

                  <div className="pt-2 border-t border-slate-100/60 dark:border-slate-800/60">
                    <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-2">G. Menghasilkan Blok Kiri Akhir</h4>
                    <p className="text-xs text-slate-500 mb-2">Kita XOR-kan hasil P4 tadi dengan blok kiri (L2) ronde ini.</p>
                    <div className="p-3 bg-emerald-50/50 dark:bg-emerald-950/20 rounded-xl ring-1 ring-emerald-100 dark:ring-emerald-900/40">
                      <BitDisplay bits={result.r2_newL} label="Kiri Akhir (4-bit)" />
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100/60 dark:border-slate-800/60 bg-blue-50/20 dark:bg-blue-950/10 p-3 rounded-xl border border-blue-100/50 dark:border-blue-900/40">
                    <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-2">H. Gabungan Output Akhir Ronde 2</h4>
                    <p className="text-xs text-slate-500 mb-1">Kita satukan kembali (Kiri Akhir + Kanan Awal Ronde 2):</p>
                    <BitDisplay bits={result.r2_newL + result.r2_R} splitAt={4} />
                    <span className="block text-[10px] text-slate-400 mt-1 italic">*Catatan: Sesuai spesifikasi S-DES, di akhir ronde kedua posisi blok kiri dan kanan tidak ditukar lagi.</span>
                  </div>
                </div>
              </StepCard>

              {/* Step 5: Final Permutation */}
              <div className="md:col-span-2">
                <StepCard title="Langkah 5: Mengembalikan Posisi Akhir (Inverse IP - IP-1)">
                  <div className="space-y-4">
                    <p className="text-xs text-slate-500">
                      Langkah terakhir, kita kembalikan acakan di awal tadi dengan melakukan kebalikan dari permutasi pertama (IP-1) memakai aturan urutan indeks: [4, 1, 3, 5, 7, 2, 8, 6].
                    </p>
                    
                    <div className="flex flex-col items-center justify-center p-6 bg-slate-50/50 dark:bg-slate-900/50 rounded-2xl border border-slate-200/50 dark:border-slate-800">
                      <div className="mb-4">
                        <BitDisplay bits={result.r2_newL + result.r2_R} label="Input IP-1 (Hasil Ronde 2)" showIndices />
                      </div>
                      <div className="h-4 w-px bg-slate-300 dark:bg-slate-700 my-1"></div>
                      <div className="mt-2 text-center">
                        <BitDisplay bits={result.ipInv} label="Hasil Akhir Simulasi S-DES (8-bit)" showIndices highlightIndices={[0,1,2,3,4,5,6,7]} />
                      </div>
                    </div>
                  </div>
                </StepCard>
              </div>

            </div>
          </section>
        )}
      </main>

      <AnimatePresence>
        {isCheatSheetOpen && (
          <CheatSheetModal
            isOpen={isCheatSheetOpen}
            onClose={() => setIsCheatSheetOpen(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
