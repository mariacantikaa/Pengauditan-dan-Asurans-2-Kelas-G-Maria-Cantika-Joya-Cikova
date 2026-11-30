import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ArchEdge,
  ArchNode,
  AuditComputedResult,
  AuditSimulationParams,
  BuilderTool,
  CameraPreset,
  NodeRole,
  SceneTheme,
} from '../types/auditArch';
import { GRID_STEP, PHASE_PLATFORMS, ROLE_META } from '../data/chapter17Data';
import {
  buildCompositeNodeGroup,
  buildPhasePlatformGroup,
  createBrushedMetalTexture,
  createContactShadowTexture,
  createDraftingGridTexture,
  createNodeLabelTexture,
  SCENE_THEMES,
} from '../three/proceduralAssets';

export interface IsometricViewportHandle {
  captureScreenshot: () => string | null;
}

interface IsometricViewportProps {
  nodes: ArchNode[];
  edges: ArchEdge[];
  selectedNodeId: string | null;
  connectSourceId: string | null;
  activeTool: BuilderTool;
  placeRole: NodeRole;
  gridSnap: boolean;
  cameraPreset: CameraPreset;
  cameraTrigger: number;
  isOrthographic: boolean;
  autoRotate: boolean;
  explodedFactor: number;
  showLabels3D: boolean;
  sceneTheme: SceneTheme;
  simParams: AuditSimulationParams;
  simResult: AuditComputedResult;
  onSelectNode: (nodeId: string | null) => void;
  onPlaceNode: (gx: number, gz: number) => void;
  onMoveNode: (nodeId: string, gx: number, gz: number) => void;
  onConnectNodes: (sourceId: string, targetId: string) => void;
  onDeleteNode: (nodeId: string) => void;
}

// Pre-allocated scratch math objects (zero GC inside animation loop)
const _v3A = new THREE.Vector3();
const _v3B = new THREE.Vector3();
const _v3Pos = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3();
const _mat4 = new THREE.Matrix4();
const _color = new THREE.Color();
const _groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.18);

interface NodeRuntimeEntry {
  node: ArchNode;
  group: THREE.Group;
  rotorMesh?: THREE.Object3D;
  beaconMat: THREE.MeshStandardMaterial;
  selectionRing: THREE.Mesh;
  proxyMesh: THREE.Mesh;
  labelSprite: THREE.Sprite;
  baseY: number;
}

interface EdgeRuntimeEntry {
  edge: ArchEdge;
  curve: THREE.CatmullRomCurve3;
  mesh: THREE.Mesh;
  material: THREE.MeshStandardMaterial;
  dashMarkers: THREE.InstancedMesh | null;
  isActiveBranch: boolean;
}

const MAX_PACKETS = 96;

export const IsometricViewport = forwardRef<IsometricViewportHandle, IsometricViewportProps>(
  function IsometricViewport(props, ref) {
    const mountRef = useRef<HTMLDivElement | null>(null);
    const [contextLost, setContextLost] = useState(false);

    // Keep latest props in refs so WebGL scene never tears down on UI state changes
    const propsRef = useRef(props);
    propsRef.current = props;

    // Imperative handle refs
    const captureFnRef = useRef<(() => string | null) | null>(null);
    useImperativeHandle(ref, () => ({
      captureScreenshot: () => (captureFnRef.current ? captureFnRef.current() : null),
    }));

    // Scene rebuild triggers stored in ref to synchronize smoothly inside effect
    const rebuildGraphRef = useRef<(() => void) | null>(null);
    const updateThemeRef = useRef<(() => void) | null>(null);
    const updateCameraModeRef = useRef<(() => void) | null>(null);
    const triggerPresetRef = useRef<((preset: CameraPreset) => void) | null>(null);

    useEffect(() => {
      const container = mountRef.current;
      if (!container) return;

      // 1. Software-WebGL probe
      const isSoftwareGl = (() => {
        const probeCanvas = document.createElement('canvas');
        const gl = probeCanvas.getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      })();

      const width = container.clientWidth || window.innerWidth;
      const height = container.clientHeight || window.innerHeight;
      const aspect = width / height;

      // 2. Renderer
      const renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
      renderer.setSize(width, height);
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;
      renderer.shadowMap.enabled = !isSoftwareGl;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      container.appendChild(renderer.domElement);

      const maxAniso = renderer.capabilities.getMaxAnisotropy();

      // Context loss listeners
      const onContextLost = (e: Event) => {
        e.preventDefault();
        setContextLost(true);
      };
      const onContextRestored = () => {
        setContextLost(false);
      };
      renderer.domElement.addEventListener('webglcontextlost', onContextLost);
      renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

      // 3. Scene & Procedural Studio Environment
      const scene = new THREE.Scene();
      const initPalette = SCENE_THEMES[propsRef.current.sceneTheme];
      scene.background = new THREE.Color(initPalette.bgHex);
      scene.fog = new THREE.FogExp2(initPalette.fogHex, 0.0115);

      const pmremGenerator = new THREE.PMREMGenerator(renderer);
      const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = envTexture;
      pmremGenerator.dispose();

      // 4. Dual Camera Rig (True Orthographic Isometric + Perspective)
      const frustumSize = 21;
      const orthoCamera = new THREE.OrthographicCamera(
        (-frustumSize * aspect) / 2,
        (frustumSize * aspect) / 2,
        frustumSize / 2,
        -frustumSize / 2,
        0.1,
        160
      );
      orthoCamera.position.set(22, 19, 22);
      orthoCamera.zoom = 1.05;
      orthoCamera.updateProjectionMatrix();

      const perspCamera = new THREE.PerspectiveCamera(38, aspect, 0.1, 180);
      perspCamera.position.set(22, 19, 22);

      let activeCamera: THREE.OrthographicCamera | THREE.PerspectiveCamera = propsRef.current.isOrthographic
        ? orthoCamera
        : perspCamera;

      // 5. OrbitControls with exponential damping
      const controls = new OrbitControls(activeCamera, renderer.domElement);
      controls.enableDamping = !isSoftwareGl;
      controls.dampingFactor = 0.07;
      controls.maxPolarAngle = Math.PI / 2 - 0.08;
      controls.minPolarAngle = 0.18;
      controls.minDistance = 8;
      controls.maxDistance = 68;
      controls.minZoom = 0.45;
      controls.maxZoom = 2.8;
      controls.target.set(3.5, 0.6, -0.5);
      controls.update();

      // Smooth camera transition state
      let camTransitionActive = false;
      const camTargetPos = new THREE.Vector3().copy(activeCamera.position);
      const camTargetLook = new THREE.Vector3().copy(controls.target);
      let camTargetZoom = 1.05;

      const startPresetTransition = (preset: CameraPreset) => {
        camTransitionActive = true;
        if (preset === 'isometric') {
          camTargetLook.set(3.5, 0.5, -0.5);
          camTargetPos.set(22, 19, 22);
          camTargetZoom = 1.02;
        } else if (preset === 'top') {
          camTargetLook.set(3.5, 0.0, -0.5);
          camTargetPos.set(3.5, 32, 0.01);
          camTargetZoom = 0.96;
        } else if (preset === 'side') {
          camTargetLook.set(3.5, 1.0, 0.0);
          camTargetPos.set(3.5, 7.5, 28);
          camTargetZoom = 1.12;
        } else if (preset === 'fase1') {
          // Focus on Grup A (Fase I: Langkah 1-9)
          camTargetLook.set(-5.8, 0.7, -1.5);
          camTargetPos.set(6.5, 12.5, 12.5);
          camTargetZoom = 1.65;
        } else if (preset === 'evaluasi') {
          // Focus on Fase 3 & Metode Evaluasi Dolar
          camTargetLook.set(11.5, 0.8, 0.5);
          camTargetPos.set(24.0, 13.5, 14.5);
          camTargetZoom = 1.52;
        }
      };
      triggerPresetRef.current = startPresetTransition;

      controls.addEventListener('start', () => {
        camTransitionActive = false;
      });

      // 6. Studio 3-Point Lighting Rig (<= 3 Shadow Casters)
      const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x0f172a, 0.85);
      scene.add(hemiLight);

      const keyLight = new THREE.DirectionalLight(0xfff1d6, 2.1);
      keyLight.position.set(16, 28, 18);
      keyLight.castShadow = !isSoftwareGl;
      keyLight.shadow.mapSize.width = 2048;
      keyLight.shadow.mapSize.height = 2048;
      keyLight.shadow.camera.near = 2;
      keyLight.shadow.camera.far = 75;
      const d = 24;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.95);
      rimLight.position.set(-18, 14, -18);
      scene.add(rimLight);

      // 7. Procedural Textures & Ground Drafting Plane
      const brushedTex = createBrushedMetalTexture();
      const shadowTex = createContactShadowTexture();
      let gridTex = createDraftingGridTexture(initPalette, maxAniso);

      const groundMat = new THREE.MeshStandardMaterial({
        map: gridTex,
        roughness: 0.9,
        metalness: 0.08,
      });
      const groundMesh = new THREE.Mesh(new THREE.PlaneGeometry(115, 115), groundMat);
      groundMesh.rotation.x = -Math.PI / 2;
      groundMesh.position.y = 0;
      groundMesh.receiveShadow = true;
      scene.add(groundMesh);

      // 8. Scene Hierarchy Groups
      const platformsGroup = new THREE.Group();
      const nodesGroup = new THREE.Group();
      const edgesGroup = new THREE.Group();
      const labelsGroup = new THREE.Group();
      scene.add(platformsGroup, nodesGroup, edgesGroup, labelsGroup);

      // Interactive Placement Ghost Preview
      const ghostGroup = new THREE.Group();
      const ghostRing = new THREE.Mesh(
        new THREE.RingGeometry(0.95, 1.15, 32),
        new THREE.MeshBasicMaterial({
          color: 0x38bdf8,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.75,
        })
      );
      ghostRing.rotation.x = -Math.PI / 2;
      ghostRing.position.y = 0.03;
      const ghostBox = new THREE.Mesh(
        new THREE.BoxGeometry(1.4, 1.1, 1.4),
        new THREE.MeshBasicMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.25,
          wireframe: false,
        })
      );
      ghostBox.position.y = 0.65;
      ghostGroup.add(ghostRing, ghostBox);
      ghostGroup.visible = false;
      scene.add(ghostGroup);

      // Instanced Data Packets flowing along 3D conduits
      const packetGeo = new THREE.OctahedronGeometry(0.14, 1);
      const packetMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
      const packetInstanced = new THREE.InstancedMesh(packetGeo, packetMat, MAX_PACKETS);
      packetInstanced.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      packetInstanced.frustumCulled = false;
      for (let i = 0; i < MAX_PACKETS; i++) {
        _mat4.makeScale(0, 0, 0);
        packetInstanced.setMatrixAt(i, _mat4);
        packetInstanced.setColorAt(i, _color.setHex(0x06b6d4));
      }
      packetInstanced.instanceMatrix.needsUpdate = true;
      if (packetInstanced.instanceColor) packetInstanced.instanceColor.needsUpdate = true;
      scene.add(packetInstanced);

      // Runtime maps
      const nodeEntries = new Map<string, NodeRuntimeEntry>();
      let edgeEntries: EdgeRuntimeEntry[] = [];
      let clickableProxies: THREE.Object3D[] = [];

      const disposeGroupChildren = (grp: THREE.Group) => {
        while (grp.children.length > 0) {
          const child = grp.children[0];
          grp.remove(child);
          child.traverse((obj) => {
            const mesh = obj as THREE.Mesh;
            if (mesh.geometry) mesh.geometry.dispose();
            if (mesh.material) {
              if (Array.isArray(mesh.material)) {
                mesh.material.forEach((m) => {
                  if ((m as THREE.MeshBasicMaterial).map) (m as THREE.MeshBasicMaterial).map?.dispose();
                  m.dispose();
                });
              } else {
                const mat = mesh.material as THREE.MeshBasicMaterial;
                if (mat.map && mat.map !== brushedTex && mat.map !== shadowTex) {
                  mat.map.dispose();
                }
                mat.dispose();
              }
            }
          });
        }
      };

      const buildPlatforms = () => {
        disposeGroupChildren(platformsGroup);
        const pal = SCENE_THEMES[propsRef.current.sceneTheme];
        for (const p of PHASE_PLATFORMS) {
          const pGroup = buildPhasePlatformGroup(p, GRID_STEP, pal);
          platformsGroup.add(pGroup);
        }
      };

      const getMetricBadgeForNode = (nodeId: string): string | undefined => {
        const { simParams, simResult } = propsRef.current;
        if (nodeId === 'PARAM') {
          return `TM $${simParams.tolerableMisstatement.toLocaleString()} · ARIA ${simParams.ariaPercent}%`;
        }
        if (nodeId === 'P1_SIZE') {
          return `n = ${simResult.effectiveSampleSize} item (CF ${simResult.confidenceFactor})`;
        }
        if (nodeId === 'M_NON') {
          return `Est: $${simResult.pointEstimate.toLocaleString()}`;
        }
        if (nodeId === 'M_MUS') {
          return `Bound: $${simResult.upperMisstatementBound.toLocaleString()}`;
        }
        if (nodeId === 'M_VAR') {
          return `UCL: $${simResult.ucl.toLocaleString()}`;
        }
        if (nodeId === 'P3_DEC') {
          return simResult.isAccepted ? 'HASIL <= TM (DITERIMA)' : 'HASIL > TM (DITOLAK)';
        }
        if (nodeId === 'ACC') {
          return simResult.isAccepted ? 'STATUS: WAJAR' : 'STANDBY';
        }
        if (nodeId === 'REJ') {
          return simResult.isAccepted ? 'STANDBY' : 'LOOP TINDAK LANJUT AKTIF';
        }
        return undefined;
      };

      const rebuildGraph = () => {
        disposeGroupChildren(nodesGroup);
        disposeGroupChildren(edgesGroup);
        disposeGroupChildren(labelsGroup);
        nodeEntries.clear();
        edgeEntries = [];
        clickableProxies = [];

        const { nodes, edges, simParams, simResult } = propsRef.current;
        const pal = SCENE_THEMES[propsRef.current.sceneTheme];

        // Build 3D composite nodes
        for (const n of nodes) {
          const built = buildCompositeNodeGroup(
            n.id,
            n.role,
            pal,
            brushedTex,
            shadowTex,
            isSoftwareGl
          );
          const baseY = n.phase === 'EXTERNAL' ? 0.02 : 0.16;
          built.group.position.set(n.gx * GRID_STEP, baseY, n.gz * GRID_STEP);
          built.group.rotation.y = n.rotationY;
          nodesGroup.add(built.group);

          // Floating 3D sprite label
          const accent = ROLE_META[n.role].colorHex;
          const labelTex = createNodeLabelTexture(
            n.title,
            n.subtitle,
            accent,
            getMetricBadgeForNode(n.id)
          );
          const spriteMat = new THREE.SpriteMaterial({
            map: labelTex,
            transparent: true,
            depthTest: true,
            depthWrite: false,
          });
          const labelSprite = new THREE.Sprite(spriteMat);
          labelSprite.scale.set(2.85, 0.85, 1);
          labelSprite.position.set(n.gx * GRID_STEP, baseY + 2.15, n.gz * GRID_STEP);
          labelsGroup.add(labelSprite);

          nodeEntries.set(n.id, {
            node: n,
            group: built.group,
            rotorMesh: built.rotorMesh,
            beaconMat: built.beaconMat,
            selectionRing: built.selectionRing,
            proxyMesh: built.proxyMesh,
            labelSprite,
            baseY,
          });
          clickableProxies.push(built.proxyMesh);
        }

        // Build 3D spline flow conduits
        const activeMethodNodeId =
          simParams.evalMethod === 'nonstat'
            ? 'M_NON'
            : simParams.evalMethod === 'mus'
              ? 'M_MUS'
              : 'M_VAR';

        for (const e of edges) {
          const src = nodeEntries.get(e.sourceId);
          const dst = nodeEntries.get(e.targetId);
          if (!src || !dst) continue;

          const p0 = new THREE.Vector3(src.node.gx * GRID_STEP, src.baseY + 0.65, src.node.gz * GRID_STEP);
          const p3 = new THREE.Vector3(dst.node.gx * GRID_STEP, dst.baseY + 0.65, dst.node.gz * GRID_STEP);

          const mid = p0.clone().lerp(p3, 0.5);
          // Elevate feedback loop conduits gracefully over or around nodes so they never intersect meshes
          const isFeedback = e.dashed || e.type === 'reject';
          const arcLift = isFeedback ? 2.15 : 0.42;
          const lateralOffset = isFeedback ? 1.85 : 0;

          const p1 = p0.clone().lerp(mid, 0.5);
          p1.y += arcLift * 0.75;
          p1.z += lateralOffset * 0.7;

          const p2 = mid.clone().lerp(p3, 0.5);
          p2.y += arcLift * 0.75;
          p2.z += lateralOffset * 0.7;

          mid.y += arcLift;
          mid.z += lateralOffset;

          const curve = new THREE.CatmullRomCurve3([p0, p1, mid, p2, p3]);

          // Determine whether this edge is currently active in simulation
          let isActiveBranch = true;
          if (['M_NON', 'M_MUS', 'M_VAR'].includes(e.sourceId) || ['M_NON', 'M_MUS', 'M_VAR'].includes(e.targetId)) {
            isActiveBranch = e.sourceId === activeMethodNodeId || e.targetId === activeMethodNodeId;
          }
          if (e.targetId === 'ACC' || e.id === 'e12') {
            isActiveBranch = simResult.isAccepted;
          }
          if (isFeedback) {
            isActiveBranch = !simResult.isAccepted;
          }

          const tubeGeo = new THREE.TubeGeometry(curve, 36, isActiveBranch ? 0.058 : 0.036, 8, false);
          const edgeColor = new THREE.Color(ROLE_META[e.type].colorHex);
          const tubeMat = new THREE.MeshStandardMaterial({
            color: edgeColor,
            emissive: edgeColor,
            emissiveIntensity: isActiveBranch ? 0.65 : 0.12,
            roughness: 0.35,
            metalness: 0.4,
            transparent: !isActiveBranch || !!e.dashed,
            opacity: isActiveBranch ? (e.dashed ? 0.85 : 0.95) : 0.25,
          });

          const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
          edgesGroup.add(tubeMesh);

          // Add small directional ring beads along dashed feedback edges
          let dashMarkers: THREE.InstancedMesh | null = null;
          if (e.dashed) {
            const count = 12;
            const ringGeo = new THREE.SphereGeometry(0.085, 8, 8);
            const ringMat = new THREE.MeshBasicMaterial({
              color: edgeColor,
              transparent: true,
              opacity: isActiveBranch ? 0.95 : 0.3,
            });
            dashMarkers = new THREE.InstancedMesh(ringGeo, ringMat, count);
            for (let k = 0; k < count; k++) {
              const pt = curve.getPointAt((k + 0.5) / count);
              _mat4.makeTranslation(pt.x, pt.y, pt.z);
              dashMarkers.setMatrixAt(k, _mat4);
            }
            dashMarkers.instanceMatrix.needsUpdate = true;
            dashMarkers.computeBoundingSphere();
            edgesGroup.add(dashMarkers);
          }

          edgeEntries.push({
            edge: e,
            curve,
            mesh: tubeMesh,
            material: tubeMat,
            dashMarkers,
            isActiveBranch,
          });
        }
      };

      rebuildGraphRef.current = rebuildGraph;
      updateThemeRef.current = () => {
        const pal = SCENE_THEMES[propsRef.current.sceneTheme];
        scene.background = new THREE.Color(pal.bgHex);
        (scene.fog as THREE.FogExp2).color.setHex(pal.fogHex);
        const newGrid = createDraftingGridTexture(pal, maxAniso);
        groundMat.map?.dispose();
        groundMat.map = newGrid;
        groundMat.needsUpdate = true;
        gridTex = newGrid;
        buildPlatforms();
        rebuildGraph();
      };

      updateCameraModeRef.current = () => {
        const wantOrtho = propsRef.current.isOrthographic;
        const prevCam = activeCamera;
        const nextCam = wantOrtho ? orthoCamera : perspCamera;
        if (prevCam === nextCam) return;
        nextCam.position.copy(prevCam.position);
        nextCam.quaternion.copy(prevCam.quaternion);
        activeCamera = nextCam;
        controls.object = nextCam;
        controls.update();
      };

      buildPlatforms();
      rebuildGraph();

      if (!isSoftwareGl) {
        renderer.compile(scene, activeCamera);
      }

      // 9. Raycasting & Pointer Interactions (Builder Tools)
      const raycaster = new THREE.Raycaster();
      const pointer = new THREE.Vector2();
      let hoveredNodeId: string | null = null;
      let downPos = { x: 0, y: 0 };

      const getSnapGridCoords = (clientX: number, clientY: number): { gx: number; gz: number } | null => {
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, activeCamera);
        const hit = raycaster.ray.intersectPlane(_groundPlane, _v3A);
        if (!hit) return null;
        const rawGx = hit.x / GRID_STEP;
        const rawGz = hit.z / GRID_STEP;
        if (propsRef.current.gridSnap) {
          return { gx: Math.round(rawGx * 2) / 2, gz: Math.round(rawGz * 2) / 2 };
        }
        return { gx: Number(rawGx.toFixed(2)), gz: Number(rawGz.toFixed(2)) };
      };

      const pickNode = (clientX: number, clientY: number): string | null => {
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.layers.set(1);
        raycaster.setFromCamera(pointer, activeCamera);
        const hits = raycaster.intersectObjects(clickableProxies, false);
        if (hits.length > 0) {
          return (hits[0].object.userData.nodeId as string) || null;
        }
        return null;
      };

      let lastMoveTime = 0;
      const onPointerMove = (e: PointerEvent) => {
        const now = performance.now();
        if (now - lastMoveTime < 28) return;
        lastMoveTime = now;

        const { activeTool, placeRole, selectedNodeId } = propsRef.current;
        if (activeTool === 'place' || (activeTool === 'move' && selectedNodeId)) {
          const snapped = getSnapGridCoords(e.clientX, e.clientY);
          if (snapped) {
            ghostGroup.visible = true;
            ghostGroup.position.set(snapped.gx * GRID_STEP, 0.16, snapped.gz * GRID_STEP);
            const hex =
              activeTool === 'place'
                ? ROLE_META[placeRole].colorHex
                : '#38bdf8';
            (ghostRing.material as THREE.MeshBasicMaterial).color.set(hex);
            (ghostBox.material as THREE.MeshBasicMaterial).color.set(hex);
          }
          hoveredNodeId = null;
          renderer.domElement.style.cursor = 'crosshair';
        } else {
          ghostGroup.visible = false;
          hoveredNodeId = pickNode(e.clientX, e.clientY);
          renderer.domElement.style.cursor = hoveredNodeId ? 'pointer' : 'grab';
        }
      };

      const onPointerDown = (e: PointerEvent) => {
        downPos = { x: e.clientX, y: e.clientY };
      };

      const onPointerUp = (e: PointerEvent) => {
        const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
        if (dist > 6) return; // Ignore orbit drags

        const {
          activeTool,
          selectedNodeId,
          connectSourceId,
          onSelectNode,
          onPlaceNode,
          onMoveNode,
          onConnectNodes,
          onDeleteNode,
        } = propsRef.current;

        if (activeTool === 'place') {
          const snapped = getSnapGridCoords(e.clientX, e.clientY);
          if (snapped) onPlaceNode(snapped.gx, snapped.gz);
          return;
        }

        if (activeTool === 'move') {
          const clickedNode = pickNode(e.clientX, e.clientY);
          if (clickedNode && !selectedNodeId) {
            onSelectNode(clickedNode);
            return;
          }
          if (selectedNodeId) {
            if (clickedNode && clickedNode !== selectedNodeId) {
              onSelectNode(clickedNode);
            } else {
              const snapped = getSnapGridCoords(e.clientX, e.clientY);
              if (snapped) onMoveNode(selectedNodeId, snapped.gx, snapped.gz);
            }
          }
          return;
        }

        const clickedId = pickNode(e.clientX, e.clientY);
        if (activeTool === 'delete') {
          if (clickedId) onDeleteNode(clickedId);
          return;
        }

        if (activeTool === 'connect') {
          if (!clickedId) {
            onSelectNode(null);
            return;
          }
          if (!connectSourceId) {
            onSelectNode(clickedId);
          } else if (connectSourceId !== clickedId) {
            onConnectNodes(connectSourceId, clickedId);
          }
          return;
        }

        // Default 'inspect' mode
        onSelectNode(clickedId);
      };

      renderer.domElement.addEventListener('pointermove', onPointerMove);
      renderer.domElement.addEventListener('pointerdown', onPointerDown);
      renderer.domElement.addEventListener('pointerup', onPointerUp);

      // 10. Resize Handler
      const onResize = () => {
        if (!container) return;
        const w = container.clientWidth || window.innerWidth;
        const h = container.clientHeight || window.innerHeight;
        const asp = w / h;
        orthoCamera.left = (-frustumSize * asp) / 2;
        orthoCamera.right = (frustumSize * asp) / 2;
        orthoCamera.top = frustumSize / 2;
        orthoCamera.bottom = -frustumSize / 2;
        orthoCamera.updateProjectionMatrix();

        perspCamera.aspect = asp;
        perspCamera.updateProjectionMatrix();

        renderer.setSize(w, h);
        renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
      };
      window.addEventListener('resize', onResize);

      // 11. Screenshot capture
      captureFnRef.current = () => {
        renderer.render(scene, activeCamera);
        return renderer.domElement.toDataURL('image/png');
      };

      // 12. 60fps Animation Loop (Software-WebGL paced via afterDraw)
      const clock = new THREE.Clock();
      let frameId = 0;
      let disposed = false;
      let currentExploded = 0;

      function afterDraw(cb: () => void) {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      }

      const tick = () => {
        if (disposed) return;
        const dt = Math.min(clock.getDelta(), 0.05);
        const elapsed = clock.getElapsedTime();
        const {
          selectedNodeId,
          connectSourceId,
          autoRotate,
          explodedFactor,
          showLabels3D,
          simParams,
          simResult,
        } = propsRef.current;

        // Smooth camera preset damping
        if (camTransitionActive) {
          const factor = 1 - Math.exp(-6.5 * dt);
          activeCamera.position.lerp(camTargetPos, factor);
          controls.target.lerp(camTargetLook, factor);
          if (activeCamera instanceof THREE.OrthographicCamera) {
            activeCamera.zoom = THREE.MathUtils.damp(activeCamera.zoom, camTargetZoom, 6.5, dt);
            activeCamera.updateProjectionMatrix();
          }
          if (
            activeCamera.position.distanceTo(camTargetPos) < 0.08 &&
            controls.target.distanceTo(camTargetLook) < 0.05
          ) {
            camTransitionActive = false;
          }
        }

        controls.autoRotate = !isSoftwareGl && autoRotate && !camTransitionActive;
        controls.autoRotateSpeed = 0.85;
        controls.update();

        // Smooth exploded-view layer separation
        currentExploded = THREE.MathUtils.damp(currentExploded, explodedFactor, 7.5, dt);
        nodesGroup.position.y = currentExploded * 1.45;
        edgesGroup.position.y = currentExploded * 2.25;
        packetInstanced.position.y = currentExploded * 2.25;
        labelsGroup.position.y = currentExploded * 2.95;
        labelsGroup.visible = showLabels3D;

        // Animate rotors, selection highlights, and status glow
        const activeMethodId =
          simParams.evalMethod === 'nonstat'
            ? 'M_NON'
            : simParams.evalMethod === 'mus'
              ? 'M_MUS'
              : 'M_VAR';

        nodeEntries.forEach((entry, id) => {
          const isSelected = id === selectedNodeId || id === connectSourceId;
          const isHovered = id === hoveredNodeId;

          const ringMat = entry.selectionRing.material as THREE.MeshBasicMaterial;
          const targetRingOp = isSelected ? 0.92 : isHovered ? 0.55 : 0.0;
          ringMat.opacity = THREE.MathUtils.damp(ringMat.opacity, targetRingOp, 10, dt);

          // Highlight active branch & verdict nodes
          let intensity = 0.72;
          if (['M_NON', 'M_MUS', 'M_VAR'].includes(id)) {
            intensity = id === activeMethodId ? 1.35 : 0.22;
          } else if (id === 'ACC') {
            intensity = simResult.isAccepted ? 1.45 : 0.2;
          } else if (id === 'REJ') {
            intensity = !simResult.isAccepted ? 1.65 : 0.2;
          }
          entry.beaconMat.emissiveIntensity = THREE.MathUtils.damp(
            entry.beaconMat.emissiveIntensity,
            isSelected ? intensity + 0.45 : intensity,
            8,
            dt
          );

          if (entry.rotorMesh) {
            const spinSpeed =
              id === activeMethodId
                ? 1.9
                : id === 'REJ' && !simResult.isAccepted
                  ? 2.8
                  : id === 'ACC' && simResult.isAccepted
                    ? 1.1
                    : 0.45;
            entry.rotorMesh.rotation.y += dt * spinSpeed;
          }
        });

        // Animate instanced data packets along active 3D flow conduits
        let pktIdx = 0;
        for (let ei = 0; ei < edgeEntries.length && pktIdx < MAX_PACKETS; ei++) {
          const entry = edgeEntries[ei];
          if (!entry.isActiveBranch) continue;
          const packetsPerEdge = entry.edge.dashed ? 3 : 2;
          const edgeColorHex = ROLE_META[entry.edge.type].colorHex;
          _color.set(edgeColorHex);
          const speed = entry.edge.dashed ? 0.48 : 0.34;

          for (let p = 0; p < packetsPerEdge && pktIdx < MAX_PACKETS; p++) {
            const t = (elapsed * speed + p / packetsPerEdge + ei * 0.13) % 1;
            entry.curve.getPointAt(t, _v3Pos);
            _v3B.set(0.11, 0.11, 0.11);
            const pulse = 1 + Math.sin(elapsed * 5 + p) * 0.18;
            _scale.copy(_v3B).multiplyScalar(pulse * 8.5);
            _quat.setFromAxisAngle(_v3A.set(0, 1, 0), elapsed * 2 + p);
            _mat4.compose(_v3Pos, _quat, _scale);
            packetInstanced.setMatrixAt(pktIdx, _mat4);
            packetInstanced.setColorAt(pktIdx, _color);
            pktIdx++;
          }
        }
        // Hide unused instances
        _scale.set(0, 0, 0);
        for (let k = pktIdx; k < MAX_PACKETS; k++) {
          _mat4.makeScale(0, 0, 0);
          packetInstanced.setMatrixAt(k, _mat4);
        }
        packetInstanced.instanceMatrix.needsUpdate = true;
        if (packetInstanced.instanceColor) packetInstanced.instanceColor.needsUpdate = true;

        renderer.render(scene, activeCamera);

        if (isSoftwareGl) {
          afterDraw(tick);
        } else {
          frameId = requestAnimationFrame(tick);
        }
      };

      tick();

      return () => {
        disposed = true;
        cancelAnimationFrame(frameId);
        clearTimeout(frameId);
        window.removeEventListener('resize', onResize);
        renderer.domElement.removeEventListener('pointermove', onPointerMove);
        renderer.domElement.removeEventListener('pointerdown', onPointerDown);
        renderer.domElement.removeEventListener('pointerup', onPointerUp);
        renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
        renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

        disposeGroupChildren(platformsGroup);
        disposeGroupChildren(nodesGroup);
        disposeGroupChildren(edgesGroup);
        disposeGroupChildren(labelsGroup);
        groundMesh.geometry.dispose();
        groundMat.dispose();
        gridTex.dispose();
        brushedTex.dispose();
        shadowTex.dispose();
        packetGeo.dispose();
        packetMat.dispose();
        envTexture.dispose();
        controls.dispose();
        renderer.dispose();

        if (renderer.domElement.parentElement === container) {
          container.removeChild(renderer.domElement);
        }
      };
    }, []);

    // Trigger reactive scene updates without tearing down WebGL canvas
    useEffect(() => {
      rebuildGraphRef.current?.();
    }, [props.nodes, props.edges, props.simParams, props.simResult]);

    useEffect(() => {
      updateThemeRef.current?.();
    }, [props.sceneTheme]);

    useEffect(() => {
      updateCameraModeRef.current?.();
    }, [props.isOrthographic]);

    useEffect(() => {
      if (props.cameraTrigger > 0) {
        triggerPresetRef.current?.(props.cameraPreset);
      }
    }, [props.cameraPreset, props.cameraTrigger]);

    return (
      <div className="relative w-full h-full overflow-hidden bg-[#080d16]">
        <div ref={mountRef} className="w-full h-full" />
        {contextLost && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#080d16]/90 text-slate-200 z-50">
            <div className="max-w-md text-center p-6 border border-slate-700 rounded-xl bg-slate-900">
              <p className="text-base font-semibold mb-2">Konteks WebGL Terputus</p>
              <p className="text-sm text-slate-400">
                Sedang memulihkan akselerasi grafis 3D untuk kanvas isometrik...
              </p>
            </div>
          </div>
        )}
      </div>
    );
  }
);
