import * as THREE from 'three';
import { KKP_COLORS } from '../data/auditData';
import type { ProceduralTextureSet } from './textures';

export interface MaterialLibrary {
  clipPlanes: THREE.Plane[];
  slabTop: THREE.MeshStandardMaterial;
  slabSide: THREE.MeshStandardMaterial;
  brassTrim: THREE.MeshStandardMaterial;
  darkSteel: THREE.MeshStandardMaterial;
  brushedAluminum: THREE.MeshStandardMaterial;
  glassPanel: THREE.MeshPhysicalMaterial;
  kkpClient: THREE.MeshStandardMaterial;
  kkpValidated: THREE.MeshStandardMaterial;
  kkpAnomaly: THREE.MeshStandardMaterial;
  deskWood: THREE.MeshStandardMaterial;
  paperWhite: THREE.MeshStandardMaterial;
  cobaltFlow: THREE.MeshStandardMaterial;
  emeraldFlow: THREE.MeshStandardMaterial;
  amberAlert: THREE.MeshStandardMaterial;
  crimsonAlert: THREE.MeshStandardMaterial;
  cratePrk01: THREE.MeshStandardMaterial;
  cratePrk02: THREE.MeshStandardMaterial;
  dockApron: THREE.MeshStandardMaterial;
  truckCab: THREE.MeshStandardMaterial;
  truckCargo: THREE.MeshStandardMaterial;
  rubberTire: THREE.MeshStandardMaterial;
  skinTone: THREE.MeshStandardMaterial;
  edgeInkMaterial: THREE.LineBasicMaterial;
  createClippedStandard: (
    params: THREE.MeshStandardMaterialParameters,
  ) => THREE.MeshStandardMaterial;
  dispose: () => void;
}

export function createMaterialLibrary(
  textures: ProceduralTextureSet,
  isSoftwareGl: boolean,
): MaterialLibrary {
  const disposable: THREE.Material[] = [];

  // 4 World-Space Clipping Planes bounding the 21m x 14m slab
  const clipPlanes = [
    new THREE.Plane(new THREE.Vector3(-1, 0, 0), 10.52), // +X wall
    new THREE.Plane(new THREE.Vector3(1, 0, 0), 10.52),  // -X wall
    new THREE.Plane(new THREE.Vector3(0, 0, -1), 7.02),  // +Z wall
    new THREE.Plane(new THREE.Vector3(0, 0, 1), 7.02),   // -Z wall
  ];

  const track = <T extends THREE.Material>(mat: T): T => {
    disposable.push(mat);
    return mat;
  };

  const createClippedStandard = (
    params: THREE.MeshStandardMaterialParameters,
  ): THREE.MeshStandardMaterial =>
    track(
      new THREE.MeshStandardMaterial({
        clippingPlanes: clipPlanes,
        clipShadows: true,
        ...params,
      }),
    );

  const slabTop = track(
    new THREE.MeshStandardMaterial({
      map: textures.slabFloor,
      roughness: 0.78,
      metalness: 0.04,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );

  const slabSide = track(
    new THREE.MeshStandardMaterial({
      color: 0xd6d3cb,
      roughness: 0.85,
      metalness: 0.05,
    }),
  );

  const brassTrim = track(
    new THREE.MeshStandardMaterial({
      color: 0xc8a45d,
      metalness: 0.86,
      roughness: 0.24,
      clippingPlanes: clipPlanes,
    }),
  );

  const darkSteel = track(
    new THREE.MeshStandardMaterial({
      color: 0x27303f,
      metalness: 0.78,
      roughness: 0.34,
      clippingPlanes: clipPlanes,
      clipShadows: true,
    }),
  );

  const brushedAluminum = track(
    new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      metalness: 0.85,
      roughness: 0.24,
      clippingPlanes: clipPlanes,
      clipShadows: true,
    }),
  );

  const glassPanel = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xe0f2fe,
      roughness: 0.08,
      metalness: 0.0,
      transmission: isSoftwareGl ? 0 : 0.78,
      transparent: true,
      opacity: isSoftwareGl ? 0.38 : 0.92,
      ior: 1.5,
      thickness: 0.25,
      clearcoat: 1.0,
      depthWrite: false,
      clippingPlanes: clipPlanes,
    }),
  );

  const kkpClient = createClippedStandard({
    color: KKP_COLORS.clientThree,
    roughness: 0.68,
    metalness: 0.06,
  });

  const kkpValidated = createClippedStandard({
    color: KKP_COLORS.validatedThree,
    roughness: 0.65,
    metalness: 0.06,
  });

  const kkpAnomaly = createClippedStandard({
    color: KKP_COLORS.anomalyThree,
    roughness: 0.62,
    metalness: 0.08,
  });

  const deskWood = createClippedStandard({
    color: 0xd6b48a,
    roughness: 0.72,
    metalness: 0.02,
  });

  const paperWhite = createClippedStandard({
    color: 0xfefefe,
    roughness: 0.86,
    metalness: 0.0,
  });

  const cobaltFlow = createClippedStandard({
    color: 0x2563eb,
    emissive: 0x1d4ed8,
    emissiveIntensity: 0.45,
    roughness: 0.28,
    metalness: 0.2,
  });

  const emeraldFlow = createClippedStandard({
    color: 0x059669,
    emissive: 0x047857,
    emissiveIntensity: 0.45,
    roughness: 0.28,
    metalness: 0.2,
  });

  const amberAlert = createClippedStandard({
    color: 0xf97316,
    emissive: 0xea580c,
    emissiveIntensity: 0.55,
    roughness: 0.25,
    metalness: 0.25,
  });

  const crimsonAlert = createClippedStandard({
    color: 0xe11d48,
    emissive: 0xbe123c,
    emissiveIntensity: 0.55,
    roughness: 0.25,
    metalness: 0.25,
  });

  const cratePrk01 = createClippedStandard({
    map: textures.cratePrk01,
    roughness: 0.76,
    metalness: 0.05,
  });

  const cratePrk02 = createClippedStandard({
    map: textures.cratePrk02,
    roughness: 0.48,
    metalness: 0.42,
  });

  const dockApron = createClippedStandard({
    map: textures.dockApron,
    roughness: 0.88,
    metalness: 0.04,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const truckCab = createClippedStandard({
    color: 0x1d4ed8,
    roughness: 0.32,
    metalness: 0.45,
  });

  const truckCargo = createClippedStandard({
    color: 0xf1f5f9,
    roughness: 0.55,
    metalness: 0.15,
  });

  const rubberTire = createClippedStandard({
    color: 0x1e293b,
    roughness: 0.9,
    metalness: 0.04,
  });

  const skinTone = createClippedStandard({
    color: 0xe5b899,
    roughness: 0.72,
    metalness: 0.0,
  });

  const edgeInkMaterial = track(
    new THREE.LineBasicMaterial({
      color: 0x1e293b,
      transparent: true,
      opacity: 0.38,
    }),
  );

  return {
    clipPlanes,
    slabTop,
    slabSide,
    brassTrim,
    darkSteel,
    brushedAluminum,
    glassPanel,
    kkpClient,
    kkpValidated,
    kkpAnomaly,
    deskWood,
    paperWhite,
    cobaltFlow,
    emeraldFlow,
    amberAlert,
    crimsonAlert,
    cratePrk01,
    cratePrk02,
    dockApron,
    truckCab,
    truckCargo,
    rubberTire,
    skinTone,
    edgeInkMaterial,
    createClippedStandard,
    dispose: () => {
      disposable.forEach((m) => m.dispose());
    },
  };
}
