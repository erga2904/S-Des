import React from 'react';
import { motion } from 'motion/react';
import { X, Table, HelpCircle, Columns, Sparkles, Hash } from 'lucide-react';

interface CheatSheetModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CheatSheetModal({ isOpen, onClose }: CheatSheetModalProps) {
  if (!isOpen) return null;

  const tables = [
    {
      name: 'P10 (Permutasi 10-Bit)',
      desc: 'Digunakan pada proses pembuatan kunci (Key Generation) untuk mengacak kembali 10-bit kunci utama.',
      indices: [3, 5, 2, 7, 4, 10, 1, 9, 8, 6],
      size: 10,
    },
    {
      name: 'P8 (Permutasi 8-Bit)',
      desc: 'Saringan seleksi akhir dalam pembuatan kunci putaran (K1 & K2) untuk memangkas 10-bit menjadi 8-bit.',
      indices: [6, 3, 7, 4, 8, 5, 10, 9],
      size: 8,
    },
    {
      name: 'IP (Permutation Awal / Initial Permutation)',
      desc: 'Langkah pertama sebelum ronde dimulai untuk mengacak susunan 8-bit data asli (Plaintext).',
      indices: [2, 6, 3, 1, 4, 8, 5, 7],
      size: 8,
    },
    {
      name: 'EP (Ekspansi Permutasi / Expansion Permutation)',
      desc: 'Memperluas input 4-bit belahan kanan (R) menjadi 8-bit agar ukurannya sama dengan kunci ronde saat di-XOR.',
      indices: [4, 1, 2, 3, 2, 3, 4, 1],
      size: 8,
    },
    {
      name: 'P4 (Permutasi 4-Bit)',
      desc: 'Mengacak urutan gabungan output 2-bit dari S-Box S0 dan S1 sebelum digabung kembali dengan bagian kiri.',
      indices: [2, 4, 3, 1],
      size: 4,
    },
    {
      name: 'IP⁻¹ (Invers Permutasi Awal)',
      desc: 'Langkah pamungkas setelah semua ronde selesai untuk menyusun kembali bit ke tempat asalnya menjadi Ciphertext/Plaintext.',
      indices: [4, 1, 3, 5, 7, 2, 8, 6],
      size: 8,
    },
  ];

  const s0Matrix = [
    [1, 0, 3, 2],
    [3, 2, 1, 0],
    [0, 2, 1, 3],
    [3, 1, 3, 2],
  ];

  const s1Matrix = [
    [0, 1, 2, 3],
    [2, 0, 1, 3],
    [3, 0, 1, 0],
    [2, 1, 0, 3],
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs cursor-pointer"
      />

      {/* Modal Box */}
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 15 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 15 }}
        transition={{ type: 'spring', stiffness: 320, damping: 28 }}
        className="relative w-full max-w-4xl max-h-[85vh] bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden z-10"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-100 dark:border-slate-800/85">
          <div className="flex items-center gap-2">
            <span className="p-2 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg">
              <Table size={18} />
            </span>
            <div>
              <h3 className="text-base font-extrabold text-slate-800 dark:text-white leading-none">
                Referensi Tabel Permutasi (Cheat Sheet)
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Kumpulan acuan resmi tabel permutasi dan substitusi yang digunakan dalam algoritma S-DES
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            type="button"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-all cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Scrollable Content Container */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {/* Section: Permutasi Linear */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
              <Columns size={12} />
              Tabel Permutasi Posisi Bit
            </h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {tables.map((tbl, idx) => (
                <div
                  key={idx}
                  className="p-4 bg-slate-50/70 dark:bg-slate-900/50 rounded-xl border border-slate-150/65 dark:border-slate-800/40 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                      {tbl.name}
                    </span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-200/55 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                      Output: {tbl.size}-bit
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-normal">
                    {tbl.desc}
                  </p>
                  
                  {/* Array Display */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {tbl.indices.map((num, i) => (
                      <div
                        key={i}
                        className="flex flex-col items-center bg-white dark:bg-slate-950 border border-slate-200/60 dark:border-slate-800/80 rounded-lg overflow-hidden min-w-[34px] shadow-2xs"
                      >
                        <span className="text-[9px] font-bold font-mono text-slate-400 border-b border-slate-100 dark:border-slate-800/60 w-full text-center py-0.5 bg-slate-50/20 dark:bg-slate-900/30">
                          {i + 1}
                        </span>
                        <span className="text-xs font-black font-mono text-blue-600 dark:text-blue-400 py-1">
                          {num}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section: Substitusi S-Box */}
          <div className="space-y-4 pt-2">
            <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
              <Sparkles size={12} />
              Tabel Substitusi S-Box (S0 & S1)
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* S-Box S0 Card */}
              <div className="p-4 bg-slate-50/70 dark:bg-slate-900/50 rounded-xl border border-slate-150/65 dark:border-slate-800/40 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                    S-Box S0 (Matriks Substitusi Pertama)
                  </span>
                  <span className="text-[10px] font-sans px-1.5 py-0.5 rounded bg-blue-100/50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 font-bold">
                    S0
                  </span>
                </div>

                {/* S0 grid table layout */}
                <div className="bg-white dark:bg-slate-950 p-3 rounded-lg border border-slate-150/60 dark:border-slate-850">
                  <table className="w-full text-xs font-mono">
                    <thead>
                      <tr className="border-b border-slate-150 dark:border-slate-800">
                        <th className="p-1 px-1.5 text-slate-400 font-sans text-[10px] text-left">Row / Col</th>
                        <th className="p-1 text-slate-500 font-bold">00</th>
                        <th className="p-1 text-slate-500 font-bold">01</th>
                        <th className="p-1 text-slate-500 font-bold">10</th>
                        <th className="p-1 text-slate-500 font-bold">11</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/30">
                      {s0Matrix.map((row, rIdx) => {
                        const binRow = rIdx.toString(2).padStart(2, '0');
                        return (
                          <tr key={rIdx}>
                            <td className="p-1.5 px-2 text-slate-400 text-left font-bold">{binRow}</td>
                            {row.map((cell, cIdx) => (
                              <td key={cIdx} className="p-1.5 text-center font-bold text-slate-700 dark:text-slate-200">
                                {cell} <span className="text-[10px] text-slate-400 font-normal">({cell.toString(2).padStart(2, '0')})</span>
                              </td>
                            ))}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* S-Box S1 Card */}
              <div className="p-4 bg-slate-50/70 dark:bg-slate-900/50 rounded-xl border border-slate-150/65 dark:border-slate-800/40 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                    S-Box S1 (Matriks Substitusi Kedua)
                  </span>
                  <span className="text-[10px] font-sans px-1.5 py-0.5 rounded bg-pink-100/50 dark:bg-pink-900/20 text-pink-600 dark:text-pink-400 font-bold">
                    S1
                  </span>
                </div>

                {/* S1 grid table layout */}
                <div className="bg-white dark:bg-slate-950 p-3 rounded-lg border border-slate-150/60 dark:border-slate-850">
                  <table className="w-full text-xs font-mono">
                    <thead>
                      <tr className="border-b border-slate-150 dark:border-slate-800">
                        <th className="p-1 px-1.5 text-slate-400 font-sans text-[10px] text-left">Row / Col</th>
                        <th className="p-1 text-slate-500 font-bold">00</th>
                        <th className="p-1 text-slate-500 font-bold">01</th>
                        <th className="p-1 text-slate-500 font-bold">10</th>
                        <th className="p-1 text-slate-500 font-bold">11</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/30">
                      {s1Matrix.map((row, rIdx) => {
                        const binRow = rIdx.toString(2).padStart(2, '0');
                        return (
                          <tr key={rIdx}>
                            <td className="p-1.5 px-2 text-slate-400 text-left font-bold">{binRow}</td>
                            {row.map((cell, cIdx) => (
                              <td key={cIdx} className="p-1.5 text-center font-bold text-slate-700 dark:text-slate-200">
                                {cell} <span className="text-[10px] text-slate-400 font-normal">({cell.toString(2).padStart(2, '0')})</span>
                              </td>
                            ))}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Guide Tips */}
          <div className="p-4 bg-blue-50/50 dark:bg-blue-900/10 rounded-xl border border-blue-100 dark:border-blue-900/30 space-y-1.5">
            <span className="text-xs font-bold text-blue-700 dark:text-blue-300 flex items-center gap-1.5 leading-none">
              <HelpCircle size={14} />
              Tips Cara Membaca Permutasi (P):
            </span>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
              Angka di setiap kolom permutasi menyatakan <strong>indeks posisi bit dari input aslinya (dimulai dari indeks 1 di paling kiri)</strong> yang akan dipindahkan ke baris output baru itu. <br />
              Contoh: Pada tabel <strong>P4: [2, 4, 3, 1]</strong>, output bit pertama diisi oleh bit ke-2 input asli, bit kedua diisi bit ke-4 input asli, bit ketiga diisi bit ke-3 input asli, dan bit keempat diisi bit ke-1 input asli.
            </p>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-50 dark:bg-slate-900/80 border-t border-slate-100 dark:border-slate-800/70 text-right flex justify-end gap-2">
          <button
            onClick={onClose}
            type="button"
            className="px-4 py-2 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold transition-all cursor-pointer"
          >
            Tutup Referensi
          </button>
        </div>

      </motion.div>
    </div>
  );
}
