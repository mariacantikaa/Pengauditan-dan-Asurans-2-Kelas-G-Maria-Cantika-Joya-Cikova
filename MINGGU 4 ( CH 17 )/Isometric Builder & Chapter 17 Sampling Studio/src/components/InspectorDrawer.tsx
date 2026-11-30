import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  RotateCw,
  Trash2,
  X,
} from 'lucide-react';
import {
  ArchEdge,
  ArchNode,
  AuditComputedResult,
  AuditSimulationParams,
  VariablesSubMethod,
} from '../types/auditArch';
import {
  FOURTEEN_STEPS,
  REJECTION_OPTIONS,
  ROLE_META,
} from '../data/chapter17Data';

interface InspectorDrawerProps {
  open: boolean;
  onClose: () => void;
  selectedNode: ArchNode | null;
  edges: ArchEdge[];
  nodes: ArchNode[];
  simParams: AuditSimulationParams;
  simResult: AuditComputedResult;
  onUpdateNode: (nodeId: string, patch: Partial<ArchNode>) => void;
  onRotateNode: (nodeId: string) => void;
  onDeleteNode: (nodeId: string) => void;
  onDeleteEdge: (edgeId: string) => void;
  onUpdateSimParams: (patch: Partial<AuditSimulationParams>) => void;
  onExecuteRejectionOption: (optionId: number) => void;
}

export const InspectorDrawer: React.FC<InspectorDrawerProps> = ({
  open,
  onClose,
  selectedNode,
  edges,
  nodes,
  simParams,
  simResult,
  onUpdateNode,
  onRotateNode,
  onDeleteNode,
  onDeleteEdge,
  onUpdateSimParams,
  onExecuteRejectionOption,
}) => {
  const [section, setSection] = useState<'node' | 'grupA' | 'evaluasi'>('node');

  if (!open) return null;

  const connectedEdges = selectedNode
    ? edges.filter(
        (e) => e.sourceId === selectedNode.id || e.targetId === selectedNode.id
      )
    : [];

  const nodeSteps = selectedNode
    ? FOURTEEN_STEPS.filter((s) => selectedNode.steps.includes(s.step))
    : [];

  return (
    <aside className="fixed top-4 right-4 bottom-24 z-30 w-[min(370px,92vw)] bg-[#0b1220]/95 border border-slate-700/80 rounded-xl shadow-2xl flex flex-col overflow-hidden">
      {/* Drawer Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800 bg-[#080e1a]">
        <div className="flex items-center gap-1.5">
          {(
            [
              { id: 'node', label: 'Inspektor Node' },
              { id: 'grupA', label: 'Grup A (L1–9)' },
              { id: 'evaluasi', label: 'Evaluasi L12–14' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSection(tab.id)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                section === tab.id
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1 text-slate-400 hover:text-white rounded-md hover:bg-slate-800 cursor-pointer"
          aria-label="Tutup panel"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 text-sm">
        {section === 'node' && (
          <>
            {selectedNode ? (
              <div className="space-y-4">
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
                    <span
                      className="w-2.5 h-2.5 rounded-sm inline-block"
                      style={{ backgroundColor: ROLE_META[selectedNode.role].colorHex }}
                    />
                    <span>{ROLE_META[selectedNode.role].label}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{selectedNode.id}</span>
                  </div>
                  <input
                    type="text"
                    value={selectedNode.title}
                    onChange={(e) =>
                      onUpdateNode(selectedNode.id, { title: e.target.value })
                    }
                    className="w-full text-base font-semibold bg-slate-900/90 border border-slate-700 rounded-lg px-3 py-1.5 text-white focus:outline-none focus:border-cyan-400"
                  />
                  <input
                    type="text"
                    value={selectedNode.subtitle}
                    onChange={(e) =>
                      onUpdateNode(selectedNode.id, { subtitle: e.target.value })
                    }
                    className="w-full mt-1.5 text-xs bg-slate-900/60 border border-slate-800 rounded-md px-2.5 py-1 text-slate-300 focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <p className="text-xs leading-relaxed text-slate-300">
                  {selectedNode.description}
                </p>

                {selectedNode.formulaHint && (
                  <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 font-mono text-xs text-cyan-300">
                    {selectedNode.formulaHint}
                  </div>
                )}

                {/* Coordinates & Transform Controls */}
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-800">
                  <div className="text-xs text-slate-400 font-mono tabular-nums">
                    Grid: ({selectedNode.gx}, {selectedNode.gz})
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onRotateNode(selectedNode.id)}
                      className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-md cursor-pointer"
                    >
                      <RotateCw className="w-3.5 h-3.5" />
                      <span>Putar 90°</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteNode(selectedNode.id)}
                      className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium bg-red-500/15 hover:bg-red-500/25 text-red-300 border border-red-500/30 rounded-md cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Hapus</span>
                    </button>
                  </div>
                </div>

                {/* Mapped Steps from Chapter 17 */}
                {nodeSteps.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-slate-800">
                    <h4 className="text-xs font-semibold text-slate-200">
                      Rincian Langkah Terkait ({nodeSteps.length})
                    </h4>
                    <div className="space-y-2">
                      {nodeSteps.map((s) => (
                        <div
                          key={s.step}
                          className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800 space-y-1"
                        >
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-cyan-300">
                              Langkah {s.step}: {s.title}
                            </span>
                            <span className="text-[11px] text-slate-400">
                              {s.groupLabel}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-300 leading-relaxed">
                            {s.activity}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Connected Edges */}
                <div className="space-y-2 pt-2 border-t border-slate-800">
                  <h4 className="text-xs font-semibold text-slate-200">
                    Alur Terhubung ({connectedEdges.length})
                  </h4>
                  {connectedEdges.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      Belum ada aliran. Gunakan alat Alur pada dock bawah untuk menghubungkan modul.
                    </p>
                  ) : (
                    <div className="space-y-1.5">
                      {connectedEdges.map((edge) => {
                        const otherId =
                          edge.sourceId === selectedNode.id
                            ? edge.targetId
                            : edge.sourceId;
                        const otherNode = nodes.find((n) => n.id === otherId);
                        const dir = edge.sourceId === selectedNode.id ? '→' : '←';
                        return (
                          <div
                            key={edge.id}
                            className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-md bg-slate-900/70 border border-slate-800 text-xs"
                          >
                            <div className="truncate">
                              <span className="text-slate-400 mr-1.5">{dir}</span>
                              <span className="text-slate-200 font-medium">
                                {otherNode?.title || otherId}
                              </span>
                              <div className="text-[11px] text-slate-400 truncate">
                                {edge.label}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => onDeleteEdge(edge.id)}
                              className="p-1 text-slate-500 hover:text-red-400 cursor-pointer shrink-0"
                              title="Hapus aliran"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="py-8 text-center space-y-2">
                <p className="text-sm font-medium text-slate-200">
                  Belum Ada Modul Dipilih
                </p>
                <p className="text-xs text-slate-400">
                  Klik salah satu modul arsitektur 3D di kanvas isometrik untuk menginspeksi peran, formula, atau memutar dan mengedit alurnya.
                </p>
              </div>
            )}
          </>
        )}

        {section === 'grupA' && (
          <div className="space-y-3">
            <div>
              <h3 className="text-sm font-semibold text-white">
                Grup A — Fase I: Merencanakan Sampel
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Kalkulator langsung Langkah 1–9 (Arens Ch. 17, Ilustrasi Tabel 17-1 & Fig. 17-2).
              </p>
            </div>

            <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-2 text-xs tabular-nums">
              <div className="flex justify-between">
                <span className="text-slate-400">Nilai Populasi Tersisa</span>
                <span className="font-mono text-white">
                  ${simParams.populationValue.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Tolerable Misstatement (TM)</span>
                <span className="font-mono text-blue-300">
                  ${simParams.tolerableMisstatement.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">ARIA & Confidence Factor</span>
                <span className="font-mono text-blue-300">
                  {simParams.ariaPercent}% (CF {simResult.confidenceFactor})
                </span>
              </div>
              <div className="pt-2 border-t border-slate-800 flex justify-between items-center">
                <span className="text-slate-200 font-medium">Ukuran Sampel Awal (n)</span>
                <span className="font-mono text-base font-bold text-cyan-300">
                  {simResult.initialSampleSize} item
                </span>
              </div>
              {simParams.sampleSizeMultiplier > 1 && (
                <div className="flex justify-between items-center text-amber-300">
                  <span>Ukuran Sampel Diperluas</span>
                  <span className="font-mono font-semibold">
                    {simResult.effectiveSampleSize} item
                  </span>
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              {FOURTEEN_STEPS.slice(0, 9).map((s) => (
                <div
                  key={s.step}
                  className="p-2.5 rounded-lg bg-slate-900/70 border border-slate-800/90"
                >
                  <div className="text-xs font-semibold text-cyan-300">
                    Langkah {s.step} · {s.title}
                  </div>
                  <p className="text-[11px] text-slate-300 mt-0.5 leading-relaxed">
                    {s.activity}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {section === 'evaluasi' && (
          <div className="space-y-3.5">
            {/* Live Verdict Banner */}
            <div
              className={`p-3 rounded-lg border ${
                simResult.isAccepted
                  ? 'bg-emerald-950/40 border-emerald-500/40'
                  : 'bg-red-950/40 border-red-500/50'
              }`}
            >
              <div className="flex items-center gap-2 font-semibold text-sm">
                {simResult.isAccepted ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
                )}
                <span className={simResult.isAccepted ? 'text-emerald-300' : 'text-red-300'}>
                  {simResult.isAccepted
                    ? 'Populasi Diterima (Hasil <= TM)'
                    : 'Populasi Ditolak (Hasil > TM)'}
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                {simResult.statusReason}
              </p>
            </div>

            {/* Variables Sub-method selector if active */}
            {simParams.evalMethod === 'variables' && (
              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  Sub-Metode Variables Sampling
                </label>
                <div className="grid grid-cols-3 gap-1 bg-slate-900 p-1 rounded-lg border border-slate-800">
                  {(
                    [
                      { id: 'difference', label: 'Difference' },
                      { id: 'ratio', label: 'Ratio' },
                      { id: 'mean_per_unit', label: 'MPU' },
                    ] as Array<{ id: VariablesSubMethod; label: string }>
                  ).map((sub) => (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() =>
                        onUpdateSimParams({ variablesSubMethod: sub.id })
                      }
                      className={`py-1 text-xs rounded font-medium cursor-pointer ${
                        simParams.variablesSubMethod === sub.id
                          ? 'bg-emerald-500 text-slate-950 font-semibold'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {sub.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantitative Results Table */}
            <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-2 text-xs tabular-nums">
              <div className="flex justify-between">
                <span className="text-slate-400">Point Estimate Salah Saji</span>
                <span className="font-mono text-white">
                  ${simResult.pointEstimate.toLocaleString()}
                </span>
              </div>
              {simParams.evalMethod === 'mus' && (
                <>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Tainting % / Interval PPS</span>
                    <span className="font-mono text-emerald-300">
                      {simResult.taintingPercent}% · ${simResult.samplingInterval.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Basic Precision + Incr.</span>
                    <span className="font-mono text-slate-200">
                      ${(simResult.basicPrecision + simResult.incrementalAllowance).toLocaleString()}
                    </span>
                  </div>
                </>
              )}
              {simParams.evalMethod === 'variables' && (
                <div className="flex justify-between">
                  <span className="text-slate-400">Interval Keyakinan [LCL, UCL]</span>
                  <span className="font-mono text-emerald-300">
                    [${simResult.lcl.toLocaleString()}, ${simResult.ucl.toLocaleString()}]
                  </span>
                </div>
              )}
              <div className="pt-2 border-t border-slate-800 flex justify-between font-semibold">
                <span className="text-slate-200">{simResult.criticalMetricLabel}</span>
                <span
                  className={`font-mono ${
                    simResult.isAccepted ? 'text-emerald-400' : 'text-red-400'
                  }`}
                >
                  ${simResult.criticalMetricValue.toLocaleString()}
                </span>
              </div>
            </div>

            {/* 5 Opsi Tindak Lanjut Saat Populasi Ditolak */}
            <div className="space-y-2 pt-2 border-t border-slate-800">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-semibold text-slate-200">
                  5 Opsi Tindak Lanjut (Error Loop)
                </h4>
                {(simParams.sampleSizeMultiplier > 1 ||
                  simParams.clientAdjustmentApplied > 0 ||
                  simParams.populationCorrected) && (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateSimParams({
                        sampleSizeMultiplier: 1.0,
                        clientAdjustmentApplied: 0,
                        populationCorrected: false,
                        activeFollowUpId: null,
                      })
                    }
                    className="text-[11px] text-cyan-400 hover:underline cursor-pointer"
                  >
                    Reset Aksi
                  </button>
                )}
              </div>
              <div className="space-y-1.5">
                {REJECTION_OPTIONS.map((opt) => {
                  const active = simParams.activeFollowUpId === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onExecuteRejectionOption(opt.id)}
                      className={`w-full text-left p-2.5 rounded-lg border transition-colors cursor-pointer ${
                        active
                          ? 'bg-amber-500/15 border-amber-500/50'
                          : 'bg-slate-900/70 border-slate-800 hover:border-slate-600'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-100">
                          {opt.id}. {opt.shortLabel}
                        </span>
                        {active && (
                          <span className="text-[11px] font-mono text-amber-300">
                            Aktif
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                        {opt.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
