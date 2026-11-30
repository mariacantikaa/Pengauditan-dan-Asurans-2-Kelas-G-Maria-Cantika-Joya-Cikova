import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { AUDIT_CASES, CAMERA_PRESETS, ZONES } from '../data/ptAbcData';
import {
  CameraPresetId,
  GamePhase,
  OperationalStageId,
  ZoneId,
} from '../types/audit';
import {
  createAuditMarker,
  createCuttingStation,
  createDehumidifier,
  createDeliveryTruck,
  createFabricRack,
  createFinishedRack,
  createFinishingBooth,
  createFramingBench,
  createMaterialLibrary,
  createPackagingStation,
  createSecurityGate,
  createSewingStation,
  createShippingTruck,
  createTimberRack,
  createUpholsteryStation,
  createWipTrolley,
  createWorkerAgent,
  createYardTree,
  MaterialLibrary,
} from './models';
import {
  createDocumentTexture,
  createProceduralTextureSet,
  createZoneSignTexture,
  ProceduralTextureSet,
} from './textures';

export interface FactorySceneCallbacks {
  onSelectZone: (zoneId: ZoneId) => void;
  onSelectAuditCase: (caseId: string) => void;
  onHoverLabel: (label: string | null, x: number, y: number) => void;
}

interface FlowAgent {
  group: THREE.Group;
  waypoints: THREE.Vector3[];
  speed: number;
  progress: number;
  stage: OperationalStageId;
}

const _vecA = new THREE.Vector3();
const _vecB = new THREE.Vector3();
const _mouse = new THREE.Vector2();

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export class FactorySceneController {
  private container: HTMLElement;
  private callbacks: FactorySceneCallbacks;
  private isSoftwareGl: boolean;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.OrthographicCamera;
  private controls: OrbitControls;
  private raycaster: THREE.Raycaster;

  private textures: ProceduralTextureSet;
  private mats: MaterialLibrary;
  private extraTextures: THREE.Texture[] = [];
  private extraMaterials: THREE.Material[] = [];
  private extraGeometries: THREE.BufferGeometry[] = [];

  private clickables: THREE.Object3D[] = [];
  private zoneHighlights: Map<ZoneId, THREE.Mesh> = new Map();
  private controlGates: THREE.Group[] = [];
  private auditMarkerGroups: Map<string, THREE.Group> = new Map();
  private flowAgents: FlowAgent[] = [];

  private frameId = 0;
  private disposed = false;
  private lastTime = performance.now();
  private elapsed = 0;
  private lastHoverRaycast = 0;
  private pointerDownPos = { x: 0, y: 0 };

  // Dynamic simulation state
  private phase: GamePhase = 'title';
  private isPlayingFlow = true;
  private activeStage: OperationalStageId = 1;
  private selectedZoneId: ZoneId | null = null;
  private showControlsOverlay = false;
  private showAuditPins = true;
  private resolvedCaseIds = new Set<string>();

  private isIsometricLocked = true;

  // Damped camera transition state
  private cameraTransitioning = false;
  private camTargetPos = new THREE.Vector3(26, 26.5, 26);
  private camTargetLook = new THREE.Vector3(0, 0.5, 0);
  private camTargetZoom = 1.0;

  private frustumSize = 24;

  constructor(container: HTMLElement, callbacks: FactorySceneCallbacks) {
    this.container = container;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareWebGL();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const aspect = width / height;

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xdce5ee);
    this.scene.fog = new THREE.FogExp2(0xdce5ee, 0.0075);

    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    this.camera = new THREE.OrthographicCamera(
      (-this.frustumSize * aspect) / 2,
      (this.frustumSize * aspect) / 2,
      this.frustumSize / 2,
      -this.frustumSize / 2,
      0.1,
      200
    );
    // True isometric camera vector [1, 1, 1] -> 45 deg azimuth, 35.264 deg elevation
    this.camera.position.set(26, 26.5, 26);
    this.camera.lookAt(0, 0.5, 0);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.set(0, 0.5, 0);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.07;
    this.controls.enableRotate = false; // True Isometric default: Pan + Zoom
    this.controls.screenSpacePanning = true;
    this.controls.mouseButtons = {
      LEFT: THREE.MOUSE.PAN,
      MIDDLE: THREE.MOUSE.DOLLY,
      RIGHT: THREE.MOUSE.ROTATE,
    };
    this.controls.minZoom = 0.65;
    this.controls.maxZoom = 3.2;
    this.controls.minPolarAngle = Math.PI * 0.14;
    this.controls.maxPolarAngle = Math.PI * 0.43;
    this.controls.addEventListener('start', () => {
      this.cameraTransitioning = false;
    });

    this.raycaster = new THREE.Raycaster();
    this.raycaster.layers.set(1);

    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.textures = createProceduralTextureSet(maxAniso);
    this.mats = createMaterialLibrary(this.textures, this.isSoftwareGl);

    this.setupLighting();
    this.buildEnvironmentAndFloor();
    this.buildZonesAndMachinery(maxAniso);
    this.buildAuditMarkers();
    this.buildFlowAgents(maxAniso);
    this.bindEvents();

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.tick();
  }

  private setupLighting() {
    const hemi = new THREE.HemisphereLight(0xdbeafe, 0x8d7b68, 0.72);
    hemi.position.set(0, 30, 0);
    this.scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff5e4, 1.55);
    keyLight.position.set(18, 28, 14);
    keyLight.castShadow = !this.isSoftwareGl;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 75;
    const d = 22;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.normalBias = 0.025;
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xbae6fd, 0.45);
    rimLight.position.set(-20, 14, -18);
    this.scene.add(rimLight);
  }

  private trackGeo<T extends THREE.BufferGeometry>(g: T): T {
    this.extraGeometries.push(g);
    return g;
  }

  private trackMat<T extends THREE.Material>(m: T): T {
    this.extraMaterials.push(m);
    return m;
  }

  private buildEnvironmentAndFloor() {
    // Extended outdoor yard ground fading into horizon fog
    const outerGround = new THREE.Mesh(
      this.trackGeo(new THREE.PlaneGeometry(160, 160)),
      this.trackMat(new THREE.MeshStandardMaterial({ color: 0xc8d4df, roughness: 0.95, metalness: 0 }))
    );
    outerGround.rotation.x = -Math.PI / 2;
    outerGround.position.y = -0.38;
    outerGround.receiveShadow = true;
    this.scene.add(outerGround);

    // Asphalt driveway apron wrapping Loading Dock (left/back) and Shipping Bay (right/back)
    const roadMat = this.trackMat(
      new THREE.MeshStandardMaterial({ map: this.textures.asphalt, roughness: 0.88, metalness: 0.02 })
    );
    const roadBack = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(48, 0.08, 12)), roadMat);
    roadBack.position.set(0, -0.32, -14.5);
    roadBack.receiveShadow = true;
    this.scene.add(roadBack);

    const roadLeft = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(10, 0.08, 30)), roadMat);
    roadLeft.position.set(-22.5, -0.32, -5.5);
    roadLeft.receiveShadow = true;
    this.scene.add(roadLeft);

    const roadRight = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(10, 0.08, 30)), roadMat);
    roadRight.position.set(22.5, -0.32, -5.5);
    roadRight.receiveShadow = true;
    this.scene.add(roadRight);

    // Concrete factory slab plinth
    const plinth = new THREE.Mesh(
      this.trackGeo(new THREE.BoxGeometry(36.6, 0.34, 18.6)),
      this.trackMat(new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85, metalness: 0.1 }))
    );
    plinth.position.set(0, -0.18, 0);
    plinth.receiveShadow = true;
    this.scene.add(plinth);

    // Painted Factory Floor
    const floorMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        map: this.textures.factoryFloor,
        roughnessMap: this.textures.factoryFloorRoughness,
        roughness: 0.72,
        metalness: 0.04,
      })
    );
    const floor = new THREE.Mesh(this.trackGeo(new THREE.PlaneGeometry(36, 18)), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0.0;
    floor.receiveShadow = true;
    this.scene.add(floor);

    // Architectural Cutaway North Wall + Warehouse Partitions
    const wallMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.75, metalness: 0.08 })
    );
    const northWall = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(36.4, 3.2, 0.28)), wallMat);
    northWall.position.set(0, 1.6, -9.05);
    northWall.castShadow = true;
    northWall.receiveShadow = true;
    this.scene.add(northWall);

    // Partition walls isolating the 3 restricted warehouses
    const partWallCoords: [number, number, number, number][] = [
      [-11.2, -4.7, 0.16, 8.2], // Loading Dock <-> Raw Warehouse
      [-3.1, -4.7, 0.16, 8.2], // Raw Warehouse <-> WIP
      [4.3, -4.7, 0.16, 8.2], // WIP <-> Finished Warehouse
    ];
    partWallCoords.forEach(([x, z, w, d]) => {
      const wall = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(w, 2.2, d)), wallMat);
      wall.position.set(x, 1.1, z);
      wall.castShadow = true;
      wall.receiveShadow = true;
      this.scene.add(wall);
    });

    // Landscaped perimeter trees
    const treeCoords: [number, number][] = [
      [-16.5, 11.8],
      [-8.5, 12.2],
      [0.5, 12.0],
      [9.5, 12.2],
      [16.8, 11.6],
      [-21.0, 10.5],
      [21.0, 10.5],
    ];
    treeCoords.forEach(([tx, tz]) => {
      const tree = createYardTree();
      tree.position.set(tx, -0.35, tz);
      this.scene.add(tree);
    });
  }

  private addZoneHitbox(
    zoneId: ZoneId,
    x: number,
    z: number,
    width: number,
    depth: number,
    accentHex: number
  ) {
    const hitGeo = this.trackGeo(new THREE.BoxGeometry(width, 2.6, depth));
    const hitMat = this.trackMat(new THREE.MeshBasicMaterial({ visible: false }));
    const hitbox = new THREE.Mesh(hitGeo, hitMat);
    hitbox.position.set(x, 1.3, z);
    hitbox.layers.set(1);
    hitbox.userData = { type: 'zone', zoneId, label: ZONES[zoneId].name };
    this.scene.add(hitbox);
    this.clickables.push(hitbox);

    // Highlight floor overlay plane (shown on hover / selection / active stage)
    const hlGeo = this.trackGeo(new THREE.PlaneGeometry(width - 0.2, depth - 0.2));
    const hlMat = this.trackMat(
      new THREE.MeshBasicMaterial({
        color: accentHex,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
    );
    const hlMesh = new THREE.Mesh(hlGeo, hlMat);
    hlMesh.rotation.x = -Math.PI / 2;
    hlMesh.position.set(x, 0.025, z);
    this.scene.add(hlMesh);
    this.zoneHighlights.set(zoneId, hlMesh);
  }

  private addSignboard(
    title: string,
    subtitle: string,
    accent: string,
    x: number,
    y: number,
    z: number,
    anisotropy: number
  ) {
    const tex = createZoneSignTexture(title, subtitle, accent, anisotropy);
    this.extraTextures.push(tex);
    const mat = this.trackMat(
      new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide })
    );
    const board = new THREE.Mesh(this.trackGeo(new THREE.PlaneGeometry(3.4, 0.92)), mat);
    board.position.set(x, y, z);
    board.rotation.y = Math.PI * 0.25;
    this.scene.add(board);
  }

  private buildZonesAndMachinery(anisotropy: number) {
    // 1. LOADING DOCK (x: -17.4..-11.4, z: -8.4..-0.9)
    this.addZoneHitbox('loading_dock', -14.4, -4.65, 5.8, 7.2, 0xd97706);
    const supplierTruck = createDeliveryTruck(this.mats);
    supplierTruck.position.set(-15.8, -0.22, -6.2);
    supplierTruck.rotation.y = Math.PI * 0.5;
    this.scene.add(supplierTruck);
    this.addSignboard('LOADING DOCK', 'Penerimaan & LPB', '#f59e0b', -14.4, 3.6, -8.5, anisotropy);

    // 2. GUDANG BAHAN BAKU (x: -11.0..-3.4, z: -8.4..-0.9)
    this.addZoneHitbox('raw_warehouse', -7.2, -4.65, 7.4, 7.2, 0x2563eb);
    const timberRackA = createTimberRack(this.mats, true); // Damaged pine bottom shelf for AUD-02
    timberRackA.position.set(-9.1, 0, -6.3);
    const timberRackB = createTimberRack(this.mats, false);
    timberRackB.position.set(-9.1, 0, -3.2);
    const dehumidifier = createDehumidifier(this.mats, true); // Broken status LED
    dehumidifier.position.set(-6.9, 0, -7.2);
    const fabricRack = createFabricRack(this.mats);
    fabricRack.position.set(-5.1, 0, -5.5);
    this.scene.add(timberRackA, timberRackB, dehumidifier, fabricRack);
    this.addSignboard('GUDANG BAHAN BAKU', 'Kayu + Fabrics & BPPB', '#3b82f6', -7.2, 3.6, -8.5, anisotropy);

    // 3. DEPT. PEMBAHANAN & RANGKA (x: -11.0..-2.0, z: 1.0..8.4)
    this.addZoneHitbox('dept_cutting', -6.5, 4.7, 8.8, 7.2, 0xb45309);
    const saw1 = createCuttingStation(this.mats);
    saw1.position.set(-8.8, 0, 3.6);
    const saw2 = createCuttingStation(this.mats);
    saw2.position.set(-8.8, 0, 6.2);
    const bench1 = createFramingBench(this.mats);
    bench1.position.set(-4.6, 0, 4.6);
    this.scene.add(saw1, saw2, bench1);
    this.addSignboard('DEPT. PEMBAHANAN', 'Potong Kayu & Rangka', '#d97706', -6.5, 2.8, 8.3, anisotropy);

    // 4. GUDANG WIP (x: -2.6..3.6, z: -7.8..-1.2)
    this.addZoneHitbox('wip_warehouse', 0.5, -4.5, 6.0, 6.4, 0xca8a04);
    const trolley1 = createWipTrolley(this.mats);
    trolley1.position.set(-1.1, 0, -5.6);
    const trolley2 = createWipTrolley(this.mats);
    trolley2.position.set(1.8, 0, -5.6);
    const trolley3 = createWipTrolley(this.mats);
    trolley3.position.set(0.3, 0, -3.1);
    this.scene.add(trolley1, trolley2, trolley3);
    this.addSignboard('GUDANG WIP', 'Buffer Rangka Setengah Jadi', '#eab308', 0.5, 3.6, -8.5, anisotropy);

    // 5. DEPT. UPHOLSTERY (x: -1.2..6.2, z: 1.0..8.4)
    this.addZoneHitbox('dept_upholstery', 2.5, 4.7, 7.2, 7.2, 0x7c3aed);
    const sew1 = createSewingStation(this.mats);
    sew1.position.set(0.2, 0, 5.8);
    const sew2 = createSewingStation(this.mats);
    sew2.position.set(0.2, 0, 3.2);
    const uphStation = createUpholsteryStation(this.mats);
    uphStation.position.set(3.8, 0, 4.6);
    this.scene.add(sew1, sew2, uphStation);
    this.addSignboard('DEPT. UPHOLSTERY', 'Jahit Kain & Busa', '#8b5cf6', 2.5, 2.8, 8.3, anisotropy);

    // 6. DEPT. FINISHING & QC (x: 7.0..15.2, z: 1.0..8.4)
    this.addZoneHitbox('dept_finishing', 11.1, 4.7, 8.0, 7.2, 0x0d9488);
    const booth = createFinishingBooth(this.mats);
    booth.position.set(9.2, 0, 5.2);
    const packStation = createPackagingStation(this.mats);
    packStation.position.set(13.0, 0, 4.4);
    this.scene.add(booth, packStation);
    this.addSignboard('DEPT. FINISHING & QC', 'Pernis, QC & Plastik', '#14b8a6', 11.1, 2.8, 8.3, anisotropy);

    // 7. GUDANG BARANG JADI & SHIPPING BAY (x: 5.0..17.4, z: -8.4..-0.9)
    this.addZoneHitbox('finished_warehouse', 11.2, -4.65, 12.0, 7.2, 0x059669);
    const fgRack1 = createFinishedRack(this.mats, false);
    fgRack1.position.set(7.4, 0, -6.2);
    const fgRack2 = createFinishedRack(this.mats, true); // Obsolete dusty sofa corner for AUD-06
    fgRack2.position.set(11.6, 0, -6.2);
    const shippingTruck = createShippingTruck(this.mats);
    shippingTruck.position.set(16.0, -0.22, -4.5);
    shippingTruck.rotation.y = Math.PI * 0.5;
    this.scene.add(fgRack1, fgRack2, shippingTruck);
    this.addSignboard('GUDANG BARANG JADI', 'BTBJ, Surat Jalan & Kirim', '#10b981', 10.8, 3.6, -8.5, anisotropy);

    // Security / Segregation Gates (revealed strongly in Control X-Ray mode)
    const gateCoords: [number, number, number][] = [
      [-7.2, -0.9, 0], // Raw Warehouse <-> Production Aisle
      [0.5, -0.9, 0], // WIP <-> Production Aisle
      [10.8, -0.9, 0], // Finished Goods <-> Production Aisle
    ];
    gateCoords.forEach(([gx, gz, rot]) => {
      const gate = createSecurityGate(this.mats, 2.8);
      gate.position.set(gx, 0, gz);
      gate.rotation.y = rot;
      this.scene.add(gate);
      this.controlGates.push(gate);
    });
  }

  private buildAuditMarkers() {
    AUDIT_CASES.forEach((auditCase) => {
      const marker = createAuditMarker(auditCase.code, false);
      marker.position.set(...auditCase.markerPosition);
      this.scene.add(marker);
      this.auditMarkerGroups.set(auditCase.id, marker);

      // Clickable proxy sphere on Layer 1
      const hit = new THREE.Mesh(
        this.trackGeo(new THREE.SphereGeometry(0.9, 8, 8)),
        this.trackMat(new THREE.MeshBasicMaterial({ visible: false }))
      );
      hit.position.set(auditCase.markerPosition[0], auditCase.markerPosition[1] + 0.8, auditCase.markerPosition[2]);
      hit.layers.set(1);
      hit.userData = {
        type: 'auditCase',
        caseId: auditCase.id,
        label: `${auditCase.code} · ${auditCase.title}`,
      };
      this.scene.add(hit);
      this.clickables.push(hit);
    });
  }

  private buildFlowAgents(anisotropy: number) {
    const makeDoc = (code: string, color: string) => {
      const tex = createDocumentTexture(code, color, anisotropy);
      this.extraTextures.push(tex);
      return tex;
    };

    // Agent 1: Stage 1 - Receiving LPB (Loading Dock -> Gudang Bahan Baku)
    const a1 = createWorkerAgent(0xd97706, this.mats, makeDoc('LPB', '#d97706'), 'wood');
    this.scene.add(a1);
    this.flowAgents.push({
      group: a1,
      waypoints: [
        new THREE.Vector3(-13.8, 0, -4.5),
        new THREE.Vector3(-11.2, 0, -2.5),
        new THREE.Vector3(-8.8, 0, -4.8),
        new THREE.Vector3(-11.2, 0, -2.5),
      ],
      speed: 0.16,
      progress: 0.1,
      stage: 1,
    });

    // Agent 2: Stage 2 - Material Requisition BPPB (Raw Warehouse -> Cutting)
    const a2 = createWorkerAgent(0x2563eb, this.mats, makeDoc('BPPB', '#2563eb'), 'wood');
    this.scene.add(a2);
    this.flowAgents.push({
      group: a2,
      waypoints: [
        new THREE.Vector3(-7.0, 0, -2.5),
        new THREE.Vector3(-7.0, 0, 1.8),
        new THREE.Vector3(-5.8, 0, 3.0),
        new THREE.Vector3(-7.0, 0, 1.8),
      ],
      speed: 0.18,
      progress: 0.35,
      stage: 2,
    });

    // Agent 3: Stage 3 - Production & WIP Flow (Cutting -> WIP -> Upholstery)
    const a3 = createWorkerAgent(0x7c3aed, this.mats, makeDoc('WIP', '#ca8a04'), 'frame');
    this.scene.add(a3);
    this.flowAgents.push({
      group: a3,
      waypoints: [
        new THREE.Vector3(-3.5, 0, 3.2),
        new THREE.Vector3(-0.5, 0, -2.2),
        new THREE.Vector3(2.2, 0, 2.8),
        new THREE.Vector3(5.6, 0, 3.2),
      ],
      speed: 0.14,
      progress: 0.55,
      stage: 3,
    });

    // Agent 4: Stage 4 - BTBJ & Dispatch (Finishing -> Finished Goods -> Shipping)
    const a4 = createWorkerAgent(0x059669, this.mats, makeDoc('BTBJ', '#059669'), 'sofa');
    this.scene.add(a4);
    this.flowAgents.push({
      group: a4,
      waypoints: [
        new THREE.Vector3(12.2, 0, 2.8),
        new THREE.Vector3(10.6, 0, -2.2),
        new THREE.Vector3(13.8, 0, -3.5),
        new THREE.Vector3(10.6, 0, -2.2),
      ],
      speed: 0.15,
      progress: 0.75,
      stage: 4,
    });
  }

  private bindEvents() {
    const dom = this.renderer.domElement;
    dom.addEventListener('pointerdown', this.onPointerDown);
    dom.addEventListener('pointerup', this.onPointerUp);
    dom.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('resize', this.onResize);
  }

  private onPointerDown = (e: PointerEvent) => {
    this.pointerDownPos.x = e.clientX;
    this.pointerDownPos.y = e.clientY;
  };

  private onPointerUp = (e: PointerEvent) => {
    const dx = e.clientX - this.pointerDownPos.x;
    const dy = e.clientY - this.pointerDownPos.y;
    if (Math.hypot(dx, dy) > 6) return; // Ignore orbit drags
    if (this.phase === 'title') return;

    const rect = this.renderer.domElement.getBoundingClientRect();
    _mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    _mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(_mouse, this.camera);
    const hits = this.raycaster.intersectObjects(this.clickables, false);
    if (hits.length > 0) {
      // Prioritize audit pins over zone boxes
      const pinHit = hits.find((h) => h.object.userData.type === 'auditCase' && this.showAuditPins);
      if (pinHit) {
        this.callbacks.onSelectAuditCase(pinHit.object.userData.caseId);
        return;
      }
      const zoneHit = hits.find((h) => h.object.userData.type === 'zone');
      if (zoneHit) {
        this.callbacks.onSelectZone(zoneHit.object.userData.zoneId);
      }
    }
  };

  private onPointerMove = (e: PointerEvent) => {
    if (this.phase === 'title') return;
    const now = performance.now();
    if (now - this.lastHoverRaycast < 45) return;
    this.lastHoverRaycast = now;

    const rect = this.renderer.domElement.getBoundingClientRect();
    _mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    _mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(_mouse, this.camera);
    const hits = this.raycaster.intersectObjects(this.clickables, false);
    if (hits.length > 0) {
      const pinHit = hits.find((h) => h.object.userData.type === 'auditCase' && this.showAuditPins);
      const target = pinHit || hits.find((h) => h.object.userData.type === 'zone');
      if (target) {
        this.renderer.domElement.style.cursor = 'pointer';
        this.callbacks.onHoverLabel(target.object.userData.label, e.clientX, e.clientY);
        return;
      }
    }
    this.renderer.domElement.style.cursor = 'grab';
    this.callbacks.onHoverLabel(null, 0, 0);
  };

  private onResize = () => {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    const aspect = width / height;

    this.camera.left = (-this.frustumSize * aspect) / 2;
    this.camera.right = (this.frustumSize * aspect) / 2;
    this.camera.top = this.frustumSize / 2;
    this.camera.bottom = -this.frustumSize / 2;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  };

  public setPhase(phase: GamePhase) {
    this.phase = phase;
    if (phase === 'playing') {
      this.setCameraPreset('overview');
    }
  }

  public setSimulationState(params: {
    isPlayingFlow: boolean;
    activeStage: OperationalStageId;
    selectedZoneId: ZoneId | null;
    showControlsOverlay: boolean;
    showAuditPins: boolean;
    resolvedCaseIds: string[];
  }) {
    this.isPlayingFlow = params.isPlayingFlow;
    this.activeStage = params.activeStage;
    this.selectedZoneId = params.selectedZoneId;
    this.showControlsOverlay = params.showControlsOverlay;
    this.showAuditPins = params.showAuditPins;

    const nextSet = new Set(params.resolvedCaseIds);
    this.auditMarkerGroups.forEach((group, caseId) => {
      group.visible = this.showAuditPins;
      const isResolved = nextSet.has(caseId);
      if (isResolved !== this.resolvedCaseIds.has(caseId)) {
        const pinBody = group.getObjectByName('pinBody') as THREE.Mesh | undefined;
        const pinRing = group.getObjectByName('pinRing') as THREE.Mesh | undefined;
        const color = isResolved ? 0x10b981 : 0xef4444;
        if (pinBody) {
          const mat = pinBody.material as THREE.MeshStandardMaterial;
          mat.color.setHex(color);
          mat.emissive.setHex(color);
        }
        if (pinRing) {
          (pinRing.material as THREE.MeshBasicMaterial).color.setHex(color);
        }
      }
    });
    this.resolvedCaseIds = nextSet;
  }

  public setCameraPreset(presetId: CameraPresetId) {
    const preset = CAMERA_PRESETS[presetId];
    this.camTargetPos.set(...preset.position);
    this.camTargetLook.set(...preset.target);
    this.camTargetZoom = preset.zoom;
    this.cameraTransitioning = true;
  }

  public setIsometricLock(locked: boolean) {
    this.isIsometricLocked = locked;
    this.controls.enableRotate = !locked;
    this.controls.mouseButtons = locked
      ? {
          LEFT: THREE.MOUSE.PAN,
          MIDDLE: THREE.MOUSE.DOLLY,
          RIGHT: THREE.MOUSE.PAN,
        }
      : {
          LEFT: THREE.MOUSE.ROTATE,
          MIDDLE: THREE.MOUSE.DOLLY,
          RIGHT: THREE.MOUSE.PAN,
        };
    if (locked) {
      // Snap cleanly back to exact [1,1,1] true isometric projection preserving current target
      const t = this.controls.target;
      this.camTargetLook.copy(t);
      this.camTargetPos.set(t.x + 24, t.y + 24, t.z + 24);
      this.cameraTransitioning = true;
    }
  }

  public focusZone(zoneId: ZoneId) {
    const zone = ZONES[zoneId];
    this.camTargetLook.set(...zone.cameraTarget);
    const isoDist = 20;
    this.camTargetPos.set(
      zone.cameraTarget[0] + isoDist,
      zone.cameraTarget[1] + isoDist,
      zone.cameraTarget[2] + isoDist
    );
    this.camTargetZoom = 1.85;
    this.cameraTransitioning = true;
  }

  private updateScene(dt: number) {
    this.elapsed += dt;

    // Gentle true-isometric camera pan on Title Screen
    if (this.phase === 'title') {
      const panX = Math.sin(this.elapsed * 0.22) * 5.5;
      const panZ = Math.cos(this.elapsed * 0.16) * 2.0;
      this.controls.target.set(panX, 0.5, panZ);
      this.camera.position.set(panX + 26, 26.5, panZ + 26);
      this.camera.zoom = THREE.MathUtils.damp(this.camera.zoom, 1.02, 4, dt);
      this.camera.updateProjectionMatrix();
    } else if (this.cameraTransitioning) {
      this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, this.camTargetPos.x, 5.5, dt);
      this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, this.camTargetPos.y, 5.5, dt);
      this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, this.camTargetPos.z, 5.5, dt);
      this.controls.target.x = THREE.MathUtils.damp(this.controls.target.x, this.camTargetLook.x, 5.5, dt);
      this.controls.target.y = THREE.MathUtils.damp(this.controls.target.y, this.camTargetLook.y, 5.5, dt);
      this.controls.target.z = THREE.MathUtils.damp(this.controls.target.z, this.camTargetLook.z, 5.5, dt);
      this.camera.zoom = THREE.MathUtils.damp(this.camera.zoom, this.camTargetZoom, 5.5, dt);
      this.camera.updateProjectionMatrix();

      if (
        this.camera.position.distanceTo(this.camTargetPos) < 0.08 &&
        Math.abs(this.camera.zoom - this.camTargetZoom) < 0.01
      ) {
        this.cameraTransitioning = false;
      }
    }

    this.controls.update();

    // Update flow agents
    this.flowAgents.forEach((agent) => {
      if (this.isPlayingFlow) {
        agent.progress = (agent.progress + dt * agent.speed) % 1;
      }
      const pts = agent.waypoints;
      const totalSeg = pts.length;
      const scaled = agent.progress * totalSeg;
      const idx = Math.floor(scaled) % totalSeg;
      const nextIdx = (idx + 1) % totalSeg;
      const t = scaled - Math.floor(scaled);

      _vecA.copy(pts[idx]);
      _vecB.copy(pts[nextIdx]);
      agent.group.position.lerpVectors(_vecA, _vecB, t);

      // Face movement direction
      _vecB.sub(_vecA);
      if (_vecB.lengthSq() > 0.001) {
        agent.group.rotation.y = Math.atan2(_vecB.x, _vecB.z);
      }

      // Highlight scale on active stage
      const isActiveStage = agent.stage === this.activeStage;
      const targetScale = isActiveStage ? 1.15 : 0.92;
      const curScale = agent.group.scale.x;
      const nextScale = THREE.MathUtils.damp(curScale, targetScale, 6, dt);
      agent.group.scale.setScalar(nextScale);

      const badge = agent.group.getObjectByName('docBadge');
      if (badge) {
        badge.rotation.y = -agent.group.rotation.y + Math.PI * 0.25;
      }
    });

    // Update zone highlight planes
    this.zoneHighlights.forEach((mesh, zoneId) => {
      const mat = mesh.material as THREE.MeshBasicMaterial;
      const isSelected = this.selectedZoneId === zoneId;
      const isFocus = ZONES[zoneId].stage === this.activeStage;
      const targetOp = isSelected ? 0.28 : isFocus ? 0.12 : 0.0;
      mat.opacity = THREE.MathUtils.damp(mat.opacity, targetOp, 7, dt);
    });

    // Animate Audit Markers
    this.auditMarkerGroups.forEach((group, caseId) => {
      if (!group.visible) return;
      const pinBody = group.getObjectByName('pinBody');
      const pinLabel = group.getObjectByName('pinLabel');
      const isResolved = this.resolvedCaseIds.has(caseId);
      if (pinBody) {
        pinBody.rotation.y += dt * (isResolved ? 0.6 : 1.8);
        pinBody.position.y = 0.72 + Math.sin(this.elapsed * 3.2) * (isResolved ? 0.04 : 0.12);
      }
      if (pinLabel) {
        pinLabel.quaternion.copy(this.camera.quaternion);
      }
    });

    // Control X-Ray gates emphasis
    this.controlGates.forEach((gate) => {
      const targetY = this.showControlsOverlay ? 0.15 : 0.0;
      const targetScale = this.showControlsOverlay ? 1.18 : 1.0;
      gate.position.y = THREE.MathUtils.damp(gate.position.y, targetY, 8, dt);
      gate.scale.y = THREE.MathUtils.damp(gate.scale.y, targetScale, 8, dt);
    });
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private tick = () => {
    if (this.disposed) return;
    const now = performance.now();
    const rawDt = (now - this.lastTime) / 1000;
    this.lastTime = now;
    const dt = Math.min(rawDt, 0.05);

    this.updateScene(dt);
    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);

    const dom = this.renderer.domElement;
    dom.removeEventListener('pointerdown', this.onPointerDown);
    dom.removeEventListener('pointerup', this.onPointerUp);
    dom.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('resize', this.onResize);

    this.controls.dispose();
    this.textures.dispose();
    this.mats.dispose();
    this.extraTextures.forEach((t) => t.dispose());
    this.extraMaterials.forEach((m) => m.dispose());
    this.extraGeometries.forEach((g) => g.dispose());
    this.renderer.dispose();
    if (dom.parentElement === this.container) {
      this.container.removeChild(dom);
    }
  }
}
