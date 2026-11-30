import * as THREE from 'three';
import { ProceduralTextureSet } from './textures';

export interface MaterialLibrary {
  steelDark: THREE.MeshStandardMaterial;
  steelBlue: THREE.MeshStandardMaterial;
  steelLight: THREE.MeshStandardMaterial;
  chrome: THREE.MeshStandardMaterial;
  rubber: THREE.MeshStandardMaterial;
  glass: THREE.MeshPhysicalMaterial;
  plasticWrap: THREE.MeshPhysicalMaterial;
  woodTeak: THREE.MeshStandardMaterial;
  woodPine: THREE.MeshStandardMaterial;
  woodMoldy: THREE.MeshStandardMaterial;
  fabricLinen: THREE.MeshStandardMaterial;
  fabricNavy: THREE.MeshStandardMaterial;
  fabricSage: THREE.MeshStandardMaterial;
  foam: THREE.MeshStandardMaterial;
  safetyYellow: THREE.MeshStandardMaterial;
  safetyOrange: THREE.MeshStandardMaterial;
  cabAmber: THREE.MeshStandardMaterial;
  cabWhite: THREE.MeshStandardMaterial;
  corrugatedBox: THREE.MeshStandardMaterial;
  shadowMat: THREE.MeshBasicMaterial;
  dispose: () => void;
}

export function createMaterialLibrary(
  tex: ProceduralTextureSet,
  isSoftwareGl: boolean
): MaterialLibrary {
  const mats: THREE.Material[] = [];
  const track = <T extends THREE.Material>(m: T): T => {
    mats.push(m);
    return m;
  };

  return {
    steelDark: track(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.42, metalness: 0.72 })),
    steelBlue: track(new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.38, metalness: 0.55 })),
    steelLight: track(new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.3, metalness: 0.8 })),
    chrome: track(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.16, metalness: 0.94 })),
    rubber: track(new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.88, metalness: 0.05 })),
    glass: track(
      new THREE.MeshPhysicalMaterial({
        color: 0xbfe3ff,
        roughness: 0.08,
        metalness: 0.05,
        transparent: true,
        opacity: isSoftwareGl ? 0.42 : 0.65,
        ior: 1.5,
      })
    ),
    plasticWrap: track(
      new THREE.MeshPhysicalMaterial({
        color: 0xe0f2fe,
        roughness: 0.14,
        metalness: 0.02,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
      })
    ),
    woodTeak: track(new THREE.MeshStandardMaterial({ map: tex.woodTeak, roughness: 0.62, metalness: 0.04 })),
    woodPine: track(new THREE.MeshStandardMaterial({ map: tex.woodPine, roughness: 0.72, metalness: 0.02 })),
    woodMoldy: track(new THREE.MeshStandardMaterial({ map: tex.woodMoldy, roughness: 0.88, metalness: 0.02 })),
    fabricLinen: track(new THREE.MeshStandardMaterial({ map: tex.fabricLinen, roughness: 0.92, metalness: 0.0 })),
    fabricNavy: track(new THREE.MeshStandardMaterial({ map: tex.fabricNavy, roughness: 0.9, metalness: 0.0 })),
    fabricSage: track(new THREE.MeshStandardMaterial({ map: tex.fabricSage, roughness: 0.9, metalness: 0.0 })),
    foam: track(new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.94, metalness: 0.0 })),
    safetyYellow: track(new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.35, metalness: 0.25 })),
    safetyOrange: track(new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.36, metalness: 0.25 })),
    cabAmber: track(new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.28, metalness: 0.45 })),
    cabWhite: track(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3, metalness: 0.3 })),
    corrugatedBox: track(
      new THREE.MeshStandardMaterial({ map: tex.corrugatedMetal, roughness: 0.45, metalness: 0.62 })
    ),
    shadowMat: track(
      new THREE.MeshBasicMaterial({
        map: tex.contactShadow,
        transparent: true,
        depthWrite: false,
        opacity: 0.5,
      })
    ),
    dispose: () => {
      mats.forEach((m) => m.dispose());
    },
  };
}

function addContactShadow(group: THREE.Group, mat: THREE.MeshBasicMaterial, sx: number, sz: number) {
  const geo = new THREE.PlaneGeometry(sx, sz);
  const shadow = new THREE.Mesh(geo, mat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.015;
  group.add(shadow);
}

function setShadowFlags(group: THREE.Object3D) {
  group.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      const m = obj as THREE.Mesh;
      if (!m.material || !(m.material as THREE.MeshBasicMaterial).map?.image) {
        m.castShadow = true;
      } else {
        m.castShadow = true;
      }
      m.receiveShadow = true;
    }
  });
}

/** Multi-part Sofa Frame (used in Cutting, WIP, Upholstery, Finishing, Finished Goods) */
export function createSofaModel(
  mats: MaterialLibrary,
  stage: 'frame' | 'upholstered' | 'wrapped' | 'obsolete',
  fabricMat?: THREE.Material
): THREE.Group {
  const g = new THREE.Group();

  // 4 tapered wooden legs
  const legGeo = new THREE.CylinderGeometry(0.04, 0.028, 0.22, 8);
  const legPos: [number, number][] = [
    [-0.78, -0.32],
    [0.78, -0.32],
    [-0.78, 0.32],
    [0.78, 0.32],
  ];
  legPos.forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(legGeo, mats.woodTeak);
    leg.position.set(lx, 0.11, lz);
    g.add(leg);
  });

  // Base wooden frame rails
  const baseFrame = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.14, 0.78), mats.woodTeak);
  baseFrame.position.set(0, 0.28, 0);
  g.add(baseFrame);

  // Backrest wooden posts + slats
  const backFrame = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.56, 0.1), mats.woodTeak);
  backFrame.position.set(0, 0.62, -0.34);
  g.add(backFrame);

  // Left & right armrests
  const armGeo = new THREE.BoxGeometry(0.14, 0.34, 0.78);
  const leftArm = new THREE.Mesh(armGeo, mats.woodTeak);
  leftArm.position.set(-0.79, 0.48, 0);
  const rightArm = new THREE.Mesh(armGeo, mats.woodTeak);
  rightArm.position.set(0.79, 0.48, 0);
  g.add(leftArm, rightArm);

  if (stage !== 'frame') {
    const coverMat = fabricMat || mats.fabricNavy;
    // Foam + upholstered seat cushions (3 cushions)
    const seatGeo = new THREE.BoxGeometry(0.49, 0.16, 0.66);
    for (let i = -1; i <= 1; i++) {
      const seat = new THREE.Mesh(seatGeo, coverMat);
      seat.position.set(i * 0.51, 0.43, 0.04);
      g.add(seat);
    }
    // Backrest cushions
    const backCushGeo = new THREE.BoxGeometry(0.49, 0.44, 0.16);
    for (let i = -1; i <= 1; i++) {
      const bc = new THREE.Mesh(backCushGeo, coverMat);
      bc.position.set(i * 0.51, 0.68, -0.22);
      g.add(bc);
    }
    // Padded armrest caps
    const armPadGeo = new THREE.BoxGeometry(0.17, 0.14, 0.76);
    const lPad = new THREE.Mesh(armPadGeo, coverMat);
    lPad.position.set(-0.79, 0.62, 0);
    const rPad = new THREE.Mesh(armPadGeo, coverMat);
    rPad.position.set(0.79, 0.62, 0);
    g.add(lPad, rPad);
  }

  if (stage === 'wrapped') {
    const wrapBox = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.88, 0.92), mats.plasticWrap);
    wrapBox.position.set(0, 0.54, 0);
    wrapBox.renderOrder = 4;
    g.add(wrapBox);
  }

  if (stage === 'obsolete') {
    // Torn dusty wrap remnant for obsolete sofa inspection
    const tornWrap = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.55, 0.82), mats.plasticWrap);
    tornWrap.position.set(-0.1, 0.48, 0.04);
    tornWrap.rotation.z = 0.05;
    g.add(tornWrap);
  }

  setShadowFlags(g);
  return g;
}

/** Supplier Delivery Truck at Loading Dock (8+ composite parts) */
export function createDeliveryTruck(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats.shadowMat, 5.2, 2.4);

  // Chassis
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.22, 1.55), mats.steelDark);
  chassis.position.set(0, 0.45, 0);
  g.add(chassis);

  // Cab body
  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.35, 1.62), mats.cabAmber);
  cab.position.set(1.55, 1.22, 0);
  g.add(cab);

  // Cab roof visor
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.14, 1.64), mats.steelDark);
  visor.position.set(2.15, 1.82, 0);
  g.add(visor);

  // Windshield
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.62, 1.44), mats.glass);
  windshield.position.set(2.18, 1.42, 0);
  g.add(windshield);

  // Front grille & bumper
  const bumper = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 1.66), mats.chrome);
  bumper.position.set(2.22, 0.52, 0);
  g.add(bumper);

  // Headlights
  const hlGeo = new THREE.BoxGeometry(0.06, 0.16, 0.24);
  const hlMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 0.6 });
  const hl1 = new THREE.Mesh(hlGeo, hlMat);
  hl1.position.set(2.2, 0.78, -0.58);
  const hl2 = new THREE.Mesh(hlGeo, hlMat);
  hl2.position.set(2.2, 0.78, 0.58);
  g.add(hl1, hl2);

  // 6 Wheels + metallic rims
  const wheelGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.24, 16);
  wheelGeo.rotateX(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.19, 0.19, 0.26, 12);
  rimGeo.rotateX(Math.PI / 2);
  const wheelCoords: [number, number][] = [
    [1.55, -0.82],
    [1.55, 0.82],
    [-0.65, -0.82],
    [-0.65, 0.82],
    [-1.55, -0.82],
    [-1.55, 0.82],
  ];
  wheelCoords.forEach(([wx, wz]) => {
    const tire = new THREE.Mesh(wheelGeo, mats.rubber);
    tire.position.set(wx, 0.36, wz);
    const rim = new THREE.Mesh(rimGeo, mats.chrome);
    rim.position.set(wx, 0.36, wz);
    g.add(tire, rim);
  });

  // Flatbed + side rails
  const bed = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.16, 1.68), mats.woodTeak);
  bed.position.set(-0.68, 0.64, 0);
  g.add(bed);

  // Timber & Fabric roll cargo on flatbed
  for (let i = 0; i < 4; i++) {
    const log = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.2, 0.24), mats.woodTeak);
    log.position.set(-0.7, 0.82 + Math.floor(i / 2) * 0.22, -0.45 + (i % 2) * 0.32);
    g.add(log);
  }
  const rollGeo = new THREE.CylinderGeometry(0.18, 0.18, 1.4, 14);
  rollGeo.rotateZ(Math.PI / 2);
  const r1 = new THREE.Mesh(rollGeo, mats.fabricNavy);
  r1.position.set(-0.7, 0.9, 0.42);
  const r2 = new THREE.Mesh(rollGeo, mats.fabricSage);
  r2.position.set(-0.7, 1.22, 0.42);
  g.add(r1, r2);

  setShadowFlags(g);
  return g;
}

/** Shipping Box Truck at Shipping Bay */
export function createShippingTruck(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats.shadowMat, 5.4, 2.4);

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.22, 1.55), mats.steelDark);
  chassis.position.set(0, 0.45, 0);
  g.add(chassis);

  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.42, 1.62), mats.cabWhite);
  cab.position.set(1.65, 1.24, 0);
  g.add(cab);

  const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.16, 1.64), mats.steelBlue);
  stripe.position.set(1.65, 0.95, 0);
  g.add(stripe);

  const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.64, 1.42), mats.glass);
  windshield.position.set(2.24, 1.46, 0);
  g.add(windshield);

  const cargoBox = new THREE.Mesh(new THREE.BoxGeometry(3.05, 1.85, 1.72), mats.corrugatedBox);
  cargoBox.position.set(-0.65, 1.52, 0);
  g.add(cargoBox);

  const boxTrim = new THREE.Mesh(new THREE.BoxGeometry(3.08, 0.14, 1.75), mats.steelBlue);
  boxTrim.position.set(-0.65, 2.4, 0);
  g.add(boxTrim);

  // Wheels
  const wheelGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.24, 16);
  wheelGeo.rotateX(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.19, 0.19, 0.26, 12);
  rimGeo.rotateX(Math.PI / 2);
  const wheelCoords: [number, number][] = [
    [1.65, -0.82],
    [1.65, 0.82],
    [-0.65, -0.82],
    [-0.65, 0.82],
    [-1.6, -0.82],
    [-1.6, 0.82],
  ];
  wheelCoords.forEach(([wx, wz]) => {
    const tire = new THREE.Mesh(wheelGeo, mats.rubber);
    tire.position.set(wx, 0.36, wz);
    const rim = new THREE.Mesh(rimGeo, mats.chrome);
    rim.position.set(wx, 0.36, wz);
    g.add(tire, rim);
  });

  setShadowFlags(g);
  return g;
}

/** Timber Rack with Humidity-Controlled Lumber & Optional Moldy Pine Bottom Shelf */
export function createTimberRack(mats: MaterialLibrary, hasDamagedBottom: boolean): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats.shadowMat, 3.2, 1.4);

  const postGeo = new THREE.BoxGeometry(0.1, 2.5, 0.1);
  const postCoords: [number, number][] = [
    [-1.35, -0.5],
    [1.35, -0.5],
    [-1.35, 0.5],
    [1.35, 0.5],
  ];
  postCoords.forEach(([px, pz]) => {
    const post = new THREE.Mesh(postGeo, mats.steelBlue);
    post.position.set(px, 1.25, pz);
    g.add(post);
  });

  const shelfYs = [0.35, 1.25, 2.15];
  shelfYs.forEach((sy, idx) => {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.08, 1.1), mats.safetyOrange);
    beam.position.set(0, sy, 0);
    g.add(beam);

    // Timber planks stacked on shelf
    const plankMat =
      idx === 0 && hasDamagedBottom ? mats.woodMoldy : idx === 2 ? mats.woodTeak : mats.woodPine;
    for (let k = 0; k < 3; k++) {
      const plank = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.16, 0.26), plankMat);
      plank.position.set(0, sy + 0.12 + (k === 2 ? 0.17 : 0), k === 2 ? 0 : -0.26 + k * 0.45);
      if (idx === 0 && hasDamagedBottom && k === 1) {
        plank.rotation.z = 0.04; // slightly warped
      }
      g.add(plank);
    }
  });

  setShadowFlags(g);
  return g;
}

/** Industrial Dehumidifier (Pengatur Kelembapan) */
export function createDehumidifier(mats: MaterialLibrary, isBroken: boolean): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats.shadowMat, 1.1, 1.0);

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.45, 0.72), mats.steelLight);
  body.position.set(0, 0.78, 0);
  g.add(body);

  const topCap = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.12, 0.76), mats.steelDark);
  topCap.position.set(0, 1.52, 0);
  g.add(topCap);

  // Louver grill
  for (let i = 0; i < 4; i++) {
    const louver = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.06, 0.05), mats.steelDark);
    louver.position.set(0, 0.55 + i * 0.16, 0.37);
    g.add(louver);
  }

  // Digital humidity display panel
  const displayMat = new THREE.MeshStandardMaterial({
    color: isBroken ? 0xef4444 : 0x10b981,
    emissive: isBroken ? 0xdc2626 : 0x059669,
    emissiveIntensity: 0.7,
    roughness: 0.2,
  });
  const display = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.04), displayMat);
  display.position.set(0, 1.24, 0.365);
  g.add(display);

  setShadowFlags(g);
  return g;
}

/** Enclosed Rack for Fabrics Rolls, Foam Blocks, & Supporting Materials */
export function createFabricRack(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats.shadowMat, 2.8, 1.4);

  // Enclosed cabinet back & side walls
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.4, 0.08), mats.steelLight);
  backWall.position.set(0, 1.2, -0.52);
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.4, 1.1), mats.steelLight);
  leftWall.position.set(-1.26, 1.2, 0);
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.4, 1.1), mats.steelLight);
  rightWall.position.set(1.26, 1.2, 0);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(2.64, 0.1, 1.14), mats.steelDark);
  roof.position.set(0, 2.42, 0);
  g.add(backWall, leftWall, rightWall, roof);

  // Shelves
  [0.25, 1.0, 1.75].forEach((sy) => {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.06, 1.0), mats.steelDark);
    shelf.position.set(0, sy, 0);
    g.add(shelf);
  });

  // Fabric rolls on middle shelf
  const rollGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.85, 12);
  rollGeo.rotateX(Math.PI / 2);
  const rollMats = [mats.fabricLinen, mats.fabricNavy, mats.fabricSage, mats.fabricLinen];
  rollMats.forEach((rm, idx) => {
    const roll = new THREE.Mesh(rollGeo, rm);
    roll.position.set(-0.78 + idx * 0.52, 1.17, 0.04);
    g.add(roll);
  });

  // Foam blocks on top shelf
  for (let i = 0; i < 3; i++) {
    const foam = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.36, 0.78), mats.foam);
    foam.position.set(-0.72 + i * 0.72, 1.96, 0);
    g.add(foam);
  }

  // Varnish & glue drums on bottom shelf
  const drumGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.45, 14);
  for (let i = 0; i < 4; i++) {
    const drum = new THREE.Mesh(drumGeo, i % 2 === 0 ? mats.safetyYellow : mats.steelBlue);
    drum.position.set(-0.78 + i * 0.52, 0.5, 0.05);
    g.add(drum);
  }

  setShadowFlags(g);
  return g;
}

/** Table Saw & Wood Cutting Station (Dept. Pembahanan & Rangka) */
export function createCuttingStation(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats.shadowMat, 2.4, 1.8);

  const cabinet = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.82, 1.1), mats.steelBlue);
  cabinet.position.set(0, 0.41, 0);
  g.add(cabinet);

  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.08, 1.35), mats.chrome);
  tableTop.position.set(0, 0.86, 0);
  g.add(tableTop);

  // Rip fence
  const fence = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 1.3), mats.steelDark);
  fence.position.set(0.45, 0.96, 0);
  g.add(fence);

  // Circular saw blade + safety guard
  const blade = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.03, 20), mats.chrome);
  blade.rotation.z = Math.PI / 2;
  blade.position.set(0, 0.95, 0);
  const guard = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.18, 0.45), mats.safetyOrange);
  guard.position.set(0, 1.08, 0);
  g.add(blade, guard);

  // Plank being cut
  const plank = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 1.65), mats.woodTeak);
  plank.position.set(0.2, 0.93, 0.15);
  g.add(plank);

  setShadowFlags(g);
  return g;
}

/** Framing Assembly Workbench with Wooden Sofa Frame */
export function createFramingBench(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats.shadowMat, 2.8, 1.8);

  const legGeo = new THREE.BoxGeometry(0.1, 0.78, 0.1);
  [
    [-1.1, -0.55],
    [1.1, -0.55],
    [-1.1, 0.55],
    [1.1, 0.55],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(legGeo, mats.steelDark);
    leg.position.set(lx, 0.39, lz);
    g.add(leg);
  });

  const deck = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.09, 1.35), mats.woodPine);
  deck.position.set(0, 0.82, 0);
  g.add(deck);

  const sofaFrame = createSofaModel(mats, 'frame');
  sofaFrame.position.set(0, 0.86, 0);
  sofaFrame.scale.setScalar(0.92);
  g.add(sofaFrame);

  setShadowFlags(g);
  return g;
}

/** Mobile Wheeled Trolley for Gudang WIP */
export function createWipTrolley(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats.shadowMat, 2.3, 1.4);

  const wheelGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.08, 12);
  wheelGeo.rotateZ(Math.PI / 2);
  [
    [-0.9, -0.45],
    [0.9, -0.45],
    [-0.9, 0.45],
    [0.9, 0.45],
  ].forEach(([wx, wz]) => {
    const w = new THREE.Mesh(wheelGeo, mats.rubber);
    w.position.set(wx, 0.11, wz);
    g.add(w);
  });

  const deck = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.08, 1.1), mats.safetyYellow);
  deck.position.set(0, 0.25, 0);
  g.add(deck);

  const handle = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.85, 1.05), mats.steelDark);
  handle.position.set(-1.02, 0.68, 0);
  g.add(handle);

  const frame = createSofaModel(mats, 'frame');
  frame.position.set(0.06, 0.29, 0);
  frame.scale.setScalar(0.88);
  g.add(frame);

  setShadowFlags(g);
  return g;
}

/** Industrial Sewing Station (Dept. Upholstery) */
export function createSewingStation(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats.shadowMat, 1.9, 1.3);

  const frame = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.78, 0.85), mats.steelDark);
  frame.position.set(0, 0.39, 0);
  g.add(frame);

  const table = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.07, 1.0), mats.woodPine);
  table.position.set(0, 0.8, 0);
  g.add(table);

  // Sewing machine arm & head
  const machineBase = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.08, 0.28), mats.cabWhite);
  machineBase.position.set(0, 0.86, 0);
  const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.32, 0.18), mats.cabWhite);
  pillar.position.set(0.22, 1.02, 0);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.16), mats.cabWhite);
  arm.position.set(0.05, 1.15, 0);
  const spool = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.14, 10), mats.safetyOrange);
  spool.position.set(0.18, 1.28, 0);
  g.add(machineBase, pillar, arm, spool);

  // Draped fabric sheet
  const cloth = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.03, 0.62), mats.fabricSage);
  cloth.position.set(-0.28, 0.85, 0.08);
  g.add(cloth);

  setShadowFlags(g);
  return g;
}

/** Upholstery Station with Partially Upholstered Sofa */
export function createUpholsteryStation(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats.shadowMat, 2.7, 1.7);

  const platform = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.38, 1.25), mats.steelDark);
  platform.position.set(0, 0.19, 0);
  g.add(platform);

  const sofa = createSofaModel(mats, 'upholstered', mats.fabricNavy);
  sofa.position.set(0, 0.38, 0);
  g.add(sofa);

  setShadowFlags(g);
  return g;
}

/** Varnish & Spray Finishing Booth (Dept. Finishing & Packaging) */
export function createFinishingBooth(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats.shadowMat, 3.2, 2.4);

  const floorBase = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.1, 2.1), mats.steelDark);
  floorBase.position.set(0, 0.05, 0);
  g.add(floorBase);

  const backPanel = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.4, 0.1), mats.steelLight);
  backPanel.position.set(0, 1.25, -1.0);
  const leftPanel = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.4, 2.0), mats.steelLight);
  leftPanel.position.set(-1.35, 1.25, 0);
  const rightPanel = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.4, 2.0), mats.steelLight);
  rightPanel.position.set(1.35, 1.25, 0);
  const hood = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.25, 2.1), mats.steelBlue);
  hood.position.set(0, 2.52, 0);
  g.add(backPanel, leftPanel, rightPanel, hood);

  // Exhaust duct pipe
  const duct = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.9, 14), mats.chrome);
  duct.position.set(0, 3.05, -0.4);
  g.add(duct);

  // Turntable + sofa inside booth
  const turntable = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.0, 0.12, 20), mats.safetyYellow);
  turntable.position.set(0, 0.16, 0.1);
  g.add(turntable);

  const sofa = createSofaModel(mats, 'upholstered', mats.fabricSage);
  sofa.position.set(0, 0.22, 0.1);
  sofa.scale.setScalar(0.9);
  g.add(sofa);

  setShadowFlags(g);
  return g;
}

/** Packaging & QC Station with Plastic-Wrapped Sofa */
export function createPackagingStation(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats.shadowMat, 2.8, 1.6);

  const pallet = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.14, 1.2), mats.woodPine);
  pallet.position.set(0, 0.07, 0);
  g.add(pallet);

  const sofa = createSofaModel(mats, 'wrapped', mats.fabricLinen);
  sofa.position.set(0, 0.14, 0);
  g.add(sofa);

  setShadowFlags(g);
  return g;
}

/** Multi-Tier Finished Goods Rack holding Plastic-Wrapped Sofas */
export function createFinishedRack(mats: MaterialLibrary, hasObsoleteCorner: boolean): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats.shadowMat, 3.4, 1.5);

  const postGeo = new THREE.BoxGeometry(0.11, 2.8, 0.11);
  [
    [-1.45, -0.55],
    [1.45, -0.55],
    [-1.45, 0.55],
    [1.45, 0.55],
  ].forEach(([px, pz]) => {
    const p = new THREE.Mesh(postGeo, mats.steelDark);
    p.position.set(px, 1.4, pz);
    g.add(p);
  });

  [0.18, 1.5].forEach((sy, idx) => {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.09, 1.2), mats.safetyOrange);
    beam.position.set(0, sy, 0);
    g.add(beam);

    const sofa = createSofaModel(
      mats,
      idx === 0 && hasObsoleteCorner ? 'obsolete' : 'wrapped',
      idx === 0 && hasObsoleteCorner ? mats.fabricLinen : mats.fabricNavy
    );
    sofa.position.set(0, sy + 0.05, 0);
    sofa.scale.setScalar(0.95);
    g.add(sofa);
  });

  setShadowFlags(g);
  return g;
}

/** Restricted Access Gate / Partition Barrier (highlighted in Audit X-Ray) */
export function createSecurityGate(mats: MaterialLibrary, width = 2.6): THREE.Group {
  const g = new THREE.Group();
  const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 1.15, 10), mats.safetyYellow);
  postL.position.set(-width / 2, 0.575, 0);
  const postR = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 1.15, 10), mats.safetyYellow);
  postR.position.set(width / 2, 0.575, 0);
  const bar = new THREE.Mesh(new THREE.BoxGeometry(width, 0.12, 0.08), mats.safetyOrange);
  bar.position.set(0, 0.92, 0);
  g.add(postL, postR, bar);
  setShadowFlags(g);
  return g;
}

/** Stylized Worker Agent Carrying Materials & Prenumbered Document Card */
export function createWorkerAgent(
  shirtHex: number,
  mats: MaterialLibrary,
  docTexture: THREE.CanvasTexture,
  carryType: 'wood' | 'frame' | 'sofa'
): THREE.Group {
  const g = new THREE.Group();
  addContactShadow(g, mats.shadowMat, 0.95, 0.95);

  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtHex, roughness: 0.72 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.8 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf1c27d, roughness: 0.65 });

  // Legs
  const legGeo = new THREE.CylinderGeometry(0.07, 0.06, 0.45, 8);
  const legL = new THREE.Mesh(legGeo, pantsMat);
  legL.position.set(-0.1, 0.225, 0);
  const legR = new THREE.Mesh(legGeo, pantsMat);
  legR.position.set(0.1, 0.225, 0);
  g.add(legL, legR);

  // Torso
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.48, 10), shirtMat);
  torso.position.set(0, 0.68, 0);
  g.add(torso);

  // Head + Safety Helmet
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), skinMat);
  head.position.set(0, 1.06, 0);
  const helmet = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55),
    mats.safetyYellow
  );
  helmet.position.set(0, 1.09, 0);
  g.add(head, helmet);

  // Carried Cargo
  if (carryType === 'wood') {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.14, 0.32), mats.woodTeak);
    plank.position.set(0, 0.72, 0.28);
    g.add(plank);
  } else if (carryType === 'frame') {
    const miniFrame = createSofaModel(mats, 'frame');
    miniFrame.scale.setScalar(0.38);
    miniFrame.position.set(0, 0.62, 0.34);
    g.add(miniFrame);
  } else {
    const miniSofa = createSofaModel(mats, 'wrapped', mats.fabricNavy);
    miniSofa.scale.setScalar(0.4);
    miniSofa.position.set(0, 0.62, 0.34);
    g.add(miniSofa);
  }

  // Floating Prenumbered Document Badge beside worker
  const docMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.52, 0.04),
    new THREE.MeshBasicMaterial({ map: docTexture })
  );
  docMesh.position.set(0.35, 1.25, 0);
  docMesh.name = 'docBadge';
  g.add(docMesh);

  setShadowFlags(g);
  return g;
}

/** Interactive 3D Audit Anomaly Marker Pin */
export function createAuditMarker(caseCode: string, resolved: boolean): THREE.Group {
  const g = new THREE.Group();
  const color = resolved ? 0x10b981 : 0xef4444;
  const mat = new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: 0.45,
    roughness: 0.25,
    metalness: 0.35,
  });

  const diamond = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), mat);
  diamond.position.y = 0.72;
  diamond.name = 'pinBody';

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.55, 0.06, 8, 24),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.75 })
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.08;
  ring.name = 'pinRing';

  // Code plate canvas texture
  const canvas = document.createElement('canvas');
  canvas.width = 160;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = resolved ? '#065f46' : '#991b1b';
  ctx.fillRect(0, 0, 160, 64);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 156, 60);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 26px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(caseCode, 80, 34);

  const labelTex = new THREE.CanvasTexture(canvas);
  labelTex.colorSpace = THREE.SRGBColorSpace;
  const label = new THREE.Mesh(
    new THREE.PlaneGeometry(1.05, 0.42),
    new THREE.MeshBasicMaterial({ map: labelTex, side: THREE.DoubleSide })
  );
  label.position.y = 1.48;
  label.name = 'pinLabel';

  g.add(diamond, ring, label);
  return g;
}

/** Stylized Industrial Landscape Tree (Perimeter Grounding) */
export function createYardTree(): THREE.Group {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.22, 1.2, 8),
    new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 })
  );
  trunk.position.y = 0.6;

  const leafMat = new THREE.MeshStandardMaterial({ color: 0x3f6212, roughness: 0.85 });
  const c1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.75, 1), leafMat);
  c1.position.set(0, 1.55, 0);
  const c2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55, 1), leafMat);
  c2.position.set(0.35, 1.32, 0.2);
  const c3 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.5, 1), leafMat);
  c3.position.set(-0.32, 1.38, -0.2);

  g.add(trunk, c1, c2, c3);
  setShadowFlags(g);
  return g;
}
