import React from 'react';
import {
  Camera,
  ChevronDown,
  ChevronUp,
  Eye,
  Layers,
  PanelRight,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  TIMELINE_BEATS,
  type CameraPresetId,
  type FlowFilterMode,
  type VisualStyleMode,
} from '../data/auditData';

interface ControlDockProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  playing: boolean;
  onTogglePlay: () => void;
  simTime: number;
  onScrubTime: (t: number) => void;
  speed: number;
  onChangeSpeed: (spd: number) => void;
  showAudited: boolean;
  onToggleAudited: (audited: boolean) => void;
  exploded: number;
  onChangeExploded: (val: number) => void;
  cameraPreset: CameraPresetId;
  onSelectCamera: (preset: CameraPresetId) => void;
  flowFilter: FlowFilterMode;
  onSelectFlowFilter: (mode: FlowFilterMode) => void;
  visualStyle: VisualStyleMode;
  onSelectVisualStyle: (style: VisualStyleMode) => void;
  muted: boolean;
  onToggleMute: () => void;
  inspectorOpen: boolean;
  onToggleInspector: () => void;
}

export const ControlDock: React.FC<ControlDockProps> = ({
  collapsed,
  onToggleCollapse,
  playing,
  onTogglePlay,
  simTime,
  onScrubTime,
  speed,
  onChangeSpeed,
  showAudited,
  onToggleAudited,
  exploded,
  onChangeExploded,
  cameraPreset,
  onSelectCamera,
  flowFilter,
  onSelectFlowFilter,
  visualStyle,
  onSelectVisualStyle,
  muted,
  onToggleMute,
  inspectorOpen,
  onToggleInspector,
}) => {
  const activeBeat =
    TIMELINE_BEATS.find((b) => simTime >= b.start && simTime < b.end) ||
    TIMELINE_BEATS[0];

  const cameraButtons: { id: CameraPresetId; label: string }[] = [
    { id: 'isometric', label: 'Isometrik 20.5°' },
    { id: 'stroked', label: 'Sudut 26°' },
    { id: 'vouching', label: 'Vouching' },
    { id: 'tracing', label: 'Tracing +Z' },
    { id: 'cashFraud', label: 'Kas & Fraud' },
    { id: 'auditBoard', label: 'Bab 16' },
  ];

  const flowButtons: { id: FlowFilterMode; label: string }[] = [
    { id: 'all', label: 'Semua' },
    { id: 'vouching', label: 'Vouching' },
    { id: 'tracing', label: 'Tracing' },
    { id: 'anomalies', label: '8 AJP' },
    { id: 'cashFraud', label: 'Lapping/Kas' },
  ];

  const styleButtons: { id: VisualStyleMode; label: string }[] = [
    { id: 'pbr', label: 'Studio PBR' },
    { id: 'toon', label: 'Stroked-Toon' },
    { id: 'pixel', label: 'Pixel Crisp' },
  ];

  return (
    <div
      className="fixed bottom-3 left-1/2 -translate-x-1/2 z-30 w-[min(940px,95vw)] transition-transform duration-300 ease-out pointer-events-none"
      style={{
        transform: collapsed
          ? 'translate(-50%, calc(100% - 28px))'
          : 'translate(-50%, 0)',
      }}
    >
      {/* Collapse / Expand Tab */}
      <div className="flex justify-center pointer-events-auto">
        <button
          type="button"
          onClick={onToggleCollapse}
          className="px-3 py-1 rounded-t-lg bg-zinc-900 text-white text-[11px] font-semibold flex items-center gap-1.5 shadow-md hover:bg-zinc-800 cursor-pointer"
        >
          {collapsed ? (
            <>
              <ChevronUp className="w-3.5 h-3.5" />
              Tampilkan Kontrol (H)
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5" />
              Sembunyikan Kontrol (H)
            </>
          )}
        </button>
      </div>

      {/* Main Dock Surface */}
      <div className="pointer-events-auto bg-[#ffffff]/96 border border-zinc-300 rounded-xl shadow-xl px-3 py-2.5 space-y-2 text-zinc-900">
        {/* Row 1: Timeline 46s + Playback + Unaudited/Audited + Inspector + Audio */}
        <div className="flex flex-wrap items-center gap-2 justify-between">
          <div className="flex items-center gap-1.5 flex-1 min-w-[240px]">
            <button
              type="button"
              onClick={onTogglePlay}
              title="Putar / Jeda Simulasi 46s (Space)"
              className="p-1.5 rounded-lg bg-zinc-900 text-white hover:bg-zinc-800 cursor-pointer shrink-0"
            >
              {playing ? (
                <Pause className="w-3.5 h-3.5" />
              ) : (
                <Play className="w-3.5 h-3.5" />
              )}
            </button>

            <button
              type="button"
              onClick={() =>
                onChangeSpeed(speed === 1 ? 2 : speed === 2 ? 0.5 : 1)
              }
              className="px-1.5 py-1 rounded bg-zinc-100 border border-zinc-300 text-[10px] font-bold tabular-nums hover:bg-zinc-200 cursor-pointer shrink-0"
            >
              {speed}x
            </button>

            <div className="flex-1 flex flex-col min-w-[120px]">
              <div className="flex items-center justify-between text-[10px] font-semibold text-zinc-700 mb-0.5">
                <span className="truncate pr-2">{activeBeat.title}</span>
                <span className="tabular-nums text-zinc-500 shrink-0">
                  {simTime.toFixed(1)}s / 46s
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={45.9}
                step={0.1}
                value={simTime}
                onChange={(e) => onScrubTime(parseFloat(e.target.value))}
                aria-label="Timeline Siklus Audit 46 Detik"
                className="w-full h-1.5 accent-zinc-900 cursor-pointer"
              />
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {/* Before / After Audit Toggle */}
            <div className="flex rounded-lg border border-zinc-300 overflow-hidden text-[11px] font-bold">
              <button
                type="button"
                onClick={() => onToggleAudited(false)}
                className={`px-2.5 py-1 cursor-pointer transition-colors ${
                  !showAudited
                    ? 'bg-blue-700 text-white'
                    : 'bg-zinc-50 text-zinc-700 hover:bg-zinc-100'
                }`}
              >
                Pra-Audit
              </button>
              <button
                type="button"
                onClick={() => onToggleAudited(true)}
                className={`px-2.5 py-1 cursor-pointer transition-colors ${
                  showAudited
                    ? 'bg-emerald-700 text-white'
                    : 'bg-zinc-50 text-zinc-700 hover:bg-zinc-100'
                }`}
              >
                Audited (Post-AJP)
              </button>
            </div>

            <button
              type="button"
              onClick={onToggleInspector}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border flex items-center gap-1 cursor-pointer transition-colors ${
                inspectorOpen
                  ? 'bg-zinc-900 text-white border-zinc-900'
                  : 'bg-white text-zinc-800 border-zinc-300 hover:bg-zinc-100'
              }`}
            >
              <PanelRight className="w-3.5 h-3.5" />
              Panel KKP
            </button>

            <button
              type="button"
              onClick={onToggleMute}
              title={muted ? 'Aktifkan Suara' : 'Bisukan Suara'}
              className="p-1.5 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-100 text-zinc-700 cursor-pointer"
            >
              {muted ? (
                <VolumeX className="w-3.5 h-3.5" />
              ) : (
                <Volume2 className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>

        {/* Row 2: Camera Presets + Flow Filter + Visual Style + Exploded Slider */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-zinc-200 text-[10px]">
          {/* Camera */}
          <div className="flex items-center gap-1 flex-wrap">
            <span className="font-bold text-zinc-500 flex items-center gap-1 mr-0.5">
              <Camera className="w-3 h-3" />
              Kamera:
            </span>
            {cameraButtons.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => onSelectCamera(c.id)}
                className={`px-2 py-0.5 rounded font-semibold border cursor-pointer transition-colors ${
                  cameraPreset === c.id
                    ? 'bg-zinc-900 text-white border-zinc-900'
                    : 'bg-zinc-50 text-zinc-700 border-zinc-200 hover:bg-zinc-200/70'
                }`}
              >
                {c.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => onSelectCamera('isometric')}
              title="Reset Kamera Isometrik (R)"
              className="p-1 rounded border border-zinc-200 bg-zinc-50 hover:bg-zinc-200 text-zinc-700 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
            </button>
          </div>

          {/* Flow Mode */}
          <div className="flex items-center gap-1 flex-wrap">
            <span className="font-bold text-zinc-500 flex items-center gap-1 mr-0.5">
              <Eye className="w-3 h-3" />
              Alur:
            </span>
            {flowButtons.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => onSelectFlowFilter(f.id)}
                className={`px-2 py-0.5 rounded font-semibold border cursor-pointer transition-colors ${
                  flowFilter === f.id
                    ? 'bg-blue-700 text-white border-blue-700'
                    : 'bg-zinc-50 text-zinc-700 border-zinc-200 hover:bg-zinc-200/70'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Style + Exploded */}
          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center gap-1">
              {styleButtons.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => onSelectVisualStyle(s.id)}
                  className={`px-1.5 py-0.5 rounded font-semibold border cursor-pointer transition-colors ${
                    visualStyle === s.id
                      ? 'bg-amber-700 text-white border-amber-700'
                      : 'bg-zinc-50 text-zinc-700 border-zinc-200 hover:bg-zinc-200/70'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5 pl-1 border-l border-zinc-200">
              <Layers className="w-3 h-3 text-zinc-500" />
              <span className="font-bold text-zinc-600">Ledak:</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={exploded}
                onChange={(e) => onChangeExploded(parseFloat(e.target.value))}
                aria-label="Pemisahan Lapisan Diorama (Exploded View)"
                className="w-16 h-1.5 accent-zinc-900 cursor-pointer"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
