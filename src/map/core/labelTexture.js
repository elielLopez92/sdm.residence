import { CanvasTexture, LinearMipmapLinearFilter, SRGBColorSpace } from 'three';

/**
 * Draws a text label into a canvas and returns a texture (+ its aspect ratio).
 * Canvas text means no font files are fetched at runtime by the 3D scene — the bundled
 * Inter font (imported in main.jsx) is used when available.
 */
export function createLabelTexture(
  text,
  { fill, halo, fontPx = 64, weight = 600, family = 'Inter, system-ui, sans-serif' },
) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const font = `${weight} ${fontPx}px ${family}`;
  ctx.font = font;
  const padding = fontPx * 0.4;
  const textWidth = Math.ceil(ctx.measureText(text).width);
  canvas.width = textWidth + padding * 2;
  canvas.height = Math.ceil(fontPx * 1.5);

  // resizing resets the context state
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = fontPx * 0.2;
  ctx.strokeStyle = halo;
  ctx.fillStyle = fill;
  ctx.strokeText(text, canvas.width / 2, canvas.height / 2 + fontPx * 0.05);
  ctx.fillText(text, canvas.width / 2, canvas.height / 2 + fontPx * 0.05);

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return { texture, aspect: canvas.width / canvas.height };
}
