import React from 'react';
import { ArrowRight, Compass, ClipboardCheck } from 'lucide-react';
import { AppMode } from '../types/audit';

interface TitleOverlayProps {
  onStart: (mode: AppMode) => void;
}

export const TitleOverlay: React.FC<TitleOverlayProps> = ({ onStart }) => {
  return (
    <div className="fixed inset-0 z-20 flex flex-col justify-between p-6 md:p-10 pointer-events-none">
      {/* Top-Left Bespoke Isometric SVG Brand Lockup over calm negative space */}
      <div className="max-w-xl bg-white/92 border border-slate-200 rounded-xl p-6 md:p-7 shadow-lg pointer-events-auto">
        <div className="flex items-center gap-3.5 mb-4">
          <svg
            width="44"
            height="44"
            viewBox="0 0 44 44"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="shrink-0"
          >
            <polygon points="22,4 40,14 22,24 4,14" fill="#1e293b" />
            <polygon points="4,14 22,24 22,40 4,30" fill="#d97706" />
            <polygon points="40,14 22,24 22,40 40,30" fill="#334155" />
            <polyline
              points="15,24 20,29 29,19"
              stroke="#ffffff"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <div>
            <div className="text-xs font-medium text-slate-500">
              Studi Kasus Praktikum Auditing · Manufaktur Mebel
            </div>
            <h1 className="font-display text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900">
              PT. ABC Audit 3D
            </h1>
          </div>
        </div>

        <p className="text-sm md:text-[15px] leading-relaxed text-slate-600 mb-5">
          Simulasi Isometric 3D alur operasional produksi sofa, pembagian tiga zona gudang
          terbatas, pergerakan dokumen bernomor urut (LPB, BPPB, BTBJ, Surat Jalan),
          serta pengujian pengendalian internal dan observasi Stock Opname.
        </p>

        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mb-6 pb-5 border-b border-slate-200">
          <span>3 Gudang Terpisah</span>
          <span aria-hidden="true">·</span>
          <span>3 Departemen Produksi</span>
          <span aria-hidden="true">·</span>
          <span>6 Kasus Pengendalian Internal</span>
          <span aria-hidden="true">·</span>
          <span>Stock Opname Fisik</span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onStart('practicum')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <ClipboardCheck className="w-4 h-4 text-amber-400" />
            <span>Mulai Praktikum Audit</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => onStart('simulation')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-semibold border border-slate-300 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Compass className="w-4 h-4 text-blue-600" />
            <span>Jelajahi Alur Operasional</span>
          </button>
        </div>
      </div>

      {/* Single flat control-hint line at bottom */}
      <div className="self-start bg-slate-900/90 text-slate-200 px-4 py-2 rounded-lg text-xs font-medium tracking-wide pointer-events-auto">
        Enter Mulai · Drag Geser Peta Isometric · Scroll Zoom · Klik Zona/Pin 3D Inspeksi · H Sembunyikan Panel
      </div>
    </div>
  );
};
