import React, { useState } from 'react';
import {
  AlertTriangle,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  FileSpreadsheet,
  Landmark,
  ShieldAlert,
  Truck,
  Wallet,
  X,
} from 'lucide-react';
import {
  AGED_TRIAL_BALANCE_UNAUDITED,
  AR_SUBLEDGER_CUSTOMERS,
  AUDIT_PROGRAM_STEPS,
  BAB16_IMPLICATIONS,
  BALANCE_SHEET_ITEMS,
  CASH_JOURNAL_ENTRIES,
  CONTROL_WEAKNESSES,
  DIORAMA_HOTSPOTS,
  ENTITY_PROFILE,
  GENERAL_LEDGER_ACCOUNTS,
  INCOME_STATEMENT_ITEMS,
  KKP_COLORS,
  PROPOSED_AJPS,
  SALES_JOURNAL_ENTRIES,
  formatIDR,
  type KkpZoneColor,
} from '../data/auditData';
import { soundEngine } from '../audio/soundEngine';

export type InspectorTab =
  | 'focus'
  | 'financials'
  | 'ledger'
  | 'sales'
  | 'cash'
  | 'ajp'
  | 'program';

interface InspectorDrawerProps {
  open: boolean;
  onClose: () => void;
  activeTab: InspectorTab;
  onTabChange: (tab: InspectorTab) => void;
  selectedHotspotId: string;
  selectedAjpId: string | null;
  onSelectHotspot: (id: string, ajpId?: string) => void;
  onSelectAjp: (ajpId: string) => void;
  showAudited: boolean;
  onToggleAudited: (val: boolean) => void;
  verifiedAjps: Record<string, boolean>;
  onVerifyAjp: (ajpId: string) => void;
}

function getKkpBadgeStyle(color: KkpZoneColor): {
  bg: string;
  text: string;
  label: string;
} {
  switch (color) {
    case 'client':
      return {
        bg: KKP_COLORS.clientHex,
        text: '#1e3a8a',
        label: 'KKP Biru: Input Klien',
      };
    case 'validated':
      return {
        bg: KKP_COLORS.validatedHex,
        text: '#166534',
        label: 'KKP Hijau: Tervalidasi',
      };
    case 'anomaly':
      return {
        bg: KKP_COLORS.anomalyHex,
        text: '#9a3412',
        label: 'KKP Oranye: Anomali Audit',
      };
  }
}

const QUIZ_CASES = [
  {
    ajpId: 'AJP-01',
    prompt: 'INV-8803 (PT Baja Sentosa Rp 50 Jt) memakai ulang BL-4401 yang sudah ditagih di INV-8801.',
    options: ['Asersi Occurrence (Duplicate Billing)', 'Asersi Completeness (Unbilled)', 'Asersi Cutoff (PSAK 72)'],
    correctIdx: 0,
  },
  {
    ajpId: 'AJP-02',
    prompt: 'BL-4403 (PT Mitra Konstruksi: 40 unit PRK-02 @ Rp 1,2 Jt) terkirim 15 Des namun belum ada faktur.',
    options: ['Sham Sales (Overstatement)', 'Asersi Completeness (Unbilled Shipment +48 Jt)', 'Lapping Kas'],
    correctIdx: 1,
  },
  {
    ajpId: 'AJP-04',
    prompt: 'INV-8805 menagih Rp 240 Jt kepada PT Cahaya Fiktif (NON-REG) tanpa CO, SO, dan BL.',
    options: ['Error Harga PRK-01', 'Override Limit Kredit', 'Sham Sales (Eliminasi Penuh -240 Jt)'],
    correctIdx: 2,
  },
  {
    ajpId: 'AJP-05',
    prompt: 'INV-8806 (PT Indo Teknik Rp 72 Jt) dicatat 30 Des 2023, padahal BL-4406 baru keluar gudang 3 Jan 2024.',
    options: ['Asersi Timing / Cutoff Error (PSAK 72)', 'Duplicate Billing', 'Detail Tie-In Error'],
    correctIdx: 0,
  },
  {
    ajpId: 'AJP-06',
    prompt: 'Kas PT Delta Logistik Rp 30 Jt masuk Prelisting 14 Des, tidak disetor, lalu dihapus lewat WO-012 tanpa otorisasi.',
    options: ['Estimasi CKP Reguler', 'Penggelapan Kas & Penghapusan Ilegal', 'Potongan Tunai Penjualan'],
    correctIdx: 1,
  },
];

export const InspectorDrawer: React.FC<InspectorDrawerProps> = ({
  open,
  onClose,
  activeTab,
  onTabChange,
  selectedHotspotId,
  selectedAjpId,
  onSelectHotspot,
  onSelectAjp,
  showAudited,
  onToggleAudited,
  verifiedAjps,
  onVerifyAjp,
}) => {
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [explainMode, setExplainMode] = useState<'causal' | 'explore'>('causal');

  if (!open) return null;

  const hotspot =
    DIORAMA_HOTSPOTS.find((h) => h.id === selectedHotspotId) ||
    DIORAMA_HOTSPOTS[0];
  const activeAjp = selectedAjpId
    ? PROPOSED_AJPS.find((a) => a.id === selectedAjpId)
    : null;
  const badge = getKkpBadgeStyle(
    activeAjp ? activeAjp.kkpColor : hotspot.kkpColor,
  );
  const verifiedCount = Object.values(verifiedAjps).filter(Boolean).length;

  const tabs: { id: InspectorTab; label: string; icon: React.ReactNode }[] = [
    { id: 'focus', label: 'Fokus', icon: <BookOpen className="w-3.5 h-3.5" /> },
    { id: 'financials', label: 'Lap.Keu', icon: <FileSpreadsheet className="w-3.5 h-3.5" /> },
    { id: 'ledger', label: 'GL/SL', icon: <Landmark className="w-3.5 h-3.5" /> },
    { id: 'sales', label: 'SJ/BL', icon: <Truck className="w-3.5 h-3.5" /> },
    { id: 'cash', label: 'Kas', icon: <Wallet className="w-3.5 h-3.5" /> },
    { id: 'ajp', label: '8 AJP', icon: <AlertTriangle className="w-3.5 h-3.5" /> },
    { id: 'program', label: 'Bab 16', icon: <ClipboardCheck className="w-3.5 h-3.5" /> },
  ];

  return (
    <aside
      aria-label="Panel Inspeksi KKP PT NJD"
      className="fixed right-3 top-3 bottom-24 z-30 w-[360px] max-w-[calc(100vw-24px)] max-[880px]:left-3 max-[880px]:right-3 max-[880px]:top-auto max-[880px]:bottom-24 max-[880px]:w-auto max-[880px]:h-[46vh] bg-[#ffffff]/96 border border-zinc-300 rounded-xl shadow-xl flex flex-col overflow-hidden text-zinc-900"
    >
      {/* Header */}
      <div className="px-3.5 py-2.5 border-b border-zinc-200 flex items-center justify-between bg-zinc-50">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
              KKP Audit PT NJD
            </span>
            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-rose-100 text-rose-800">
              Risk: HIGH
            </span>
          </div>
          <h2 className="text-sm font-bold text-zinc-900 truncate">
            {activeAjp ? `${activeAjp.id}: ${activeAjp.customerOrEntity}` : hotspot.label}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          title="Tutup Panel (untuk layar penuh 3D)"
          className="p-1.5 rounded-lg hover:bg-zinc-200 text-zinc-600 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="grid grid-cols-7 border-b border-zinc-200 bg-zinc-100/80 px-1 py-1 gap-0.5">
        {tabs.map((t) => {
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                soundEngine.playSelect(false);
                onTabChange(t.id);
              }}
              className={`flex flex-col items-center justify-center py-1.5 px-0.5 rounded-md text-[10px] font-semibold transition-colors cursor-pointer ${
                active
                  ? 'bg-zinc-900 text-white shadow-xs'
                  : 'text-zinc-600 hover:bg-zinc-200/70'
              }`}
            >
              {t.icon}
              <span className="mt-0.5 leading-none">{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto kkp-scroll p-3.5 space-y-3 text-xs">
        {/* TAB 1: FOCUS / CAUSAL EXPLANATION */}
        {activeTab === 'focus' && (
          <>
            <div className="flex items-center justify-between gap-2">
              <span
                className="px-2 py-0.5 rounded text-[11px] font-bold"
                style={{ backgroundColor: badge.bg, color: badge.text }}
              >
                {badge.label}
              </span>
              <div className="flex rounded-md border border-zinc-300 overflow-hidden text-[10px] font-semibold">
                <button
                  type="button"
                  onClick={() => setExplainMode('causal')}
                  className={`px-2 py-1 cursor-pointer ${
                    explainMode === 'causal'
                      ? 'bg-zinc-800 text-white'
                      : 'bg-white text-zinc-600'
                  }`}
                >
                  Kausal
                </button>
                <button
                  type="button"
                  onClick={() => setExplainMode('explore')}
                  className={`px-2 py-1 cursor-pointer ${
                    explainMode === 'explore'
                      ? 'bg-zinc-800 text-white'
                      : 'bg-white text-zinc-600'
                  }`}
                >
                  Zona
                </button>
              </div>
            </div>

            {activeAjp ? (
              <div className="p-3 rounded-lg border border-orange-200 bg-[#FCE4D6]/60 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-orange-950 text-sm">
                    {activeAjp.id} — {formatIDR(activeAjp.amount)}
                  </span>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-orange-200 text-orange-900">
                    {activeAjp.sourceDoc}
                  </span>
                </div>
                <div className="bg-white/90 rounded p-2 border border-orange-200/80 font-mono text-[11px] space-y-0.5">
                  <div className="text-emerald-800 font-semibold">
                    Dr. {activeAjp.debitAccount}
                  </div>
                  <div className="text-rose-800 font-semibold pl-3">
                    Cr. {activeAjp.creditAccount}
                  </div>
                </div>
                <p className="text-zinc-800 leading-relaxed">
                  {activeAjp.summary}
                </p>
                <div className="text-[11px] font-semibold text-orange-900 bg-white/75 p-2 rounded">
                  Dampak Kausal: {activeAjp.causalImpact}
                </div>
                <button
                  type="button"
                  onClick={() => onVerifyAjp(activeAjp.id)}
                  className={`w-full py-1.5 rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                    verifiedAjps[activeAjp.id]
                      ? 'bg-emerald-600 text-white'
                      : 'bg-zinc-900 text-white hover:bg-zinc-800'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {verifiedAjps[activeAjp.id]
                    ? 'AJP Terverifikasi di KKP'
                    : 'Tandai Terverifikasi (KKP)'}
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                <p className="text-zinc-700 font-medium leading-relaxed">
                  {hotspot.summary}
                </p>
                {explainMode === 'causal' && (
                  <div className="p-2.5 rounded-lg bg-zinc-100 border border-zinc-200 text-zinc-800 leading-relaxed">
                    <div className="text-[10px] font-bold uppercase text-zinc-500 mb-1">
                      Penjelasan Kausal Audit
                    </div>
                    {hotspot.causalExplanation}
                  </div>
                )}
              </div>
            )}

            {/* Key Metrics */}
            <div className="grid grid-cols-2 gap-2">
              {hotspot.metrics.map((m) => (
                <div
                  key={m.label}
                  className={`p-2 rounded-lg border ${
                    m.highlight
                      ? 'bg-[#FCE4D6]/50 border-orange-200'
                      : 'bg-zinc-50 border-zinc-200'
                  }`}
                >
                  <div className="text-[10px] text-zinc-500 font-medium">
                    {m.label}
                  </div>
                  <div className="text-[11px] font-bold text-zinc-900 tabular-nums mt-0.5">
                    {m.value}
                  </div>
                </div>
              ))}
            </div>

            {/* Stage Quick Navigator */}
            <div className="pt-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-1.5">
                Navigasi 8 Zona Diorama 3D
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {DIORAMA_HOTSPOTS.map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => onSelectHotspot(h.id)}
                    className={`text-left px-2 py-1.5 rounded-lg border text-[11px] font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                      h.id === hotspot.id
                        ? 'bg-zinc-900 text-white border-zinc-900'
                        : 'bg-white hover:bg-zinc-100 border-zinc-200 text-zinc-700'
                    }`}
                  >
                    <span className="truncate">{h.shortTag}</span>
                    <ChevronRight className="w-3 h-3 shrink-0 opacity-70" />
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {/* TAB 2: FINANCIAL STATEMENTS (UNAUDITED VS AUDITED) */}
        {activeTab === 'financials' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between bg-zinc-100 p-2 rounded-lg border border-zinc-200">
              <span className="font-bold text-zinc-800">
                Visualisasi 3D Kolom Neraca:
              </span>
              <button
                type="button"
                onClick={() => onToggleAudited(!showAudited)}
                className={`px-2.5 py-1 rounded-md font-bold text-[11px] cursor-pointer transition-colors ${
                  showAudited
                    ? 'bg-emerald-700 text-white'
                    : 'bg-blue-700 text-white'
                }`}
              >
                {showAudited ? 'Audited (Post-AJP)' : 'Unaudited (Klien)'}
              </button>
            </div>

            <div>
              <h3 className="font-bold text-zinc-900 mb-1.5">
                Laporan Laba Rugi FY 2023 (vs FY 2022)
              </h3>
              <div className="space-y-1">
                {INCOME_STATEMENT_ITEMS.map((item) => (
                  <div
                    key={item.code}
                    className={`p-2 rounded border ${
                      item.netAjp !== 0
                        ? 'bg-[#FCE4D6]/45 border-orange-200'
                        : 'bg-zinc-50 border-zinc-200'
                    }`}
                  >
                    <div className="flex justify-between font-bold text-zinc-900">
                      <span>
                        {item.code} · {item.name}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-1 mt-1 text-[10px] tabular-nums">
                      <div>
                        <span className="text-zinc-500 block">2023 Unaud.</span>
                        <span className="font-semibold">
                          {formatIDR(item.fy2023Unaudited, true)}
                        </span>
                      </div>
                      <div>
                        <span className="text-zinc-500 block">Net AJP</span>
                        <span
                          className={`font-bold ${
                            item.netAjp < 0
                              ? 'text-rose-700'
                              : item.netAjp > 0
                                ? 'text-emerald-700'
                                : 'text-zinc-400'
                          }`}
                        >
                          {item.netAjp === 0 ? '—' : formatIDR(item.netAjp, true)}
                        </span>
                      </div>
                      <div>
                        <span className="text-zinc-500 block">2023 Audited</span>
                        <span className="font-bold text-emerald-800">
                          {formatIDR(item.fy2023Audited, true)}
                        </span>
                      </div>
                    </div>
                    {item.note && (
                      <div className="text-[10px] text-zinc-600 mt-1">
                        {item.note}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-bold text-zinc-900 mb-1.5">
                Laporan Posisi Keuangan (per 31 Des 2023)
              </h3>
              <div className="space-y-1">
                {BALANCE_SHEET_ITEMS.map((item) => (
                  <div
                    key={item.code}
                    className={`p-2 rounded border ${
                      item.netAjp !== 0
                        ? 'bg-[#DCE6F1]/55 border-blue-200'
                        : 'bg-zinc-50 border-zinc-200'
                    }`}
                  >
                    <div className="font-bold text-zinc-900">
                      {item.code} · {item.name}
                    </div>
                    <div className="grid grid-cols-3 gap-1 mt-1 text-[10px] tabular-nums">
                      <div>
                        <span className="text-zinc-500 block">FY22 Aud.</span>
                        <span>{formatIDR(item.fy2022Audited, true)}</span>
                      </div>
                      <div>
                        <span className="text-zinc-500 block">FY23 Unaud.</span>
                        <span>{formatIDR(item.fy2023Unaudited, true)}</span>
                      </div>
                      <div>
                        <span className="text-zinc-500 block">FY23 Audited</span>
                        <span className="font-bold text-emerald-800">
                          {formatIDR(item.fy2023Audited, true)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: GENERAL LEDGER & AR SUB-LEDGER */}
        {activeTab === 'ledger' && (
          <div className="space-y-3">
            <div className="p-2.5 rounded-lg bg-[#FCE4D6]/60 border border-orange-200">
              <div className="font-bold text-orange-950">
                Rekonsiliasi Detail Tie-In (Tahap 3)
              </div>
              <div className="text-[11px] text-zinc-800 mt-1 space-y-0.5 tabular-nums">
                <div>GL 1120 Piutang Unaudited: Rp 949.000.000</div>
                <div>AR Sub-Ledger Unaudited: Rp 937.000.000</div>
                <div className="font-bold text-rose-700">
                  Selisih Posting (UD Timur Jaya): +Rp 12.000.000
                </div>
                <div className="font-bold text-emerald-800">
                  Saldo Audited GL & SL: Rp 645.500.000 (Cocok 100%)
                </div>
              </div>
            </div>

            <div>
              <h3 className="font-bold text-zinc-900 mb-1.5">
                Buku Besar (General Ledger Des 2023)
              </h3>
              <div className="space-y-1.5">
                {GENERAL_LEDGER_ACCOUNTS.map((acc) => (
                  <div
                    key={acc.code}
                    className="p-2 rounded border border-zinc-200 bg-zinc-50"
                  >
                    <div className="flex justify-between font-bold text-zinc-900">
                      <span>
                        {acc.code} · {acc.name}
                      </span>
                      <span className="text-[10px] text-zinc-500">
                        {acc.normalBalance}
                      </span>
                    </div>
                    <div className="flex justify-between text-[10px] tabular-nums mt-1 text-zinc-700">
                      <span>Unaud: {formatIDR(acc.unauditedDec31, true)}</span>
                      <span>
                        AJP:{' '}
                        {acc.netAjp === 0 ? '0' : formatIDR(acc.netAjp, true)}
                      </span>
                      <span className="font-bold text-emerald-800">
                        Aud: {formatIDR(acc.auditedDec31, true)}
                      </span>
                    </div>
                    <div className="text-[10px] text-zinc-600 mt-0.5">
                      {acc.note}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-bold text-zinc-900 mb-1.5">
                Aged Trial Balance (Unaudited Rp 937 Jt)
              </h3>
              <div className="grid grid-cols-2 gap-1.5">
                {AGED_TRIAL_BALANCE_UNAUDITED.map((b) => (
                  <div
                    key={b.bucket}
                    className="p-2 rounded border border-zinc-200 bg-white tabular-nums"
                  >
                    <div className="text-[10px] text-zinc-500">{b.bucket}</div>
                    <div className="font-bold text-zinc-900">
                      {formatIDR(b.amount, true)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-bold text-zinc-900 mb-1.5">
                9 Pelanggan AR Sub-Ledger
              </h3>
              <div className="space-y-1.5">
                {AR_SUBLEDGER_CUSTOMERS.map((c) => (
                  <div
                    key={c.id}
                    className={`p-2 rounded border ${
                      c.status === 'anomaly'
                        ? 'bg-[#FCE4D6]/40 border-orange-200'
                        : 'bg-[#E2EFDA]/50 border-emerald-200'
                    }`}
                  >
                    <div className="flex justify-between font-bold text-zinc-900">
                      <span>
                        {c.id} · {c.name}
                      </span>
                      <span className="tabular-nums text-[10px]">
                        Limit {formatIDR(c.creditLimit, true)}
                      </span>
                    </div>
                    <div className="flex justify-between text-[10px] tabular-nums mt-1">
                      <span>SL Unaud: {formatIDR(c.unauditedSL, true)}</span>
                      <span className="font-bold text-emerald-800">
                        SL Audited: {formatIDR(c.auditedSL, true)}
                      </span>
                    </div>
                    <div className="text-[10px] text-zinc-700 mt-0.5">
                      {c.finding}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: SALES JOURNAL, MASTER PRICE & BILL OF LADING */}
        {activeTab === 'sales' && (
          <div className="space-y-2.5">
            <div className="p-2.5 rounded-lg bg-[#DCE6F1]/70 border border-blue-200">
              <div className="font-bold text-blue-950">
                Daftar Harga Resmi (VP Penjualan)
              </div>
              <div className="grid grid-cols-2 gap-2 mt-1 text-[11px] tabular-nums">
                <div className="bg-white/80 p-1.5 rounded">
                  <div className="font-bold">PRK-01</div>
                  <div>Perkakas Standar: Rp 500.000</div>
                </div>
                <div className="bg-white/80 p-1.5 rounded">
                  <div className="font-bold">PRK-02</div>
                  <div>Teknik Berat: Rp 1.200.000</div>
                </div>
              </div>
            </div>

            <div className="text-[11px] font-semibold text-zinc-600 flex justify-between px-1">
              <span>Sales Journal Des: Rp 504 Jt → Rp 200,5 Jt</span>
              <span>7 Transaksi Diuji</span>
            </div>

            {SALES_JOURNAL_ENTRIES.map((sj) => (
              <div
                key={sj.sjId}
                className={`p-2.5 rounded-lg border ${
                  sj.status === 'VALID'
                    ? 'bg-[#E2EFDA]/55 border-emerald-200'
                    : 'bg-[#FCE4D6]/55 border-orange-200'
                }`}
              >
                <div className="flex items-center justify-between font-bold text-zinc-900">
                  <span>
                    {sj.sjId} · {sj.invoiceId}
                  </span>
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] ${
                      sj.status === 'VALID'
                        ? 'bg-emerald-200 text-emerald-900'
                        : 'bg-orange-200 text-orange-950'
                    }`}
                  >
                    {sj.anomalyTag || 'VALID 3-WAY'}
                  </span>
                </div>
                <div className="text-[11px] font-semibold text-zinc-800 mt-0.5">
                  {sj.customerName} ({sj.date}) · {sj.productCode}
                </div>
                <div className="text-[10px] text-zinc-600 mt-0.5">
                  Dok: {sj.coId} | {sj.soId} | {sj.blId}
                </div>
                <div className="flex justify-between text-[10px] tabular-nums mt-1 font-semibold">
                  <span>Ditagih: {formatIDR(sj.billedTotal, true)}</span>
                  <span className="text-emerald-800">
                    Seharusnya: {formatIDR(sj.shouldBeTotal, true)}
                  </span>
                </div>
                <p className="text-[10px] text-zinc-700 mt-1 leading-relaxed">
                  {sj.detail}
                </p>
                {sj.ajpRef && (
                  <button
                    type="button"
                    onClick={() => onSelectAjp(sj.ajpRef!)}
                    className="mt-1.5 text-[10px] font-bold text-orange-900 underline cursor-pointer"
                  >
                    Lihat {sj.ajpRef} di Panggung 3D →
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {/* TAB 5: CASH, PROOF OF CASH, LAPPING & FRAUD */}
        {activeTab === 'cash' && (
          <div className="space-y-2.5">
            <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 space-y-1 tabular-nums">
              <div className="font-bold text-rose-950">
                Proof of Cash Receipts (Desember 2023)
              </div>
              <div className="flex justify-between text-[11px]">
                <span>Total Prelisting Kas Diterima:</span>
                <span className="font-bold">Rp 205.000.000</span>
              </div>
              <div className="flex justify-between text-[11px]">
                <span>Total Setoran Bank & CRJ:</span>
                <span className="font-bold">Rp 150.000.000</span>
              </div>
              <div className="flex justify-between text-[11px] pt-1 border-t border-rose-200 text-rose-800 font-bold">
                <span>Selisih Kas Digelapkan (Bima):</span>
                <span>Rp 55.000.000</span>
              </div>
            </div>

            {CASH_JOURNAL_ENTRIES.map((c) => (
              <div
                key={c.id}
                className={`p-2.5 rounded-lg border ${
                  c.status === 'VALID'
                    ? 'bg-[#E2EFDA]/55 border-emerald-200'
                    : c.status === 'FRAUD'
                      ? 'bg-rose-50 border-rose-300'
                      : 'bg-[#FCE4D6]/55 border-orange-200'
                }`}
              >
                <div className="flex items-center justify-between font-bold text-zinc-900">
                  <span>
                    {c.id} ({c.docRef})
                  </span>
                  <span className="px-1.5 py-0.5 rounded text-[10px] bg-zinc-900 text-white">
                    {c.status}
                  </span>
                </div>
                <div className="text-[11px] font-semibold text-zinc-800 mt-0.5">
                  {c.customerName} · {c.invoiceRef}
                </div>
                <div className="grid grid-cols-3 gap-1 text-[10px] tabular-nums mt-1 text-zinc-700">
                  <div>
                    <span className="text-zinc-500 block">Prelisting</span>
                    <span>{formatIDR(c.prelistingAmount, true)}</span>
                    <span className="block text-[9px]">{c.prelistingDate}</span>
                  </div>
                  <div>
                    <span className="text-zinc-500 block">Setor Bank</span>
                    <span>{formatIDR(c.bankAmount, true)}</span>
                    <span className="block text-[9px]">{c.bankDepositDate}</span>
                  </div>
                  <div>
                    <span className="text-zinc-500 block">Jurnal</span>
                    <span>{formatIDR(c.journalAmount, true)}</span>
                    <span className="block text-[9px]">{c.journalPostDate}</span>
                  </div>
                </div>
                <p className="text-[10px] text-zinc-700 mt-1">{c.detail}</p>
                {c.ajpRef && (
                  <button
                    type="button"
                    onClick={() => onSelectAjp(c.ajpRef!)}
                    className="mt-1 text-[10px] font-bold text-rose-800 underline cursor-pointer"
                  >
                    Fokus ke {c.ajpRef} di Diorama 3D →
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {/* TAB 6: 8 PROPOSED AUDIT ADJUSTMENTS (AJP-01 .. AJP-08) */}
        {activeTab === 'ajp' && (
          <div className="space-y-2">
            <div className="p-2.5 rounded-lg bg-[#FCE4D6]/70 border border-orange-200 flex items-center justify-between">
              <div>
                <div className="font-bold text-orange-950">
                  8 Jurnal Penyesuaian (AJP)
                </div>
                <div className="text-[10px] text-orange-900">
                  Total Bruto: Rp 483.500.000 · Terverifikasi: {verifiedCount}/8
                </div>
              </div>
              <Award className="w-5 h-5 text-orange-700" />
            </div>

            {PROPOSED_AJPS.map((ajp) => {
              const isSelected = selectedAjpId === ajp.id;
              const isVerified = !!verifiedAjps[ajp.id];
              return (
                <div
                  key={ajp.id}
                  onClick={() => onSelectAjp(ajp.id)}
                  className={`p-2.5 rounded-lg border cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-orange-100 border-orange-500 ring-1 ring-orange-400'
                      : 'bg-white hover:bg-orange-50/70 border-zinc-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-zinc-900">
                      {ajp.id} · {ajp.customerOrEntity}
                    </span>
                    <span className="font-bold text-orange-800 tabular-nums">
                      {formatIDR(ajp.amount, true)}
                    </span>
                  </div>
                  <div className="font-mono text-[10px] text-zinc-700 mt-1">
                    Dr. {ajp.debitAccount} / Cr. {ajp.creditAccount}
                  </div>
                  <div className="text-[10px] text-zinc-600 mt-1">
                    {ajp.summary}
                  </div>
                  <div className="flex items-center justify-between mt-1.5">
                    <span className="text-[10px] font-semibold text-zinc-500">
                      {ajp.assertion}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onVerifyAjp(ajp.id);
                      }}
                      className={`px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer ${
                        isVerified
                          ? 'bg-emerald-600 text-white'
                          : 'bg-zinc-200 text-zinc-700 hover:bg-zinc-300'
                      }`}
                    >
                      {isVerified ? 'Terverifikasi ✓' : 'Verifikasi'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* TAB 7: AUDIT PROGRAM, CONTROL WEAKNESSES, BAB 16 & QUIZ */}
        {activeTab === 'program' && (
          <div className="space-y-3">
            <div>
              <h3 className="font-bold text-zinc-900 flex items-center gap-1.5 mb-1.5">
                <ShieldAlert className="w-3.5 h-3.5 text-rose-700" />
                4 Kelemahan Pengendalian Internal (CR = High)
              </h3>
              <div className="space-y-1.5">
                {CONTROL_WEAKNESSES.map((cw) => (
                  <div
                    key={cw.id}
                    onClick={() => onSelectHotspot(cw.zoneId)}
                    className="p-2 rounded border border-rose-200 bg-rose-50/60 cursor-pointer hover:bg-rose-50"
                  >
                    <div className="flex justify-between font-bold text-rose-950">
                      <span>
                        {cw.id}: {cw.title}
                      </span>
                      <span className="text-[10px]">{cw.actor}</span>
                    </div>
                    <div className="text-[10px] text-zinc-800 mt-0.5">
                      {cw.riskImpact}
                    </div>
                    <div className="text-[10px] text-emerald-900 font-semibold mt-0.5">
                      Rekomendasi: {cw.recommendation}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-bold text-zinc-900 mb-1.5">
                6 Prosedur Program Audit Terpadu (TOC + STOT)
              </h3>
              <div className="space-y-1.5">
                {AUDIT_PROGRAM_STEPS.map((st) => (
                  <div
                    key={st.step}
                    className="p-2 rounded border border-zinc-200 bg-zinc-50"
                  >
                    <div className="flex justify-between font-bold text-zinc-900">
                      <span>Prosedur #{st.step}</span>
                      <span className="text-[10px] text-blue-800">
                        {st.type}
                      </span>
                    </div>
                    <p className="text-[10px] text-zinc-700 mt-0.5">
                      {st.procedure}
                    </p>
                    <div className="text-[10px] font-semibold text-orange-900 mt-0.5">
                      Temuan: {st.finding}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-bold text-zinc-900 mb-1.5">
                Implikasi Pengujian Saldo (Bab 16)
              </h3>
              <div className="space-y-1.5">
                {BAB16_IMPLICATIONS.map((b) => (
                  <div
                    key={b.code}
                    className="p-2 rounded border border-emerald-200 bg-[#E2EFDA]/55"
                  >
                    <div className="font-bold text-emerald-950">
                      {b.code} · {b.title}
                    </div>
                    <div className="text-[10px] text-zinc-800 mt-0.5">
                      {b.detail}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Interactive Verification Challenge */}
            <div className="pt-1 border-t border-zinc-200">
              <h3 className="font-bold text-zinc-900 mb-1.5">
                Uji Asersi & Bukti Audit Interaktif
              </h3>
              <div className="space-y-2">
                {QUIZ_CASES.map((q) => {
                  const chosen = quizAnswers[q.ajpId];
                  return (
                    <div
                      key={q.ajpId}
                      className="p-2 rounded-lg border border-zinc-200 bg-white space-y-1.5"
                    >
                      <div className="font-bold text-zinc-900">
                        Kasus {q.ajpId}:
                      </div>
                      <p className="text-[10px] text-zinc-700">{q.prompt}</p>
                      <div className="space-y-1">
                        {q.options.map((opt, idx) => {
                          const isPicked = chosen === idx;
                          const isCorrect = idx === q.correctIdx;
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => {
                                setQuizAnswers((prev) => ({
                                  ...prev,
                                  [q.ajpId]: idx,
                                }));
                                soundEngine.playStamp(isCorrect);
                                if (isCorrect) {
                                  onVerifyAjp(q.ajpId);
                                }
                              }}
                              className={`w-full text-left px-2 py-1 rounded text-[10px] font-semibold border cursor-pointer transition-colors ${
                                isPicked
                                  ? isCorrect
                                    ? 'bg-emerald-600 text-white border-emerald-700'
                                    : 'bg-rose-600 text-white border-rose-700'
                                  : 'bg-zinc-50 hover:bg-zinc-100 border-zinc-200 text-zinc-800'
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="text-[10px] text-zinc-500 pt-1">
              Standar: {ENTITY_PROFILE.standards.join(' · ')}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
