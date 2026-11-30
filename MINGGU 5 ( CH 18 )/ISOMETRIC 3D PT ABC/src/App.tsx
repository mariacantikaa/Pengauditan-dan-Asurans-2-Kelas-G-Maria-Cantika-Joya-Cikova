import { useEffect, useRef, useState } from 'react';
import {
  ClipboardList,
  FileCheck2,
  Home,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { synthAudio } from './audio/synthAudio';
import { BottomDock } from './components/BottomDock';
import { InspectionModal } from './components/InspectionModal';
import { StockOpnameModal } from './components/StockOpnameModal';
import { TitleOverlay } from './components/TitleOverlay';
import { WorkingPaperModal } from './components/WorkingPaperModal';
import { AUDIT_CASES, OPERATIONAL_STAGES, STOCK_OPNAME_ITEMS } from './data/ptAbcData';
import { FactorySceneController } from './three/factoryScene';
import {
  AppMode,
  CameraPresetId,
  GamePhase,
  OperationalStageId,
  ZoneId,
} from './types/audit';

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<FactorySceneController | null>(null);

  const [phase, setPhase] = useState<GamePhase>('title');
  const [mode, setMode] = useState<AppMode>('practicum');
  const [activeStage, setActiveStage] = useState<OperationalStageId>(1);
  const [isPlayingFlow, setIsPlayingFlow] = useState(true);
  const [activePreset, setActivePreset] = useState<CameraPresetId>('overview');
  const [dockCollapsed, setDockCollapsed] = useState(false);

  const [showControlsOverlay, setShowControlsOverlay] = useState(false);
  const [showAuditPins, setShowAuditPins] = useState(true);
  const [isIsometricLocked, setIsIsometricLocked] = useState(true);
  const [muted, setMuted] = useState(false);

  const [selectedZoneId, setSelectedZoneId] = useState<ZoneId | null>(null);
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);
  const [answeredCases, setAnsweredCases] = useState<Record<string, string>>({});
  const [verifiedOpnameIds, setVerifiedOpnameIds] = useState<string[]>([]);

  const [showOpnameModal, setShowOpnameModal] = useState(false);
  const [showWorkingPaper, setShowWorkingPaper] = useState(false);

  const [hoverTip, setHoverTip] = useState<{ label: string; x: number; y: number } | null>(
    null
  );

  // Mount Three.js scene once outside React state re-renders
  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    const controller = new FactorySceneController(container, {
      onSelectZone: (zoneId) => {
        synthAudio.playSelectZone();
        setSelectedCaseId(null);
        setSelectedZoneId(zoneId);
        controller.focusZone(zoneId);
      },
      onSelectAuditCase: (caseId) => {
        synthAudio.playClick();
        const found = AUDIT_CASES.find((c) => c.id === caseId);
        if (found) {
          setSelectedZoneId(found.zoneId);
          setSelectedCaseId(caseId);
          controller.focusZone(found.zoneId);
        }
      },
      onHoverLabel: (label, x, y) => {
        if (!label) {
          setHoverTip(null);
        } else {
          setHoverTip({ label, x, y });
        }
      },
    });

    sceneRef.current = controller;

    return () => {
      controller.dispose();
      sceneRef.current = null;
    };
  }, []);

  // Sync dynamic state into Three.js controller
  useEffect(() => {
    sceneRef.current?.setPhase(phase);
  }, [phase]);

  useEffect(() => {
    const resolvedIds = Object.keys(answeredCases).filter((cid) => {
      const c = AUDIT_CASES.find((item) => item.id === cid);
      return c?.options.find((o) => o.id === answeredCases[cid])?.isCorrect;
    });

    sceneRef.current?.setSimulationState({
      isPlayingFlow,
      activeStage,
      selectedZoneId,
      showControlsOverlay,
      showAuditPins,
      resolvedCaseIds: resolvedIds,
    });
  }, [
    isPlayingFlow,
    activeStage,
    selectedZoneId,
    showControlsOverlay,
    showAuditPins,
    answeredCases,
  ]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (phase === 'title') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleStart('practicum');
        }
        return;
      }

      if (e.key === 'Escape') {
        if (showWorkingPaper) setShowWorkingPaper(false);
        else if (showOpnameModal) setShowOpnameModal(false);
        else if (selectedCaseId || selectedZoneId) {
          setSelectedCaseId(null);
          setSelectedZoneId(null);
        }
      } else if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((prev) => !prev);
      } else if (e.key === '1' || e.key === '2' || e.key === '3' || e.key === '4') {
        handleSelectStage(Number(e.key) as OperationalStageId);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [phase, showWorkingPaper, showOpnameModal, selectedCaseId, selectedZoneId]);

  const handleStart = (selectedMode: AppMode) => {
    synthAudio.playStamp();
    setMode(selectedMode);
    setShowAuditPins(selectedMode === 'practicum');
    setShowControlsOverlay(selectedMode === 'practicum');
    setPhase('playing');
    setActivePreset('overview');
    sceneRef.current?.setCameraPreset('overview');
  };

  const handleSelectStage = (stage: OperationalStageId) => {
    synthAudio.playClick();
    setActiveStage(stage);
    const presetMap: Record<OperationalStageId, CameraPresetId> = {
      1: 'raw_material',
      2: 'raw_material',
      3: 'production_wip',
      4: 'finishing_dispatch',
    };
    const nextPreset = presetMap[stage];
    setActivePreset(nextPreset);
    sceneRef.current?.setCameraPreset(nextPreset);
  };

  const handleSelectPreset = (preset: CameraPresetId) => {
    synthAudio.playClick();
    setActivePreset(preset);
    sceneRef.current?.setCameraPreset(preset);
  };

  const handleAnswerCase = (caseId: string, optionId: string) => {
    const auditCase = AUDIT_CASES.find((c) => c.id === caseId);
    const isCorrect = auditCase?.options.find((o) => o.id === optionId)?.isCorrect;
    if (isCorrect) synthAudio.playSuccess();
    else synthAudio.playAlert();
    setAnsweredCases((prev) => ({ ...prev, [caseId]: optionId }));
  };

  const handleVerifyOpname = (itemId: string) => {
    synthAudio.playSuccess();
    setVerifiedOpnameIds((prev) => (prev.includes(itemId) ? prev : [...prev, itemId]));
  };

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    synthAudio.setMuted(next);
  };

  const handleResetPracticum = () => {
    synthAudio.playClick();
    setAnsweredCases({});
    setVerifiedOpnameIds([]);
    setSelectedCaseId(null);
    setSelectedZoneId(null);
    setShowWorkingPaper(false);
  };

  const correctCount = Object.keys(answeredCases).filter((cid) => {
    const c = AUDIT_CASES.find((item) => item.id === cid);
    return c?.options.find((o) => o.id === answeredCases[cid])?.isCorrect;
  }).length;

  const currentStageMeta = OPERATIONAL_STAGES.find((s) => s.id === activeStage)!;

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#dce5ee]">
      {/* Isolated Full-Viewport WebGL Container */}
      <div ref={canvasMountRef} className="fixed inset-0 z-0" />

      {/* Title Screen */}
      {phase === 'title' && <TitleOverlay onStart={handleStart} />}

      {/* Active Playing HUD (Low-Occlusion Perimeter Clusters) */}
      {phase === 'playing' && (
        <>
          {/* Top Bar Perimeter */}
          <div className="fixed top-3 left-3 right-3 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
            {/* Top-Left Brand + Active Stage Context */}
            <div className="pointer-events-auto flex items-center gap-3 bg-white/95 border border-slate-300 rounded-xl px-3.5 py-2 shadow-md">
              <button
                type="button"
                onClick={() => {
                  synthAudio.playClick();
                  setSelectedCaseId(null);
                  setSelectedZoneId(null);
                  setPhase('title');
                }}
                className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                title="Kembali ke Layar Utama"
              >
                <Home className="w-4 h-4" />
              </button>
              <div>
                <div className="font-display text-sm font-bold text-slate-900 leading-tight">
                  PT. ABC · {mode === 'practicum' ? 'Praktikum Audit' : 'Simulasi Alur'}
                </div>
                <div className="text-xs text-slate-500 leading-tight mt-0.5">
                  {currentStageMeta.subtitle}
                </div>
              </div>
            </div>

            {/* Top-Right Compact Audit Actions & Counters */}
            <div className="pointer-events-auto flex items-center gap-2 bg-white/95 border border-slate-300 rounded-xl px-3 py-1.5 shadow-md">
              <div className="hidden sm:flex items-center gap-3 pr-2 border-r border-slate-200 text-xs text-slate-600 tabular-nums">
                <span>
                  Temuan:{' '}
                  <strong className="text-slate-900">
                    {correctCount}/{AUDIT_CASES.length}
                  </strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  Opname:{' '}
                  <strong className="text-slate-900">
                    {verifiedOpnameIds.length}/{STOCK_OPNAME_ITEMS.length}
                  </strong>
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  synthAudio.playClick();
                  setShowOpnameModal(true);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                <ClipboardList className="w-3.5 h-3.5" />
                <span>Stock Opname</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  synthAudio.playClick();
                  setShowWorkingPaper(true);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                <FileCheck2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Kertas Kerja</span>
              </button>

              <button
                type="button"
                onClick={handleToggleMute}
                className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                title={muted ? 'Aktifkan Suara' : 'Bisukan Suara'}
              >
                {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Floating 3D Hover Tooltip */}
          {hoverTip && !showOpnameModal && !showWorkingPaper && (
            <div
              className="fixed z-30 pointer-events-none bg-slate-900 text-white text-xs font-medium px-2.5 py-1 rounded-md shadow-lg whitespace-nowrap"
              style={{
                left: hoverTip.x + 14,
                top: hoverTip.y - 10,
              }}
            >
              {hoverTip.label}
            </div>
          )}

          {/* Contextual Inspection Drawer */}
          <InspectionModal
            selectedZoneId={selectedZoneId}
            selectedCaseId={selectedCaseId}
            answeredCases={answeredCases}
            onSelectCase={(cid) => {
              synthAudio.playClick();
              setSelectedCaseId(cid);
            }}
            onAnswerCase={handleAnswerCase}
            onClose={() => {
              setSelectedCaseId(null);
              setSelectedZoneId(null);
            }}
          />

          {/* Collapsible Bottom Control Dock */}
          <BottomDock
            collapsed={dockCollapsed}
            onToggleCollapse={() => setDockCollapsed((p) => !p)}
            activeStage={activeStage}
            onSelectStage={handleSelectStage}
            isPlayingFlow={isPlayingFlow}
            onTogglePlayFlow={() => {
              synthAudio.playClick();
              setIsPlayingFlow((p) => !p);
            }}
            activePreset={activePreset}
            onSelectPreset={handleSelectPreset}
            showControlsOverlay={showControlsOverlay}
            onToggleControlsOverlay={() => {
              synthAudio.playClick();
              setShowControlsOverlay((p) => !p);
            }}
            showAuditPins={showAuditPins}
            onToggleAuditPins={() => {
              synthAudio.playClick();
              setShowAuditPins((p) => !p);
            }}
            isIsometricLocked={isIsometricLocked}
            onToggleIsometricLock={() => {
              synthAudio.playClick();
              const next = !isIsometricLocked;
              setIsIsometricLocked(next);
              sceneRef.current?.setIsometricLock(next);
            }}
          />

          {/* Stock Opname Modal */}
          {showOpnameModal && (
            <StockOpnameModal
              verifiedItemIds={verifiedOpnameIds}
              onVerifyItem={handleVerifyOpname}
              onFocusZone={(zid) => {
                setSelectedZoneId(zid);
                setSelectedCaseId(null);
                sceneRef.current?.focusZone(zid);
              }}
              onClose={() => setShowOpnameModal(false)}
            />
          )}

          {/* Kertas Kerja Pemeriksaan (KKP) Modal */}
          {showWorkingPaper && (
            <WorkingPaperModal
              answeredCases={answeredCases}
              verifiedOpnameIds={verifiedOpnameIds}
              onResetPracticum={handleResetPracticum}
              onClose={() => setShowWorkingPaper(false)}
            />
          )}
        </>
      )}
    </div>
  );
}
