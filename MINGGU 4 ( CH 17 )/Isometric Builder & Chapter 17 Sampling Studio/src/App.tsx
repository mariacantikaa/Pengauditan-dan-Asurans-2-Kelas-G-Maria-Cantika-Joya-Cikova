import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArchEdge,
  ArchNode,
  AuditSimulationParams,
  BuilderTool,
  CameraPreset,
  NodeRole,
  PhaseGroupId,
  SceneTheme,
} from './types/auditArch';
import {
  DEFAULT_SIM_PARAMS,
  FULL_CH17_EDGES,
  FULL_CH17_NODES,
  GRUP_A_EDGES,
  GRUP_A_NODES,
  ROLE_META,
} from './data/chapter17Data';
import { computeAuditSampling } from './utils/auditMath';
import { soundEngine } from './utils/soundSynth';
import {
  IsometricViewport,
  IsometricViewportHandle,
} from './components/IsometricViewport';
import { ControlDock } from './components/ControlDock';
import { InspectorDrawer } from './components/InspectorDrawer';
import { MermaidModal } from './components/MermaidModal';

function inferPhaseFromGrid(gx: number): PhaseGroupId {
  if (gx >= -3.9 && gx <= -0.1) return 'FASE1';
  if (gx > -0.1 && gx <= 2.2) return 'FASE2';
  if (gx > 2.2 && gx <= 4.7) return 'METODE';
  if (gx > 4.7 && gx <= 7.2) return 'FASE3';
  return 'EXTERNAL';
}

export default function App() {
  const viewportRef = useRef<IsometricViewportHandle | null>(null);

  // 3D Architecture Graph State
  const [nodes, setNodes] = useState<ArchNode[]>(FULL_CH17_NODES);
  const [edges, setEdges] = useState<ArchEdge[]>(FULL_CH17_EDGES);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [connectSourceId, setConnectSourceId] = useState<string | null>(null);

  // Builder Tools State
  const [activeTool, setActiveTool] = useState<BuilderTool>('inspect');
  const [placeRole, setPlaceRole] = useState<NodeRole>('core');
  const [connectFlowType, setConnectFlowType] = useState<NodeRole>('core');
  const [gridSnap, setGridSnap] = useState(true);

  // Camera & Visual State
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('isometric');
  const [cameraTrigger, setCameraTrigger] = useState(0);
  const [isOrthographic, setIsOrthographic] = useState(true);
  const [autoRotate, setAutoRotate] = useState(false);
  const [explodedFactor, setExplodedFactor] = useState(0);
  const [showLabels3D, setShowLabels3D] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [sceneTheme, setSceneTheme] = useState<SceneTheme>('night-terminal');

  // UI Chrome State
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [mermaidOpen, setMermaidOpen] = useState(false);
  const [noticeText, setNoticeText] = useState<string | null>(null);

  // Audit Sampling Chapter 17 Simulation State
  const [simParams, setSimParams] = useState<AuditSimulationParams>(DEFAULT_SIM_PARAMS);
  const simResult = useMemo(() => computeAuditSampling(simParams), [simParams]);

  // Play tactile verdict audio when Accept/Reject flips
  const prevAcceptedRef = useRef(simResult.isAccepted);
  useEffect(() => {
    if (prevAcceptedRef.current !== simResult.isAccepted) {
      prevAcceptedRef.current = simResult.isAccepted;
      if (simResult.isAccepted) {
        soundEngine.playAccept();
      } else {
        soundEngine.playReject();
      }
    }
  }, [simResult.isAccepted]);

  const showToast = useCallback((msg: string) => {
    setNoticeText(msg);
  }, []);

  useEffect(() => {
    if (!noticeText) return;
    const t = setTimeout(() => setNoticeText(null), 2600);
    return () => clearTimeout(t);
  }, [noticeText]);

  // Keyboard shortcuts (H = Zen Mode, Escape = Inspect)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.key.toLowerCase() === 'h') {
        setDockCollapsed((prev) => !prev);
      } else if (e.key === 'Escape') {
        setActiveTool('inspect');
        setConnectSourceId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleChangeTool = useCallback((tool: BuilderTool) => {
    setActiveTool(tool);
    setConnectSourceId(null);
    soundEngine.playSelect();
  }, []);

  const handleSelectNode = useCallback(
    (nodeId: string | null) => {
      if (activeTool === 'connect') {
        if (!nodeId) {
          setConnectSourceId(null);
          return;
        }
        setConnectSourceId(nodeId);
        soundEngine.playSelect();
        return;
      }

      setSelectedNodeId(nodeId);
      if (nodeId) {
        soundEngine.playSelect();
        if (activeTool === 'inspect') {
          setDrawerOpen(true);
        }
      }
    },
    [activeTool]
  );

  const handlePlaceNode = useCallback(
    (gx: number, gz: number) => {
      const id = `CUSTOM_${Date.now().toString(36).toUpperCase().slice(-4)}`;
      const phase = inferPhaseFromGrid(gx);
      const roleMeta = ROLE_META[placeRole];
      const newNode: ArchNode = {
        id,
        title: `Modul ${roleMeta.label.split(' ')[0]}`,
        subtitle: `Kustom · Grid (${gx}, ${gz})`,
        role: placeRole,
        phase,
        steps: [],
        gx,
        gz,
        rotationY: 0,
        description: `Modul arsitektur kustom berperan sebagai ${roleMeta.label} pada zona ${phase}.`,
        isCustom: true,
      };
      setNodes((prev) => [...prev, newNode]);
      setSelectedNodeId(id);
      soundEngine.playPlace();
      showToast(`Modul ${newNode.title} ditempatkan di (${gx}, ${gz})`);
    },
    [placeRole, showToast]
  );

  const handleMoveNode = useCallback(
    (nodeId: string, gx: number, gz: number) => {
      setNodes((prev) =>
        prev.map((n) =>
          n.id === nodeId
            ? { ...n, gx, gz, phase: inferPhaseFromGrid(gx) }
            : n
        )
      );
      soundEngine.playPlace();
      showToast(`Modul dipindahkan ke (${gx}, ${gz})`);
    },
    [showToast]
  );

  const handleConnectNodes = useCallback(
    (sourceId: string, targetId: string) => {
      const edgeId = `edge_${Date.now().toString(36)}`;
      const isDashed = connectFlowType === 'reject';
      const newEdge: ArchEdge = {
        id: edgeId,
        sourceId,
        targetId,
        type: connectFlowType,
        label: isDashed ? 'Umpan balik revisi' : 'Aliran data kustom',
        dashed: isDashed,
        isCustom: true,
      };
      setEdges((prev) => [...prev, newEdge]);
      setConnectSourceId(null);
      soundEngine.playConnect();
      showToast(`Alur ${sourceId} → ${targetId} terhubung`);
    },
    [connectFlowType, showToast]
  );

  const handleDeleteNode = useCallback(
    (nodeId: string) => {
      setNodes((prev) => prev.filter((n) => n.id !== nodeId));
      setEdges((prev) =>
        prev.filter((e) => e.sourceId !== nodeId && e.targetId !== nodeId)
      );
      if (selectedNodeId === nodeId) setSelectedNodeId(null);
      if (connectSourceId === nodeId) setConnectSourceId(null);
      soundEngine.playDelete();
      showToast(`Modul ${nodeId} dihapus`);
    },
    [selectedNodeId, connectSourceId, showToast]
  );

  const handleRotateNode = useCallback((nodeId: string) => {
    setNodes((prev) =>
      prev.map((n) =>
        n.id === nodeId ? { ...n, rotationY: n.rotationY + Math.PI / 2 } : n
      )
    );
    soundEngine.playSelect();
  }, []);

  const handleUpdateNode = useCallback(
    (nodeId: string, patch: Partial<ArchNode>) => {
      setNodes((prev) =>
        prev.map((n) => (n.id === nodeId ? { ...n, ...patch } : n))
      );
    },
    []
  );

  const handleDeleteEdge = useCallback((edgeId: string) => {
    setEdges((prev) => prev.filter((e) => e.id !== edgeId));
    soundEngine.playDelete();
  }, []);

  const handleLoadPreset = useCallback(
    (preset: 'full' | 'grupA' | 'blank') => {
      setSelectedNodeId(null);
      setConnectSourceId(null);
      if (preset === 'full') {
        setNodes(FULL_CH17_NODES);
        setEdges(FULL_CH17_EDGES);
        setCameraPreset('isometric');
        setCameraTrigger((c) => c + 1);
        showToast('Arsitektur Lengkap Chapter 17 (14 Langkah) dimuat');
      } else if (preset === 'grupA') {
        setNodes(GRUP_A_NODES);
        setEdges(GRUP_A_EDGES);
        setCameraPreset('fase1');
        setCameraTrigger((c) => c + 1);
        showToast('Fokus Grup A — Fase I (Langkah 1–9) dimuat');
      } else {
        setNodes([]);
        setEdges([]);
        setActiveTool('place');
        showToast('Kanvas isometrik kosong siap dibangun');
      }
      soundEngine.playPlace();
    },
    [showToast]
  );

  const handleUpdateSimParams = useCallback(
    (patch: Partial<AuditSimulationParams>) => {
      setSimParams((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const handleExecuteRejectionOption = useCallback(
    (optionId: number) => {
      soundEngine.playSelect();
      if (optionId === 1) {
        setSimParams((p) => ({ ...p, activeFollowUpId: 1 }));
        showToast('Opsi 1: Evaluasi ditunda hingga area audit lain selesai.');
      } else if (optionId === 2) {
        setSimParams((p) => ({
          ...p,
          activeFollowUpId: 2,
          sampleSizeMultiplier: Math.max(p.sampleSizeMultiplier, 1.25),
        }));
        showToast('Opsi 2: Pengujian diperluas pada area masalah spesifik.');
      } else if (optionId === 3) {
        setSimParams((p) => ({
          ...p,
          activeFollowUpId: 3,
          sampleSizeMultiplier: Number((p.sampleSizeMultiplier + 0.5).toFixed(2)),
        }));
        showToast('Opsi 3: Ukuran sampel diperbesar (+50%) untuk menekan risiko sampling.');
      } else if (optionId === 4) {
        setSimParams((p) => ({
          ...p,
          activeFollowUpId: 4,
          clientAdjustmentApplied: p.sampleMisstatement,
        }));
        showToast('Opsi 4: Klien mencatat jurnal penyesuaian atas salah saji faktual.');
      } else if (optionId === 5) {
        setSimParams((p) => ({
          ...p,
          activeFollowUpId: 5,
          populationCorrected: true,
        }));
        showToast('Opsi 5: Populasi diperbaiki klien & diaudit ulang.');
      }
    },
    [showToast]
  );

  const handleCaptureScreenshot = useCallback(() => {
    const dataUrl = viewportRef.current?.captureScreenshot();
    if (!dataUrl) return;
    const link = document.createElement('a');
    link.download = `auditarch-3d-ch17-${Date.now()}.png`;
    link.href = dataUrl;
    link.click();
    soundEngine.playSelect();
    showToast('Tangkapan kanvas 3D berhasil diunduh');
  }, [showToast]);

  const selectedNode = useMemo(
    () => nodes.find((n) => n.id === selectedNodeId) || null,
    [nodes, selectedNodeId]
  );

  const activeInstruction = useMemo(() => {
    if (activeTool === 'place') {
      return `Klik grid isometrik untuk menempatkan modul ${ROLE_META[placeRole].label}`;
    }
    if (activeTool === 'move') {
      return selectedNodeId
        ? `Klik sel grid tujuan untuk memindahkan ${selectedNodeId}`
        : 'Klik modul yang ingin dipindahkan';
    }
    if (activeTool === 'connect') {
      return connectSourceId
        ? `Klik modul tujuan untuk menghubungkan dari ${connectSourceId}`
        : 'Klik modul sumber untuk memulai aliran';
    }
    if (activeTool === 'delete') {
      return 'Klik modul 3D untuk menghapusnya dari arsitektur';
    }
    return null;
  }, [activeTool, placeRole, selectedNodeId, connectSourceId]);

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-[#080d16]">
      {/* Full-bleed 3D WebGL Viewport */}
      <IsometricViewport
        ref={viewportRef}
        nodes={nodes}
        edges={edges}
        selectedNodeId={selectedNodeId}
        connectSourceId={connectSourceId}
        activeTool={activeTool}
        placeRole={placeRole}
        gridSnap={gridSnap}
        cameraPreset={cameraPreset}
        cameraTrigger={cameraTrigger}
        isOrthographic={isOrthographic}
        autoRotate={autoRotate}
        explodedFactor={explodedFactor}
        showLabels3D={showLabels3D}
        sceneTheme={sceneTheme}
        simParams={simParams}
        simResult={simResult}
        onSelectNode={handleSelectNode}
        onPlaceNode={handlePlaceNode}
        onMoveNode={handleMoveNode}
        onConnectNodes={handleConnectNodes}
        onDeleteNode={handleDeleteNode}
      />

      {/* Minimal Top-Left Header Spec (Clean unboxed typography, zero pills, zero pulsing dots) */}
      <header className="fixed top-4 left-5 z-20 pointer-events-none max-w-[60vw]">
        <h1 className="text-lg font-bold tracking-tight text-slate-100 leading-tight">
          AuditArch 3D
        </h1>
        <p className="text-xs text-slate-400 mt-0.5 truncate">
          Chapter 17 Audit Sampling <span aria-hidden="true">·</span> Grup A–C <span aria-hidden="true">·</span> {nodes.length} Modul <span aria-hidden="true">·</span> {edges.length} Alur
        </p>
      </header>

      {/* Top-Right Compact Inspector Trigger (only when drawer is closed) */}
      {!drawerOpen && (
        <div className="fixed top-4 right-5 z-20">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="px-3.5 py-2 text-xs font-medium text-slate-100 bg-[#0b1220]/95 hover:bg-slate-800 border border-slate-700/80 rounded-lg shadow-lg whitespace-nowrap cursor-pointer"
          >
            Inspektor & Kalkulator Ch.17
          </button>
        </div>
      )}

      {/* Contextual Active Builder Tool Prompt (Top Center) */}
      {(activeInstruction || noticeText) && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
          <div className="px-4 py-1.5 text-xs font-medium text-cyan-200 bg-[#0b1220]/95 border border-cyan-500/40 rounded-lg shadow-lg whitespace-nowrap">
            {noticeText || activeInstruction}
          </div>
        </div>
      )}

      {/* Right-Side Collapsible Inspector & Simulation Workbench */}
      <InspectorDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        selectedNode={selectedNode}
        edges={edges}
        nodes={nodes}
        simParams={simParams}
        simResult={simResult}
        onUpdateNode={handleUpdateNode}
        onRotateNode={handleRotateNode}
        onDeleteNode={handleDeleteNode}
        onDeleteEdge={handleDeleteEdge}
        onUpdateSimParams={handleUpdateSimParams}
        onExecuteRejectionOption={handleExecuteRejectionOption}
      />

      {/* Unified Collapsible Bottom Control Dock */}
      <ControlDock
        collapsed={dockCollapsed}
        onToggleCollapse={() => setDockCollapsed((c) => !c)}
        activeTool={activeTool}
        onChangeTool={handleChangeTool}
        placeRole={placeRole}
        onChangePlaceRole={setPlaceRole}
        connectFlowType={connectFlowType}
        onChangeConnectFlowType={setConnectFlowType}
        gridSnap={gridSnap}
        onToggleGridSnap={() => setGridSnap((g) => !g)}
        onLoadPreset={handleLoadPreset}
        simParams={simParams}
        simResult={simResult}
        onUpdateSimParams={handleUpdateSimParams}
        onOpenSimDrawer={() => setDrawerOpen(true)}
        cameraPreset={cameraPreset}
        onSelectCameraPreset={(p) => {
          setCameraPreset(p);
          setCameraTrigger((t) => t + 1);
          soundEngine.playSelect();
        }}
        isOrthographic={isOrthographic}
        onToggleOrthographic={() => {
          setIsOrthographic((o) => !o);
          soundEngine.playSelect();
        }}
        explodedFactor={explodedFactor}
        onChangeExploded={setExplodedFactor}
        autoRotate={autoRotate}
        onToggleAutoRotate={() => setAutoRotate((a) => !a)}
        showLabels3D={showLabels3D}
        onToggleLabels3D={() => setShowLabels3D((l) => !l)}
        soundEnabled={soundEnabled}
        onToggleSound={() => {
          const next = !soundEnabled;
          soundEngine.enabled = next;
          setSoundEnabled(next);
        }}
        sceneTheme={sceneTheme}
        onChangeSceneTheme={(theme) => {
          setSceneTheme(theme);
          soundEngine.playSelect();
        }}
        onOpenMermaidModal={() => setMermaidOpen(true)}
        onCaptureScreenshot={handleCaptureScreenshot}
      />

      {/* Dynamic Mermaid Flowchart & Chapter 17 Reference Modal */}
      <MermaidModal
        open={mermaidOpen}
        onClose={() => setMermaidOpen(false)}
        nodes={nodes}
        edges={edges}
      />
    </main>
  );
}
