import * as THREE from 'three';
import {
  AGED_TRIAL_BALANCE_UNAUDITED,
  AR_SUBLEDGER_CUSTOMERS,
  DIORAMA_HOTSPOTS,
  GENERAL_LEDGER_ACCOUNTS,
  PROPOSED_AJPS,
  SALES_JOURNAL_ENTRIES,
} from '../data/auditData';
import type { MaterialLibrary } from './materials';
import type { ProceduralTextureSet } from './textures';

export interface AnimatedBarEntry {
  mesh: THREE.Mesh;
  unauditedHeight: number;
  auditedHeight: number;
  baseY: number;
}

export interface HumanRig {
  group: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  headGroup: THREE.Group;
  propGroup: THREE.Group;
}

export interface DioramaSceneRefs {
  root: THREE.Group;
  explodedLayers: {
    baseStructures: THREE.Group;
    dataColumns: THREE.Group;
    flowPaths: THREE.Group;
    anomalyMarkers: THREE.Group;
  };
  animatedBars: AnimatedBarEntry[];
  balanceBeam: THREE.Group;
  tieInBridge: THREE.Mesh;
  proofOfCashGapBar: THREE.Mesh;
  lappingRings: THREE.Mesh[];
  truckGroup: THREE.Group;
  truckWheels: THREE.Mesh[];
  cutoffGateBar: THREE.Mesh;
  actors: {
    auditor: HumanRig;
    maya: HumanRig;
    bima: HumanRig;
    raka: HumanRig;
    warehouse: HumanRig;
  };
  vouchingPathGroup: THREE.Group;
  tracingPathGroup: THREE.Group;
  vouchingPackets: THREE.Mesh[];
  tracingPackets: THREE.Mesh[];
  vouchingCurve: THREE.CatmullRomCurve3;
  tracingCurve: THREE.CatmullRomCurve3;
  ajpBeacons: Map<string, THREE.Group>;
  edgeOutlinesGroup: THREE.Group;
  hitboxes: THREE.Mesh[];
  disposables: { geometries: THREE.BufferGeometry[]; materials: THREE.Material[] };
}

export function buildDioramaScene(
  mats: MaterialLibrary,
  textures: ProceduralTextureSet,
): DioramaSceneRefs {
  const disposables: {
    geometries: THREE.BufferGeometry[];
    materials: THREE.Material[];
  } = { geometries: [], materials: [] };

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposables.geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposables.materials.push(m);
    return m;
  };

  const root = new THREE.Group();
  const baseStructures = new THREE.Group();
  const dataColumns = new THREE.Group();
  const flowPaths = new THREE.Group();
  const anomalyMarkers = new THREE.Group();
  const edgeOutlinesGroup = new THREE.Group();
  edgeOutlinesGroup.visible = false; // Enabled in Stroked-Toon mode

  root.add(
    baseStructures,
    dataColumns,
    flowPaths,
    anomalyMarkers,
    edgeOutlinesGroup,
  );

  const animatedBars: AnimatedBarEntry[] = [];
  const hitboxes: THREE.Mesh[] = [];
  const hitboxMat = trackMat(new THREE.MeshBasicMaterial({ visible: false }));

  const addHitbox = (
    hotspotId: string,
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    ajpId?: string,
  ) => {
    const box = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, h, d)), hitboxMat);
    box.position.set(x, y, z);
    box.layers.set(1);
    box.userData = { hotspotId, ajpId };
    root.add(box);
    hitboxes.push(box);
  };

  const addContactShadow = (
    parent: THREE.Object3D,
    rx: number,
    rz: number,
    x = 0,
    y = 0.015,
    z = 0,
  ) => {
    const plane = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(rx, rz)),
      trackMat(
        new THREE.MeshBasicMaterial({
          map: textures.contactShadow,
          transparent: true,
          depthWrite: false,
          opacity: 0.45,
        }),
      ),
    );
    plane.rotation.x = -Math.PI / 2;
    plane.position.set(x, y, z);
    parent.add(plane);
  };

  const attachOutline = (mesh: THREE.Mesh, targetParent: THREE.Object3D) => {
    const edges = trackGeo(new THREE.EdgesGeometry(mesh.geometry, 24));
    const lines = new THREE.LineSegments(edges, mats.edgeInkMaterial);
    lines.position.copy(mesh.position);
    lines.rotation.copy(mesh.rotation);
    lines.scale.copy(mesh.scale);
    targetParent.add(lines);
  };

  // =========================================================================
  // 1. STAGE SLAB (21m x 14m x 0.42m)
  // =========================================================================
  const slabGroup = new THREE.Group();
  const slabBox = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(21, 0.42, 14)),
    [
      mats.slabSide,
      mats.slabSide,
      mats.slabTop,
      mats.slabSide,
      mats.slabSide,
      mats.slabSide,
    ],
  );
  slabBox.position.set(0, -0.21, 0);
  slabBox.receiveShadow = true;
  slabGroup.add(slabBox);

  // Architectural brass perimeter bezel (4 strips)
  const bezelH = 0.06;
  const bezelN = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(21.12, bezelH, 0.08)),
    mats.brassTrim,
  );
  bezelN.position.set(0, -0.02, -7.02);
  const bezelS = bezelN.clone();
  bezelS.position.set(0, -0.02, 7.02);
  const bezelE = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.08, bezelH, 14.12)),
    mats.brassTrim,
  );
  bezelE.position.set(10.52, -0.02, 0);
  const bezelW = bezelE.clone();
  bezelW.position.set(-10.52, -0.02, 0);
  slabGroup.add(bezelN, bezelS, bezelE, bezelW);
  baseStructures.add(slabGroup);

  // Helper to create composite Architectural Pedestal + Display Plaque
  const createPlaqueStand = (
    tex: THREE.CanvasTexture,
    x: number,
    z: number,
    rotY = 0,
  ) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    const base = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.1, 0.08, 0.42)),
      mats.darkSteel,
    );
    base.position.y = 0.04;
    base.castShadow = true;
    base.receiveShadow = true;
    const post = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.035, 0.045, 0.65, 12)),
      mats.brushedAluminum,
    );
    post.position.y = 0.36;
    post.castShadow = true;
    const frame = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.45, 0.88, 0.05)),
      mats.darkSteel,
    );
    frame.position.set(0, 0.84, 0);
    frame.rotation.x = -0.35;
    frame.castShadow = true;
    const screen = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(1.36, 0.8)),
      trackMat(
        new THREE.MeshStandardMaterial({
          map: tex,
          roughness: 0.45,
          metalness: 0.05,
        }),
      ),
    );
    screen.position.set(0, 0.84, 0.03);
    screen.rotation.x = -0.35;
    g.add(base, post, frame, screen);
    baseStructures.add(g);
    return g;
  };

  // =========================================================================
  // 2. ZONA 1: LAPORAN KEUANGAN (X: -8.0, Z: -4.3)
  // =========================================================================
  const z1Group = new THREE.Group();
  z1Group.position.set(-7.9, 0, -4.3);
  addContactShadow(z1Group, 3.8, 3.4);

  const z1Plinth = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(3.4, 0.14, 3.0)),
    mats.kkpClient,
  );
  z1Plinth.position.y = 0.07;
  z1Plinth.receiveShadow = true;
  z1Plinth.castShadow = true;
  z1Group.add(z1Plinth);

  // Architectural glass pavilion pillars
  const glassBack = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(3.2, 1.5, 0.08)),
    mats.glassPanel,
  );
  glassBack.position.set(0, 0.89, -1.32);
  glassBack.renderOrder = 2;
  z1Group.add(glassBack);

  [-1.55, 1.55].forEach((px) => {
    const col = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.05, 0.05, 1.6, 12)),
      mats.brassTrim,
    );
    col.position.set(px, 0.87, -1.32);
    col.castShadow = true;
    z1Group.add(col);
  });

  // Balance Sheet Scale (Fulcrum + Beam + 2 Pans)
  const scaleStand = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.05, 0.14, 0.95, 16)),
    mats.brassTrim,
  );
  scaleStand.position.set(-0.8, 0.61, 0.2);
  scaleStand.castShadow = true;
  z1Group.add(scaleStand);

  const balanceBeam = new THREE.Group();
  balanceBeam.position.set(-0.8, 1.08, 0.2);
  const beamBar = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.3, 0.045, 0.055)),
    mats.brassTrim,
  );
  const panLeft = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.24, 0.18, 0.06, 16)),
    mats.cobaltFlow,
  );
  panLeft.position.set(-0.58, -0.22, 0);
  const panRight = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.24, 0.18, 0.06, 16)),
    mats.emeraldFlow,
  );
  panRight.position.set(0.58, -0.22, 0);
  const rodL = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.012, 0.012, 0.22, 8)),
    mats.darkSteel,
  );
  rodL.position.set(-0.58, -0.11, 0);
  const rodR = rodL.clone();
  rodR.position.set(0.58, -0.11, 0);
  balanceBeam.add(beamBar, panLeft, panRight, rodL, rodR);
  z1Group.add(balanceBeam);
  baseStructures.add(z1Group);

  // Financial Metrics Animated Bars (Penjualan, Aset, Laba Bersih)
  const finBarsMeta = [
    { x: -7.1, z: -4.2, unH: 2.1, auH: 1.98, color: 0x2563eb }, // Penjualan
    { x: -6.7, z: -4.2, unH: 1.6, auH: 1.48, color: 0x0ea5e9 }, // Total Aset
    { x: -6.3, z: -4.2, unH: 1.15, auH: 0.22, color: 0xf97316 }, // Laba Bersih (390->48.5!)
  ];
  finBarsMeta.forEach((b) => {
    const mesh = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.28, 1, 0.28)),
      trackMat(
        mats.createClippedStandard({
          color: b.color,
          roughness: 0.35,
          metalness: 0.25,
        }),
      ),
    );
    mesh.position.set(b.x, 0.14 + b.unH / 2, b.z);
    mesh.scale.y = b.unH;
    mesh.castShadow = true;
    dataColumns.add(mesh);
    attachOutline(mesh, edgeOutlinesGroup);
    animatedBars.push({
      mesh,
      unauditedHeight: b.unH,
      auditedHeight: b.auH,
      baseY: 0.14,
    });
  });

  createPlaqueStand(textures.zonePlaques.financials, -7.9, -2.55, 0.15);

  // =========================================================================
  // 3. ZONA 2: GENERAL LEDGER (X: -2.9, Z: -4.3)
  // =========================================================================
  const z2Group = new THREE.Group();
  z2Group.position.set(-2.9, 0, -4.3);
  addContactShadow(z2Group, 4.4, 3.4);

  const z2Plinth = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(4.1, 0.14, 3.0)),
    mats.kkpValidated,
  );
  z2Plinth.position.y = 0.07;
  z2Plinth.receiveShadow = true;
  z2Plinth.castShadow = true;
  z2Group.add(z2Plinth);
  baseStructures.add(z2Group);

  // 9 General Ledger account columns
  GENERAL_LEDGER_ACCOUNTS.forEach((acc, i) => {
    const colX = -4.55 + (i % 5) * 0.82;
    const colZ = i < 5 ? -4.85 : -3.85;
    const scaleBase = Math.max(0.18, Math.min(1.9, acc.unauditedDec31 / 650_000_000));
    const scaleAudited = Math.max(
      0.16,
      Math.min(1.9, acc.auditedDec31 / 650_000_000),
    );
    // Special scaling for smaller expense/fraud accounts so they read clearly
    const unH =
      acc.code === '6190'
        ? 0.06
        : acc.code === '6150' || acc.code === '4120' || acc.code === '4130' || acc.code === '1121'
          ? 0.35 + (acc.unauditedDec31 / 150_000_000) * 0.75
          : 0.4 + scaleBase * 0.78;
    const auH =
      acc.code === '6190'
        ? 0.65
        : acc.code === '6150' || acc.code === '4120' || acc.code === '4130' || acc.code === '1121'
          ? 0.35 + (acc.auditedDec31 / 150_000_000) * 0.75
          : 0.4 + scaleAudited * 0.78;

    const ped = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.56, 0.08, 0.56)),
      mats.darkSteel,
    );
    ped.position.set(colX, 0.18, colZ);
    baseStructures.add(ped);

    const colColor =
      acc.status === 'anomaly'
        ? 0xf97316
        : acc.status === 'validated'
          ? 0x10b981
          : 0x3b82f6;
    const bar = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.36, 1, 0.36)),
      trackMat(
        mats.createClippedStandard({
          color: colColor,
          roughness: 0.36,
          metalness: 0.22,
        }),
      ),
    );
    bar.position.set(colX, 0.22 + unH / 2, colZ);
    bar.scale.y = unH;
    bar.castShadow = true;
    dataColumns.add(bar);
    attachOutline(bar, edgeOutlinesGroup);
    animatedBars.push({
      mesh: bar,
      unauditedHeight: unH,
      auditedHeight: auH,
      baseY: 0.22,
    });
  });

  createPlaqueStand(textures.zonePlaques.gl, -2.9, -2.55, 0);

  // =========================================================================
  // 4. ZONA 3: AR SUB-LEDGER & AGING (X: +2.7, Z: -4.3)
  // =========================================================================
  const z3Group = new THREE.Group();
  z3Group.position.set(2.7, 0, -4.3);
  addContactShadow(z3Group, 5.0, 3.6);

  const z3Plinth = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(4.8, 0.14, 3.2)),
    mats.kkpAnomaly,
  );
  z3Plinth.position.y = 0.07;
  z3Plinth.receiveShadow = true;
  z3Plinth.castShadow = true;
  z3Group.add(z3Plinth);
  baseStructures.add(z3Group);

  // 9 Customer Sub-Ledger cards in 3x3 grid
  AR_SUBLEDGER_CUSTOMERS.forEach((cust, idx) => {
    const row = Math.floor(idx / 3);
    const col = idx % 3;
    const cx = 1.15 + col * 1.15;
    const cz = -5.25 + row * 0.92;
    const unH = Math.max(0.12, (cust.unauditedSL / 240_000_000) * 1.45);
    const auH = Math.max(0.1, (cust.auditedSL / 240_000_000) * 1.45);

    const cardColor =
      cust.id === 'NON-REG'
        ? 0xe11d48
        : cust.status === 'anomaly'
          ? 0xf59e0b
          : 0x10b981;
    const bar = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.46, 1, 0.34)),
      trackMat(
        mats.createClippedStandard({
          color: cardColor,
          roughness: 0.38,
          metalness: 0.2,
        }),
      ),
    );
    bar.position.set(cx, 0.14 + unH / 2, cz);
    bar.scale.y = unH;
    bar.castShadow = true;
    dataColumns.add(bar);
    animatedBars.push({
      mesh: bar,
      unauditedHeight: unH,
      auditedHeight: auH,
      baseY: 0.14,
    });
  });

  // Aged Trial Balance Mini Histogram on right side of Zone 3
  AGED_TRIAL_BALANCE_UNAUDITED.forEach((b, i) => {
    const bh = Math.max(0.06, (b.amount / 600_000_000) * 1.15);
    const mesh = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.24, bh, 0.24)),
      trackMat(
        mats.createClippedStandard({
          color: b.color,
          roughness: 0.42,
          metalness: 0.15,
        }),
      ),
    );
    mesh.position.set(4.35 + (i % 2) * 0.32, 0.14 + bh / 2, -5.0 + Math.floor(i / 2) * 0.42);
    mesh.castShadow = true;
    dataColumns.add(mesh);
  });

  // Detail Tie-In Bridge connecting Zone 2 (GL 1120) and Zone 3 (Sub-Ledger)
  const tieInBridge = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.1, 0.12, 0.34)),
    mats.amberAlert,
  );
  tieInBridge.position.set(-0.25, 0.22, -4.3);
  tieInBridge.castShadow = true;
  baseStructures.add(tieInBridge);

  createPlaqueStand(textures.zonePlaques.subledger, 2.7, -2.55, -0.1);

  // =========================================================================
  // 5. ZONA 4A, 4B, 4C: DESKS (MAYA, RAKA, BIMA + LAPPING & PROOF OF CASH)
  // =========================================================================
  const buildOfficeDesk = (
    x: number,
    z: number,
    rotY: number,
    accentMat: THREE.Material,
  ) => {
    const desk = new THREE.Group();
    desk.position.set(x, 0, z);
    desk.rotation.y = rotY;
    addContactShadow(desk, 2.4, 1.5);

    const top = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.85, 0.08, 0.92)),
      mats.deskWood,
    );
    top.position.y = 0.74;
    top.castShadow = true;
    top.receiveShadow = true;

    // 4 steel legs
    [
      [-0.84, -0.38],
      [0.84, -0.38],
      [-0.84, 0.38],
      [0.84, 0.38],
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.06, 0.72, 0.06)),
        mats.darkSteel,
      );
      leg.position.set(lx, 0.36, lz);
      leg.castShadow = true;
      desk.add(leg);
    });

    // Monitor stand + dual angled screens
    const stand = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.03, 0.05, 0.24, 10)),
      mats.darkSteel,
    );
    stand.position.set(0, 0.88, -0.24);
    const monitor = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.76, 0.42, 0.04)),
      mats.darkSteel,
    );
    monitor.position.set(0, 1.06, -0.24);
    monitor.castShadow = true;
    const screenGlow = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(0.7, 0.36)),
      accentMat,
    );
    screenGlow.position.set(0, 1.06, -0.215);

    // Desk chair
    const chairSeat = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.46, 0.06, 0.46)),
      mats.darkSteel,
    );
    chairSeat.position.set(0, 0.46, 0.56);
    const chairPost = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.035, 0.035, 0.42, 10)),
      mats.brushedAluminum,
    );
    chairPost.position.set(0, 0.23, 0.56);
    const chairBase = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.24, 0.24, 0.04, 12)),
      mats.darkSteel,
    );
    chairBase.position.set(0, 0.02, 0.56);

    desk.add(top, stand, monitor, screenGlow, chairSeat, chairPost, chairBase);
    baseStructures.add(desk);
    return desk;
  };

  // 4A. Sdri. Maya Billing Desk + 6 Sales Journal Invoice Stacks
  buildOfficeDesk(-3.5, 0.2, 0, mats.cobaltFlow);
  SALES_JOURNAL_ENTRIES.slice(0, 6).forEach((entry, idx) => {
    const stackH = 0.08 + Math.min(0.45, entry.billedTotal / 350_000_000);
    const stack = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.22, stackH, 0.28)),
      entry.status === 'VALID' ? mats.kkpValidated : mats.amberAlert,
    );
    stack.position.set(-4.6 + idx * 0.34, 0.78 + stackH / 2, 0.35);
    stack.castShadow = true;
    dataColumns.add(stack);
  });

  // 4B. Sdr. Raka Credit Desk + Credit Limit Gauge (150 Jt vs 155 Jt Override)
  buildOfficeDesk(-7.7, 1.2, 0.25, mats.amberAlert);
  const creditGaugeFrame = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.6, 1.3, 0.25)),
    mats.darkSteel,
  );
  creditGaugeFrame.position.set(-8.9, 0.65, 1.1);
  creditGaugeFrame.castShadow = true;
  const limitRing = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.72, 0.05, 0.32)),
    mats.paperWhite,
  );
  limitRing.position.set(-8.9, 1.05, 1.1); // Represents 150 Jt limit line
  const actualBar = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.32, 1.16, 0.16)),
    mats.crimsonAlert,
  );
  actualBar.position.set(-8.9, 0.58, 1.1); // Breaches 150 Jt limit -> 155 Jt!
  baseStructures.add(creditGaugeFrame, limitRing);
  dataColumns.add(actualBar);

  // 4C. Sdr. Bima Cashier Vault, Prelisting (205 Jt) vs Bank (150 Jt), & Lapping Rings
  buildOfficeDesk(0.4, 2.1, -0.15, mats.crimsonAlert);
  const cashVault = new THREE.Group();
  cashVault.position.set(0.6, 0, 3.85);
  addContactShadow(cashVault, 2.8, 2.2);

  // Prelisting Column (Rp 205 Jt)
  const prelistCol = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.46, 1.25, 0.46)),
    mats.cobaltFlow,
  );
  prelistCol.position.set(-0.75, 0.625, 0);
  prelistCol.castShadow = true;

  // Bank Deposit Column (Rp 150 Jt)
  const bankCol = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.46, 0.91, 0.46)),
    mats.emeraldFlow,
  );
  bankCol.position.set(0.05, 0.455, 0);
  bankCol.castShadow = true;

  // Missing Cash / Fraud Gap Column (Rp 55 Jt)
  const proofOfCashGapBar = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.46, 0.65, 0.46)),
    mats.crimsonAlert,
  );
  proofOfCashGapBar.position.set(0.85, 0.325, 0);
  proofOfCashGapBar.castShadow = true;

  // Safe Vault Box (Steel cylinder dial)
  const safeBody = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.65, 0.72, 0.58)),
    mats.darkSteel,
  );
  safeBody.position.set(-1.55, 0.36, -0.35);
  safeBody.castShadow = true;
  const safeDial = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.12, 0.12, 0.05, 16)),
    mats.brassTrim,
  );
  safeDial.rotation.x = Math.PI / 2;
  safeDial.position.set(-1.55, 0.42, -0.05);

  cashVault.add(prelistCol, bankCol, proofOfCashGapBar, safeBody, safeDial);
  baseStructures.add(cashVault);
  createPlaqueStand(textures.zonePlaques.cashier, 1.65, 4.95, -0.45);

  // Lapping Orbital Rings above Bima's station
  const lappingRings: THREE.Mesh[] = [];
  [0.75, 1.05, 1.35].forEach((r, idx) => {
    const ring = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(r, 0.032, 10, 40)),
      idx < 2 ? mats.amberAlert : mats.emeraldFlow,
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0.6, 1.65 + idx * 0.22, 3.85);
    flowPaths.add(ring);
    lappingRings.push(ring);
  });

  // =========================================================================
  // 6. ZONA 5: GUDANG PRK-01/02 & DERMAGA PENGIRIMAN (+Z)
  // =========================================================================
  const z5Group = new THREE.Group();
  z5Group.position.set(6.5, 0, 2.8);

  // Dock Apron Asphalt
  const apron = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(6.4, 6.8)),
    mats.dockApron,
  );
  apron.rotation.x = -Math.PI / 2;
  apron.position.set(0, 0.02, 0.2);
  apron.receiveShadow = true;
  z5Group.add(apron);

  // Warehouse Steel Shelving Rack (back of Zone 5)
  const rackGroup = new THREE.Group();
  rackGroup.position.set(-1.3, 0, -2.2);
  [-1.1, 0, 1.1].forEach((px) => {
    [-0.4, 0.4].forEach((pz) => {
      const upright = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.08, 2.1, 0.08)),
        mats.darkSteel,
      );
      upright.position.set(px, 1.05, pz);
      upright.castShadow = true;
      rackGroup.add(upright);
    });
  });
  [0.18, 0.95, 1.72].forEach((py) => {
    const shelf = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.35, 0.06, 0.92)),
      mats.brushedAluminum,
    );
    shelf.position.set(0, py, 0);
    shelf.receiveShadow = true;
    rackGroup.add(shelf);
  });
  z5Group.add(rackGroup);

  // Crates: PRK-01 (Standard Tools) & PRK-02 (Heavy Tech) using InstancedMesh for repeated pallets
  const cratePositionsPrk01 = [
    [-1.85, 0.44, -2.2],
    [-1.25, 0.44, -2.2],
    [-1.85, 1.21, -2.2],
    [0.8, 0.24, -1.8],
  ];
  cratePositionsPrk01.forEach(([x, y, z]) => {
    const c = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.46, 0.46, 0.46)),
      mats.cratePrk01,
    );
    c.position.set(x, y, z);
    c.castShadow = true;
    z5Group.add(c);
  });

  const cratePositionsPrk02 = [
    [-0.65, 0.49, -2.2],
    [-0.65, 1.26, -2.2],
    [-1.25, 1.21, -2.2],
    [1.6, 0.28, -1.6],
  ];
  cratePositionsPrk02.forEach(([x, y, z]) => {
    const c = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.54, 0.54, 0.54)),
      mats.cratePrk02,
    );
    c.position.set(x, y, z);
    c.castShadow = true;
    z5Group.add(c);
  });

  // InstancedMesh for Warehouse Pallet Slats & Safety Bollards (24 instances)
  const bollardGeo = trackGeo(new THREE.CylinderGeometry(0.06, 0.07, 0.55, 10));
  const bollardMat = trackMat(
    mats.createClippedStandard({
      color: 0xfacc15,
      roughness: 0.45,
      metalness: 0.15,
    }),
  );
  const bollards = new THREE.InstancedMesh(bollardGeo, bollardMat, 22);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 22; i++) {
    const bx = i < 11 ? -2.95 : 2.95;
    const bz = -2.8 + (i % 11) * 0.58;
    dummy.position.set(bx, 0.275, bz);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    bollards.setMatrixAt(i, dummy.matrix);
  }
  bollards.instanceMatrix.needsUpdate = true;
  bollards.computeBoundingSphere();
  bollards.castShadow = true;
  z5Group.add(bollards);

  // Year-End Cutoff Gate (31 Des 2023 | 03 Jan 2024)
  const gatePillarL = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.22, 1.6, 0.22)),
    mats.crimsonAlert,
  );
  gatePillarL.position.set(-1.6, 0.8, 1.85);
  const gatePillarR = gatePillarL.clone();
  gatePillarR.position.set(1.6, 0.8, 1.85);
  const cutoffGateBar = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(3.4, 0.14, 0.14)),
    mats.amberAlert,
  );
  cutoffGateBar.position.set(0, 1.48, 1.85);
  cutoffGateBar.castShadow = true;
  z5Group.add(gatePillarL, gatePillarR, cutoffGateBar);

  // Composite Multi-Part Delivery Truck (BL-4406 Cutoff Truck, moves across +Z clipping plane)
  const truckGroup = new THREE.Group();
  truckGroup.position.set(0.3, 0, 1.1);
  addContactShadow(truckGroup, 2.2, 3.6, 0, 0.03, 0);

  const truckChassis = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.42, 0.22, 3.1)),
    mats.darkSteel,
  );
  truckChassis.position.set(0, 0.34, 0);
  truckChassis.castShadow = true;

  const truckCargo = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.52, 1.18, 2.15)),
    mats.truckCargo,
  );
  truckCargo.position.set(0, 1.04, -0.45);
  truckCargo.castShadow = true;

  const truckCab = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.44, 0.92, 0.86)),
    mats.truckCab,
  );
  truckCab.position.set(0, 0.88, 1.08);
  truckCab.castShadow = true;

  const windshield = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.32, 0.42, 0.06)),
    mats.glassPanel,
  );
  windshield.position.set(0, 1.02, 1.5);

  // Headlights
  [-0.5, 0.5].forEach((hx) => {
    const lamp = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.18, 0.1, 0.04)),
      mats.paperWhite,
    );
    lamp.position.set(hx, 0.55, 1.52);
    truckGroup.add(lamp);
  });

  // 6 Wheels
  const truckWheels: THREE.Mesh[] = [];
  const wheelGeo = trackGeo(new THREE.CylinderGeometry(0.24, 0.24, 0.18, 16));
  wheelGeo.rotateZ(Math.PI / 2);
  [
    [-0.74, 0.24, 1.05],
    [0.74, 0.24, 1.05],
    [-0.74, 0.24, -0.35],
    [0.74, 0.24, -0.35],
    [-0.74, 0.24, -1.05],
    [0.74, 0.24, -1.05],
  ].forEach(([wx, wy, wz]) => {
    const w = new THREE.Mesh(wheelGeo, mats.rubberTire);
    w.position.set(wx, wy, wz);
    w.castShadow = true;
    truckGroup.add(w);
    truckWheels.push(w);
  });

  truckGroup.add(truckChassis, truckCargo, truckCab, windshield);
  z5Group.add(truckGroup);
  baseStructures.add(z5Group);

  // =========================================================================
  // 7. ZONA 6: PAPAN 8 AJP & BAB 16 (X: +7.8, Z: -4.1)
  // =========================================================================
  const z6Group = new THREE.Group();
  z6Group.position.set(7.8, 0, -4.1);
  addContactShadow(z6Group, 4.0, 4.2);

  const z6Plinth = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(3.7, 0.14, 3.8)),
    mats.kkpValidated,
  );
  z6Plinth.position.y = 0.07;
  z6Plinth.receiveShadow = true;
  z6Plinth.castShadow = true;
  z6Group.add(z6Plinth);

  // Bab 16 Positive Confirmation Mailbox (SA 505)
  const mailboxPost = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.05, 0.06, 0.72, 10)),
    mats.darkSteel,
  );
  mailboxPost.position.set(-1.15, 0.5, -1.1);
  const mailboxBody = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.46, 0.36, 0.58)),
    mats.cobaltFlow,
  );
  mailboxBody.position.set(-1.15, 0.96, -1.1);
  mailboxBody.castShadow = true;
  const mailFlag = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.04, 0.22, 0.08)),
    mats.amberAlert,
  );
  mailFlag.position.set(-0.88, 1.08, -1.0);

  // Management Letter Podium (SA 240 / SA 265)
  const podium = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.7, 0.95, 0.55)),
    mats.darkSteel,
  );
  podium.position.set(1.1, 0.61, -1.1);
  podium.castShadow = true;
  const letterSheet = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.45, 0.04, 0.34)),
    mats.paperWhite,
  );
  letterSheet.position.set(1.1, 1.12, -1.1);
  letterSheet.rotation.x = -0.22;

  z6Group.add(mailboxPost, mailboxBody, mailFlag, podium, letterSheet);
  baseStructures.add(z6Group);
  createPlaqueStand(textures.zonePlaques.bab16, 7.8, -2.05, -0.2);

  // =========================================================================
  // 8. 8 CLICKABLE AJP ANOMALY BEACONS (AJP-01 .. AJP-08)
  // =========================================================================
  const ajpBeacons = new Map<string, THREE.Group>();
  PROPOSED_AJPS.forEach((ajp) => {
    const g = new THREE.Group();
    g.position.set(ajp.worldPos[0], ajp.worldPos[1], ajp.worldPos[2]);

    const diamond = new THREE.Mesh(
      trackGeo(new THREE.OctahedronGeometry(0.24, 0)),
      ajp.id === 'AJP-06' || ajp.id === 'AJP-07' || ajp.id === 'AJP-04'
        ? mats.crimsonAlert
        : mats.amberAlert,
    );
    diamond.castShadow = true;
    const halo = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.32, 0.025, 8, 24)),
      mats.brassTrim,
    );
    halo.rotation.x = Math.PI / 2;
    g.add(diamond, halo);
    anomalyMarkers.add(g);
    ajpBeacons.set(ajp.id, g);

    addHitbox(
      ajp.targetZoneId,
      0.85,
      0.85,
      0.85,
      ajp.worldPos[0],
      ajp.worldPos[1],
      ajp.worldPos[2],
      ajp.id,
    );
  });

  // =========================================================================
  // 9. CAST (1.69m STANDARD HUMAN PROPORTIONS)
  // =========================================================================
  const buildHumanActor = (
    shirtColor: number,
    pantsColor: number,
    propType: 'tablet' | 'stamp' | 'cashbox' | 'clipboard' | 'scanner',
    x: number,
    z: number,
    rotY = 0,
  ): HumanRig => {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    group.rotation.y = rotY;
    addContactShadow(group, 0.65, 0.65);

    const shirtMat = trackMat(
      mats.createClippedStandard({
        color: shirtColor,
        roughness: 0.72,
        metalness: 0.05,
      }),
    );
    const pantsMat = trackMat(
      mats.createClippedStandard({
        color: pantsColor,
        roughness: 0.84,
        metalness: 0.02,
      }),
    );

    // Proportions: total height 1.69m, pelvis at 0.86m, shoulders +0.415m above pelvis (1.275m), head top at 1.69m
    const makeLeg = (lx: number) => {
      const leg = new THREE.Group();
      leg.position.set(lx, 0.86, 0);
      const thigh = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.082, 0.068, 0.42, 10)),
        pantsMat,
      );
      thigh.position.y = -0.21;
      const shin = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.064, 0.052, 0.38, 10)),
        pantsMat,
      );
      shin.position.y = -0.6;
      const shoe = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.11, 0.07, 0.22)),
        mats.darkSteel,
      );
      shoe.position.set(0, -0.825, 0.04);
      thigh.castShadow = true;
      shin.castShadow = true;
      shoe.castShadow = true;
      leg.add(thigh, shin, shoe);
      return leg;
    };

    const leftLeg = makeLeg(-0.11);
    const rightLeg = makeLeg(0.11);

    const pelvis = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.32, 0.14, 0.2)),
      pantsMat,
    );
    pelvis.position.y = 0.86;
    pelvis.castShadow = true;

    const torso = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.18, 0.15, 0.42, 12)),
      shirtMat,
    );
    torso.position.y = 1.12;
    torso.castShadow = true;

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.36, 0);
    const neck = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.055, 0.062, 0.08, 10)),
      mats.skinTone,
    );
    neck.position.y = 0.03;
    const head = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.125, 14, 14)),
      mats.skinTone,
    );
    head.position.y = 0.19;
    head.castShadow = true;
    const hairCap = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.13, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55)),
      mats.darkSteel,
    );
    hairCap.position.y = 0.205;
    headGroup.add(neck, head, hairCap);

    const makeArm = (ax: number) => {
      const arm = new THREE.Group();
      arm.position.set(ax, 1.275, 0); // 0.86 + 0.415 = 1.275m!
      const upper = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.055, 0.048, 0.28, 10)),
        shirtMat,
      );
      upper.position.y = -0.14;
      const fore = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.045, 0.038, 0.26, 10)),
        mats.skinTone,
      );
      fore.position.y = -0.39;
      const hand = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.045, 10, 10)),
        mats.skinTone,
      );
      hand.position.y = -0.53;
      upper.castShadow = true;
      fore.castShadow = true;
      arm.add(upper, fore, hand);
      return arm;
    };

    const leftArm = makeArm(-0.23);
    const rightArm = makeArm(0.23);

    const propGroup = new THREE.Group();
    if (propType === 'tablet') {
      const tab = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.24, 0.03, 0.32)),
        mats.cobaltFlow,
      );
      tab.position.set(0, -0.52, 0.14);
      tab.rotation.x = 0.35;
      propGroup.add(tab);
      rightArm.add(propGroup);
    } else if (propType === 'stamp') {
      const stamp = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.04, 0.06, 0.14, 10)),
        mats.amberAlert,
      );
      stamp.position.set(0, -0.54, 0.06);
      propGroup.add(stamp);
      rightArm.add(propGroup);
    } else if (propType === 'cashbox') {
      const box = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.26, 0.16, 0.2)),
        mats.crimsonAlert,
      );
      box.position.set(0, -0.56, 0.1);
      propGroup.add(box);
      rightArm.add(propGroup);
    } else if (propType === 'clipboard') {
      const board = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.22, 0.025, 0.3)),
        mats.deskWood,
      );
      board.position.set(0, -0.52, 0.12);
      propGroup.add(board);
      leftArm.add(propGroup);
    } else {
      const scan = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.08, 0.06, 0.18)),
        mats.emeraldFlow,
      );
      scan.position.set(0, -0.53, 0.08);
      propGroup.add(scan);
      rightArm.add(propGroup);
    }

    group.add(leftLeg, rightLeg, pelvis, torso, headGroup, leftArm, rightArm);
    baseStructures.add(group);
    return { group, leftArm, rightArm, leftLeg, rightLeg, headGroup, propGroup };
  };

  const actors = {
    auditor: buildHumanActor(0x1e3a8a, 0x1e293b, 'tablet', -5.5, -2.5, 0.4),
    maya: buildHumanActor(0x0d9488, 0x334155, 'stamp', -3.5, 0.9, Math.PI),
    bima: buildHumanActor(0xd97706, 0x1e293b, 'cashbox', 0.4, 2.8, Math.PI),
    raka: buildHumanActor(0x475569, 0x0f172a, 'clipboard', -7.7, 1.9, Math.PI),
    warehouse: buildHumanActor(0xeab308, 0x334155, 'scanner', 4.6, 2.0, -0.8),
  };

  // =========================================================================
  // 10. ANIMATED VOUCHING (BACKWARD) & TRACING (FORWARD) FLOW PATHS
  // =========================================================================
  const vouchingPathGroup = new THREE.Group();
  const tracingPathGroup = new THREE.Group();
  flowPaths.add(vouchingPathGroup, tracingPathGroup);

  // Vouching: Stage 1 (Lap. Keu) -> Stage 2 (GL) -> Stage 3 (Sub-Ledger) -> Stage 4 (Billing/Cash) -> Stage 5 (Dock)
  const vouchingCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-7.9, 1.45, -4.3),
    new THREE.Vector3(-2.9, 1.45, -4.3),
    new THREE.Vector3(2.7, 1.45, -4.3),
    new THREE.Vector3(-3.5, 1.35, 0.2),
    new THREE.Vector3(4.8, 1.25, 1.2),
  ]);
  const vouchTube = new THREE.Mesh(
    trackGeo(new THREE.TubeGeometry(vouchingCurve, 80, 0.045, 8, false)),
    mats.cobaltFlow,
  );
  vouchingPathGroup.add(vouchTube);

  // Tracing: Gudang BL -> Billing -> Sales Journal -> GL -> Prelisting -> Bank/CRJ
  const tracingCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(6.5, 1.05, 2.4),
    new THREE.Vector3(3.6, 1.05, 1.2),
    new THREE.Vector3(-3.5, 1.05, 0.2),
    new THREE.Vector3(0.4, 1.05, 2.5),
    new THREE.Vector3(-2.9, 1.05, -3.5),
  ]);
  const traceTube = new THREE.Mesh(
    trackGeo(new THREE.TubeGeometry(tracingCurve, 80, 0.045, 8, false)),
    mats.emeraldFlow,
  );
  tracingPathGroup.add(traceTube);

  const vouchingPackets: THREE.Mesh[] = [];
  const tracingPackets: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const vp = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.12, 12, 12)),
      mats.cobaltFlow,
    );
    vouchingPathGroup.add(vp);
    vouchingPackets.push(vp);

    const tp = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.2, 0.2, 0.2)),
      mats.emeraldFlow,
    );
    tracingPathGroup.add(tp);
    tracingPackets.push(tp);
  }

  // =========================================================================
  // 11. ZONE HITBOXES (LAYER 1 FOR INSTANT RAYCASTING)
  // =========================================================================
  DIORAMA_HOTSPOTS.forEach((h) => {
    const size =
      h.id === 'zone-warehouse'
        ? [5.8, 2.4, 5.8]
        : h.id === 'zone-cashier'
          ? [3.6, 2.4, 4.2]
          : h.id === 'zone-subledger'
            ? [4.8, 2.2, 3.2]
            : [3.6, 2.2, 3.0];
    addHitbox(
      h.id,
      size[0],
      size[1],
      size[2],
      h.position[0],
      h.position[1],
      h.position[2],
    );
  });

  return {
    root,
    explodedLayers: {
      baseStructures,
      dataColumns,
      flowPaths,
      anomalyMarkers,
    },
    animatedBars,
    balanceBeam,
    tieInBridge,
    proofOfCashGapBar,
    lappingRings,
    truckGroup,
    truckWheels,
    cutoffGateBar,
    actors,
    vouchingPathGroup,
    tracingPathGroup,
    vouchingPackets,
    tracingPackets,
    vouchingCurve,
    tracingCurve,
    ajpBeacons,
    edgeOutlinesGroup,
    hitboxes,
    disposables,
  };
}
