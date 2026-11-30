import * as THREE from 'three';

export interface ProceduralTextureSet {
  factoryFloor: THREE.CanvasTexture;
  factoryFloorRoughness: THREE.CanvasTexture;
  asphalt: THREE.CanvasTexture;
  woodTeak: THREE.CanvasTexture;
  woodPine: THREE.CanvasTexture;
  woodMoldy: THREE.CanvasTexture;
  fabricLinen: THREE.CanvasTexture;
  fabricNavy: THREE.CanvasTexture;
  fabricSage: THREE.CanvasTexture;
  corrugatedMetal: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  dispose: () => void;
}

function configureColorTex(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

function createFactoryFloorCanvas(): HTMLCanvasElement {
  const w = 2048;
  const h = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Base polished industrial concrete
  ctx.fillStyle = '#d8dde2';
  ctx.fillRect(0, 0, w, h);

  // Subtle concrete mottling & tile grid
  for (let i = 0; i < 6500; i++) {
    const x = Math.random() * w;
    const y = Math.random() * h;
    const r = 1 + Math.random() * 3;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(100,116,139,0.06)';
    ctx.fillRect(x, y, r, r);
  }

  // Concrete expansion joint grid
  ctx.strokeStyle = 'rgba(100, 116, 139, 0.22)';
  ctx.lineWidth = 2;
  const step = 128;
  for (let x = 0; x <= w; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y <= h; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Map 3D floor (-18..+18 on X -> 0..2048, -9..+9 on Z -> 0..1024)
  const toPx = (wx: number, wz: number): [number, number] => [
    ((wx + 18) / 36) * w,
    ((wz + 9) / 18) * h,
  ];

  const fillZone = (
    x1: number,
    z1: number,
    x2: number,
    z2: number,
    fill: string,
    border: string,
    striped = false
  ) => {
    const [px1, py1] = toPx(x1, z1);
    const [px2, py2] = toPx(x2, z2);
    const rw = px2 - px1;
    const rh = py2 - py1;
    ctx.fillStyle = fill;
    ctx.fillRect(px1, py1, rw, rh);

    ctx.strokeStyle = border;
    ctx.lineWidth = 6;
    ctx.strokeRect(px1 + 3, py1 + 3, rw - 6, rh - 6);

    if (striped) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(px1, py1, rw, 14);
      ctx.rect(px1, py2 - 14, rw, 14);
      ctx.clip();
      ctx.fillStyle = '#eab308';
      ctx.fillRect(px1, py1, rw, rh);
      ctx.fillStyle = '#1e293b';
      for (let sx = px1 - 40; sx < px2 + 40; sx += 28) {
        ctx.beginPath();
        ctx.moveTo(sx, py1);
        ctx.lineTo(sx + 14, py1);
        ctx.lineTo(sx + 2, py2);
        ctx.lineTo(sx - 12, py2);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
  };

  // Top Row: Warehouses & Docks (Z: -8.4 to -0.9)
  fillZone(-17.4, -8.4, -11.4, -0.9, 'rgba(217, 119, 6, 0.08)', '#d97706', true); // Loading Dock
  fillZone(-11.0, -8.4, -3.4, -0.9, 'rgba(37, 99, 235, 0.08)', '#2563eb', false); // Gudang Bahan Baku
  fillZone(-2.6, -7.8, 3.6, -1.2, 'rgba(202, 138, 4, 0.11)', '#ca8a04', true); // Gudang WIP
  fillZone(5.0, -8.4, 17.4, -0.9, 'rgba(5, 150, 105, 0.09)', '#059669', false); // Gudang Barang Jadi & Shipping

  // Sub-zone divider inside Raw Material Warehouse
  const [subX, subY1] = toPx(-7.2, -8.2);
  const [, subY2] = toPx(-7.2, -1.1);
  ctx.setLineDash([12, 10]);
  ctx.strokeStyle = 'rgba(37, 99, 235, 0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(subX, subY1);
  ctx.lineTo(subX, subY2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Bottom Row: 3 Production Departments (Z: 1.0 to 8.4)
  fillZone(-11.0, 1.0, -2.0, 8.4, 'rgba(180, 83, 9, 0.08)', '#b45309', false); // Dept Pembahanan
  fillZone(-1.2, 1.0, 6.2, 8.4, 'rgba(124, 58, 237, 0.08)', '#7c3aed', false); // Dept Upholstery
  fillZone(7.0, 1.0, 15.2, 8.4, 'rgba(13, 148, 136, 0.08)', '#0d9488', false); // Dept Finishing & QC

  // Central operational corridor aisle (Z: -0.9 to 1.0)
  const [ax1, ay1] = toPx(-17.4, -0.75);
  const [ax2, ay2] = toPx(17.4, 0.85);
  ctx.fillStyle = 'rgba(51, 65, 85, 0.11)';
  ctx.fillRect(ax1, ay1, ax2 - ax1, ay2 - ay1);

  // Flow path arrows painted on floor
  const drawArrow = (wx1: number, wz1: number, wx2: number, wz2: number, color: string) => {
    const [x1, y1] = toPx(wx1, wz1);
    const [x2, y2] = toPx(wx2, wz2);
    const angle = Math.atan2(y2 - y1, x2 - x1);
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 5;
    ctx.setLineDash([14, 10]);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.translate(x2, y2);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-18, -10);
    ctx.lineTo(-18, 10);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  drawArrow(-12.2, -4.5, -10.5, -4.5, 'rgba(217, 119, 6, 0.7)'); // Dock -> Raw
  drawArrow(-7.0, -1.2, -7.0, 1.2, 'rgba(37, 99, 235, 0.7)'); // Raw -> Cutting
  drawArrow(-2.2, 1.8, -0.6, -1.3, 'rgba(180, 83, 9, 0.7)'); // Cutting -> WIP
  drawArrow(1.2, -1.3, 2.2, 1.3, 'rgba(202, 138, 4, 0.75)'); // WIP -> Upholstery
  drawArrow(6.0, 4.5, 7.2, 4.5, 'rgba(124, 58, 237, 0.7)'); // Upholstery -> Finishing
  drawArrow(11.0, 1.2, 11.0, -1.2, 'rgba(13, 148, 136, 0.7)'); // Finishing -> Finished Goods

  // Floor stencil labels
  const drawStencil = (wx: number, wz: number, label: string, color: string) => {
    const [px, py] = toPx(wx, wz);
    ctx.save();
    ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.fillText(label, px, py);
    ctx.restore();
  };

  drawStencil(-14.4, -7.7, 'ZONA 0 · LOADING DOCK', 'rgba(180, 83, 9, 0.7)');
  drawStencil(-9.1, -7.7, 'SUB-ZONA KAYU', 'rgba(30, 64, 175, 0.65)');
  drawStencil(-5.3, -7.7, 'SUB-ZONA FABRICS', 'rgba(30, 64, 175, 0.65)');
  drawStencil(0.5, -7.1, 'ZONA 2 · GUDANG WIP', 'rgba(161, 98, 7, 0.8)');
  drawStencil(10.5, -7.7, 'ZONA 3 · GUDANG BARANG JADI', 'rgba(6, 95, 70, 0.75)');
  drawStencil(-6.5, 7.9, 'DEPT. PEMBAHANAN & RANGKA', 'rgba(146, 64, 14, 0.75)');
  drawStencil(2.5, 7.9, 'DEPT. UPHOLSTERY', 'rgba(91, 33, 182, 0.75)');
  drawStencil(11.1, 7.9, 'DEPT. FINISHING & QC', 'rgba(15, 118, 110, 0.75)');

  return canvas;
}

function createFloorRoughnessCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#c4c4c4';
  ctx.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 3000; i++) {
    const v = 175 + Math.floor(Math.random() * 60);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(Math.random() * 512, Math.random() * 256, 4, 4);
  }
  return canvas;
}

function createAsphaltCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#475569';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 5000; i++) {
    const shade = 55 + Math.floor(Math.random() * 35);
    ctx.fillStyle = `rgb(${shade},${shade + 6},${shade + 14})`;
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }
  // Subtle road dashes
  ctx.fillStyle = 'rgba(248, 250, 252, 0.5)';
  for (let y = 20; y < 512; y += 90) {
    ctx.fillRect(250, y, 12, 46);
  }
  return canvas;
}

function createWoodCanvas(baseHex: string, grainHex: string, moldy = false): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = grainHex;
  for (let i = 0; i < 42; i++) {
    ctx.lineWidth = 1 + Math.random() * 2.5;
    ctx.globalAlpha = 0.25 + Math.random() * 0.35;
    ctx.beginPath();
    const yBase = (i / 42) * 256;
    ctx.moveTo(0, yBase);
    ctx.bezierCurveTo(85, yBase + (Math.random() - 0.5) * 14, 170, yBase + (Math.random() - 0.5) * 14, 256, yBase);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  if (moldy) {
    // Damp mildew/water stain blotches for obsolete/damaged pine audit case
    for (let i = 0; i < 22; i++) {
      const cx = Math.random() * 256;
      const cy = Math.random() * 256;
      const r = 10 + Math.random() * 26;
      const grad = ctx.createRadialGradient(cx, cy, 1, cx, cy, r);
      grad.addColorStop(0, 'rgba(63, 98, 18, 0.72)');
      grad.addColorStop(0.6, 'rgba(71, 85, 105, 0.45)');
      grad.addColorStop(1, 'rgba(71, 85, 105, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  return canvas;
}

function createFabricCanvas(baseHex: string, threadHex: string): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = threadHex;
  ctx.lineWidth = 1;
  ctx.globalAlpha = 0.3;
  for (let i = 0; i < 128; i += 4) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 128);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(128, i);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  return canvas;
}

function createCorrugatedCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  for (let x = 0; x < 256; x += 16) {
    const grad = ctx.createLinearGradient(x, 0, x + 16, 0);
    grad.addColorStop(0, '#cbd5e1');
    grad.addColorStop(0.5, '#f1f5f9');
    grad.addColorStop(1, '#94a3b8');
    ctx.fillStyle = grad;
    ctx.fillRect(x, 0, 16, 256);
  }
  return canvas;
}

function createContactShadowCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  grad.addColorStop(0, 'rgba(15, 23, 42, 0.45)');
  grad.addColorStop(0.6, 'rgba(15, 23, 42, 0.16)');
  grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  return canvas;
}

export function createZoneSignTexture(
  title: string,
  subtitle: string,
  accentColor: string,
  anisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 140;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 512, 140);

  ctx.fillStyle = accentColor;
  ctx.fillRect(0, 0, 18, 140);

  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 508, 136);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 32px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(title, 36, 62);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 22px "DM Sans", sans-serif';
  ctx.fillText(subtitle, 36, 104);

  return configureColorTex(canvas, anisotropy);
}

export function createDocumentTexture(docCode: string, colorHex: string, anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 160;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fffdf7';
  ctx.fillRect(0, 0, 128, 160);
  ctx.fillStyle = colorHex;
  ctx.fillRect(0, 0, 128, 34);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 20px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(docCode, 64, 24);
  ctx.fillStyle = '#475569';
  for (let y = 52; y < 140; y += 18) {
    ctx.fillRect(16, y, 96, 6);
  }
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 124, 156);
  return configureColorTex(canvas, anisotropy);
}

export function createProceduralTextureSet(anisotropy: number): ProceduralTextureSet {
  const factoryFloor = configureColorTex(createFactoryFloorCanvas(), anisotropy);
  const factoryFloorRoughness = new THREE.CanvasTexture(createFloorRoughnessCanvas());
  factoryFloorRoughness.anisotropy = anisotropy;
  factoryFloorRoughness.needsUpdate = true;

  const asphalt = configureColorTex(createAsphaltCanvas(), anisotropy, 4, 4);
  const woodTeak = configureColorTex(createWoodCanvas('#8b5a2b', '#4a2c11'), anisotropy);
  const woodPine = configureColorTex(createWoodCanvas('#dfb47a', '#b68246'), anisotropy);
  const woodMoldy = configureColorTex(createWoodCanvas('#cbb482', '#6b5e42', true), anisotropy);
  const fabricLinen = configureColorTex(createFabricCanvas('#e7dfd3', '#b8ab99'), anisotropy, 2, 2);
  const fabricNavy = configureColorTex(createFabricCanvas('#243b55', '#102133'), anisotropy, 2, 2);
  const fabricSage = configureColorTex(createFabricCanvas('#5f7a61', '#3d523e'), anisotropy, 2, 2);
  const corrugatedMetal = configureColorTex(createCorrugatedCanvas(), anisotropy, 3, 1);

  const contactShadow = new THREE.CanvasTexture(createContactShadowCanvas());
  contactShadow.needsUpdate = true;

  return {
    factoryFloor,
    factoryFloorRoughness,
    asphalt,
    woodTeak,
    woodPine,
    woodMoldy,
    fabricLinen,
    fabricNavy,
    fabricSage,
    corrugatedMetal,
    contactShadow,
    dispose: () => {
      factoryFloor.dispose();
      factoryFloorRoughness.dispose();
      asphalt.dispose();
      woodTeak.dispose();
      woodPine.dispose();
      woodMoldy.dispose();
      fabricLinen.dispose();
      fabricNavy.dispose();
      fabricSage.dispose();
      corrugatedMetal.dispose();
      contactShadow.dispose();
    },
  };
}
