import React from 'react';
import {
  CheckCircle2,
  FileText,
  Lock,
  ShieldAlert,
  UserCheck,
  X,
  XCircle,
} from 'lucide-react';
import { AUDIT_CASES, ZONES } from '../data/ptAbcData';
import { AuditCase, ZoneId } from '../types/audit';

interface InspectionModalProps {
  selectedZoneId: ZoneId | null;
  selectedCaseId: string | null;
  answeredCases: Record<string, string>;
  onSelectCase: (caseId: string) => void;
  onAnswerCase: (caseId: string, optionId: string) => void;
  onClose: () => void;
}

export const InspectionModal: React.FC<InspectionModalProps> = ({
  selectedZoneId,
  selectedCaseId,
  answeredCases,
  onSelectCase,
  onAnswerCase,
  onClose,
}) => {
  const activeCase: AuditCase | undefined = selectedCaseId
    ? AUDIT_CASES.find((c) => c.id === selectedCaseId)
    : undefined;

  const zone = activeCase
    ? ZONES[activeCase.zoneId]
    : selectedZoneId
    ? ZONES[selectedZoneId]
    : undefined;

  if (!zone && !activeCase) return null;

  const relatedCases = zone ? AUDIT_CASES.filter((c) => c.zoneId === zone.id) : [];
  const chosenOptionId = activeCase ? answeredCases[activeCase.id] : undefined;
  const chosenOption = activeCase?.options.find((o) => o.id === chosenOptionId);

  return (
    <aside className="fixed top-16 right-4 bottom-28 w-[min(430px,92vw)] z-30 bg-white/95 border border-slate-300 rounded-xl shadow-2xl flex flex-col overflow-hidden pointer-events-auto">
      {/* Header */}
      <div className="px-5 py-3.5 bg-slate-900 text-white flex items-start justify-between gap-3 shrink-0">
        <div>
          <div className="text-xs text-amber-400 font-medium">
            {activeCase
              ? `${activeCase.code} · ${activeCase.category}`
              : `Tahap ${zone!.stage} · ${zone!.shortName}`}
          </div>
          <h2 className="font-display text-base font-bold leading-snug mt-0.5">
            {activeCase ? activeCase.title : zone!.name}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer shrink-0"
          aria-label="Tutup panel inspeksi"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="p-5 overflow-y-auto audit-scroll flex-1 space-y-5 text-sm text-slate-700">
        {activeCase ? (
          <>
            {/* Case Metadata */}
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 pb-3 border-b border-slate-200">
              <span>Zona: {ZONES[activeCase.zoneId].shortName}</span>
              <span aria-hidden="true">·</span>
              <span>Asersi: {activeCase.assertion}</span>
              <span aria-hidden="true">·</span>
              <span
                className={
                  activeCase.severity === 'Tinggi'
                    ? 'font-semibold text-red-700'
                    : 'font-semibold text-amber-700'
                }
              >
                Risiko {activeCase.severity}
              </span>
            </div>

            {/* Scenario & Physical Observation */}
            <div className="space-y-2.5">
              <p className="leading-relaxed text-slate-800">{activeCase.scenarioSummary}</p>
              <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-950 leading-relaxed">
                <strong className="block mb-1 font-semibold">Observasi Fisik Lapangan:</strong>
                {activeCase.physicalObservation}
              </div>
            </div>

            {/* Prenumbered Document Evidence Artifact */}
            <div className="border border-slate-300 rounded-lg overflow-hidden bg-[#fffdf8]">
              <div className="px-3.5 py-2 bg-slate-100 border-b border-slate-300 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 font-semibold text-xs text-slate-800">
                  <FileText className="w-3.5 h-3.5 text-slate-600" />
                  <span>{activeCase.documentEvidence.title}</span>
                </div>
                <span className="font-mono-code text-[11px] font-semibold text-red-700">
                  {activeCase.documentEvidence.docNumber}
                </span>
              </div>
              <div className="p-3.5 space-y-2 text-xs">
                <div className="grid grid-cols-2 gap-2 text-slate-600">
                  <div>
                    <span className="text-slate-400 block">Dari:</span>
                    <span className="font-medium text-slate-800">{activeCase.documentEvidence.fromDept}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Ke:</span>
                    <span className="font-medium text-slate-800">{activeCase.documentEvidence.toDept}</span>
                  </div>
                </div>
                <div className="pt-1 border-t border-slate-200">
                  <span className="text-slate-400 block">Otorisasi:</span>
                  <span className="font-medium text-red-700">
                    {activeCase.documentEvidence.authorizedBy}
                  </span>
                </div>
                <div className="pt-1 border-t border-slate-200 space-y-1">
                  {activeCase.documentEvidence.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between gap-2 py-0.5">
                      <span className="font-medium text-slate-800">{item.name}</span>
                      <span className="font-mono-code text-slate-600 shrink-0">{item.qty}</span>
                    </div>
                  ))}
                </div>
                {activeCase.documentEvidence.defectNote && (
                  <div className="mt-2 pt-2 border-t border-dashed border-red-300 text-red-800 font-medium">
                    Temuan Dokumen: {activeCase.documentEvidence.defectNote}
                  </div>
                )}
              </div>
            </div>

            {/* Segregation of Duties Matrix if present */}
            {activeCase.sodMatrix && (
              <div className="border border-slate-200 rounded-lg overflow-hidden">
                <div className="px-3 py-2 bg-slate-100 text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>Matriks Pemisahan Tugas (Segregation of Duties)</span>
                </div>
                <div className="divide-y divide-slate-200 text-xs">
                  {activeCase.sodMatrix.map((row, idx) => (
                    <div key={idx} className="p-2.5 flex items-center justify-between gap-2">
                      <div>
                        <div className="font-semibold text-slate-800">{row.functionName}</div>
                        <div className="text-slate-500">Pelaksana: {row.assignedRole}</div>
                      </div>
                      <span className="text-red-700 font-semibold shrink-0">Bentrok Tugas</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Audit Practicum Decision Prompt */}
            <div className="pt-2 border-t border-slate-200 space-y-2.5">
              <div className="font-semibold text-slate-900 leading-snug">{activeCase.question}</div>
              <div className="space-y-2">
                {activeCase.options.map((opt) => {
                  const isChosen = chosenOptionId === opt.id;
                  let styleClass =
                    'border-slate-300 bg-white hover:bg-slate-50 text-slate-800';
                  if (chosenOption) {
                    if (opt.isCorrect) {
                      styleClass = 'border-emerald-500 bg-emerald-50 text-emerald-950';
                    } else if (isChosen && !opt.isCorrect) {
                      styleClass = 'border-red-500 bg-red-50 text-red-950';
                    } else {
                      styleClass = 'border-slate-200 bg-slate-50 text-slate-400';
                    }
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={Boolean(chosenOption)}
                      onClick={() => onAnswerCase(activeCase.id, opt.id)}
                      className={`w-full text-left p-3 rounded-lg border text-xs leading-relaxed transition-colors cursor-pointer disabled:cursor-default ${styleClass}`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              {chosenOption && (
                <div
                  className={`p-3.5 rounded-lg border text-xs leading-relaxed space-y-2 ${
                    chosenOption.isCorrect
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                      : 'bg-red-50 border-red-300 text-red-950'
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-bold">
                    {chosenOption.isCorrect ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>Analisis Audit Tepat</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4 text-red-600 shrink-0" />
                        <span>Perlu Penelaahan Ulang</span>
                      </>
                    )}
                  </div>
                  <p>{chosenOption.feedback}</p>
                  <div className="pt-2 border-t border-black/10">
                    <strong className="block mb-0.5">Rekomendasi Kertas Kerja:</strong>
                    {activeCase.recommendation}
                  </div>
                </div>
              )}
            </div>
          </>
        ) : zone ? (
          <>
            {/* Zone Profile View */}
            <div className="flex items-center gap-2 text-xs text-slate-500 pb-3 border-b border-slate-200">
              <Lock className="w-3.5 h-3.5 text-slate-600 shrink-0" />
              <span>{zone.accessRestriction}</span>
            </div>

            <p className="leading-relaxed text-slate-800">{zone.description}</p>

            <div>
              <div className="text-xs font-semibold text-slate-500 mb-1.5">Penanggung Jawab Zona</div>
              <div className="text-sm font-semibold text-slate-900">{zone.custodianRole}</div>
            </div>

            <div>
              <div className="text-xs font-semibold text-slate-500 mb-1.5">Material & Output Fisik</div>
              <ul className="space-y-1 text-xs text-slate-700 list-disc pl-4">
                {zone.materialsOrOutput.map((m, idx) => (
                  <li key={idx}>{m}</li>
                ))}
              </ul>
            </div>

            <div>
              <div className="text-xs font-semibold text-slate-500 mb-1.5">Dokumen Pengendalian Kunci</div>
              <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs font-mono-code font-semibold text-blue-700">
                {zone.keyDocuments.map((d, idx) => (
                  <span key={idx}>· {d}</span>
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs font-semibold text-slate-500 mb-1.5">Titik Pengendalian Internal</div>
              <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-4">
                {zone.internalControls.map((ctrl, idx) => (
                  <li key={idx}>{ctrl}</li>
                ))}
              </ul>
            </div>

            {relatedCases.length > 0 && (
              <div className="pt-3 border-t border-slate-200">
                <div className="text-xs font-semibold text-slate-500 mb-2">
                  Temuan Praktikum Audit di Zona Ini
                </div>
                {relatedCases.map((rc) => {
                  const isDone = Boolean(answeredCases[rc.id]);
                  return (
                    <button
                      key={rc.id}
                      type="button"
                      onClick={() => onSelectCase(rc.id)}
                      className="w-full text-left p-3 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 transition-colors flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <ShieldAlert className="w-4 h-4 text-red-600 shrink-0" />
                        <div>
                          <div className="text-xs font-bold text-slate-900">
                            {rc.code} · {rc.title}
                          </div>
                          <div className="text-[11px] text-slate-600">{rc.category}</div>
                        </div>
                      </div>
                      <span className="text-xs font-semibold text-red-700 shrink-0">
                        {isDone ? 'Selesai' : 'Periksa'}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </>
        ) : null}
      </div>
    </aside>
  );
};
