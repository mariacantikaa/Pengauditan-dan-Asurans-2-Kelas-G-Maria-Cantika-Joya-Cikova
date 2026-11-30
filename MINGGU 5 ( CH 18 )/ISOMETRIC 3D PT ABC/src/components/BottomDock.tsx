import React from 'react';
import {
  Camera,
  ChevronDown,
  ChevronUp,
  Pause,
  Play,
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react';
import { CAMERA_PRESETS, OPERATIONAL_STAGES } from '../data/ptAbcData';
import { CameraPresetId, OperationalStageId } from '../types/audit';

interface BottomDockProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  activeStage: OperationalStageId;
  onSelectStage: (stage: OperationalStageId) => void;
  isPlayingFlow: boolean;
  onTogglePlayFlow: () => void;
  activePreset: CameraPresetId;
  onSelectPreset: (preset: CameraPresetId) => void;
  showControlsOverlay: boolean;
  onToggleControlsOverlay: () => void;
  showAuditPins: boolean;
  onToggleAuditPins: () => void;
  isIsometricLocked: boolean;
  onToggleIsometricLock: () => void;
}

export const BottomDock: React.FC<BottomDockProps> = ({
  collapsed,
  onToggleCollapse,
  activeStage,
  onSelectStage,
  isPlayingFlow,
  onTogglePlayFlow,
  activePreset,
  onSelectPreset,
  showControlsOverlay,
  onToggleControlsOverlay,
  showAuditPins,
  onToggleAuditPins,
  isIsometricLocked,
  onToggleIsometricLock,
}) => {
  const stageInfo = OPERATIONAL_STAGES.find((s) => s.id === activeStage)!;

  return (
    <div
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center pointer-events-none transition-transform duration-200"
      style={{
        width: 'min(940px, 95vw)',
        transform: collapsed ? 'translate(-50%, calc(100% - 34px))' : 'translate(-50%, 0)',
      }}
    >
      {/* Collapse / Expand Drawer Tab */}
      <button
        type="button"
        onClick={onToggleCollapse}
        className="pointer-events-auto inline-flex items-center gap-1.5 px-3.5 py-1 rounded-t-lg bg-slate-900 text-slate-100 text-xs font-medium border border-b-0 border-slate-700 hover:bg-slate-800 cursor-pointer"
        title="Tekan H untuk menyembunyikan atau menampilkan panel"
      >
        {collapsed ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        <span>{collapsed ? 'Tampilkan Kontrol (H)' : 'Sembunyikan Panel (H)'}</span>
      </button>

      {/* Main Dock Body */}
      <div className="pointer-events-auto w-full bg-white/95 border border-slate-300 rounded-xl shadow-xl p-3 flex flex-col gap-2.5">
        {/* Row 1: Operational Flow Stage Stepper */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200">
          <div className="flex items-center gap-1.5 overflow-x-auto">
            <button
              type="button"
              onClick={onTogglePlayFlow}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shrink-0 cursor-pointer"
              title={isPlayingFlow ? 'Jeda Simulasi Alur' : 'Jalankan Simulasi Alur'}
            >
              {isPlayingFlow ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isPlayingFlow ? 'Jeda' : 'Putar'}</span>
            </button>

            {OPERATIONAL_STAGES.map((stage) => {
              const active = stage.id === activeStage;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => onSelectStage(stage.id)}
                  className={`px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-amber-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {stage.title}
                </button>
              );
            })}
          </div>

          <div className="text-xs text-slate-600 hidden md:block truncate max-w-xs">
            <span className="font-semibold text-slate-800">{stageInfo.documentCode}</span>
          </div>
        </div>

        {/* Row 2: Camera Presets & Control Overlays */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 overflow-x-auto">
            <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 mr-1 shrink-0">
              <Camera className="w-3.5 h-3.5" />
              <span>Kamera:</span>
            </span>
            {(Object.keys(CAMERA_PRESETS) as CameraPresetId[]).map((pid) => {
              const preset = CAMERA_PRESETS[pid];
              const active = activePreset === pid;
              return (
                <button
                  key={pid}
                  type="button"
                  onClick={() => onSelectPreset(pid)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-slate-800 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={onToggleIsometricLock}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isIsometricLocked
                  ? 'bg-slate-900 text-amber-400 border-slate-900'
                  : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100'
              }`}
              title="Kunci sudut proyeksi Isometric 45° atau izinkan putar bebas"
            >
              {isIsometricLocked ? 'Kunci Isometrik' : 'Putar Bebas'}
            </button>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onToggleControlsOverlay}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                showControlsOverlay
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Gerbang Kontrol</span>
            </button>

            <button
              type="button"
              onClick={onToggleAuditPins}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                showAuditPins
                  ? 'bg-red-600 text-white border-red-600'
                  : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100'
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Pin Audit (6)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
