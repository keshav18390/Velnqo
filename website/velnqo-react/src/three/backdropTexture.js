import * as THREE from "three";

/**
 * A restrained, cohesive two-tone stage backdrop: one warm key glow and one
 * cool counterpoint glow over a deep forest-to-black base. Deliberately not
 * a four-colour "gradient mesh" — one dominant mood reads as premium,
 * several competing hues read as a generic template.
 */
export function createBackdropTexture() {
  const size = 768;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");

  const base = ctx.createRadialGradient(size * 0.5, size * 0.4, size * 0.04, size * 0.5, size * 0.5, size * 0.75);
  base.addColorStop(0, "#1f3f2d");
  base.addColorStop(0.55, "#132a21");
  base.addColorStop(1, "#050907");
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);

  ctx.globalCompositeOperation = "lighter";
  [
    { x: 0.2, y: 0.18, r: 0.62, color: "#e8824b" },
    { x: 0.8, y: 0.86, r: 0.52, color: "#1fae7a" }
  ].forEach(({ x, y, r, color }) => {
    const glow = ctx.createRadialGradient(size * x, size * y, 0, size * x, size * y, size * r);
    glow.addColorStop(0, color + "d0");
    glow.addColorStop(1, color + "00");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, size, size);
  });
  ctx.globalCompositeOperation = "source-over";

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
