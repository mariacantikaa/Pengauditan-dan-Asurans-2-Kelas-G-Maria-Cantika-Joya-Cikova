import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type {
  CameraPresetId,
  FlowFilterMode,
  VisualStyleMode,
} from '../data/auditData';
import { createMaterialLibrary, type MaterialLibrary } from './materials';
import { buildDioramaScene, type DioramaSceneRefs } from './models';
import { createProceduralTextures, type ProceduralTextureSet } from './textures';

export interface EngineCallbacks {
  onSelectHotspot: (hotspotId: string, ajpId?: string) => void;
  onHoverHotspot: (hotspotId: string | null, ajpId?: string) => void;
  onTimeUpdate: (t: number) => void;
}

export interface DioramaControllerState {
  time: number;
  playing: boolean;
  speed: number;
  showAudited: boolean;
  exploded: number;
  flowFilter: FlowFilterMode;
  visualStyle: VisualStyleMode;
}

const CYCLE_DURATION = 46; // 46-second deterministic cycle

// Pre-allocated math helpers (zero GC inside animation loop)
const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _mouse = new THREE.Vector2();

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

function sphericalToCartesian(
  radius: number,
  azimuthDeg: number,
  elevationDeg: number,
  target: THREE.Vector3,
): THREE.Vector3 {
  const az = THREE.MathUtils.degToRad(azimuthDeg);
  const el = THREE.MathUtils.degToRad(elevationDeg);
  const cosEl = Math.cos(el);
  return target.set(
    radius * cosEl * Math.sin(az),
    radius * Math.sin(el),
    radius * cosEl * Math.cos(az),
  );
}

export class DioramaEngine {
  private container: HTMLElement;
  private callbacks: EngineCallbacks;
  private isSoftwareGl: boolean;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private raycaster: THREE.Raycaster;
  private textures: ProceduralTextureSet;
  private materials: MaterialLibrary;
  private refs: DioramaSceneRefs;
  private pmremTexture: THREE.Texture;

  private frameId = 0;
  private disposed = false;
  private lastTickMs = performance.now();
  private lastHoverMs = 0;
  private pointerDownPos = { x: 0, y: 0 };

  // Simulation state
  private simTime = 0;
  private playing = true;
  private speed = 1;
  private frozen = false;
  private targetAuditedRatio = 0;
  private currentAuditedRatio = 0;
  private targetExploded = 0;
  private currentExploded = 0;
  private flowFilter: FlowFilterMode = 'all';
  private visualStyle: VisualStyleMode = 'pbr';
  private activeAjpId: string | null = null;

  // Camera transition state
  private camTransitionActive = false;
  private camTargetPos = new THREE.Vector3();
  private camTargetLook = new THREE.Vector3(0, 0.35, 0);
  private camTargetFov = 20.5;

  private resizeObserver: ResizeObserver;

  constructor(container: HTMLElement, callbacks: EngineCallbacks) {
    this.container = container;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareGl();

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 240);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2),
    );
    this.renderer.setSize(width, height);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.localClippingEnabled = true;

    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#f7f7f5');
    this.scene.fog = new THREE.Fog('#f7f7f5', 42, 96);

    // Studio IBL environment
    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.pmremTexture = pmremGenerator.fromScene(
      new RoomEnvironment(),
      0.04,
    ).texture;
    this.scene.environment = this.pmremTexture;
    pmremGenerator.dispose();

    // Camera: Classic Isometric Preset (FOV 20.5, Azimuth 45, Elevation 33)
    this.camera = new THREE.PerspectiveCamera(20.5, width / height, 0.5, 180);
    sphericalToCartesian(44, 45, 33, this.camera.position);
    this.camera.lookAt(0, 0.35, 0);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.set(0, 0.35, 0);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.07;
    this.controls.minDistance = 12;
    this.controls.maxDistance = 68;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.08;
    this.controls.minPolarAngle = 0.2;
    this.controls.addEventListener('start', () => {
      // Never fight manual user orbit/pan/zoom
      this.camTransitionActive = false;
    });

    // 3-Point Warm/Cool Studio Lighting (only 1 shadow caster for crisp performance)
    const hemi = new THREE.HemisphereLight(0xeef6ff, 0xd6cfc2, 0.72);
    this.scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff7e8, 1.55);
    keyLight.position.set(16, 24, 14);
    keyLight.castShadow = !this.isSoftwareGl;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 4;
    keyLight.shadow.camera.far = 65;
    keyLight.shadow.camera.left = -14;
    keyLight.shadow.camera.right = 14;
    keyLight.shadow.camera.top = 12;
    keyLight.shadow.camera.bottom = -12;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xdbeafe, 0.58);
    rimLight.position.set(-16, 12, -14);
    this.scene.add(rimLight);

    // Build textures, materials & composite diorama models
    this.textures = createProceduralTextures(this.renderer);
    this.materials = createMaterialLibrary(this.textures, this.isSoftwareGl);
    this.refs = buildDioramaScene(this.materials, this.textures);
    this.scene.add(this.refs.root);

    // Raycaster strictly on Layer 1
    this.raycaster = new THREE.Raycaster();
    this.raycaster.layers.set(1);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.bindEvents();

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(this.container);

    this.exposeDeterministicApi();
    this.applySceneAtTime(0);
    this.startLoop();
  }

  private exposeDeterministicApi(): void {
    const getState = (): DioramaControllerState => ({
      time: this.simTime,
      playing: this.playing,
      speed: this.speed,
      showAudited: this.targetAuditedRatio > 0.5,
      exploded: this.targetExploded,
      flowFilter: this.flowFilter,
      visualStyle: this.visualStyle,
    });
    const api = {
      freeze: (t: number) => {
        this.frozen = true;
        this.playing = false;
        this.simTime = ((t % CYCLE_DURATION) + CYCLE_DURATION) % CYCLE_DURATION;
        this.applySceneAtTime(this.simTime);
        this.renderer.render(this.scene, this.camera);
        this.callbacks.onTimeUpdate(this.simTime);
        return getState();
      },
      resume: () => {
        this.frozen = false;
        this.playing = true;
        this.lastTickMs = performance.now();
      },
      setTime: (t: number) => {
        this.simTime = ((t % CYCLE_DURATION) + CYCLE_DURATION) % CYCLE_DURATION;
        this.applySceneAtTime(this.simTime);
        this.callbacks.onTimeUpdate(this.simTime);
      },
      getState,
    };
    (window as unknown as { __diorama?: typeof api }).__diorama = api;
  }

  private bindEvents(): void {
    const dom = this.renderer.domElement;
    dom.addEventListener('pointerdown', this.onPointerDown);
    dom.addEventListener('pointerup', this.onPointerUp);
    dom.addEventListener('pointermove', this.onPointerMove);
  }

  private updatePointerNdc(e: PointerEvent): void {
    const rect = this.renderer.domElement.getBoundingClientRect();
    _mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    _mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  private onPointerDown = (e: PointerEvent): void => {
    this.pointerDownPos = { x: e.clientX, y: e.clientY };
  };

  private onPointerUp = (e: PointerEvent): void => {
    const dx = e.clientX - this.pointerDownPos.x;
    const dy = e.clientY - this.pointerDownPos.y;
    if (Math.hypot(dx, dy) > 5) return; // Ignore orbit drags

    this.updatePointerNdc(e);
    this.raycaster.setFromCamera(_mouse, this.camera);
    const hits = this.raycaster.intersectObjects(this.refs.hitboxes, false);
    if (hits.length > 0) {
      const { hotspotId, ajpId } = hits[0].object.userData as {
        hotspotId: string;
        ajpId?: string;
      };
      this.callbacks.onSelectHotspot(hotspotId, ajpId);
    }
  };

  private onPointerMove = (e: PointerEvent): void => {
    const now = performance.now();
    if (now - this.lastHoverMs < 55) return; // Throttled hover raycasting
    this.lastHoverMs = now;

    this.updatePointerNdc(e);
    this.raycaster.setFromCamera(_mouse, this.camera);
    const hits = this.raycaster.intersectObjects(this.refs.hitboxes, false);
    if (hits.length > 0) {
      this.renderer.domElement.style.cursor = 'pointer';
      const { hotspotId, ajpId } = hits[0].object.userData as {
        hotspotId: string;
        ajpId?: string;
      };
      this.callbacks.onHoverHotspot(hotspotId, ajpId);
    } else {
      this.renderer.domElement.style.cursor = 'grab';
      this.callbacks.onHoverHotspot(null);
    }
  };

  public handleResize(): void {
    if (this.disposed) return;
    const width = Math.max(this.container.clientWidth, 320);
    const height = Math.max(this.container.clientHeight, 240);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  public setCameraPreset(preset: CameraPresetId): void {
    this.camTransitionActive = true;
    switch (preset) {
      case 'isometric':
        this.camTargetFov = 20.5;
        this.camTargetLook.set(0, 0.35, 0);
        sphericalToCartesian(44, 45, 33, this.camTargetPos).add(
          this.camTargetLook,
        );
        break;
      case 'stroked':
        this.camTargetFov = 26;
        this.camTargetLook.set(0, 0.4, 0);
        sphericalToCartesian(36, 38, 27.5, this.camTargetPos).add(
          this.camTargetLook,
        );
        break;
      case 'vouching':
        this.camTargetFov = 22;
        this.camTargetLook.set(-2.5, 0.5, -2.5);
        this.camTargetPos.set(-14, 12.5, 13);
        break;
      case 'tracing':
        this.camTargetFov = 23;
        this.camTargetLook.set(5.5, 0.7, 2.5);
        this.camTargetPos.set(18.5, 11.5, 16);
        break;
      case 'cashFraud':
        this.camTargetFov = 22;
        this.camTargetLook.set(0.4, 0.8, 2.8);
        this.camTargetPos.set(9.5, 9.8, 15.5);
        break;
      case 'auditBoard':
        this.camTargetFov = 22;
        this.camTargetLook.set(6.5, 0.8, -3.5);
        this.camTargetPos.set(17, 10.5, 9.5);
        break;
    }
  }

  public focusPosition(
    worldPos: [number, number, number],
    offset: [number, number, number] = [10, 9.5, 11],
  ): void {
    this.camTransitionActive = true;
    this.camTargetFov = 22;
    this.camTargetLook.set(worldPos[0], worldPos[1] * 0.5, worldPos[2]);
    this.camTargetPos.set(
      worldPos[0] + offset[0],
      offset[1],
      worldPos[2] + offset[2],
    );
  }

  public setShowAudited(audited: boolean): void {
    this.targetAuditedRatio = audited ? 1 : 0;
  }

  public setExploded(val: number): void {
    this.targetExploded = THREE.MathUtils.clamp(val, 0, 1);
  }

  public setFlowFilter(mode: FlowFilterMode): void {
    this.flowFilter = mode;
    this.refs.vouchingPathGroup.visible = mode === 'all' || mode === 'vouching';
    this.refs.tracingPathGroup.visible = mode === 'all' || mode === 'tracing';
    this.refs.explodedLayers.anomalyMarkers.visible =
      mode === 'all' || mode === 'anomalies' || mode === 'cashFraud';
    this.refs.lappingRings.forEach((r) => {
      r.visible = mode === 'all' || mode === 'cashFraud';
    });
  }

  public setVisualStyle(style: VisualStyleMode): void {
    this.visualStyle = style;
    this.refs.edgeOutlinesGroup.visible = style === 'toon';
    if (style === 'pixel') {
      this.renderer.setPixelRatio(0.55);
    } else {
      this.renderer.setPixelRatio(
        this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2),
      );
    }
  }

  public setPlaying(play: boolean): void {
    this.playing = play;
    this.frozen = !play;
    this.lastTickMs = performance.now();
  }

  public setSpeed(spd: number): void {
    this.speed = spd;
  }

  public setTime(t: number): void {
    this.simTime = ((t % CYCLE_DURATION) + CYCLE_DURATION) % CYCLE_DURATION;
    this.applySceneAtTime(this.simTime);
  }

  public setActiveAjp(ajpId: string | null): void {
    this.activeAjpId = ajpId;
  }

  /**
   * Pure deterministic function of time t in [0, 46)
   */
  private applySceneAtTime(t: number): void {
    const norm = t / CYCLE_DURATION; // 0..1

    // 1. Auditor Patrol Route along the 5 Audit Stages + Bab 16
    const auditorWaypoints: [number, number][] = [
      [-7.4, -2.2], // 0s: Financial Statements
      [-2.9, -2.2], // 7s: General Ledger
      [2.6, -2.2],  // 14s: Sub-Ledger
      [-3.5, 1.3],  // 21s: Maya Billing Desk
      [5.0, 2.0],   // 28s: Warehouse BL-4403 & Cutoff
      [0.4, 3.2],   // 35s: Bima Cash & Lapping
      [7.4, -2.0],  // 41s: Bab 16 Board
      [-7.4, -2.2], // 46s: Loop close
    ];
    const segFloat = norm * (auditorWaypoints.length - 1);
    const segIdx = Math.min(
      auditorWaypoints.length - 2,
      Math.floor(segFloat),
    );
    const segAlpha = segFloat - segIdx;
    const p0 = auditorWaypoints[segIdx];
    const p1 = auditorWaypoints[segIdx + 1];
    const ax = THREE.MathUtils.lerp(p0[0], p1[0], segAlpha);
    const az = THREE.MathUtils.lerp(p0[1], p1[1], segAlpha);
    this.refs.actors.auditor.group.position.set(ax, 0, az);
    const dx = p1[0] - p0[0];
    const dz = p1[1] - p0[1];
    if (Math.abs(dx) + Math.abs(dz) > 0.001) {
      this.refs.actors.auditor.group.rotation.y = Math.atan2(dx, dz);
    }
    const stride = Math.sin(t * 7.5) * 0.42;
    this.refs.actors.auditor.leftLeg.rotation.x = stride;
    this.refs.actors.auditor.rightLeg.rotation.x = -stride;
    this.refs.actors.auditor.leftArm.rotation.x = -stride * 0.6;
    this.refs.actors.auditor.rightArm.rotation.x = -0.55; // Holding audit tablet

    // 2. Office Actors Idle/Action Choreography
    this.refs.actors.maya.rightArm.rotation.x = -0.6 + Math.sin(t * 4.2) * 0.35; // Stamping invoices
    this.refs.actors.bima.rightArm.rotation.x = -0.45 + Math.cos(t * 3.1) * 0.25;
    this.refs.actors.bima.headGroup.rotation.y = Math.sin(t * 1.4) * 0.3;
    this.refs.actors.raka.leftArm.rotation.x = -0.5 + Math.sin(t * 2.2) * 0.15;
    this.refs.actors.warehouse.rightArm.rotation.x = -0.7 + Math.sin(t * 3.6) * 0.25;

    // 3. Delivery Truck (BL-4406 Cutoff Truck) crossing +Z boundary & clipping cleanly
    // Moves forward across Z=+1.1 -> Z=+5.5 (past slab +Z=7.0 in world space) and reverses/loops
    const truckCycle = (Math.sin(norm * Math.PI * 2 - Math.PI / 2) + 1) * 0.5;
    const truckZLocal = THREE.MathUtils.lerp(0.2, 4.6, truckCycle);
    this.refs.truckGroup.position.z = truckZLocal;
    this.refs.truckWheels.forEach((w) => {
      w.rotation.x = truckZLocal * 3.8;
    });
    // Cutoff Gate bar rises slightly when truck approaches
    this.refs.cutoffGateBar.rotation.z =
      truckCycle > 0.55 ? (truckCycle - 0.55) * 0.9 : 0;

    // 4. Lapping Rings & Proof of Cash Pulse
    this.refs.lappingRings.forEach((ring, i) => {
      ring.rotation.z = t * (0.7 + i * 0.35) * (i % 2 === 0 ? 1 : -1);
      ring.position.y = 1.65 + i * 0.22 + Math.sin(t * 2.2 + i) * 0.05;
    });

    // 5. Vouching & Tracing Traveling Packets along Splines
    this.refs.vouchingPackets.forEach((pkt, i) => {
      const u = (norm * 2.0 + i * 0.25) % 1;
      this.refs.vouchingCurve.getPointAt(u, _v1);
      pkt.position.copy(_v1);
    });
    this.refs.tracingPackets.forEach((pkt, i) => {
      const u = (norm * 2.0 + i * 0.25) % 1;
      this.refs.tracingCurve.getPointAt(u, _v2);
      pkt.position.copy(_v2);
      pkt.rotation.y = t * 1.8;
    });

    // 6. 8 AJP Beacons Bobbing & Highlighting Active AJP
    let ajpIndex = 0;
    this.refs.ajpBeacons.forEach((beacon, id) => {
      const baseY =
        id === 'AJP-04'
          ? 2.65
          : id === 'AJP-05'
            ? 2.75
            : id === 'AJP-02' || id === 'AJP-06' || id === 'AJP-07'
              ? 2.55
              : 2.35;
      const isSelected = this.activeAjpId === id;
      const scale = isSelected ? 1.45 : 1.0;
      beacon.scale.setScalar(scale);
      beacon.position.y = baseY + Math.sin(t * 2.8 + ajpIndex * 0.7) * 0.12;
      beacon.rotation.y = t * (isSelected ? 2.6 : 1.1) + ajpIndex;
      ajpIndex++;
    });

    // 7. Balance Sheet Scale Beam gently settles based on Audited state
    this.refs.balanceBeam.rotation.z =
      (1 - this.currentAuditedRatio) * 0.14 * Math.sin(t * 1.4);
  }

  private applyDampedTransitions(dt: number): void {
    // Smooth Unaudited <-> Audited bar transitions
    this.currentAuditedRatio = THREE.MathUtils.damp(
      this.currentAuditedRatio,
      this.targetAuditedRatio,
      6.5,
      dt,
    );
    const r = this.currentAuditedRatio;
    for (let i = 0; i < this.refs.animatedBars.length; i++) {
      const b = this.refs.animatedBars[i];
      const h = THREE.MathUtils.lerp(b.unauditedHeight, b.auditedHeight, r);
      b.mesh.scale.y = h;
      b.mesh.position.y = b.baseY + h * 0.5;
    }

    // Detail Tie-In Bridge shifts from Amber Anomaly to Emerald Reconciled when Audited!
    this.refs.tieInBridge.scale.y = THREE.MathUtils.lerp(1.0, 0.55, r);

    // Smooth Exploded Layer separation
    this.currentExploded = THREE.MathUtils.damp(
      this.currentExploded,
      this.targetExploded,
      6.0,
      dt,
    );
    const e = this.currentExploded;
    this.refs.explodedLayers.dataColumns.position.y = e * 1.15;
    this.refs.explodedLayers.flowPaths.position.y = e * 2.25;
    this.refs.explodedLayers.anomalyMarkers.position.y = e * 3.1;

    // Smooth Camera Preset Transition
    if (this.camTransitionActive) {
      this.camera.position.x = THREE.MathUtils.damp(
        this.camera.position.x,
        this.camTargetPos.x,
        5.5,
        dt,
      );
      this.camera.position.y = THREE.MathUtils.damp(
        this.camera.position.y,
        this.camTargetPos.y,
        5.5,
        dt,
      );
      this.camera.position.z = THREE.MathUtils.damp(
        this.camera.position.z,
        this.camTargetPos.z,
        5.5,
        dt,
      );
      this.controls.target.x = THREE.MathUtils.damp(
        this.controls.target.x,
        this.camTargetLook.x,
        5.5,
        dt,
      );
      this.controls.target.y = THREE.MathUtils.damp(
        this.controls.target.y,
        this.camTargetLook.y,
        5.5,
        dt,
      );
      this.controls.target.z = THREE.MathUtils.damp(
        this.controls.target.z,
        this.camTargetLook.z,
        5.5,
        dt,
      );
      if (Math.abs(this.camera.fov - this.camTargetFov) > 0.05) {
        this.camera.fov = THREE.MathUtils.damp(
          this.camera.fov,
          this.camTargetFov,
          5.5,
          dt,
        );
        this.camera.updateProjectionMatrix();
      }
      if (
        this.camera.position.distanceTo(this.camTargetPos) < 0.08 &&
        this.controls.target.distanceTo(this.camTargetLook) < 0.04
      ) {
        this.camTransitionActive = false;
      }
    }
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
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

  private startLoop(): void {
    const tick = () => {
      if (this.disposed) return;
      const now = performance.now();
      const rawDt = (now - this.lastTickMs) / 1000;
      this.lastTickMs = now;
      const dt = Math.min(rawDt, 0.05);

      if (this.playing && !this.frozen) {
        this.simTime = (this.simTime + dt * this.speed) % CYCLE_DURATION;
        this.applySceneAtTime(this.simTime);
        this.callbacks.onTimeUpdate(this.simTime);
      }

      this.applyDampedTransitions(dt);
      this.controls.update();
      this.renderer.render(this.scene, this.camera);

      if (this.isSoftwareGl) {
        this.afterDraw(tick);
      } else {
        this.frameId = requestAnimationFrame(tick);
      }
    };

    if (this.isSoftwareGl) {
      this.afterDraw(tick);
    } else {
      this.frameId = requestAnimationFrame(tick);
    }
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    this.resizeObserver.disconnect();

    const dom = this.renderer.domElement;
    dom.removeEventListener('pointerdown', this.onPointerDown);
    dom.removeEventListener('pointerup', this.onPointerUp);
    dom.removeEventListener('pointermove', this.onPointerMove);

    this.controls.dispose();
    this.refs.disposables.geometries.forEach((g) => g.dispose());
    this.refs.disposables.materials.forEach((m) => m.dispose());
    this.materials.dispose();
    this.textures.dispose();
    this.pmremTexture.dispose();
    this.renderer.dispose();
    if (dom.parentNode === this.container) {
      this.container.removeChild(dom);
    }
  }
}
