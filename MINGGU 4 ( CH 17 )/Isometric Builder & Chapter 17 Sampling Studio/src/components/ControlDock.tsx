import React, { useState } from 'react';
import {
  Box,
  Camera,
  ChevronDown,
  ChevronUp,
  Code2,
  Download,
  GitBranch,
  Grid,
  Layers,
  MousePointer2,
  Move,
  PlusSquare,
  RotateCcw,
  Sliders,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  AuditComputedResult,
  AuditSimulationParams,
  BuilderTool,
  CameraPreset,
  EvalMethod,
  NodeRole,
  SceneTheme,
} from '../types/auditArch';
import { ROLE_META } from '../data/chapter17Data';

type DockTab = 'builder' | 'simulasi' | 'tampilan' | 'ekspor';

interface ControlDockProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  activeTool: BuilderTool;
  onChangeTool: (tool: BuilderTool) => void;
  placeRole: NodeRole;
  onChangePlaceRole: (role: NodeRole) => void;
  connectFlowType: NodeRole;
  onChangeConnectFlowType: (role: NodeRole) => void;
  gridSnap: boolean;
  onToggleGridSnap: () => void;
  onLoadPreset: (preset: 'full' | 'grupA' | 'blank') => void;
  simParams: AuditSimulationParams;
  simResult: AuditComputedResult;
  onUpdateSimParams: (patch: Partial<AuditSimulationParams>) => void;
  onOpenSimDrawer: () => void;
  cameraPreset: CameraPreset;
  onSelectCameraPreset: (preset: CameraPreset) => void;
  isOrthographic: boolean;
  onToggleOrthographic: () => void;
  explodedFactor: number;
  onChangeExploded: (v: number) => void;
  autoRotate: boolean;
  onToggleAutoRotate: () => void;
  showLabels3D: boolean;
  onToggleLabels3D: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  sceneTheme: SceneTheme;
  onChangeSceneTheme: (theme: SceneTheme) => void;
  onOpenMermaidModal: () => void;
  onCaptureScreenshot: () => void;
}

export const ControlDock: React.FC<ControlDockProps> = ({
  collapsed,
  onToggleCollapse,
  activeTool,
  onChangeTool,
  placeRole,
  onChangePlaceRole,
  connectFlowType,
  onChangeConnectFlowType,
  gridSnap,
  onToggleGridSnap,
  onLoadPreset,
  simParams,
  simResult,
  onUpdateSimParams,
  onOpenSimDrawer,
  cameraPreset,
  onSelectCameraPreset,
  isOrthographic,
  onToggleOrthographic,
  explodedFactor,
  onChangeExploded,
  autoRotate,
  onToggleAutoRotate,
  showLabels3D,
  onToggleLabels3D,
  soundEnabled,
  onToggleSound,
  sceneTheme,
  onChangeSceneTheme,
  onOpenMermaidModal,
  onCaptureScreenshot,
}) => {
  const [activeTab, setActiveTab] = useState<DockTab>('builder');

  const roles: NodeRole[] = ['input', 'core', 'method', 'decision', 'reject'];

  return (
    <div
      className="fixed bottom-4 left-1/2 z-20 w-[min(940px,95vw)] transition-transform duration-200 ease-out pointer-events-none"
      style={{
        transform: collapsed
          ? 'translate(-50%, calc(100% + 20px))'
          : 'translate(-50%, 0)',
      }}
    >
      {/* Collapse / Expand toggle anchored on top edge */}
      <div className="flex justify-center mb-1.5 pointer-events-auto">
        <button
          type="button"
          onClick={onToggleCollapse}
          style={{
            transform: collapsed ? 'translateY(-44px)' : 'translateY(0)',
          }}
          className="flex items-center gap-1.5 px-3 py-1 text-xs font-medium text-slate-200 bg-[#0d1526] border border-slate-700/80 rounded-lg hover:bg-slate-800 transition-all whitespace-nowrap shrink-0 cursor-pointer shadow-lg"
          title="Tekan H untuk menyembunyikan atau menampilkan panel"
        >
          {collapsed ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          <span>{collapsed ? 'Tampilkan Kontrol (H)' : 'Sembunyikan Kontrol (H)'}</span>
        </button>
      </div>

      {/* Main Dock Container (Solid/RGBA dark surface, NO backdrop-filter over WebGL) */}
      <div className="pointer-events-auto bg-[#0b1220]/95 border border-slate-700/80 rounded-xl shadow-2xl overflow-hidden">
        {/* Top Tab Row + Quick Live Verdict Summary */}
        <div className="flex items-center justify-between gap-4 px-3 py-2 border-b border-slate-800 bg-[#080e1a]/95">
          <div className="flex items-center gap-1">
            {(
              [
                { id: 'builder', label: 'Builder 3D', icon: Box },
                { id: 'simulasi', label: 'Simulasi Ch.17', icon: Sliders },
                { id: 'tampilan', label: 'Kamera & 3D', icon: Camera },
                { id: 'ekspor', label: 'Mermaid & Ekspor', icon: Code2 },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60 border border-transparent'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Unboxed tabular summary + quick detail drawer trigger */}
          <div className="hidden md:flex items-center gap-3 text-xs text-slate-300 tabular-nums shrink-0">
            <span>
              n = <strong className="font-mono text-cyan-300">{simResult.effectiveSampleSize}</strong>
            </span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span>
              TM <strong className="font-mono text-slate-100">${simParams.tolerableMisstatement.toLocaleString()}</strong>
            </span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span
              className={`font-semibold ${
                simResult.isAccepted ? 'text-emerald-400' : 'text-red-400'
              }`}
            >
              {simResult.isAccepted ? 'Diterima' : 'Ditolak (Loop)'}
            </span>
            <button
              type="button"
              onClick={onOpenSimDrawer}
              className="px-2.5 py-1 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-md whitespace-nowrap shrink-0 cursor-pointer"
            >
              Panel Detail
            </button>
          </div>
        </div>

        {/* Active Tab Controls */}
        <div className="px-3 py-2.5">
          {activeTab === 'builder' && (
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              {/* Tools */}
              <div className="flex items-center gap-1 bg-slate-900/90 p-1 rounded-lg border border-slate-800">
                {(
                  [
                    { id: 'inspect', label: 'Inspeksi', icon: MousePointer2 },
                    { id: 'place', label: 'Tambah', icon: PlusSquare },
                    { id: 'move', label: 'Pindah', icon: Move },
                    { id: 'connect', label: 'Alur', icon: GitBranch },
                    { id: 'delete', label: 'Hapus', icon: Trash2 },
                  ] as const
                ).map((tool) => {
                  const Icon = tool.icon;
                  const active = activeTool === tool.id;
                  return (
                    <button
                      key={tool.id}
                      type="button"
                      onClick={() => onChangeTool(tool.id)}
                      className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? tool.id === 'delete'
                            ? 'bg-red-500/20 text-red-300 border border-red-500/40'
                            : 'bg-cyan-500 text-slate-950 font-semibold'
                          : 'text-slate-300 hover:text-white hover:bg-slate-800'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{tool.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Contextual Sub-Palette for Place or Connect */}
              {activeTool === 'place' && (
                <div className="flex items-center gap-1 bg-slate-900/90 p-1 rounded-lg border border-slate-800">
                  {roles.map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => onChangePlaceRole(r)}
                      className={`flex items-center gap-1.5 px-2 py-1 text-xs rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        placeRole === r
                          ? 'bg-slate-700 text-white font-semibold'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-sm shrink-0"
                        style={{ backgroundColor: ROLE_META[r].colorHex }}
                      />
                      <span>
                        {r === 'input'
                          ? 'Input'
                          : r === 'core'
                            ? 'Inti'
                            : r === 'method'
                              ? 'Metode'
                              : r === 'decision'
                                ? 'Keputusan'
                                : 'Loop'}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {activeTool === 'connect' && (
                <div className="flex items-center gap-1 bg-slate-900/90 p-1 rounded-lg border border-slate-800">
                  {roles.map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => onChangeConnectFlowType(r)}
                      className={`flex items-center gap-1.5 px-2 py-1 text-xs rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        connectFlowType === r
                          ? 'bg-slate-700 text-white font-semibold'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-sm shrink-0"
                        style={{ backgroundColor: ROLE_META[r].colorHex }}
                      />
                      <span>
                        {r === 'reject' ? 'Merah Putus' : r === 'input' ? 'Biru' : r === 'core' ? 'Sian' : r === 'method' ? 'Hijau' : 'Amber'}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {/* Grid Snap + Architecture Presets */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={onToggleGridSnap}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    gridSnap
                      ? 'bg-slate-800 text-cyan-300 border-cyan-500/40'
                      : 'bg-slate-900 text-slate-400 border-slate-800'
                  }`}
                >
                  <Grid className="w-3.5 h-3.5" />
                  <span>Snap {gridSnap ? 'Aktif' : 'Bebas'}</span>
                </button>

                <div className="flex items-center gap-1 bg-slate-900/90 p-1 rounded-lg border border-slate-800">
                  <button
                    type="button"
                    onClick={() => onLoadPreset('full')}
                    className="px-2 py-1 text-xs text-slate-300 hover:text-white hover:bg-slate-800 rounded whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Ch.17 Penuh
                  </button>
                  <button
                    type="button"
                    onClick={() => onLoadPreset('grupA')}
                    className="px-2 py-1 text-xs text-slate-300 hover:text-white hover:bg-slate-800 rounded whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Grup A (L1–9)
                  </button>
                  <button
                    type="button"
                    onClick={() => onLoadPreset('blank')}
                    className="px-2 py-1 text-xs text-slate-400 hover:text-white hover:bg-slate-800 rounded whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Kosong
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'simulasi' && (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 items-center">
              {/* Eval Method Branch */}
              <div className="col-span-2 sm:col-span-1">
                <label className="block text-[11px] text-slate-400 mb-1">Metode Langkah 12</label>
                <div className="flex bg-slate-900 p-0.5 rounded-md border border-slate-800">
                  {(
                    [
                      { id: 'nonstat', label: 'Nonstat' },
                      { id: 'mus', label: 'MUS' },
                      { id: 'variables', label: 'Var' },
                    ] as Array<{ id: EvalMethod; label: string }>
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => onUpdateSimParams({ evalMethod: m.id })}
                      className={`flex-1 py-1 text-[11px] font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                        simParams.evalMethod === m.id
                          ? 'bg-emerald-500 text-slate-950 font-semibold'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Population Slider */}
              <div>
                <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                  <span>Populasi</span>
                  <span className="font-mono text-slate-200">${simParams.populationValue.toLocaleString()}</span>
                </div>
                <input
                  type="range"
                  min={50000}
                  max={500000}
                  step={5000}
                  value={simParams.populationValue}
                  onChange={(e) => onUpdateSimParams({ populationValue: Number(e.target.value) })}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
              </div>

              {/* TM Slider */}
              <div>
                <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                  <span>TM</span>
                  <span className="font-mono text-slate-200">${simParams.tolerableMisstatement.toLocaleString()}</span>
                </div>
                <input
                  type="range"
                  min={5000}
                  max={45000}
                  step={1000}
                  value={simParams.tolerableMisstatement}
                  onChange={(e) => onUpdateSimParams({ tolerableMisstatement: Number(e.target.value) })}
                  className="w-full accent-blue-400 cursor-pointer"
                />
              </div>

              {/* ARIA Slider */}
              <div>
                <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                  <span>ARIA (CF {simResult.confidenceFactor})</span>
                  <span className="font-mono text-slate-200">{simParams.ariaPercent}%</span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={35}
                  step={1}
                  value={simParams.ariaPercent}
                  onChange={(e) => onUpdateSimParams({ ariaPercent: Number(e.target.value) })}
                  className="w-full accent-blue-400 cursor-pointer"
                />
              </div>

              {/* Found Misstatement Slider */}
              <div>
                <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                  <span>Salah Saji Sampel</span>
                  <span className="font-mono text-amber-300">${simParams.sampleMisstatement.toLocaleString()}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={9000}
                  step={200}
                  value={simParams.sampleMisstatement}
                  onChange={(e) =>
                    onUpdateSimParams({
                      sampleMisstatement: Number(e.target.value),
                      populationCorrected: false,
                    })
                  }
                  className="w-full accent-amber-400 cursor-pointer"
                />
              </div>
            </div>
          )}

          {activeTab === 'tampilan' && (
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              {/* Camera Presets */}
              <div className="flex items-center gap-1 bg-slate-900/90 p-1 rounded-lg border border-slate-800">
                {(
                  [
                    { id: 'isometric', label: 'Isometrik' },
                    { id: 'top', label: 'Atas' },
                    { id: 'side', label: 'Samping' },
                    { id: 'fase1', label: 'Fase 1 (Grup A)' },
                    { id: 'evaluasi', label: 'Evaluasi' },
                  ] as Array<{ id: CameraPreset; label: string }>
                ).map((cam) => (
                  <button
                    key={cam.id}
                    type="button"
                    onClick={() => onSelectCameraPreset(cam.id)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      cameraPreset === cam.id
                        ? 'bg-cyan-500/25 text-cyan-300'
                        : 'text-slate-300 hover:text-white hover:bg-slate-800'
                    }`}
                  >
                    {cam.label}
                  </button>
                ))}
              </div>

              {/* Exploded View Slider */}
              <div className="flex items-center gap-2 min-w-[165px]">
                <Layers className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="text-xs text-slate-300 whitespace-nowrap">Exploded</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.02}
                  value={explodedFactor}
                  onChange={(e) => onChangeExploded(Number(e.target.value))}
                  className="w-24 accent-cyan-400 cursor-pointer"
                />
              </div>

              {/* View & Audio Switches */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={onToggleOrthographic}
                  className="px-2.5 py-1 text-xs font-medium bg-slate-900 border border-slate-700 text-slate-200 hover:bg-slate-800 rounded-md whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {isOrthographic ? 'Ortho Iso' : 'Perspektif'}
                </button>
                <button
                  type="button"
                  onClick={onToggleAutoRotate}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md border whitespace-nowrap shrink-0 cursor-pointer ${
                    autoRotate
                      ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                      : 'bg-slate-900 text-slate-400 border-slate-700'
                  }`}
                >
                  Putar
                </button>
                <button
                  type="button"
                  onClick={onToggleLabels3D}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md border whitespace-nowrap shrink-0 cursor-pointer ${
                    showLabels3D
                      ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                      : 'bg-slate-900 text-slate-400 border-slate-700'
                  }`}
                >
                  Label 3D
                </button>
                <button
                  type="button"
                  onClick={onToggleSound}
                  className="p-1.5 bg-slate-900 border border-slate-700 text-slate-300 hover:text-white rounded-md cursor-pointer"
                  title={soundEnabled ? 'Matikan Audio' : 'Aktifkan Audio'}
                >
                  {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                </button>

                {/* Theme selector */}
                <select
                  value={sceneTheme}
                  onChange={(e) => onChangeSceneTheme(e.target.value as SceneTheme)}
                  className="px-2 py-1 text-xs bg-slate-900 border border-slate-700 text-slate-200 rounded-md cursor-pointer"
                >
                  <option value="night-terminal">Night Terminal</option>
                  <option value="blueprint">Blueprint</option>
                  <option value="studio-slate">Studio Slate</option>
                </select>
              </div>
            </div>
          )}

          {activeTab === 'ekspor' && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-slate-400">
                Sinkronisasi langsung model 3D ke sintaks standar Mermaid <span className="font-mono text-slate-200">flowchart LR</span> & ekspor tangkapan kanvas.
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onOpenMermaidModal}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-cyan-500 text-slate-950 hover:bg-cyan-400 rounded-md whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Code2 className="w-3.5 h-3.5" />
                  <span>Lihat Kode Mermaid & Matriks</span>
                </button>
                <button
                  type="button"
                  onClick={onCaptureScreenshot}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-800 text-slate-100 hover:bg-slate-700 border border-slate-700 rounded-md whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Unduh PNG 3D</span>
                </button>
                <button
                  type="button"
                  onClick={() => onLoadPreset('full')}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-900 text-slate-300 hover:text-white border border-slate-700 rounded-md whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Default</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
