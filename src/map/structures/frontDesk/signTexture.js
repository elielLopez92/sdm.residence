import { CanvasTexture, SRGBColorSpace } from 'three';
import { createRng } from '../../core/geometry.js';

// Procedural "Corten steel" plate with the logo laser-cut out of it (canvas textures, drawn once).
//   map       – weathered rust plate; through the cut-out you see the navy backing
//   emissive  – black except the cut-out, which glows at night (backlit sign)

export const SIGN_PX = { w: 1470, h: 560 }; // same aspect as FRONT_DESK.sign (2.1 × 0.8 m)
const NAVY = '#182f50'; // the logo's own background color

function rustPlate(ctx, { w, h }, rng) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#8e4a2a');
  g.addColorStop(0.5, '#7a3d21');
  g.addColorStop(1, '#6b341b');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // weathering: soft blotches, then vertical rain streaks, then fine speckles
  const tones = ['#a45a32', '#5e2c16', '#b46a3c', '#4f2412'];
  for (let i = 0; i < 260; i++) {
    ctx.globalAlpha = 0.05 + rng() * 0.1;
    ctx.fillStyle = tones[Math.floor(rng() * tones.length)];
    ctx.beginPath();
    ctx.ellipse(rng() * w, rng() * h, 20 + rng() * 90, 10 + rng() * 50, rng() * 3, 0, 7);
    ctx.fill();
  }
  for (let i = 0; i < 140; i++) {
    ctx.globalAlpha = 0.05 + rng() * 0.09;
    ctx.fillStyle = rng() < 0.5 ? '#3f1d0e' : '#b9703f';
    ctx.fillRect(rng() * w, rng() * h * 0.5, 1 + rng() * 3, 40 + rng() * h * 0.6);
  }
  for (let i = 0; i < 2600; i++) {
    ctx.globalAlpha = 0.18 + rng() * 0.3;
    ctx.fillStyle = tones[Math.floor(rng() * tones.length)];
    ctx.fillRect(rng() * w, rng() * h, 1 + rng() * 2.5, 1 + rng() * 2.5);
  }
  ctx.globalAlpha = 1;
}

function frameLines(ctx, { w, h }) {
  // a folded edge: dark outer line, light inner bevel
  ctx.lineWidth = 10;
  ctx.strokeStyle = 'rgba(40,16,6,0.75)';
  ctx.strokeRect(5, 5, w - 10, h - 10);
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(214,142,92,0.55)';
  ctx.strokeRect(18, 18, w - 36, h - 36);
}

/** Where the logo goes inside the plate (centered, 70 % of the plate height). */
function logoRect(img, { w, h }) {
  const lh = h * 0.7;
  const lw = (img.width / img.height) * lh;
  return [(w - lw) / 2, (h - lh) / 2, lw, lh];
}

/**
 * Creates the two textures. The plate is painted right away; call `paintLogo(textures, image)`
 * once the logo mask has loaded. Returns null where there is no canvas (tests, SSR).
 */
export function createSignTextures() {
  if (typeof document === 'undefined') return null;
  const mk = () => {
    const canvas = document.createElement('canvas');
    canvas.width = SIGN_PX.w;
    canvas.height = SIGN_PX.h;
    return canvas;
  };
  const colorCanvas = mk();
  const glowCanvas = mk();
  if (!colorCanvas.getContext('2d') || !glowCanvas.getContext('2d')) return null;

  const make = (canvas) => {
    const t = new CanvasTexture(canvas);
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  };
  const textures = {
    map: make(colorCanvas),
    emissiveMap: make(glowCanvas),
    colorCanvas,
    glowCanvas,
  };
  paintLogo(textures, null);
  return textures;
}

/** (Re)paints both canvases; `logoMask` is a white-on-transparent image (or null before load). */
export function paintLogo({ colorCanvas, glowCanvas, map, emissiveMap }, logoMask) {
  const size = SIGN_PX;
  const ctx = colorCanvas.getContext('2d');
  const glow = glowCanvas.getContext('2d');

  // the plate (with the logo erased from it when available) over the navy backing
  const plate = document.createElement('canvas');
  plate.width = size.w;
  plate.height = size.h;
  const pctx = plate.getContext('2d');
  rustPlate(pctx, size, createRng(11));
  frameLines(pctx, size);

  glow.fillStyle = '#000';
  glow.fillRect(0, 0, size.w, size.h);

  if (logoMask) {
    const [x, y, w, h] = logoRect(logoMask, size);
    pctx.globalCompositeOperation = 'destination-out';
    pctx.drawImage(logoMask, x, y, w, h);
    pctx.globalCompositeOperation = 'source-over';
    glow.drawImage(logoMask, x, y, w, h);
  }
  ctx.fillStyle = NAVY;
  ctx.fillRect(0, 0, size.w, size.h);
  ctx.drawImage(plate, 0, 0);

  map.needsUpdate = true;
  emissiveMap.needsUpdate = true;
}
