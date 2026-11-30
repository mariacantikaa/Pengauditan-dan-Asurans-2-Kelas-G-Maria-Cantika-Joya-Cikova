import * as THREE from 'three';

export interface ProceduralTextureSet {
  slabFloor: THREE.CanvasTexture;
  cratePrk01: THREE.CanvasTexture;
  cratePrk02: THREE.CanvasTexture;
  dockApron: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  toonGradient: THREE.DataTexture;
  zonePlaques: Record<string, THREE.CanvasTexture>;
  dispose: () => void;
}

function finalizeColorTexture(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  repeat = false,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
  }
  tex.needsUpdate = true;
  return tex;
}

function createSlabFloorTexture(anisotropy: number): THREE.CanvasTexture {
  // Represents 21m (X) x 14m (Z)
  const w = 2048;
  const h = 1365;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Base architectural warm alabaster concrete
  ctx.fillStyle = '#eeeeea';
  ctx.fillRect(0, 0, w, h);

  // Subtle architectural tile grid (1m = w/21 px)
  const pxPerMeterX = w / 21;
  const pxPerMeterZ = h / 14;
  ctx.strokeStyle = 'rgba(24, 24, 27, 0.055)';
  ctx.lineWidth = 1.5;
  for (let x = 0; x <= 21; x++) {
    const px = x * pxPerMeterX;
    ctx.beginPath();
    ctx.moveTo(px, 0);
    ctx.lineTo(px, h);
    ctx.stroke();
  }
  for (let z = 0; z <= 14; z++) {
    const pz = z * pxPerMeterZ;
    ctx.beginPath();
    ctx.moveTo(0, pz);
    ctx.lineTo(w, pz);
    ctx.stroke();
  }

  // Helper to convert world (x, z) to canvas px
  const toX = (wx: number) => ((wx + 10.5) / 21) * w;
  const toZ = (wz: number) => ((wz + 7.0) / 14) * h;

  const drawZonePad = (
    x1: number,
    z1: number,
    x2: number,
    z2: number,
    fillHex: string,
    borderHex: string,
    title: string,
    subtitle: string,
  ) => {
    const rx = toX(x1);
    const rz = toZ(z1);
    const rw = toX(x2) - rx;
    const rh = toZ(z2) - rz;

    ctx.save();
    ctx.fillStyle = fillHex;
    ctx.strokeStyle = borderHex;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(rx, rz, rw, rh, 18);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#1e293b';
    ctx.font = '700 22px system-ui, -apple-system, sans-serif';
    ctx.fillText(title, rx + 18, rz + 32);
    ctx.fillStyle = '#475569';
    ctx.font = '600 15px system-ui, -apple-system, sans-serif';
    ctx.fillText(subtitle, rx + 18, rz + 54);
    ctx.restore();
  };

  // KKP Zone Color Coding:
  // #DCE6F1 = Client Data Input, #E2EFDA = Validated Auto Calc, #FCE4D6 = Anomaly Marker
  drawZonePad(
    -9.9,
    -6.4,
    -5.8,
    -2.2,
    '#DCE6F1',
    '#64748b',
    '1. LAPORAN KEUANGAN',
    'Input Klien Unaudited vs Audited',
  );
  drawZonePad(
    -5.3,
    -6.4,
    -0.5,
    -2.2,
    '#E2EFDA',
    '#4d7c0f',
    '2. GENERAL LEDGER',
    'Akun Pengendali 1110–6190',
  );
  drawZonePad(
    0.0,
    -6.4,
    5.4,
    -2.2,
    '#FCE4D6',
    '#ea580c',
    '3. AR SUB-LEDGER & AGING',
    '9 Pelanggan · Tie-In Rp 12 Jt',
  );
  drawZonePad(
    5.9,
    -6.4,
    9.9,
    -1.8,
    '#E2EFDA',
    '#15803d',
    '6. 8 AJP & BAB 16',
    'SA 505 · SA 240 · SA 265',
  );

  drawZonePad(
    -9.9,
    -1.2,
    -5.6,
    4.2,
    '#FCE4D6',
    '#ea580c',
    '4B. KREDIT (RAKA)',
    'Override Limit Rp 150 Jt -> 155 Jt',
  );
  drawZonePad(
    -5.2,
    -1.6,
    -1.6,
    2.6,
    '#DCE6F1',
    '#3b82f6',
    '4A. PENAGIHAN (MAYA)',
    'Sales Journal SJ-1201..1206',
  );
  drawZonePad(
    -1.3,
    -0.2,
    2.7,
    5.8,
    '#FCE4D6',
    '#dc2626',
    '4C. KASIR & LAPPING (BIMA)',
    'Prelisting 205 Jt vs Bank 150 Jt',
  );
  drawZonePad(
    3.2,
    -0.8,
    9.9,
    6.4,
    '#E2EFDA',
    '#0f766e',
    '5. GUDANG & DERMAGA BL (+Z)',
    'PRK-01/02 · Tracing BL-4401..4406',
  );

  // Subtle floor directional guides
  ctx.save();
  ctx.strokeStyle = 'rgba(37, 99, 235, 0.25)';
  ctx.lineWidth = 6;
  ctx.setLineDash([16, 12]);
  ctx.beginPath();
  ctx.moveTo(toX(-6.0), toZ(-2.0));
  ctx.lineTo(toX(2.6), toZ(-2.0));
  ctx.stroke();

  ctx.strokeStyle = 'rgba(5, 150, 105, 0.28)';
  ctx.beginPath();
  ctx.moveTo(toX(4.2), toZ(2.5));
  ctx.lineTo(toX(-3.0), toZ(0.8));
  ctx.stroke();
  ctx.restore();

  return finalizeColorTexture(canvas, anisotropy);
}

function createCrateTexture(
  title: string,
  priceLabel: string,
  baseColor: string,
  stripeColor: string,
  anisotropy: number,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 512, 512);

  // Planks / steel ribs
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 10;
  ctx.strokeRect(18, 18, 476, 476);
  for (let y = 96; y < 480; y += 96) {
    ctx.beginPath();
    ctx.moveTo(22, y);
    ctx.lineTo(490, y);
    ctx.stroke();
  }

  // Diagonal brace
  ctx.strokeStyle = 'rgba(0,0,0,0.12)';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(24, 24);
  ctx.lineTo(488, 488);
  ctx.stroke();

  // Stencil badge
  ctx.fillStyle = stripeColor;
  ctx.fillRect(48, 175, 416, 160);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 58px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 256, 248);
  ctx.font = '700 32px system-ui, sans-serif';
  ctx.fillText(priceLabel, 256, 302);

  return finalizeColorTexture(canvas, anisotropy);
}

function createDockApronTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#334155';
  ctx.fillRect(0, 0, 1024, 1024);

  // Subtle asphalt grain
  for (let i = 0; i < 3200; i++) {
    const x = (i * 73) % 1024;
    const y = (i * 137) % 1024;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.08)';
    ctx.fillRect(x, y, 3, 3);
  }

  // Yellow hazard loading lines
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 14;
  ctx.setLineDash([36, 22]);
  ctx.strokeRect(42, 42, 940, 940);

  // Cutoff year-end divider line across bottom (+Z)
  ctx.setLineDash([]);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(0, 740, 1024, 28);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 28px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('BATAS PISAH BATAS (CUTOFF) 31 DES 2023  |  03 JAN 2024', 512, 725);

  return finalizeColorTexture(canvas, anisotropy);
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
  grad.addColorStop(0, 'rgba(15, 23, 42, 0.42)');
  grad.addColorStop(0.55, 'rgba(15, 23, 42, 0.16)');
  grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createPlaqueTexture(
  title: string,
  lines: string[],
  bgHex: string,
  accentHex: string,
  anisotropy: number,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 384;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 640, 384);

  ctx.fillStyle = accentHex;
  ctx.fillRect(0, 0, 640, 68);

  ctx.strokeStyle = 'rgba(15, 23, 42, 0.25)';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, 634, 378);

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 28px system-ui, sans-serif';
  ctx.fillText(title, 26, 44);

  ctx.fillStyle = '#0f172a';
  lines.forEach((line, i) => {
    ctx.font = i === 0 ? '700 24px system-ui, sans-serif' : '600 21px system-ui, sans-serif';
    ctx.fillText(line, 26, 118 + i * 52);
  });

  return finalizeColorTexture(canvas, anisotropy);
}

export function createProceduralTextures(
  renderer: THREE.WebGLRenderer,
): ProceduralTextureSet {
  const anisotropy = renderer.capabilities.getMaxAnisotropy();

  const slabFloor = createSlabFloorTexture(anisotropy);
  const cratePrk01 = createCrateTexture(
    'PRK-01',
    'Rp 500.000 / unit',
    '#d97706',
    '#78350f',
    anisotropy,
  );
  const cratePrk02 = createCrateTexture(
    'PRK-02',
    'Rp 1.200.000 / unit',
    '#334155',
    '#0f172a',
    anisotropy,
  );
  const dockApron = createDockApronTexture(anisotropy);
  const contactShadow = createContactShadowTexture();

  // 3-step gradient for MeshToonMaterial mode
  const colors = new Uint8Array([95, 185, 255]);
  const toonGradient = new THREE.DataTexture(colors, 3, 1, THREE.RedFormat);
  toonGradient.minFilter = THREE.NearestFilter;
  toonGradient.magFilter = THREE.NearestFilter;
  toonGradient.generateMipmaps = false;
  toonGradient.needsUpdate = true;

  const zonePlaques: Record<string, THREE.CanvasTexture> = {
    financials: createPlaqueTexture(
      'LAPORAN KEUANGAN FY 2023',
      [
        'Penjualan Bruto: 7.200 Jt -> 6.896,5 Jt',
        'Piutang Bruto: 949 Jt -> 645,5 Jt',
        'Laba Bersih: 390 Jt -> 48,5 Jt',
        'Total Aset Audited: Rp 4.458,5 Jt',
      ],
      '#f8fafc',
      '#1e40af',
      anisotropy,
    ),
    gl: createPlaqueTexture(
      'BUKU BESAR (GENERAL LEDGER)',
      [
        '1120 Piutang: 949 Jt -> 645,5 Jt',
        '1121 CKP: 82 Jt -> 120 Jt',
        '4110 Penjualan Des: 504 Jt -> 200,5 Jt',
        '6190 Fraud Kas Baru: Rp 55 Jt',
      ],
      '#f8fafc',
      '#15803d',
      anisotropy,
    ),
    subledger: createPlaqueTexture(
      'AR SUB-LEDGER (9 ENTITAS)',
      [
        'Total Unaudited SL: Rp 937 Jt',
        'Detail Tie-In (UD Timur): +12 Jt',
        'PT Cahaya Fiktif: -240 Jt (AJP-04)',
        'Total Audited SL: Rp 645,5 Jt',
      ],
      '#fff7ed',
      '#c2410c',
      anisotropy,
    ),
    cashier: createPlaqueTexture(
      'PROOF OF CASH & LAPPING',
      [
        'Prelisting Kas Des: Rp 205.000.000',
        'Setoran Bank & CRJ: Rp 150.000.000',
        'Selisih Fraud (Bima): Rp 55.000.000',
        'WO-012 (30 Jt) + CM-099 (25 Jt)',
      ],
      '#fff1f2',
      '#be123c',
      anisotropy,
    ),
    bab16: createPlaqueTexture(
      'PROGRAM AUDIT & BAB 16',
      [
        'Control Risk: TINGGI (HIGH)',
        '8 AJP Bruto: Rp 483.500.000',
        'SA 505: Konfirmasi Positif Wajib',
        'SA 240/265: Management Letter',
      ],
      '#f0fdf4',
      '#047857',
      anisotropy,
    ),
  };

  return {
    slabFloor,
    cratePrk01,
    cratePrk02,
    dockApron,
    contactShadow,
    toonGradient,
    zonePlaques,
    dispose: () => {
      slabFloor.dispose();
      cratePrk01.dispose();
      cratePrk02.dispose();
      dockApron.dispose();
      contactShadow.dispose();
      toonGradient.dispose();
      Object.values(zonePlaques).forEach((t) => t.dispose());
    },
  };
}
