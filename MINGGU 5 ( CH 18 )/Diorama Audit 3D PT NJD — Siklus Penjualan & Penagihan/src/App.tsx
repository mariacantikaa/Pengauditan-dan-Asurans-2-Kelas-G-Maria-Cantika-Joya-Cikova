import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  DIORAMA_HOTSPOTS,
  ENTITY_PROFILE,
  KKP_COLORS,
  PROPOSED_AJPS,
  formatIDR,
  type CameraPresetId,
  type FlowFilterMode,
  type VisualStyleMode,
} from './data/auditData';
import { soundEngine } from './audio/soundEngine';
import { DioramaEngine } from './three/DioramaEngine';
import { ControlDock } from './components/ControlDock';
import { InspectorDrawer, type InspectorTab } from './components/InspectorDrawer';

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<DioramaEngine | null>(null);

  const [entered, setEntered] = useState(false);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('focus');

  const [selectedHotspotId, setSelectedHotspotId] =
    useState<string>('zone-financials');
  const [selectedAjpId, setSelectedAjpId] = useState<string | null>(null);
  const [hoveredLabel, setHoveredLabel] = useState<string | null>(null);

  const [playing, setPlaying] = useState(true);
  const [simTime, setSimTime] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [showAudited, setShowAudited] = useState(false);
  const [exploded, setExploded] = useState(0);
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>('isometric');
  const [flowFilter, setFlowFilter] = useState<FlowFilterMode>('all');
  const [visualStyle, setVisualStyle] = useState<VisualStyleMode>('pbr');
  const [muted, setMuted] = useState(false);
  const [verifiedAjps, setVerifiedAjps] = useState<Record<string, boolean>>({});

  const handleSelectHotspot = useCallback(
    (hotspotId: string, ajpId?: string) => {
      const hotspot = DIORAMA_HOTSPOTS.find((h) => h.id === hotspotId);
      const ajp = ajpId ? PROPOSED_AJPS.find((a) => a.id === ajpId) : null;

      setSelectedHotspotId(hotspotId);
      setSelectedAjpId(ajpId || null);
      setInspectorTab('focus');
      setInspectorOpen(true);

      soundEngine.playSelect(Boolean(ajp || hotspot?.kkpColor === 'anomaly'));

      if (engineRef.current) {
        engineRef.current.setActiveAjp(ajpId || null);
        if (ajp) {
          engineRef.current.focusPosition(ajp.worldPos, [9, 8.5, 9.5]);
        } else if (hotspot) {
          engineRef.current.focusPosition(hotspot.position, hotspot.cameraOffset);
        }
      }
    },
    [],
  );

  const handleHoverHotspot = useCallback(
    (hotspotId: string | null, ajpId?: string) => {
      if (!hotspotId) {
        setHoveredLabel(null);
        return;
      }
      if (ajpId) {
        const ajp = PROPOSED_AJPS.find((a) => a.id === ajpId);
        if (ajp) {
          setHoveredLabel(
            `${ajp.id}: ${ajp.customerOrEntity} (${formatIDR(ajp.amount, true)})`,
          );
          return;
        }
      }
      const hotspot = DIORAMA_HOTSPOTS.find((h) => h.id === hotspotId);
      setHoveredLabel(hotspot ? hotspot.label : null);
    },
    [],
  );

  const callbacksRef = useRef({
    onSelectHotspot: handleSelectHotspot,
    onHoverHotspot: handleHoverHotspot,
    onTimeUpdate: (t: number) => setSimTime(t),
  });

  useEffect(() => {
    callbacksRef.current = {
      onSelectHotspot: handleSelectHotspot,
      onHoverHotspot: handleHoverHotspot,
      onTimeUpdate: (t: number) => setSimTime(t),
    };
  }, [handleSelectHotspot, handleHoverHotspot]);

  // Initialize isolated Three.js canvas once
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const engine = new DioramaEngine(container, {
      onSelectHotspot: (id, ajp) => callbacksRef.current.onSelectHotspot(id, ajp),
      onHoverHotspot: (id, ajp) => callbacksRef.current.onHoverHotspot(id, ajp),
      onTimeUpdate: (t) => callbacksRef.current.onTimeUpdate(t),
    });
    engineRef.current = engine;

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  const handleToggleAudited = useCallback((val: boolean) => {
    setShowAudited(val);
    engineRef.current?.setShowAudited(val);
    soundEngine.playToggleAudited(val);
  }, []);

  const handleSelectCamera = useCallback((preset: CameraPresetId) => {
    setCameraPreset(preset);
    engineRef.current?.setCameraPreset(preset);
    soundEngine.playCameraGlide();
  }, []);

  const handleTogglePlay = useCallback(() => {
    setPlaying((prev) => {
      const next = !prev;
      engineRef.current?.setPlaying(next);
      return next;
    });
  }, []);

  const handleSelectAjp = useCallback((ajpId: string) => {
    const ajp = PROPOSED_AJPS.find((a) => a.id === ajpId);
    if (!ajp) return;
    setSelectedHotspotId(ajp.targetZoneId);
    setSelectedAjpId(ajp.id);
    setInspectorTab('focus');
    setInspectorOpen(true);
    engineRef.current?.setActiveAjp(ajp.id);
    engineRef.current?.focusPosition(ajp.worldPos, [9, 8.5, 9.5]);
    soundEngine.playSelect(true);
  }, []);

  const handleVerifyAjp = useCallback((ajpId: string) => {
    setVerifiedAjps((prev) => {
      const next = !prev[ajpId];
      soundEngine.playStamp(next);
      return { ...prev, [ajpId]: next };
    });
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (!entered && (e.key === 'Enter' || e.code === 'Space')) {
        e.preventDefault();
        setEntered(true);
        soundEngine.playToggleAudited(true);
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        handleTogglePlay();
      } else if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((prev) => !prev);
      } else if (e.key === 'r' || e.key === 'R') {
        handleSelectCamera('isometric');
      } else if (e.key === 'e' || e.key === 'E') {
        handleToggleAudited(!showAudited);
      } else if (e.key === '1') {
        handleSelectCamera('isometric');
      } else if (e.key === '2') {
        handleSelectCamera('stroked');
      } else if (e.key === '3') {
        handleSelectCamera('vouching');
      } else if (e.key === '4') {
        handleSelectCamera('tracing');
      } else if (e.key === '5') {
        handleSelectCamera('cashFraud');
      } else if (e.key === '6') {
        handleSelectCamera('auditBoard');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    entered,
    handleSelectCamera,
    handleToggleAudited,
    handleTogglePlay,
    showAudited,
  ]);

  const verifiedCount = Object.values(verifiedAjps).filter(Boolean).length;

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-[#f7f7f5]">
      {/* Isolated WebGL Mount (never re-rendered on React HUD state updates) */}
      <div
        ref={mountRef}
        className="absolute inset-0 w-full h-full"
        aria-label="Kanvas Diorama 3D Isometrik PT NJD"
      />

      {/* Top-Left Minimal Spec & KKP Legend Cluster (Pointer-events: none wrapper) */}
      {entered && !dockCollapsed && (
        <header className="fixed top-3 left-3 z-20 pointer-events-none max-w-[calc(100vw-24px)]">
          <div className="pointer-events-auto inline-flex flex-col gap-1.5 bg-[#ffffff]/94 border border-zinc-300 rounded-xl px-3.5 py-2.5 shadow-md">
            <div className="flex items-center gap-2">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
                className="shrink-0"
              >
                <path
                  d="M12 2L21 7V17L12 22L3 17V7L12 2Z"
                  stroke="#18181b"
                  strokeWidth="2"
                  fill="#DCE6F1"
                />
                <path d="M12 22V12M12 12L21 7M12 12L3 7" stroke="#18181b" strokeWidth="1.6" />
              </svg>
              <div>
                <h1 className="text-xs font-extrabold tracking-tight text-zinc-900 leading-tight">
                  PT NJD · Diorama Audit Siklus Penjualan
                </h1>
                <p className="text-[10px] font-medium text-zinc-500 leading-tight">
                  Bab 14 & 16 · Tahun Buku 31 Des 2023 · Control Risk: HIGH
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-[10px] tabular-nums pt-0.5 border-t border-zinc-200">
              <span className="font-bold text-zinc-700">
                Piutang:{' '}
                <span className={showAudited ? 'text-emerald-700' : 'text-blue-700'}>
                  {showAudited ? 'Rp 645,5 Jt' : 'Rp 949,0 Jt'}
                </span>
              </span>
              <span className="text-zinc-300">|</span>
              <span className="font-bold text-zinc-700">
                Laba Bersih:{' '}
                <span className={showAudited ? 'text-emerald-700' : 'text-blue-700'}>
                  {showAudited ? 'Rp 48,5 Jt' : 'Rp 390,0 Jt'}
                </span>
              </span>
              <span className="text-zinc-300">|</span>
              <span className="font-bold text-orange-800">
                AJP: {verifiedCount}/8
              </span>
            </div>

            {/* Static KKP Color Swatch Legend */}
            <div className="flex items-center gap-2.5 text-[10px] font-semibold text-zinc-600">
              <span className="inline-flex items-center gap-1">
                <span
                  className="w-2.5 h-2.5 rounded-xs border border-zinc-400"
                  style={{ backgroundColor: KKP_COLORS.clientHex }}
                />
                Input Klien
              </span>
              <span className="inline-flex items-center gap-1">
                <span
                  className="w-2.5 h-2.5 rounded-xs border border-zinc-400"
                  style={{ backgroundColor: KKP_COLORS.validatedHex }}
                />
                Tervalidasi
              </span>
              <span className="inline-flex items-center gap-1">
                <span
                  className="w-2.5 h-2.5 rounded-xs border border-zinc-400"
                  style={{ backgroundColor: KKP_COLORS.anomalyHex }}
                />
                Anomali AJP
              </span>
            </div>
          </div>
        </header>
      )}

      {/* Top-Center Hover Pick Pill */}
      {entered && hoveredLabel && (
        <div className="fixed top-3 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
          <div className="px-3 py-1 rounded-full bg-zinc-900 text-white text-xs font-bold shadow-lg">
            Klik untuk inspeksi: {hoveredLabel}
          </div>
        </div>
      )}

      {/* Initial Title Overlay over Live 3D Isometric World */}
      {!entered && (
        <div className="fixed inset-0 z-40 pointer-events-none flex items-center justify-start p-6 sm:p-12">
          <div className="pointer-events-auto max-w-md bg-[#ffffff]/94 border border-zinc-300 rounded-2xl shadow-2xl p-6 space-y-4">
            {/* Bespoke inline SVG title lockup */}
            <div className="flex items-center gap-3">
              <svg
                width="44"
                height="44"
                viewBox="0 0 48 48"
                fill="none"
                aria-hidden="true"
              >
                <polygon
                  points="24,4 44,15 44,33 24,44 4,33 4,15"
                  fill="#DCE6F1"
                  stroke="#18181b"
                  strokeWidth="2.5"
                />
                <polygon
                  points="24,4 44,15 24,26 4,15"
                  fill="#E2EFDA"
                  stroke="#18181b"
                  strokeWidth="2"
                />
                <circle cx="24" cy="25" r="5.5" fill="#FCE4D6" stroke="#c2410c" strokeWidth="2" />
              </svg>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-widest text-zinc-500">
                  Simulasi Audit Interaktif 3D
                </div>
                <h1 className="text-xl font-black tracking-tight text-zinc-900">
                  {ENTITY_PROFILE.companyName}
                </h1>
              </div>
            </div>

            <p className="text-xs text-zinc-700 leading-relaxed">
              Diorama 3D isometrik lengkap Siklus Penjualan & Penagihan FY 2023:
              alur mundur <strong>Vouching</strong>, alur maju{' '}
              <strong>Tracing</strong> gudang, rekonsiliasi{' '}
              <strong>GL 1120 vs Sub-Ledger</strong> (Tie-In Rp 12 Jt),{' '}
              <strong>Proof of Cash & Lapping</strong> (Fraud Rp 55 Jt), serta
              seluruh <strong>8 Jurnal Penyesuaian (AJP-01 s.d. AJP-08)</strong>{' '}
              dan implikasi Bab 16.
            </p>

            <div className="grid grid-cols-3 gap-2 text-center text-[11px] tabular-nums">
              <div className="p-2 rounded-lg bg-[#DCE6F1]/75 border border-blue-200">
                <div className="text-[10px] text-zinc-600">Salah Saji Bruto</div>
                <div className="font-extrabold text-zinc-900">Rp 420,5 Jt</div>
              </div>
              <div className="p-2 rounded-lg bg-[#FCE4D6]/85 border border-orange-200">
                <div className="text-[10px] text-zinc-600">Fraud Kas</div>
                <div className="font-extrabold text-rose-800">Rp 55,0 Jt</div>
              </div>
              <div className="p-2 rounded-lg bg-[#E2EFDA]/85 border border-emerald-200">
                <div className="text-[10px] text-zinc-600">Total 8 AJP</div>
                <div className="font-extrabold text-emerald-900">Rp 483,5 Jt</div>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setEntered(true);
                  soundEngine.playToggleAudited(true);
                }}
                className="flex-1 py-2.5 px-4 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold shadow-md transition-colors cursor-pointer"
              >
                Masuk ke Diorama 3D
              </button>
              <button
                type="button"
                onClick={() => {
                  setEntered(true);
                  setInspectorOpen(true);
                  setInspectorTab('ajp');
                  soundEngine.playSelect(true);
                }}
                className="py-2.5 px-3.5 rounded-xl bg-white hover:bg-zinc-100 border border-zinc-300 text-zinc-900 text-xs font-bold transition-colors cursor-pointer"
              >
                Buka 8 AJP
              </button>
            </div>

            <div className="text-[10px] font-semibold text-zinc-500 pt-1 border-t border-zinc-200">
              Seret Orbit · Gulir Zoom · Klik Zona/AJP · Space Putar · E Pra/Pasca-Audit · H Sembunyikan HUD
            </div>
          </div>
        </div>
      )}

      {/* 360px Right-Side KKP Inspector Drawer */}
      {entered && (
        <InspectorDrawer
          open={inspectorOpen}
          onClose={() => setInspectorOpen(false)}
          activeTab={inspectorTab}
          onTabChange={setInspectorTab}
          selectedHotspotId={selectedHotspotId}
          selectedAjpId={selectedAjpId}
          onSelectHotspot={handleSelectHotspot}
          onSelectAjp={handleSelectAjp}
          showAudited={showAudited}
          onToggleAudited={handleToggleAudited}
          verifiedAjps={verifiedAjps}
          onVerifyAjp={handleVerifyAjp}
        />
      )}

      {/* Collapsible Bottom Control Dock */}
      {entered && (
        <ControlDock
          collapsed={dockCollapsed}
          onToggleCollapse={() => setDockCollapsed((p) => !p)}
          playing={playing}
          onTogglePlay={handleTogglePlay}
          simTime={simTime}
          onScrubTime={(t) => {
            setSimTime(t);
            engineRef.current?.setTime(t);
          }}
          speed={speed}
          onChangeSpeed={(spd) => {
            setSpeed(spd);
            engineRef.current?.setSpeed(spd);
          }}
          showAudited={showAudited}
          onToggleAudited={handleToggleAudited}
          exploded={exploded}
          onChangeExploded={(val) => {
            setExploded(val);
            engineRef.current?.setExploded(val);
          }}
          cameraPreset={cameraPreset}
          onSelectCamera={handleSelectCamera}
          flowFilter={flowFilter}
          onSelectFlowFilter={(mode) => {
            setFlowFilter(mode);
            engineRef.current?.setFlowFilter(mode);
            soundEngine.playSelect(false);
          }}
          visualStyle={visualStyle}
          onSelectVisualStyle={(style) => {
            setVisualStyle(style);
            engineRef.current?.setVisualStyle(style);
            soundEngine.playSelect(false);
          }}
          muted={muted}
          onToggleMute={() => {
            const next = !muted;
            setMuted(next);
            soundEngine.setMuted(next);
          }}
          inspectorOpen={inspectorOpen}
          onToggleInspector={() => {
            setInspectorOpen((p) => !p);
            soundEngine.playSelect(false);
          }}
        />
      )}
    </main>
  );
}
