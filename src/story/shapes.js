import { CanvasTexture, ExtrudeGeometry, Mesh, MeshBasicMaterial, MeshStandardMaterial, Shape, ShapeGeometry, SRGBColorSpace } from 'three';

export function roundedShape(w, h, r) {
  const s = new Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y).absarc(x + w - r, y + r, r, -Math.PI / 2, 0);
  s.lineTo(x + w, y + h - r).absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
  s.lineTo(x + r, y + h).absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
  s.lineTo(x, y + r).absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
  return s;
}

/** Burchaklari yumaloq plita, markazi (0,0,0) da */
export function slab(w, h, r, depth, material, bevel = Math.min(0.03, depth / 3)) {
  const g = new ExtrudeGeometry(roundedShape(w - bevel * 2, h - bevel * 2, Math.max(0.001, r - bevel)), { depth: Math.max(0.001, depth - bevel * 2), bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 10 });
  g.translate(0, 0, -depth / 2 + bevel);
  return new Mesh(g, material);
}

/** Yumaloq burchakli tekis yuza, UV 0..1 */
export function faceGeometry(w, h, r) {
  const g = new ShapeGeometry(roundedShape(w, h, r), 10);
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  return g;
}

/** Yozuv va rasm chizilgan yuza. redraw(fn) — mijoz yozganda faqat shu rasm yangilanadi. */
export class Paper {
  constructor(w, h, { r = 0, scale = 220, transparent = true } = {}) {
    this.w = w;
    this.h = h;
    this.scale = scale;
    this.canvas = document.createElement('canvas');
    this.canvas.width = Math.round(w * scale);
    this.canvas.height = Math.round(h * scale);
    this.ctx = this.canvas.getContext('2d');
    this.texture = new CanvasTexture(this.canvas);
    this.texture.colorSpace = SRGBColorSpace;
    this.texture.anisotropy = 8;
    this.mesh = new Mesh(faceGeometry(w, h, r), new MeshBasicMaterial({ map: this.texture, transparent, toneMapped: false, depthWrite: !transparent }));
  }
  /** fn(ctx, w, h) — birliklar dunyodagidek (scale hisobga olingan), (0,0) chap yuqorida */
  draw(fn) {
    const { ctx, scale } = this;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.textBaseline = 'middle';
    fn(ctx, this.w, this.h);
    this.texture.needsUpdate = true;
    return this;
  }
  /** Xuddi shu, lekin 1 dunyo birligi = 100 px: mayda yozuv va emoji uchun */
  drawPx(fn) {
    return this.draw((c, w, h) => {
      c.save();
      c.scale(0.01, 0.01);
      fn(c, w * 100, h * 100);
      c.restore();
    });
  }
}

export const font = (size, weight = 500) => `${weight} ${size}px Onest, system-ui, sans-serif`;

/** Matnni kenglikka sig'dirish: avval kichraytiradi, keyin qisqartiradi */
export function fitText(ctx, text, maxWidth, size, weight, min = size * 0.72) {
  let s = size;
  ctx.font = font(s, weight);
  while (s > min && ctx.measureText(text).width > maxWidth) ctx.font = font((s -= size * 0.04), weight);
  let t = text;
  while (t.length > 1 && ctx.measureText(t === text ? t : `${t}…`).width > maxWidth) t = t.slice(0, -1).trimEnd();
  return t === text ? t : `${t}…`;
}

export function pill(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

export const white = () => new MeshStandardMaterial({ color: '#ffffff', roughness: 0.5, envMapIntensity: 0.9 });
