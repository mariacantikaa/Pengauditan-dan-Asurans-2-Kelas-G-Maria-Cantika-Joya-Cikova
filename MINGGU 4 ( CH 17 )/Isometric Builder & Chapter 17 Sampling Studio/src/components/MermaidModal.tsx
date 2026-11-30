import React, { useMemo, useState } from 'react';
import { Check, Copy, X } from 'lucide-react';
import { ArchEdge, ArchNode } from '../types/auditArch';
import { FOURTEEN_STEPS } from '../data/chapter17Data';
import { generateMermaidCode } from '../utils/auditMath';

interface MermaidModalProps {
  open: boolean;
  onClose: () => void;
  nodes: ArchNode[];
  edges: ArchEdge[];
}

export const MermaidModal: React.FC<MermaidModalProps> = ({
  open,
  onClose,
  nodes,
  edges,
}) => {
  const [tab, setTab] = useState<'mermaid' | 'steps' | 'methods'>('mermaid');
  const [copied, setCopied] = useState(false);

  const mermaidCode = useMemo(
    () => generateMermaidCode(nodes, edges),
    [nodes, edges]
  );

  if (!open) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(mermaidCode).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
      <div className="w-[min(920px,95vw)] max-h-[85vh] bg-[#0b1220] border border-slate-700 rounded-xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-800 bg-[#080e1a]">
          <div className="flex items-center gap-2">
            {(
              [
                { id: 'mermaid', label: 'Diagram Mermaid (flowchart LR)' },
                { id: 'steps', label: 'Matriks 14 Langkah Ch.17' },
                { id: 'methods', label: 'Perbandingan 3 Metode Dolar' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  tab === t.id
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                    : 'text-slate-400 hover:text-slate-100 border border-transparent'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-md hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {tab === 'mermaid' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-4">
                <p className="text-xs text-slate-300">
                  Kode Mermaid di bawah ini dihasilkan secara otomatis dari konfigurasi node dan alur 3D Anda saat ini ({nodes.length} modul, {edges.length} koneksi).
                </p>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-cyan-500 text-slate-950 hover:bg-cyan-400 rounded-md whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Tersalin' : 'Salin Kode Mermaid'}</span>
                </button>
              </div>
              <pre className="p-4 rounded-lg bg-[#050911] border border-slate-800 text-xs font-mono text-cyan-200 overflow-x-auto leading-relaxed">
                {mermaidCode}
              </pre>
            </div>
          )}

          {tab === 'steps' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="py-2 pr-3 font-medium">Langkah</th>
                    <th className="py-2 pr-3 font-medium">Fase & Grup</th>
                    <th className="py-2 pr-3 font-medium">Aktivitas Utama (Tests of Details of Balances)</th>
                    <th className="py-2 font-medium">Perbedaan vs Ch.15</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {FOURTEEN_STEPS.map((s) => (
                    <tr key={s.step} className="align-top">
                      <td className="py-2.5 pr-3 font-mono font-semibold text-cyan-300 tabular-nums">
                        {s.step}
                      </td>
                      <td className="py-2.5 pr-3 text-slate-300 whitespace-nowrap">
                        <div>{s.phase}</div>
                        <div className="text-[11px] text-slate-500">{s.groupLabel}</div>
                      </td>
                      <td className="py-2.5 pr-3 text-slate-200">
                        <div className="font-medium">{s.title}</div>
                        <div className="text-slate-400 mt-0.5">{s.activity}</div>
                      </td>
                      <td className="py-2.5 text-slate-400">{s.ch15Diff}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'methods' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="py-2 pr-3 font-medium">Metode Evaluasi</th>
                    <th className="py-2 pr-3 font-medium">Unit Sampling & Seleksi</th>
                    <th className="py-2 pr-3 font-medium">Penentuan Ukuran Sampel</th>
                    <th className="py-2 font-medium">Proyeksi & Evaluasi (L12 & L14)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70 text-slate-300">
                  <tr className="align-top">
                    <td className="py-3 pr-3 font-semibold text-emerald-300 whitespace-nowrap">
                      Nonstatistical Sampling
                    </td>
                    <td className="py-3 pr-3">
                      Unit fisik (nomor pelanggan); stratifikasi nilai dolar (item &gt; TM diaudit 100%).
                    </td>
                    <td className="py-3 pr-3 font-mono text-[11px] text-cyan-200">
                      n = (Recorded Amount × CF) / TM
                    </td>
                    <td className="py-3">
                      Point estimate tertimbang per strata; evaluasi risiko sampling secara subjektif terhadap TM.
                    </td>
                  </tr>
                  <tr className="align-top">
                    <td className="py-3 pr-3 font-semibold text-emerald-300 whitespace-nowrap">
                      Monetary Unit Sampling (MUS)
                    </td>
                    <td className="py-3 pr-3">
                      Setiap $1 individual; seleksi otomatis Probability Proportional to Size (PPS).
                    </td>
                    <td className="py-3 pr-3 font-mono text-[11px] text-cyan-200">
                      n = CF / (TM % dari populasi)
                    </td>
                    <td className="py-3">
                      Tainting % × interval + Basic Precision + Incremental Allowance → Upper Misstatement Bound ≤ TM.
                    </td>
                  </tr>
                  <tr className="align-top">
                    <td className="py-3 pr-3 font-semibold text-emerald-300 whitespace-nowrap">
                      Variables Sampling
                    </td>
                    <td className="py-3 pr-3">
                      Unit fisik (akun); acak sederhana atau berstrata (Difference, Ratio, Mean-per-Unit).
                    </td>
                    <td className="py-3 pr-3 font-mono text-[11px] text-cyan-200">
                      Distribusi normal: SD*, ZA (ARIA), ZR (ARIR)
                    </td>
                    <td className="py-3">
                      Point estimate ± Computed Precision Interval → LCL/UCL dibandingkan terhadap ±TM. Berlaku untuk saldo nol/negatif.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
