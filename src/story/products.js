// Buyumlar model faylisiz, kodda yasalgan. Hammasi taxminan 1×1×1 hajmga sig'adi, markazi (0,0,0).
import { BoxGeometry, CapsuleGeometry, CylinderGeometry, ExtrudeGeometry, Group, Mesh, MeshStandardMaterial, Shape, TorusGeometry } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Paper, slab } from './shapes.js';

const metal = (color, roughness = 0.28) => new MeshStandardMaterial({ color, metalness: 0.85, roughness });
const matte = (color, roughness = 0.6) => new MeshStandardMaterial({ color, roughness });

function glow(w, h, r, a, b) {
  return new Paper(w, h, { r, scale: 160, transparent: false }).draw((c) => {
    const g = c.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, a);
    g.addColorStop(0.5, '#ff93dc');
    g.addColorStop(1, b);
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  }).mesh;
}

/** Yumshoq burchakli quti: (o'lcham), (joyi) */
function block(g, [w, h, d], [x, y, z], material, r = 0.04) {
  const m = new Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), material);
  m.position.set(x, y, z);
  g.add(m);
  return m;
}
function rod(g, r, h, [x, y, z], material, r2 = r) {
  const m = new Mesh(new CylinderGeometry(r, r2, h, 24), material);
  m.position.set(x, y, z);
  g.add(m);
  return m;
}

const MAKE = {
  noutbuk() {
    const g = new Group();
    const body = metal('#c9ced8');
    const base = slab(1.2, 0.82, 0.07, 0.05, body);
    base.rotation.x = -Math.PI / 2;
    const keys = slab(1.02, 0.36, 0.03, 0.006, matte('#22252c'), 0.001);
    keys.rotation.x = -Math.PI / 2;
    keys.position.set(0, 0.027, -0.1);
    const pad = slab(0.36, 0.2, 0.03, 0.004, metal('#b4bac6', 0.4), 0.001);
    pad.rotation.x = -Math.PI / 2;
    pad.position.set(0, 0.027, 0.26);
    const lid = new Group();
    const back = slab(1.2, 0.8, 0.07, 0.035, body);
    const bezel = slab(1.16, 0.76, 0.05, 0.004, matte('#0e1014', 0.2), 0.001);
    bezel.position.z = 0.019;
    const screen = glow(1.08, 0.67, 0.02, '#ffcf9c', '#57b6ff');
    screen.position.z = 0.024;
    lid.add(back, bezel, screen);
    lid.children.forEach((m) => (m.position.y = 0.4));
    lid.position.set(0, 0.02, -0.4);
    lid.rotation.x = -0.3;
    g.add(base, keys, pad, lid);
    g.children.forEach((m) => (m.position.y -= 0.34));
    return g;
  },
  telefon() {
    const g = new Group();
    g.add(slab(0.56, 1.14, 0.1, 0.07, metal('#8d93a3')));
    const back = slab(0.53, 1.11, 0.09, 0.01, new MeshStandardMaterial({ color: '#f7b7dd', roughness: 0.18, metalness: 0.2 }), 0.002);
    back.position.z = -0.036;
    const screen = glow(0.51, 1.09, 0.08, '#57b6ff', '#ffbf7a');
    screen.position.z = 0.037;
    const cam = slab(0.24, 0.24, 0.07, 0.03, metal('#d9dde6'));
    cam.position.set(0.12, 0.4, -0.05);
    g.add(back, screen, cam);
    for (const [x, y] of [[0.07, 0.45], [0.17, 0.35]]) {
      const lens = new Mesh(new CylinderGeometry(0.042, 0.042, 0.025, 24), matte('#0c0d10', 0.08));
      lens.rotation.x = Math.PI / 2;
      lens.position.set(x, y, -0.072);
      g.add(lens);
    }
    return g;
  },
  quloqchin() {
    const g = new Group();
    const band = new Mesh(new TorusGeometry(0.44, 0.035, 14, 48, Math.PI), metal('#2a2d35'));
    const soft = new Mesh(new TorusGeometry(0.405, 0.045, 14, 40, Math.PI * 0.62), matte('#ffb04f'));
    soft.rotation.z = Math.PI * 0.19;
    g.add(band, soft);
    for (const x of [-1, 1]) {
      const cup = new Mesh(new CylinderGeometry(0.2, 0.22, 0.14, 36), matte('#2a2d35', 0.35));
      const pad = new Mesh(new TorusGeometry(0.14, 0.065, 16, 36), matte('#ffb04f', 0.8));
      cup.rotation.z = pad.rotation.y = Math.PI / 2;
      cup.position.set(x * 0.46, -0.14, 0);
      pad.position.set(x * 0.37, -0.14, 0);
      cup.scale.z = pad.scale.y = 1.15;
      g.add(cup, pad);
    }
    return g;
  },
  kiyim() {
    const s = new Shape();
    s.moveTo(-0.17, 0.5);
    s.quadraticCurveTo(0, 0.36, 0.17, 0.5);
    s.lineTo(0.34, 0.45);
    s.lineTo(0.6, 0.16);
    s.lineTo(0.43, 0.02);
    s.lineTo(0.32, 0.13);
    s.lineTo(0.33, -0.5);
    s.lineTo(-0.33, -0.5);
    s.lineTo(-0.32, 0.13);
    s.lineTo(-0.43, 0.02);
    s.lineTo(-0.6, 0.16);
    s.lineTo(-0.34, 0.45);
    s.closePath();
    const geo = new ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.07, bevelSegments: 6, curveSegments: 12 });
    geo.translate(0, 0, -0.03);
    const g = new Group();
    g.add(new Mesh(geo, matte('#ffffff', 0.85)));
    const print = new Mesh(new CapsuleGeometry(0.03, 0.22, 6, 12), matte('#4fd394'));
    print.rotation.z = Math.PI / 2;
    const p2 = print.clone(), p3 = print.clone();
    p2.scale.y = 0.6;
    p3.scale.y = 0.25;
    [print, p2, p3].forEach((m, i) => m.position.set(0, 0.1 - i * 0.1, 0.1));
    g.add(print, p2, p3);
    return g;
  },
  muzlatgich() {
    const g = new Group(), body = metal('#dfe4ec', 0.38), dark = matte('#23262e', 0.4);
    block(g, [0.58, 1.18, 0.5], [0, 0, -0.03], matte('#b9c0cc'), 0.04);
    block(g, [0.58, 0.4, 0.07], [0, 0.39, 0.25], body, 0.03);
    block(g, [0.58, 0.76, 0.07], [0, -0.2, 0.25], body, 0.03);
    block(g, [0.03, 0.22, 0.04], [-0.22, 0.36, 0.31], dark, 0.015);
    block(g, [0.03, 0.4, 0.04], [-0.22, -0.08, 0.31], dark, 0.015);
    block(g, [0.12, 0.05, 0.01], [0.16, 0.5, 0.288], dark, 0.004);
    return g;
  },
  kirmoshina() {
    const g = new Group();
    block(g, [0.86, 1.0, 0.7], [0, 0, 0], matte('#f7f8fb', 0.4), 0.05);
    block(g, [0.8, 0.14, 0.02], [0, 0.39, 0.35], matte('#d9dee8'), 0.01);
    block(g, [0.2, 0.07, 0.02], [0.02, 0.39, 0.362], matte('#22252c', 0.2), 0.01);
    rod(g, 0.05, 0.05, [0.28, 0.39, 0.37], metal('#aab0bd')).rotation.x = Math.PI / 2;
    const ring = new Mesh(new TorusGeometry(0.27, 0.045, 16, 48), metal('#b9c0cd'));
    ring.position.set(0, -0.07, 0.36);
    g.add(ring);
    const door = rod(g, 0.25, 0.05, [0, -0.07, 0.355], new MeshStandardMaterial({ color: '#5b8fd6', roughness: 0.08, metalness: 0.35 }));
    door.rotation.x = Math.PI / 2;
    return g;
  },
  televizor() {
    const g = new Group(), dark = matte('#15171c', 0.3);
    g.add(slab(1.3, 0.78, 0.03, 0.05, dark, 0.01));
    const screen = glow(1.25, 0.72, 0.015, '#57b6ff', '#ffbf7a');
    screen.position.z = 0.027;
    g.add(screen);
    block(g, [0.06, 0.12, 0.05], [0, -0.43, -0.02], dark, 0.01);
    block(g, [0.5, 0.03, 0.26], [0, -0.49, 0], metal('#3a3e48'), 0.012);
    g.children.forEach((m) => (m.position.y += 0.06));
    return g;
  },
  divan() {
    const g = new Group(), cloth = matte('#5b8fd6', 0.95), seat = matte('#7fabe6', 0.95), leg = matte('#8a5a35', 0.6);
    block(g, [1.2, 0.2, 0.56], [0, -0.16, 0], cloth, 0.06);
    block(g, [1.2, 0.56, 0.2], [0, 0.06, -0.25], cloth, 0.09);
    for (const x of [-1, 1]) {
      block(g, [0.18, 0.42, 0.6], [x * 0.6, -0.06, 0], cloth, 0.08);
      block(g, [0.5, 0.15, 0.48], [x * 0.255, -0.01, 0.06], seat, 0.06);
      block(g, [0.48, 0.34, 0.15], [x * 0.255, 0.2, -0.13], seat, 0.07).rotation.x = -0.15;
      for (const z of [-0.22, 0.22]) rod(g, 0.03, 0.12, [x * 0.55, -0.31, z], leg, 0.02);
    }
    block(g, [0.26, 0.26, 0.1], [-0.36, 0.17, 0.02], matte('#ffb04f', 0.9), 0.05).rotation.set(-0.25, 0.1, 0.15);
    return g;
  },
  stol() {
    const g = new Group(), wood = matte('#c98d58', 0.55), leg = matte('#f6f1ea', 0.6);
    block(g, [1.24, 0.07, 0.74], [0, 0.28, 0], wood, 0.03);
    block(g, [1.04, 0.1, 0.56], [0, 0.2, 0], leg, 0.02);
    for (const x of [-1, 1]) for (const z of [-1, 1]) rod(g, 0.045, 0.68, [x * 0.5, -0.1, z * 0.26], leg, 0.028);
    rod(g, 0.07, 0.16, [0.2, 0.39, 0], matte('#57b6ff', 0.3), 0.05);
    return g;
  },
  stul() {
    const g = new Group(), wood = matte('#b87b4a', 0.55);
    block(g, [0.6, 0.06, 0.56], [0, -0.06, 0], wood, 0.02);
    block(g, [0.56, 0.08, 0.52], [0, 0.0, 0], matte('#fff6ea', 0.9), 0.035);
    for (const x of [-1, 1]) {
      rod(g, 0.032, 0.5, [x * 0.25, -0.33, 0.23], wood, 0.022);
      rod(g, 0.032, 1.16, [x * 0.25, 0, -0.25], wood, 0.022);
    }
    block(g, [0.54, 0.2, 0.06], [0, 0.46, -0.24], wood, 0.025);
    block(g, [0.5, 0.08, 0.04], [0, 0.22, -0.24], wood, 0.018);
    return g;
  },
  krossovka() {
    // yon tomondan kontur, qalinligi oyoq kengligi
    const side = (pts, depth, material, bevel) => {
      const s = new Shape();
      s.moveTo(...pts[0]);
      for (const c of pts.slice(1)) c.length === 2 ? s.lineTo(...c) : s.bezierCurveTo(...c);
      const geo = new ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel * 1.4, bevelSegments: 6, curveSegments: 24 });
      geo.translate(0, 0, -depth / 2);
      return new Mesh(geo, material);
    };
    const g = new Group();
    const upper = side([[-0.52, -0.16], [-0.56, 0.02, -0.54, 0.16, -0.5, 0.28], [-0.44, 0.24, -0.36, 0.2, -0.24, 0.24], [-0.16, 0.27, -0.12, 0.28, -0.08, 0.24], [0.06, 0.06, 0.22, 0.02, 0.38, -0.02], [0.52, -0.05, 0.56, -0.12, 0.54, -0.16]], 0.22, matte('#ffffff', 0.7), 0.05);
    const sole = side([[-0.56, -0.28], [-0.6, -0.2, -0.58, -0.17, -0.56, -0.15], [0.56, -0.15], [0.64, -0.17, 0.62, -0.26, 0.54, -0.28]], 0.28, matte('#ff79cf', 0.5), 0.035);
    g.add(upper, sole);
    for (const z of [-1, 1]) {
      const wave = new Mesh(new CapsuleGeometry(0.024, 0.34, 6, 12), matte('#2f9be8', 0.4));
      wave.position.set(-0.08, -0.02, z * 0.176);
      wave.rotation.z = 1.15;
      const wave2 = wave.clone();
      wave2.position.x = -0.18;
      wave2.scale.y = 0.7;
      g.add(wave, wave2);
    }
    for (let i = 0; i < 3; i++) {
      const lace = new Mesh(new CapsuleGeometry(0.018, 0.17, 6, 12), matte('#2a2d35'));
      lace.rotation.x = Math.PI / 2;
      lace.position.set(0.02 + i * 0.09, 0.2 - i * 0.052, 0);
      g.add(lace);
    }
    return g;
  },
  sumka() {
    const g = new Group(), skin = matte('#a55f35', 0.5), gold = metal('#e9c46a', 0.25);
    block(g, [0.98, 0.66, 0.3], [0, -0.16, 0], skin, 0.09);
    block(g, [1.0, 0.36, 0.34], [0, 0.03, 0.005], matte('#8a4b28', 0.5), 0.08);
    block(g, [0.14, 0.1, 0.03], [0, -0.14, 0.18], gold, 0.012);
    const handle = new Mesh(new TorusGeometry(0.27, 0.032, 14, 40, Math.PI), skin);
    handle.position.y = 0.2;
    handle.scale.y = 1.15;
    g.add(handle);
    for (const x of [-1, 1]) rod(g, 0.045, 0.05, [x * 0.27, 0.2, 0], gold);
    return g;
  },
  atir() {
    const g = new Group(), gold = metal('#e9c46a', 0.22);
    block(g, [0.6, 0.66, 0.28], [0, -0.17, 0], new MeshStandardMaterial({ color: '#ffd9ee', roughness: 0.06, metalness: 0.15 }), 0.06);
    block(g, [0.34, 0.24, 0.01], [0, -0.17, 0.142], matte('#ffffff'), 0.004);
    block(g, [0.2, 0.03, 0.01], [0, -0.14, 0.148], matte('#2a2d35'), 0.004);
    block(g, [0.12, 0.02, 0.01], [0, -0.2, 0.148], matte('#9aa0ac'), 0.004);
    rod(g, 0.09, 0.08, [0, 0.2, 0], gold);
    block(g, [0.26, 0.26, 0.22], [0, 0.36, 0], gold, 0.04);
    return g;
  },
  soat() {
    const g = new Group(), band = matte('#2a2d35', 0.7);
    for (const y of [-1, 1]) {
      block(g, [0.34, 0.4, 0.05], [0, y * 0.44, -0.045], band, 0.02).rotation.x = -y * 0.35;
      block(g, [0.3, 0.24, 0.05], [0, y * 0.66, -0.17], band, 0.02).rotation.x = -y * 0.85;
    }
    g.add(slab(0.56, 0.64, 0.16, 0.13, metal('#c9ced8'), 0.03));
    const screen = glow(0.48, 0.56, 0.13, '#4fd394', '#57b6ff');
    screen.position.z = 0.068;
    g.add(screen);
    block(g, [0.04, 0.11, 0.06], [0.3, 0.08, 0], metal('#9aa0ac'), 0.015);
    for (const [len, a] of [[0.17, -0.9], [0.22, 0.5]]) {
      const hand = block(g, [0.03, len, 0.01], [Math.sin(-a) * len / 2, Math.cos(a) * len / 2, 0.076], matte('#ffffff'), 0.004);
      hand.rotation.z = a;
    }
    g.scale.setScalar(0.84);
    return new Group().add(g);
  },
  boshqa() {
    const g = new Group(), card = matte('#d9a873', 0.85);
    block(g, [0.9, 0.68, 0.74], [0, 0, 0], card, 0.02);
    block(g, [0.16, 0.69, 0.75], [0, 0, 0], matte('#f0d3ae', 0.5), 0.01);
    block(g, [0.24, 0.16, 0.01], [0.27, -0.16, 0.372], matte('#ffffff'), 0.004);
    block(g, [0.16, 0.025, 0.01], [0.27, -0.13, 0.378], matte('#9aa0ac'), 0.004);
    block(g, [0.1, 0.025, 0.01], [0.24, -0.18, 0.378], matte('#c5c9d1'), 0.004);
    return g;
  },
  sovga() {
    const g = new Group();
    const ribbon = matte('#ff79cf', 0.35);
    const box = new Mesh(new BoxGeometry(0.76, 0.56, 0.76), matte('#b49bff', 0.5));
    const lid = new Mesh(new BoxGeometry(0.84, 0.15, 0.84), matte('#c9b8ff', 0.5));
    lid.position.y = 0.33;
    const r1 = new Mesh(new BoxGeometry(0.14, 0.73, 0.85), ribbon);
    const r2 = new Mesh(new BoxGeometry(0.85, 0.73, 0.14), ribbon);
    r1.position.y = r2.position.y = 0.047;
    g.add(box, lid, r1, r2);
    for (const a of [-1, 1]) {
      const bow = new Mesh(new TorusGeometry(0.12, 0.035, 12, 28), ribbon);
      bow.position.set(a * 0.12, 0.49, 0);
      bow.rotation.z = a * 0.5;
      bow.scale.y = 0.75;
      g.add(bow);
    }
    g.children.forEach((m) => (m.position.y -= 0.1));
    return g;
  },
};

const cache = {};
/** Har tur bir marta yasaladi, keyin nusxasi olinadi (geometriya umumiy) */
export const product = (kind) => (cache[kind] ??= MAKE[kind]()).clone();
