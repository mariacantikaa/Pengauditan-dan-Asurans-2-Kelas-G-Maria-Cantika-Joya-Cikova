import * as THREE from 'three';
import { NodeRole, PhasePlatform, SceneTheme } from '../types/auditArch';
import { ROLE_META } from '../data/chapter17Data';

export interface ThemePalette {
  bgHex: number;
  fogHex: number;
  gridBg: string;
  gridMajor: string;
  gridMinor: string;
  chassisHex: number;
  trimHex: number;
  platformHex: number;
}

export const SCENE_THEMES: Record<SceneTheme, ThemePalette> = {
  'night-terminal': {
    bgHex: 0x080d16,
    fogHex: 0x080d16,
    gridBg: '#090f1a',
    gridMajor: 'rgba(56, 189, 248, 0.20)',
    gridMinor: 'rgba(148, 163, 184, 0.07)',
    chassisHex: 0x162032,
    trimHex: 0x94a3b8,
    platformHex: 0x0f1828,
  },
  blueprint: {
    bgHex: 0x0a1c36,
    fogHex: 0x0a1c36,
    gridBg: '#0b2242',
    gridMajor: 'rgba(125, 211, 252, 0.28)',
    gridMinor: 'rgba(186, 230, 253, 0.10)',
    chassisHex: 0x132c52,
    trimHex: 0xbae6fd,
    platformHex: 0x0e274a,
  },
  'studio-slate': {
    bgHex: 0x13161d,
    fogHex: 0x13161d,
    gridBg: '#161a23',
    gridMajor: 'rgba(245, 158, 11, 0.20)',
    gridMinor: 'rgba(203, 213, 225, 0.08)',
    chassisHex: 0x232936,
    trimHex: 0xcbd5e1,
    platformHex: 0x1c212c,
  },
};

// 1. Procedural Isometric Drafting Grid CanvasTexture (SRGBColorSpace + max anisotropy)
export function createDraftingGridTexture(
  palette: ThemePalette,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = palette.gridBg;
  ctx.fillRect(0, 0, size, size);

  // Minor subdivisions (4x4 per cell)
  ctx.strokeStyle = palette.gridMinor;
  ctx.lineWidth = 1;
  const subStep = size / 4;
  for (let i = 1; i < 4; i++) {
    const p = Math.round(i * subStep) + 0.5;
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, size);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(size, p);
    ctx.stroke();
  }

  // Major cell borders
  ctx.strokeStyle = palette.gridMajor;
  ctx.lineWidth = 2;
  ctx.strokeRect(0, 0, size, size);

  // Corner crosshair ticks
  ctx.fillStyle = palette.gridMajor;
  ctx.fillRect(0, 0, 10, 3);
  ctx.fillRect(0, 0, 3, 10);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(24, 24);
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

// 2. Soft Radial Contact Shadow Texture (prevents floating artifacts)
export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.08,
    size / 2,
    size / 2,
    size * 0.48
  );
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
  grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.28)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// 3. Brushed Alloy Roughness/Bump Data Texture (Linear space)
export function createBrushedMetalTexture(): THREE.CanvasTexture {
  const w = 256;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#909090';
  ctx.fillRect(0, 0, w, h);

  for (let y = 0; y < h; y += 2) {
    const shade = 115 + Math.floor(Math.random() * 60);
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx.fillRect(0, y, w, 1);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.needsUpdate = true;
  return tex;
}

// 4. Crisp Floating Label Sprite Texture for 3D Nodes
export function createNodeLabelTexture(
  title: string,
  subtitle: string,
  accentHex: string,
  metricBadge?: string
): THREE.CanvasTexture {
  const w = 512;
  const h = 152;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, w, h);

  // Rounded dark plate
  const r = 16;
  ctx.fillStyle = 'rgba(8, 13, 24, 0.88)';
  ctx.beginPath();
  ctx.roundRect(8, 8, w - 16, h - 16, r);
  ctx.fill();

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Accent header strip inside plate
  ctx.fillStyle = accentHex;
  ctx.beginPath();
  ctx.roundRect(22, 24, 8, h - 48, 4);
  ctx.fill();

  // Title
  ctx.fillStyle = '#f8fafc';
  ctx.font = '600 28px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textBaseline = 'top';
  ctx.fillText(title.slice(0, 26), 44, 24);

  // Subtitle
  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 20px "DM Sans", system-ui, sans-serif';
  ctx.fillText(subtitle.slice(0, 34), 44, 62);

  // Optional live simulation metric line
  if (metricBadge) {
    ctx.fillStyle = accentHex;
    ctx.font = '600 22px "JetBrains Mono", monospace';
    ctx.fillText(metricBadge.slice(0, 32), 44, 98);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// 5. Phase Platform Plaque Texture
export function createPlatformLabelTexture(
  title: string,
  subtitle: string,
  accentHex: string
): THREE.CanvasTexture {
  const w = 512;
  const h = 96;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = 'rgba(9, 15, 28, 0.92)';
  ctx.beginPath();
  ctx.roundRect(4, 4, w - 8, h - 8, 10);
  ctx.fill();

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = '#f1f5f9';
  ctx.font = '700 26px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textBaseline = 'top';
  ctx.fillText(title, 20, 16);

  ctx.fillStyle = accentHex;
  ctx.font = '500 20px "JetBrains Mono", monospace';
  ctx.fillText(subtitle, 20, 52);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// Helper: beveled rounded rectangle shape
function createRoundedRectShape(w: number, d: number, radius: number): THREE.Shape {
  const s = new THREE.Shape();
  const hw = w / 2;
  const hd = d / 2;
  const r = Math.min(radius, hw * 0.45, hd * 0.45);
  s.moveTo(-hw + r, -hd);
  s.lineTo(hw - r, -hd);
  s.quadraticCurveTo(hw, -hd, hw, -hd + r);
  s.lineTo(hw, hd - r);
  s.quadraticCurveTo(hw, hd, hw - r, hd);
  s.lineTo(-hw + r, hd);
  s.quadraticCurveTo(-hw, hd, -hw, hd - r);
  s.lineTo(-hw, -hd + r);
  s.quadraticCurveTo(-hw, -hd, -hw + r, -hd);
  return s;
}

function createExtrudedRoundedPad(
  w: number,
  d: number,
  height: number,
  radius: number,
  bevelSize = 0.04
): THREE.ExtrudeGeometry {
  const shape = createRoundedRectShape(w, d, radius);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: true,
    bevelThickness: bevelSize,
    bevelSize,
    bevelSegments: 2,
    curveSegments: 8,
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, bevelSize, 0);
  return geo;
}

// Build composite 3-12 part procedural 3D architectural node grounded at y = 0
export function buildCompositeNodeGroup(
  nodeId: string,
  role: NodeRole,
  palette: ThemePalette,
  brushedTex: THREE.CanvasTexture,
  shadowTex: THREE.CanvasTexture,
  isSoftwareGl: boolean
): {
  group: THREE.Group;
  rotorMesh?: THREE.Object3D;
  beaconMat: THREE.MeshStandardMaterial;
  selectionRing: THREE.Mesh;
  proxyMesh: THREE.Mesh;
} {
  const meta = ROLE_META[role];
  const accentColor = new THREE.Color(meta.colorHex);

  const group = new THREE.Group();
  group.name = `node_${nodeId}`;

  // Distinct PBR materials with >= 0.25 roughness variation across adjacent parts
  const matteChassisMat = new THREE.MeshStandardMaterial({
    color: palette.chassisHex,
    roughness: 0.72,
    metalness: 0.18,
  });

  const darkBaseMat = new THREE.MeshStandardMaterial({
    color: 0x0b1220,
    roughness: 0.82,
    metalness: 0.12,
  });

  const brushedTrimMat = new THREE.MeshPhysicalMaterial({
    color: palette.trimHex,
    roughness: 0.24,
    metalness: 0.88,
    roughnessMap: brushedTex,
    anisotropy: 0.7,
  });

  const beaconMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    emissive: accentColor,
    emissiveIntensity: 0.85,
    roughness: 0.2,
    metalness: 0.3,
  });

  const glassDomeMat = new THREE.MeshPhysicalMaterial({
    color: accentColor.clone().lerp(new THREE.Color(0xffffff), 0.5),
    roughness: 0.08,
    metalness: 0.05,
    transmission: isSoftwareGl ? 0 : 0.72,
    transparent: true,
    opacity: isSoftwareGl ? 0.35 : 0.85,
    ior: 1.5,
    thickness: 0.4,
    clearcoat: 1.0,
    depthWrite: false,
  });

  // 1. Ground radial contact shadow (bottom-center grounded)
  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(2.35, 2.35),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
    })
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.012;
  group.add(shadowPlane);

  // 2. Selection highlight ring (toggled when selected/hovered)
  const selectionRing = new THREE.Mesh(
    new THREE.RingGeometry(0.95, 1.08, 36),
    new THREE.MeshBasicMaterial({
      color: accentColor,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
    })
  );
  selectionRing.rotation.x = -Math.PI / 2;
  selectionRing.position.y = 0.025;
  group.add(selectionRing);

  // 3. Common Base Plinth (Primary silhouette foundation)
  const baseGeo = createExtrudedRoundedPad(1.56, 1.56, 0.16, 0.2, 0.035);
  const baseMesh = new THREE.Mesh(baseGeo, darkBaseMat);
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  group.add(baseMesh);

  // Brushed perimeter trim collar
  const trimCollar = new THREE.Mesh(
    createExtrudedRoundedPad(1.42, 1.42, 0.06, 0.18, 0.015),
    brushedTrimMat
  );
  trimCollar.position.y = 0.19;
  trimCollar.castShadow = true;
  group.add(trimCollar);

  let rotorMesh: THREE.Object3D | undefined;

  if (role === 'input') {
    // RISK / PARAMETER TELEMETRY PEDESTAL (7 distinct parts)
    const lathePoints = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.58, 0.0),
      new THREE.Vector2(0.52, 0.38),
      new THREE.Vector2(0.36, 0.48),
      new THREE.Vector2(0.44, 0.62),
      new THREE.Vector2(0.0, 0.62),
    ];
    const body = new THREE.Mesh(new THREE.LatheGeometry(lathePoints, 8), matteChassisMat);
    body.position.y = 0.25;
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    const glassCore = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.42, 16), glassDomeMat);
    glassCore.position.y = 1.08;
    glassCore.renderOrder = 2;
    group.add(glassCore);

    const innerCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), beaconMat);
    innerCrystal.position.y = 1.08;
    group.add(innerCrystal);
    rotorMesh = innerCrystal;

    const topRing = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.04, 10, 24), brushedTrimMat);
    topRing.rotation.x = Math.PI / 2;
    topRing.position.y = 1.3;
    topRing.castShadow = true;
    group.add(topRing);

    // 2 lateral intake manifold ports
    for (const side of [-1, 1]) {
      const port = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.24, 10), brushedTrimMat);
      port.rotation.z = Math.PI / 2;
      port.position.set(side * 0.55, 0.5, 0);
      group.add(port);
    }
  } else if (role === 'core') {
    // CORE PROCEDURAL SERVER / LEDGER CHASSIS (8 distinct parts)
    const lowerDeck = new THREE.Mesh(
      createExtrudedRoundedPad(1.22, 1.12, 0.38, 0.12, 0.03),
      matteChassisMat
    );
    lowerDeck.position.y = 0.26;
    lowerDeck.castShadow = true;
    lowerDeck.receiveShadow = true;
    group.add(lowerDeck);

    const upperDeck = new THREE.Mesh(
      createExtrudedRoundedPad(0.96, 0.88, 0.26, 0.1, 0.025),
      brushedTrimMat
    );
    upperDeck.position.y = 0.68;
    upperDeck.castShadow = true;
    group.add(upperDeck);

    // 3 vertical audit ledger fins on top
    for (let i = -1; i <= 1; i++) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.26, 0.09), matteChassisMat);
      fin.position.set(0, 1.08, i * 0.24);
      fin.castShadow = true;
      group.add(fin);
    }

    // Glowing front status bar
    const statusStrip = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.07, 0.08), beaconMat);
    statusStrip.position.set(0, 0.56, 0.57);
    group.add(statusStrip);

    // Top optical sensor cap
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.14, 16), beaconMat);
    cap.position.y = 1.26;
    group.add(cap);
  } else if (role === 'method') {
    // DOLLAR EVALUATION TURBINE ENGINE (9 distinct parts)
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.64, 0.34, 24), matteChassisMat);
    drum.position.y = 0.42;
    drum.castShadow = true;
    drum.receiveShadow = true;
    group.add(drum);

    // 4 brushed corner structural stanchions
    const angles = [Math.PI / 4, (3 * Math.PI) / 4, (5 * Math.PI) / 4, (7 * Math.PI) / 4];
    for (const ang of angles) {
      const pylon = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.72, 10), brushedTrimMat);
      pylon.position.set(Math.cos(ang) * 0.54, 0.74, Math.sin(ang) * 0.54);
      pylon.castShadow = true;
      group.add(pylon);
    }

    // Rotating internal evaluation rotor assembly
    const rotorGroup = new THREE.Group();
    rotorGroup.position.y = 0.84;
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.26, 16), beaconMat);
    rotorGroup.add(hub);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.055, 10, 24), brushedTrimMat);
    ring.rotation.x = Math.PI / 2;
    rotorGroup.add(ring);
    for (let b = 0; b < 3; b++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.04, 0.12), beaconMat);
      blade.rotation.y = (b * Math.PI) / 3;
      rotorGroup.add(blade);
    }
    group.add(rotorGroup);
    rotorMesh = rotorGroup;

    // Glass dome containment shield
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.48, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2),
      glassDomeMat
    );
    dome.position.y = 1.05;
    dome.renderOrder = 2;
    group.add(dome);
  } else if (role === 'decision') {
    // EVALUATION & ACCEPTANCE BALANCE GATE (8 distinct parts)
    for (const side of [-1, 1]) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.92, 0.34), matteChassisMat);
      pillar.position.set(side * 0.48, 0.72, 0);
      pillar.castShadow = true;
      pillar.receiveShadow = true;
      group.add(pillar);

      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 0.38), brushedTrimMat);
      cap.position.set(side * 0.48, 1.2, 0);
      group.add(cap);
    }

    const lintel = new THREE.Mesh(
      createExtrudedRoundedPad(1.32, 0.42, 0.16, 0.08, 0.02),
      brushedTrimMat
    );
    lintel.position.y = 1.24;
    lintel.castShadow = true;
    group.add(lintel);

    // Suspended calibrated balance core
    const balanceCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 1), beaconMat);
    balanceCore.position.y = 0.76;
    group.add(balanceCore);
    rotorMesh = balanceCore;

    const thresholdPlate = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.06, 0.56), beaconMat);
    thresholdPlate.position.y = 0.28;
    group.add(thresholdPlate);
  } else {
    // REJECTION & ERROR FEEDBACK LOOP DEFLECTOR (8 distinct parts)
    const steppedBase = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.62, 0.36, 6), matteChassisMat);
    steppedBase.position.y = 0.43;
    steppedBase.castShadow = true;
    steppedBase.receiveShadow = true;
    group.add(steppedBase);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 0.42, 6), brushedTrimMat);
    neck.position.y = 0.82;
    neck.castShadow = true;
    group.add(neck);

    const hazardRing = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.065, 10, 18), beaconMat);
    hazardRing.rotation.x = Math.PI / 2;
    hazardRing.position.y = 1.08;
    group.add(hazardRing);
    rotorMesh = hazardRing;

    const beaconTop = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.34, 6), beaconMat);
    beaconTop.position.y = 1.28;
    group.add(beaconTop);

    // 3 radial deflector fins
    for (let i = 0; i < 3; i++) {
      const ang = (i * Math.PI * 2) / 3;
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.48, 0.34), matteChassisMat);
      fin.position.set(Math.cos(ang) * 0.42, 0.62, Math.sin(ang) * 0.42);
      fin.rotation.y = -ang + Math.PI / 2;
      fin.castShadow = true;
      group.add(fin);
    }
  }

  // 4. Invisible simplified proxy collision box on Layer 1 for fast raycasting
  const proxyMesh = new THREE.Mesh(
    new THREE.BoxGeometry(1.7, 1.5, 1.7),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  proxyMesh.position.y = 0.75;
  proxyMesh.layers.set(1);
  proxyMesh.userData.nodeId = nodeId;
  group.add(proxyMesh);

  return { group, rotorMesh, beaconMat, selectionRing, proxyMesh };
}

// Build Phase Container Platform Plinth (4 architectural zone decks)
export function buildPhasePlatformGroup(
  platform: PhasePlatform,
  gridStep: number,
  palette: ThemePalette
): THREE.Group {
  const group = new THREE.Group();
  const w = platform.width * gridStep;
  const d = platform.depth * gridStep;

  const padGeo = createExtrudedRoundedPad(w, d, 0.1, 0.25, 0.03);
  const padMat = new THREE.MeshStandardMaterial({
    color: palette.platformHex,
    roughness: 0.85,
    metalness: 0.15,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const padMesh = new THREE.Mesh(padGeo, padMat);
  padMesh.receiveShadow = true;
  group.add(padMesh);

  // Subtle glowing accent perimeter line
  const borderGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(w - 0.06, 0.02, d - 0.06));
  const borderMat = new THREE.LineBasicMaterial({
    color: new THREE.Color(platform.accentColor),
    transparent: true,
    opacity: 0.45,
  });
  const borderLines = new THREE.LineSegments(borderGeo, borderMat);
  borderLines.position.y = 0.14;
  group.add(borderLines);

  // Front apron nameplate
  const labelTex = createPlatformLabelTexture(platform.title, platform.subtitle, platform.accentColor);
  const plate = new THREE.Mesh(
    new THREE.PlaneGeometry(3.5, 0.66),
    new THREE.MeshBasicMaterial({
      map: labelTex,
      transparent: true,
      depthWrite: false,
    })
  );
  plate.rotation.x = -Math.PI / 2.6;
  plate.position.set(0, 0.19, d / 2 + 0.36);
  group.add(plate);

  group.position.set(platform.cx * gridStep, 0.02, platform.cz * gridStep);
  return group;
}
