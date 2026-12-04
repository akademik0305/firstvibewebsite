import {
  AmbientLight, Color, DirectionalLight, Euler, Group, InstancedMesh, Mesh, MeshBasicMaterial, MeshStandardMaterial, NoToneMapping, Object3D, PerspectiveCamera,
  PMREMGenerator, Quaternion, Scene, SRGBColorSpace, Vector3, WebGLRenderer, AdditiveBlending,
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { fitText, font, Paper, pill, slab, white } from './shapes.js';
import { KINDS, kindOf, neighbours, tagsOf } from './kinds.js';
import { product } from './products.js';
import { createFinale } from './finale.js';
import { t as tr } from './lang.js';

// ---------- Yordamchilar ----------
const clamp = (x) => Math.min(1, Math.max(0, x));
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const out = (t) => 1 - (1 - t) ** 3;
const back = (t) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;
/** p ning [a, b] oralig'idagi ulushi */
const seg = (p, a, b) => clamp((p - a) / (b - a));
const mix = (a, b, t) => a + (b - a) * t;
const q1 = new Quaternion(), q2 = new Quaternion(), e1 = new Euler(), v1 = new Vector3(), v2 = new Vector3();

/** Holat: [x, y, z, rx, ry, rz, masshtab] */
function place(obj, a, b, t, lift = 0) {
  obj.position.set(mix(a[0], b[0], t), mix(a[1], b[1], t) + Math.sin(t * Math.PI) * lift, mix(a[2], b[2], t));
  q1.setFromEuler(e1.set(a[3], a[4], a[5]));
  q2.setFromEuler(e1.set(b[3], b[4], b[5]));
  obj.quaternion.copy(q1).slerp(q2, t);
  obj.scale.setScalar(Math.max(0.0001, mix(a[6] ?? 1, b[6] ?? 1, t)));
}

const INK = '#111317', MUTED = '#666b76';
const CARD = { w: 2.3, h: 3.0, gap: 0.28 };

/** Belgidagi bosh harf. Chrome 1px dan kichik shriftda yolg'iz "V" ni chizmaydi, shuning uchun katta yozib kichraytiriladi */
function letter(c, shop, size, x, y) {
  c.save();
  c.translate(x, y);
  c.scale(0.01, 0.01);
  c.font = font(size * 100, 600);
  c.fillText([...shop.trim()][0]?.toUpperCase() ?? 'D', 0, 0);
  c.restore();
}

function drawTags(c, tags, x, y, h) {
  c.font = font(0.135, 500);
  for (const t of tags) {
    const tw = c.measureText(t).width + 0.2;
    pill(c, x, y, tw, h, 0.09, '#efeff1');
    c.fillStyle = INK;
    c.fillText(t, x + 0.1, y + h / 2 + 0.005);
    x += tw + 0.07;
  }
}

export async function createScene(canvas, areas) {
  await Promise.all([300, 400, 500, 600].map((w) => document.fonts.load(`${w} 20px Onest`)));

  const small = matchMedia('(max-width: 820px)').matches;
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = NoToneMapping;
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.6 : 1.8));

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.75;
  const key = new DirectionalLight('#fff4e8', 1.7);
  key.position.set(-5, 8, 9);
  const rim = new DirectionalLight('#ff9fe0', 0.9);
  rim.position.set(8, -2, 4);
  scene.add(new AmbientLight('#ffffff', 0.75), key, rim);
  const camera = new PerspectiveCamera(32, 1, 0.1, 80);
  const world = new Group();
  scene.add(world);

  // ---------- Telefon ----------
  const phone = new Group();
  const frame = new MeshStandardMaterial({ color: '#2b2e37', metalness: 0.9, roughness: 0.22 });
  phone.add(slab(3.14, 6.5, 0.5, 0.34, frame, 0.07));
  const screen = new Paper(2.96, 6.32, { r: 0.43, scale: 200, transparent: false });
  screen.mesh.position.z = 0.176;
  const glass = new Paper(2.96, 6.32, { r: 0.43, scale: 40 }).draw((c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, h * 0.7);
    g.addColorStop(0, 'rgba(255,255,255,0.20)');
    g.addColorStop(0.28, 'rgba(255,255,255,0.05)');
    g.addColorStop(0.29, 'rgba(255,255,255,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  });
  glass.mesh.material.blending = AdditiveBlending;
  glass.mesh.position.z = 0.185;
  phone.add(screen.mesh, glass.mesh);
  world.add(phone);

  function drawScreen(d) {
    screen.draw((c, w, h) => {
      const bg = c.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, '#d9efff');
      bg.addColorStop(0.55, '#e9dcff');
      bg.addColorStop(1, '#ffd9ee');
      c.fillStyle = bg;
      c.fillRect(0, 0, w, h);
      // kanal sarlavhasi
      c.fillStyle = 'rgba(255,255,255,0.92)';
      c.fillRect(0, 0, w, 1.06);
      c.fillStyle = INK;
      c.font = font(0.15, 600);
      c.fillText('9:41', 0.3, 0.24);
      pill(c, w / 2 - 0.4, 0.12, 0.8, 0.23, 0.115, INK);
      const a = c.createLinearGradient(0.2, 0.45, 0.7, 0.95);
      a.addColorStop(0, '#ffbf7a');
      a.addColorStop(0.5, '#ff7ed1');
      a.addColorStop(1, '#57b6ff');
      pill(c, 0.2, 0.46, 0.48, 0.48, 0.24, a);
      c.fillStyle = '#fff';
      c.textAlign = 'center';
      letter(c, d.shop, 0.24, 0.44, 0.71);
      c.textAlign = 'left';
      c.fillStyle = INK;
      c.fillText(fitText(c, d.shop, w - 1.0, 0.19, 600), 0.8, 0.61);
      c.fillStyle = MUTED;
      c.font = font(0.135, 400);
      c.fillText(tr('Telegram kanal'), 0.8, 0.83);
      // eski postlar: pastda va tepada chala ko'rinadi
      pill(c, 0.15, 1.22, 2.0, 0.42, 0.16, 'rgba(255,255,255,0.75)');
      pill(c, 0.3, 1.36, 1.4, 0.07, 0.035, '#c9cdd6');
      pill(c, 0.3, 1.48, 0.9, 0.07, 0.035, '#dcdfe5');
      pill(c, 0.15, h - 0.98, 2.3, 0.6, 0.16, 'rgba(255,255,255,0.6)');
      pill(c, 0.3, h - 0.82, 1.7, 0.07, 0.035, '#c9cdd6');
      pill(c, 0.3, h - 0.69, 1.1, 0.07, 0.035, '#dcdfe5');
      // post ketgandan keyin qoladigan iz
      c.setLineDash([0.07, 0.06]);
      c.lineWidth = 0.02;
      c.strokeStyle = 'rgba(17,19,23,0.22)';
      c.beginPath();
      c.roundRect(w / 2 - 1.33, h / 2 + 0.32 - 1.65, 2.66, 3.3, 0.2);
      c.stroke();
      c.setLineDash([]);
    });
  }

  // ---------- Post / mahsulot kartasi qatlamlari ----------
  const item = new Group();
  world.add(item);
  const TW = 2.06;
  const layers = {
    base: slab(CARD.w, CARD.h, 0.2, 0.06, white(), 0.02),
    photo: new Paper(TW, 1.5, { r: 0.15, scale: 150, transparent: false }),
    name: new Paper(TW, 0.3),
    tags: new Paper(TW, 0.27),
    price: new Paper(TW, 0.34),
    button: new Paper(TW, 0.38, { r: 0.12 }),
  };
  const node = {};
  for (const [k, l] of Object.entries(layers)) {
    node[k] = new Group();
    node[k].add(l.mesh ?? l);
    item.add(node[k]);
  }
  // Ajralganda qatlamlar qalin bo'lib ko'rinsin: har yozuv ostida oq plita
  const plates = {};
  for (const [k, h, r] of [['photo', 1.56, 0.17], ['name', 0.4, 0.12], ['tags', 0.36, 0.12], ['price', 0.46, 0.12], ['button', 0.42, 0.13]]) {
    plates[k] = slab(TW + 0.14, h, r, 0.05, white(), 0.015);
    plates[k].position.z = -0.045;
    node[k].add(plates[k]);
  }
  const toy = new Group(); // rasm ichidan chiqib turgan buyum
  item.add(toy);

  // Qatlam o'rinlari: post ichida, ajralgan, kartada — [x, y, z, masshtab]
  const L = {
    base: { post: [0, 0, 0, 1], open: [-0.1, 0.1, -1.9, 1.06], card: [0, 0, 0, 1] },
    photo: { post: [0, 0.6, 0.06, 1.12], open: [0, 0.66, -0.35, 1.1], card: [0, 0.63, 0.06, 1] },
    name: { post: [0, -0.52, 0.06, 1.12], open: [0.12, -0.42, 0.55, 1.12], card: [0, -0.33, 0.06, 1] },
    tags: { post: [0, -0.86, 0.06, 1.12], open: [0.24, -0.92, 1.15, 1.12], card: [0, -0.61, 0.06, 1] },
    price: { post: [0, -1.22, 0.06, 1.12], open: [0.36, -1.44, 1.75, 1.16], card: [0, -0.89, 0.06, 1] },
    button: { post: [0, -1.22, -0.01, 0.001], open: [0.48, -1.95, 2.3, 0.001], card: [0, -1.265, 0.06, 1] },
    toy: { post: [0, 0.6, 0.72, 0.92], open: [0.22, 0.95, 0.8, 1.7], card: [0, 0.61, 0.7, 0.86] },
  };

  if (small) for (const l of Object.values(L)) l.open[1] = l.open[1] * 1.32 + 0.1;

  let data = null;
  let kind = '';
  function drawItem(d) {
    const k = KINDS[kind];
    layers.photo.draw((c, w, h) => {
      const g = c.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, k.color[0]);
      g.addColorStop(1, k.color[1]);
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      const s = c.createRadialGradient(w / 2, h * 0.86, 0.02, w / 2, h * 0.86, 0.75);
      s.addColorStop(0, 'rgba(17,19,23,0.28)');
      s.addColorStop(1, 'rgba(17,19,23,0)');
      c.save();
      c.translate(0, h * 0.86 * 0.72);
      c.scale(1, 0.28);
      c.fillStyle = s;
      c.fillRect(0, 0, w, h * 1.6);
      c.restore();
    });
    layers.name.draw((c, w, h) => {
      c.fillStyle = INK;
      c.fillText(fitText(c, d.product, w - 0.08, 0.215, 600), 0.04, h / 2);
    });
    layers.tags.draw((c, w, h) => {
      drawTags(c, tagsOf(d.product, kind), 0.02, 0.02, h - 0.04);
    });
    layers.price.draw((c, w, h) => {
      c.fillStyle = INK;
      c.fillText(fitText(c, `${d.price} ${tr("so'm")}`, w - 0.08, 0.27, 600), 0.04, h / 2);
    });
    layers.button.draw((c, w, h) => {
      pill(c, 0, 0, w, h, 0.12, INK);
      c.fillStyle = '#fff';
      c.textAlign = 'center';
      c.font = font(0.165, 500);
      c.fillText(tr('Savatga'), w / 2, h / 2 + 0.005);
      c.textAlign = 'left';
    });
  }

  // ---------- Do'kon ----------
  const shop = new Group();
  world.add(shop);
  const cols = small ? 2 : 4, rows = 2, HEAD = 1.15;
  const SW = cols * CARD.w + (cols + 1) * CARD.gap, SH = rows * CARD.h + (rows + 1) * CARD.gap + HEAD;
  const sheet = slab(SW, SH, 0.4, 0.14, new MeshStandardMaterial({ color: '#f1f1f4', roughness: 0.6 }), 0.04);
  sheet.position.z = -0.2;
  const sheetFace = new Paper(SW - 0.08, SH - 0.08, { r: 0.37, scale: 12, transparent: false }).draw((c, w, h) => {
    c.fillStyle = '#f0f0f3';
    c.fillRect(0, 0, w, h);
  });
  sheetFace.mesh.position.z = -0.125;
  shop.add(sheetFace.mesh);
  const head = new Paper(SW - 0.4, HEAD - 0.1, { scale: small ? 160 : 130 });
  head.mesh.position.set(0, SH / 2 - HEAD / 2 - 0.08, -0.1);
  shop.add(sheet, head.mesh);
  const slot = (i) => {
    const c = i % cols, r = Math.floor(i / cols);
    return [-SW / 2 + CARD.gap + CARD.w / 2 + c * (CARD.w + CARD.gap), SH / 2 - HEAD - CARD.gap * 0.4 - CARD.h / 2 - r * (CARD.h + CARD.gap), 0];
  };
  const HERO = small ? 0 : 1; // mijoz mahsuloti turadigan katak
  function drawHead(d) {
    head.draw((c, w, h) => {
      const a = c.createLinearGradient(0, 0, 0.7, 0.7);
      a.addColorStop(0, '#ffbf7a');
      a.addColorStop(0.5, '#ff7ed1');
      a.addColorStop(1, '#57b6ff');
      pill(c, 0.12, h / 2 - 0.3, 0.6, 0.6, 0.2, a);
      c.fillStyle = '#fff';
      c.textAlign = 'center';
      letter(c, d.shop, 0.3, 0.42, h / 2 + 0.01);
      c.textAlign = 'left';
      c.fillStyle = INK;
      const search = small ? 0 : 3.1;
      c.fillText(fitText(c, d.shop, w - search - 1.95, 0.36, 600), 0.9, h / 2);
      if (search) {
        pill(c, w - search - 0.85, h / 2 - 0.28, search, 0.56, 0.18, '#ffffff');
        c.fillStyle = '#8a8f9b';
        c.font = font(0.2, 400);
        c.fillText(tr('Qidirish'), w - search - 0.58, h / 2);
      }
      pill(c, w - 0.68, h / 2 - 0.28, 0.56, 0.56, 0.18, INK);
      c.fillStyle = '#fff';
      c.textAlign = 'center';
      c.font = font(0.24, 600);
      c.fillText('1', w - 0.4, h / 2 + 0.01);
      c.textAlign = 'left';
    });
  }

  // Karta ostidagi yumshoq soya (bitta rasm hammasiga)
  const softTex = new Paper(CARD.w + 0.5, CARD.h + 0.5, { scale: 50 }).draw((c) => {
    c.shadowColor = 'rgba(17,19,23,0.22)';
    c.shadowBlur = 11;
    c.shadowOffsetY = 5;
    pill(c, 0.27, 0.25, CARD.w - 0.04, CARD.h - 0.04, 0.2, '#fff');
  });
  function cardShadow() {
    const m = softTex.mesh.clone();
    m.position.z = -0.05;
    return m;
  }
  node.base.add(cardShadow());
  const baseFace = new Paper(CARD.w - 0.02, CARD.h - 0.02, { r: 0.19, scale: 10, transparent: false }).draw((c, w, h) => {
    c.fillStyle = '#fff';
    c.fillRect(0, 0, w, h);
  });
  baseFace.mesh.position.z = 0.033;
  node.base.add(baseFace.mesh);

  // Qo'shni kartalar: mijoz sohasiga mos namuna mahsulotlar
  const others = [];
  const cardMat = white();
  for (let i = 0, n = 0; i < cols * rows; i++) {
    if (i === HERO) continue;
    n++;
    const g = new Group(), t = new Group();
    const face = new Paper(CARD.w - 0.02, CARD.h - 0.02, { r: 0.19, scale: small ? 150 : 130, transparent: false });
    face.mesh.position.z = 0.034;
    t.position.set(0, 0.61, 0.7); // noutbuk ekrani orqaga egilgan: karta ichiga kirmasin
    t.scale.setScalar(0.86);
    g.add(cardShadow(), slab(CARD.w, CARD.h, 0.2, 0.06, cardMat, 0.02), face.mesh, t);
    shop.add(g);
    const s = slot(i);
    const a = (i * 2.4) % 6.28;
    others.push({ g, t, face, to: [...s, 0, 0, 0, 1], from: [s[0] * 1.7 + Math.cos(a) * 3, s[1] * 1.6 + Math.sin(a) * 3.5, 7 + (i % 3) * 2, Math.sin(a) * 1.6, Math.cos(a) * 2.2, a * 0.4, 0.5], at: 0.02 * n });
  }
  function fillShop() {
    const list = neighbours(kind, others.length);
    others.forEach(({ t, face }, i) => {
      const [k, n] = list[i % list.length];
      const [name, price, tags] = KINDS[k].items[n];
      t.clear();
      t.add(product(k));
      face.draw((c, w, h) => {
        c.fillStyle = '#fff';
        c.fillRect(0, 0, w, h);
        const gr = c.createLinearGradient(0.12, 0.12, w, 1.6);
        gr.addColorStop(0, KINDS[k].color[0]);
        gr.addColorStop(1, KINDS[k].color[1]);
        pill(c, 0.12, 0.12, w - 0.24, 1.5, 0.15, gr);
        c.fillStyle = INK;
        c.fillText(fitText(c, name, w - 0.3, 0.2, 600), 0.15, 1.82);
        drawTags(c, tags, 0.13, 1.98, 0.23);
        c.fillStyle = INK;
        c.fillText(fitText(c, `${price} ${tr("so'm")}`, w - 0.3, 0.25, 600), 0.15, 2.39);
        pill(c, 0.12, h - 0.42, w - 0.24, 0.35, 0.12, '#efeff1');
        c.fillStyle = INK;
        c.textAlign = 'center';
        c.font = font(0.155, 500);
        c.fillText(tr('Savatga'), w / 2, h - 0.24);
        c.textAlign = 'left';
      });
    });
  }

  // Do'kon tayyor bo'lgach keladigan birinchi buyurtma (keyingi sahna shundan boshlanadi)
  const toast = new Group();
  const toastFace = new Paper(3.9, 0.96, { r: 0.28, scale: 200, transparent: false });
  toastFace.mesh.position.z = 0.045;
  toast.add(slab(3.94, 1.0, 0.3, 0.08, white(), 0.02), toastFace.mesh);
  world.add(toast);
  const toastAt = new Object3D(); // do'kondagi o'rni
  shop.add(toastAt);
  function drawToast(d) {
    toastFace.draw((c, w, h) => {
      c.fillStyle = '#fff';
      c.fillRect(0, 0, w, h);
      const a = c.createLinearGradient(0.16, 0.16, 0.8, 0.8);
      a.addColorStop(0, '#7fd8ff');
      a.addColorStop(1, '#2f9be8');
      pill(c, 0.16, 0.16, 0.64, 0.64, 0.2, a);
      c.strokeStyle = '#fff';
      c.lineWidth = 0.055;
      c.lineCap = c.lineJoin = 'round';
      c.beginPath();
      c.moveTo(0.34, 0.49);
      c.lineTo(0.45, 0.6);
      c.lineTo(0.64, 0.37);
      c.stroke();
      c.fillStyle = INK;
      c.font = font(0.2, 600);
      c.fillText(tr('Yangi buyurtma'), 0.96, 0.33);
      c.fillStyle = MUTED;
      c.fillText(fitText(c, `${d.product}, ${d.price} ${tr("so'm")}`, w - 1.12, 0.165, 400), 0.96, 0.63);
    });
  }

  // ---------- Uchqunlar: postdagi matn bo'laklari ----------
  const COUNT = small ? 110 : 220;
  const bits = new InstancedMesh(slab(0.16, 0.09, 0.03, 0.04, new MeshStandardMaterial({ roughness: 0.35 }), 0.008).geometry, new MeshStandardMaterial({ roughness: 0.35 }), COUNT);
  const tint = ['#45cdfb', '#ff79cf', '#ffb04f', '#4fd394', '#ffffff'].map((c) => new Color(c));
  const seeds = Array.from({ length: COUNT }, (_, i) => {
    bits.setColorAt(i, tint[i % tint.length]);
    return { a: Math.random() * 6.28, r: 0.4 + Math.random() * 2.4, d: Math.random(), s: 0.5 + Math.random(), x: Math.random() - 0.5, y: Math.random() - 0.5, spin: Math.random() * 8 };
  });
  bits.frustumCulled = false;
  world.add(bits);
  const dummy = new Object3D();

  // Yumshoq soya
  const shade = new Paper(6, 1.6, { scale: 40 }).draw((c, w, h) => {
    c.scale(1, h / w);
    const g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    g.addColorStop(0, 'rgba(17,19,23,0.30)');
    g.addColorStop(1, 'rgba(17,19,23,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, w, w);
  });
  world.add(shade.mesh);

  const finale = createFinale({ world, phone, small, shadow: softTex.mesh });

  // ---------- Joylashuv (ekran o'lchamiga qarab) ----------
  let pose;
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    const aspect = w / h;
    camera.aspect = aspect;
    const need = small ? 5.7 : 16.6;
    const tan = 2 * Math.tan((camera.fov * Math.PI) / 360);
    camera.userData.z = Math.max(small ? 19 : 17.5, need / (tan * aspect));
    camera.updateProjectionMatrix();
    const H = camera.userData.z * tan; // ko'rinadigan balandlik
    const desk = {
      phone: [4.35, -0.35, 0, -0.1, -0.46, 0.07, 1.13], phoneOut: [9.5, -2.5, -9, -0.2, -1.3, 0.2, 1], open: [3.1, 0.3, 1.2, 0.2, -0.72, 0.05, 1.22],
      shop: [3.15, -0.25, 0, 0, -0.13, 0, 0.83], shopIn: [6, -11, -11, 1.0, -0.6, 0.1, 0.7], shopOut: [9, 3, -22, 0.2, -1.1, 0.1, 0.6],
      phoneLow: [3.4, -11, 2, 0.5, 0.9, 0.1, 1], phoneChat: [3.6, -0.3, 0, -0.06, -0.4, 0.05, 1.2], phoneGone: [-3, -9, -8, 0.3, 1.2, 0.3, 0.9],
      board: [3.15, -0.25, 0, 0, -0.13, 0, 0.86], req: [4.1, -0.2, 0.8, -0.04, -0.32, 0.04, 1.18], logo: [1.7, 1.75, -2.4, 0, -0.1, 0, 1.15],
    };
    pose = small ? phonePose(H, H * aspect, h) : desk;
    finale.setPose(pose);
  }
  /** Telefon: har sahna sarlavha va tugma orasidagi joyni bo'yiga ham, eniga ham to'ldiradi. H, W — ko'rinadigan bo'y va en, h — px */
  function phonePose(H, W, h) {
    const a = areas(), px = H / h;
    const room = (step) => {
      const [top, bottom] = a[step];
      return { top: H / 2 - top * px, mid: H / 2 - ((top + bottom) / 2) * px, size: (bottom - top) * px };
    };
    const hero = room('hero'), split = room('split'), sale = room('shop'), order = room('order'), crm = room('crm'), you = room('you');
    const ph = Math.min((W * 0.74) / 3.14, (hero.size * 1.22) / 6.5); // pasti formaning orqasiga kirishi mumkin: post baribir ko'rinadi
    const op = Math.min(W / 4.5, split.size / 6.2), sh = Math.min((W * 0.97) / SW, (sale.size - 0.55) / SH);
    const ch = Math.min((W * 0.8) / 3.14, (order.size - 0.2) / 6.6), bo = Math.min((W * 0.5) / 2.39, (crm.size - 0.2) / finale.BH), rq = Math.min((W * 0.88) / 4.1, (you.size - 1.5) / 4.7);
    return {
      phone: [0, hero.top - 3.4 * ph, 0, -0.1, -0.24, 0.035, ph], phoneOut: [-W, -H, -5, -0.4, 0.9, 0.2, 0.8], open: [-0.62 * op, split.mid + 0.35 * op, 0.4, 0.16, -0.52, 0.04, op],
      shop: [0, sale.mid + 0.2, 0, 0, 0, 0, sh], shopIn: [0, -H, -9, 0.9, 0.2, 0, 0.6], shopOut: [0, sale.mid + 2, -22, 0.3, 0.5, 0, 0.5],
      phoneLow: [0, -H - 2, 2, 0.5, 0.5, 0, ch], phoneChat: [0, order.mid, 0, -0.05, -0.16, 0.02, ch], phoneGone: [-W, order.mid - 3, -8, 0, 1.4, 0.2, 0.7],
      board: [0, crm.mid, 0, 0, 0, 0, bo], req: [0, you.mid - 0.45, 0.6, 0, -0.14, 0.02, rq], logo: [0.9, you.mid - 0.45 + 2.35 * rq + 0.35, -1.6, 0, -0.25, 0, 0.8], W,
    };
  }
  resize();

  // ---------- Kadr ----------
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const inPhone = new Object3D();
  inPhone.position.set(0, -0.32, 0.25);
  phone.add(inPhone);
  const inShop = new Object3D();
  inShop.position.set(...slot(HERO));
  shop.add(inShop);
  const labels = {}; // qatlam yonidagi yozuvlar: DOM elementlar

  /** T: 0..1 — post do'konga aylanadi, 1..2 — buyurtma, CRM, so'rov (finale.js) */
  function frameAt(T, time) {
    const p = Math.min(1, T), t = Math.max(0, T - 1);
    pointer.x += (pointer.tx - pointer.x) * 0.06;
    pointer.y += (pointer.ty - pointer.y) * 0.06;
    const lift = ease(seg(p, 0.04, 0.3)); // postning telefondan chiqishi
    const open = ease(seg(p, 0.22, 0.42)) * (1 - ease(seg(p, 0.6, 0.74))); // qatlamlar ajralgan
    const land = ease(seg(p, 0.58, 0.78)); // do'konga qo'nish
    const build = seg(p, 0.6, 0.96);

    camera.position.set(pointer.x * 0.7, -pointer.y * 0.5 + 0.2, camera.userData.z);
    camera.lookAt(0, 0, 0);

    // telefon
    const float = Math.sin(time * 0.9) * 0.07;
    place(phone, pose.phone, pose.phoneOut, ease(seg(p, 0.2, 0.5)));
    phone.position.y += float * (1 - lift);
    phone.rotation.y += pointer.x * 0.12;
    phone.rotation.x += pointer.y * 0.06;
    phone.visible = p < 0.52 || (t > 0.02 && t < 0.56);
    if (t > 0) {
      const gone = ease(seg(t, 0.38, 0.56));
      if (gone > 0) place(phone, pose.phoneChat, pose.phoneGone, gone);
      else place(phone, pose.phoneLow, pose.phoneChat, out(seg(t, 0.02, 0.16)));
      phone.position.y += float;
      phone.rotation.y += pointer.x * 0.12;
    }
    screen.mesh.visible = t === 0;
    phone.updateMatrixWorld(true);

    // do'kon
    place(shop, pose.shopIn, pose.shop, out(seg(p, 0.5, 0.78)));
    shop.rotation.y += pointer.x * 0.07;
    shop.rotation.x += pointer.y * 0.04;
    if (t > 0) place(shop, pose.shop, pose.shopOut, ease(seg(t, 0.01, 0.2)));
    shop.visible = p > 0.5 && t < 0.2;
    item.visible = t < 0.2;
    shop.updateMatrixWorld(true);

    // post: telefondagi o'rni → ochiq holat → do'kondagi katak
    const A = inPhone.matrixWorld, C = inShop.matrixWorld;
    A.decompose(v1, q1, v2);
    const pa = v1.clone(), qa = q1.clone(), sa = v2.x;
    C.decompose(v1, q1, v2);
    const pc = v1.clone(), qc = q1.clone(), sc = v2.x;
    const o = pose.open;
    const pb = v1.set(o[0], o[1] + Math.sin(time * 0.8) * 0.06, o[2]);
    const qb = q1.setFromEuler(e1.set(o[3] + pointer.y * 0.12, o[4] + pointer.x * 0.3 + Math.sin(time * 0.35) * 0.05 + seg(p, 0.34, 0.62) * 0.28, o[5]));
    if (land > 0) {
      item.position.lerpVectors(pb, pc, land);
      item.position.z += Math.sin(land * Math.PI) * 1.6;
      item.quaternion.copy(qb).slerp(qc, land);
      item.scale.setScalar(mix(o[6], sc, land));
    } else {
      item.position.lerpVectors(pa, pb, lift);
      item.position.z += Math.sin(lift * Math.PI) * 1.8;
      item.quaternion.copy(qa).slerp(qb, lift);
      item.scale.setScalar(mix(sa, o[6], lift));
    }

    // qatlamlar
    for (const [k, s] of Object.entries(L)) {
      const n = k === 'toy' ? toy : node[k];
      const from = p < 0.5 ? s.post : s.card;
      const i = Object.keys(L).indexOf(k);
      const t = clamp(open * 1.25 - i * 0.035);
      n.position.set(mix(from[0], s.open[0], t), mix(from[1], s.open[1], t), mix(from[2], s.open[2], t));
      let sc = mix(from[3], s.open[3], t);
      if (k === 'button') sc = Math.max(0.001, back(seg(p, 0.72, 0.8)) * (p > 0.72 ? 1 : 0));
      n.scale.setScalar(sc);
      if (plates[k]) plates[k].visible = t > 0.02;
    }
    // postdagi pufak kartadan biroz katta
    const bubble = 1 - seg(p, 0.5, 0.6);
    node.base.scale.x *= mix(1, 2.66 / CARD.w, bubble);
    node.base.scale.y *= mix(1, 3.3 / CARD.h, bubble);
    toy.rotation.set(0.26 - open * 0.06, -0.42 + open * 0.85 + Math.sin(time * 0.7) * 0.28 + (lift + land) * Math.PI * 2, 0);
    toy.position.y += Math.sin(time * 1.4) * 0.035;

    // qolgan kartalar
    for (const c of others) {
      const t = seg(build, 0.04 + c.at, 0.5 + c.at);
      place(c.g, c.from, c.to, t >= 1 ? 1 : out(t), 0);
      c.g.visible = t > 0;
      c.t.rotation.set(0.26, -0.4 + Math.sin(time * 0.6 + c.at * 40) * 0.35 + (1 - out(t)) * 7, 0);
    }

    const ping = seg(p, 0.9, 0.97);
    toast.visible = ping > 0;
    toastAt.position.set(small ? 0.55 : SW / 2 - 3.1, (small ? -SH / 2 + 0.42 : SH / 2 + 0.25) + (1 - out(ping)) * (small ? -1.2 : 1.2), 1.1 + Math.sin(time * 1.3) * 0.05);
    toastAt.rotation.set(0, 0, (1 - out(ping)) * 0.25 - 0.02);
    toastAt.scale.setScalar(Math.max(0.001, back(ping)) * (small ? 1.05 : 0.95));
    toastAt.updateWorldMatrix(true, false);
    toastAt.matrixWorld.decompose(toast.position, toast.quaternion, toast.scale);
    const spark = finale.frameAt(t, time, pointer, toast);

    // uchqunlar: ajralganda atrofida aylanadi, keyin do'konga so'riladi
    const burst = out(seg(p, 0.24, 0.44)), suck = ease(seg(p, 0.58, 0.8));
    bits.visible = burst > 0 && suck < 1;
    if (bits.visible) {
      for (let i = 0; i < COUNT; i++) {
        const s = seeds[i];
        const b = clamp(burst * 1.5 - s.d * 0.5), u = clamp(suck * 1.5 - s.d * 0.5);
        const ang = s.a + time * 0.12 * s.s + p * 3;
        const rad = s.r * (small ? 0.75 : 1.5) * b;
        dummy.position.set(pb.x + Math.cos(ang) * rad, pb.y + Math.sin(ang * 1.3 + s.d * 5) * rad * 0.85, pb.z - 1.6 + Math.sin(ang) * rad * 0.5);
        v2.set(shop.position.x + s.x * SW * 0.8, shop.position.y + s.y * SH * 0.8, 0);
        dummy.position.lerp(v2, u);
        dummy.rotation.set(time * 0.6 * s.s + s.spin, time * 0.4 + s.spin, s.spin);
        dummy.scale.setScalar(Math.max(0.0001, s.s * b * (1 - u) * (small ? 0.75 : 1)));
        dummy.updateMatrix();
        bits.setMatrixAt(i, dummy.matrix);
      }
      bits.instanceMatrix.needsUpdate = true;
    }

    if (spark) {
      bits.visible = true;
      for (let i = 0; i < COUNT; i++) {
        const s = seeds[i], r = out(spark.power) * s.r * (small ? 0.9 : 1.5);
        dummy.position.set(spark.center.x + Math.cos(s.a) * r, spark.center.y + Math.sin(s.a) * r - spark.power * spark.power * 1.2, spark.center.z + 0.4 + s.d * r * 0.5);
        dummy.rotation.set(spark.power * 6 * s.s + s.spin, spark.power * 4 + s.spin, s.spin);
        dummy.scale.setScalar(Math.max(0.0001, s.s * (1 - spark.power) * (small ? 0.7 : 0.9)));
        dummy.updateMatrix();
        bits.setMatrixAt(i, dummy.matrix);
      }
      bits.instanceMatrix.needsUpdate = true;
    }

    // soya telefon yoki ochilgan post ostida
    const low = -camera.userData.z * Math.tan((camera.fov * Math.PI) / 360) + 0.55;
    shade.mesh.position.set(mix(pose.phone[0], o[0], lift), small ? -40 : low, -1);
    shade.mesh.material.opacity = 1 - seg(p, 0.5, 0.62);

    renderer.render(scene, camera);

    // yozuvlar: 3D nuqtadan ekranga
    const show = seg(open, 0.75, 1);
    for (const [k, el] of Object.entries(labels)) {
      const n = k === 'photo' ? node.photo : node[k];
      v1.set(k === 'photo' ? TW / 2 : TW / 2 + 0.05, k === 'photo' ? 0.35 : 0, 0);
      n.localToWorld(v1).project(camera);
      // uzun yozuv ekran chetidan chiqmasin
      const lx = ((v1.x + 1) / 2) * canvas.clientWidth;
      const x = small ? Math.min(lx, canvas.clientWidth - 28 - (el.wide ??= el.firstElementChild.offsetWidth)) : lx;
      el.style.transform = `translate(${x}px, ${((1 - v1.y) / 2) * canvas.clientHeight}px)`;
      el.style.opacity = show;
    }
  }

  return {
    renderer, resize, frameAt, labels, small,
    point(x, y) {
      pointer.tx = x;
      pointer.ty = y;
    },
    /** Mijoz yozgani: faqat o'zgargan rasmlar qayta chiziladi */
    setData(d) {
      const k = kindOf(d.product);
      if (k !== kind) {
        kind = k;
        toy.clear();
        toy.add(product(k));
        fillShop();
      }
      if (!data || data.shop !== d.shop) {
        drawScreen(d);
        drawHead(d);
      }
      data = { ...d };
      drawItem(d);
      drawToast(d);
      finale.setData(d, k);
      return k;
    },
    /** Shader va rasmlar oldindan tayyorlanadi: skroll paytida tutilib qolmasin */
    async warm() {
      scene.traverse((o) => o.material?.map && renderer.initTexture(o.material.map));
      await renderer.compileAsync(scene, camera);
    },
  };
}
