import React from 'react';
import { Award, CheckCircle2, FileCheck2, RotateCcw, X } from 'lucide-react';
import { AUDIT_CASES, STOCK_OPNAME_ITEMS } from '../data/ptAbcData';

interface WorkingPaperModalProps {
  answeredCases: Record<string, string>;
  verifiedOpnameIds: string[];
  onResetPracticum: () => void;
  onClose: () => void;
}

export const WorkingPaperModal: React.FC<WorkingPaperModalProps> = ({
  answeredCases,
  verifiedOpnameIds,
  onResetPracticum,
  onClose,
}) => {
  const correctCaseCount = AUDIT_CASES.filter((c) => {
    const chosen = answeredCases[c.id];
    return c.options.find((o) => o.id === chosen)?.isCorrect;
  }).length;

  const answeredCount = Object.keys(answeredCases).length;
  const totalScore = Math.round(
    ((correctCaseCount * 10 + verifiedOpnameIds.length * 5) /
      (AUDIT_CASES.length * 10 + STOCK_OPNAME_ITEMS.length * 5)) *
      100
  );

  const opinion =
    answeredCount === AUDIT_CASES.length &&
    verifiedOpnameIds.length === STOCK_OPNAME_ITEMS.length &&
    totalScore >= 80
      ? 'Pengendalian Internal Memerlukan Perbaikan Signifikan (Qualified / Perlu Penyesuaian Persediaan)'
      : 'Pemeriksaan Masih Berjalan — Selesaikan Seluruh Kasus & Stock Opname';

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-slate-950/55 pointer-events-auto">
      <div className="w-full max-w-3xl max-h-[86vh] bg-white border border-slate-300 rounded-xl shadow-2xl flex flex-col overflow-hidden">
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-2.5">
            <FileCheck2 className="w-5 h-5 text-amber-400" />
            <div>
              <h2 className="font-display text-lg font-bold">
                Kertas Kerja Pemeriksaan (KKP) — PT. ABC
              </h2>
              <p className="text-xs text-slate-300">
                Ringkasan Pengujian Pengendalian Internal, Dokumen Bernomor Urut, dan Observasi Persediaan
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto audit-scroll space-y-6">
          {/* Summary KPI Strip */}
          <div className="grid grid-cols-3 gap-4 p-4 rounded-lg bg-slate-50 border border-slate-200">
            <div>
              <div className="text-xs text-slate-500">Kasus Audit Tepat</div>
              <div className="font-display text-2xl font-bold text-slate-900 tabular-nums mt-0.5">
                {correctCaseCount} / {AUDIT_CASES.length}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Stock Opname Terverifikasi</div>
              <div className="font-display text-2xl font-bold text-slate-900 tabular-nums mt-0.5">
                {verifiedOpnameIds.length} / {STOCK_OPNAME_ITEMS.length}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Skor Praktikum</div>
              <div className="font-display text-2xl font-bold text-amber-600 tabular-nums mt-0.5">
                {totalScore}%
              </div>
            </div>
          </div>

          {/* Audit Conclusion */}
          <div className="p-4 rounded-lg border border-slate-200 bg-white space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
              <Award className="w-4 h-4 text-amber-600" />
              <span>Kesimpulan Sementara Pengendalian Internal</span>
            </div>
            <div className="text-sm font-bold text-slate-900">{opinion}</div>
          </div>

          {/* Findings List */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold text-slate-500">
              Daftar Temuan & Rekomendasi Perbaikan
            </h3>
            {AUDIT_CASES.map((c) => {
              const chosen = answeredCases[c.id];
              const isCorrect = c.options.find((o) => o.id === chosen)?.isCorrect;
              return (
                <div
                  key={c.id}
                  className="p-3.5 rounded-lg border border-slate-200 bg-white flex flex-col gap-1.5 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-900">
                      {c.code} · {c.title}
                    </span>
                    <span
                      className={`font-semibold ${
                        !chosen
                          ? 'text-slate-400'
                          : isCorrect
                          ? 'text-emerald-700'
                          : 'text-red-700'
                      }`}
                    >
                      {!chosen ? 'Belum Diperiksa' : isCorrect ? 'Terverifikasi Tepat' : 'Perlu Revisi'}
                    </span>
                  </div>
                  <div className="text-slate-500">
                    Kategori: {c.category} · Asersi: {c.assertion}
                  </div>
                  {chosen && (
                    <div className="text-slate-700 pt-1 border-t border-slate-100 flex items-start gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{c.recommendation}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <button
            type="button"
            onClick={onResetPracticum}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Ulangi Praktikum</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
          >
            Tutup Kertas Kerja
          </button>
        </div>
      </div>
    </div>
  );
};
