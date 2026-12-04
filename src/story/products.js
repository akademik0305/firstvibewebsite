// Buyumlar model faylisiz, kodda yasalgan. Hammasi taxminan 1×1×1 hajmga sig'adi, markazi (0,0,0).
import { BoxGeometry, CapsuleGeometry, CylinderGeometry, ExtrudeGeometry, Group, Mesh, MeshStandardMaterial, Shape, TorusGeometry } from 'three';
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
  boshqa() {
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
