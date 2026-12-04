// Hikoyaning ikkinchi yarmi: buyurtma xabari → CRM kartasi → mijozning o'z so'rovi. t: 0..1
import { Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, Object3D, RingGeometry, Vector3, Quaternion } from 'three';
import { fitText, font, Paper, pill, slab, white } from './shapes.js';
import { KINDS, neighbours } from './kinds.js';
import { product } from './products.js';
import { isRu, t as tr } from './lang.js';

const clamp = (x) => Math.min(1, Math.max(0, x));
const seg = (p, a, b) => clamp((p - a) / (b - a));
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const out = (t) => 1 - (1 - t) ** 3;
const back = (t) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;
const mix = (a, b, t) => a + (b - a) * t;

const INK = '#111317', MUTED = '#666b76', LINK = '#2f86c9';
const TONE = { blue: ['#c4f1ff', '#45cdfb'], pink: ['#ffd0ee', '#ff79cf'], amber: ['#ffe2b8', '#ffb04f'], green: ['#c8f5dc', '#4fd394'] };
const COLS = [['Yangi', 'blue'], ["Bog'landik", 'pink'], ['Yetkazishda', 'amber'], ['Sotildi', 'green']].map(([n, c]) => [tr(n), c]);
const BUYER = tr('Dilnoza');
// Namuna xaridorlar: [ustun, ism]
const STAFF = [[0, 'Jasur'], [0, 'Kamola'], [1, 'Sardor'], [2, 'Nodira'], [3, 'Bekzod'], [3, 'Umida']].map(([c, n]) => [c, tr(n)]);
const K = { w: 2.15, h: 1.5, gap: 0.12 };
const COL = { w: K.w + 0.24, gap: 0.16, h: 5.65 };
const BAR = 1.25; // CRM tepa qatori
const BW = COLS.length * (COL.w + COL.gap) + COL.gap, BH = COL.h + BAR + 0.3;
const sum = (s) => Number(String(s).replace(/\D/g, ''));
const money = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

const grad = (c, x, y, w, h, [a, b]) => {
  const g = c.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, a);
  g.addColorStop(1, b);
  return g;
};
const brand = (c, x, y, w, h) => {
  const g = c.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, '#ffbf7a');
  g.addColorStop(0.5, '#ff7ed1');
  g.addColorStop(1, '#57b6ff');
  return g;
};
function text(c, s, x, y, size, weight = 500, color = INK, max = 0) {
  c.fillStyle = color;
  c.font = font(size, weight);
  c.fillText(max ? fitText(c, s, max, size, weight) : s, x, y);
}

export function createFinale({ world, phone, small, shadow }) {
  // ---------- Buyurtmalar boti ochilgan ekran ----------
  const chat = new Paper(2.96, 6.32, { r: 0.43, scale: 200, transparent: false });
  chat.mesh.position.z = 0.177;
  phone.add(chat.mesh);
  const anchor = (x, y, z) => {
    const o = new Object3D();
    o.position.set(x, y, z);
    phone.add(o);
    return o;
  };
  const atNotice = anchor(0, 1.75, 0.42), atMessage = anchor(0, -0.1, 0.36);

  function drawChat(d) {
    chat.drawPx((c, w, h) => {
      const bg = c.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, '#d9efff');
      bg.addColorStop(0.55, '#e9dcff');
      bg.addColorStop(1, '#ffd9ee');
      c.fillStyle = bg;
      c.fillRect(0, 0, w, h);
      c.fillStyle = 'rgba(255,255,255,0.92)';
      c.fillRect(0, 0, w, 106);
      text(c, '9:42', 30, 24, 15, 600);
      pill(c, w / 2 - 40, 12, 80, 23, 11.5, INK);
      pill(c, 20, 46, 48, 48, 24, grad(c, 20, 46, 48, 48, ['#7fd8ff', '#2f9be8']));
      c.strokeStyle = '#fff';
      c.lineWidth = 3.5;
      c.lineCap = c.lineJoin = 'round';
      c.beginPath();
      c.roundRect(32, 63, 24, 17, 5);
      c.moveTo(44, 63);
      c.lineTo(44, 56);
      c.moveTo(39, 71);
      c.lineTo(39, 72);
      c.moveTo(49, 71);
      c.lineTo(49, 72);
      c.stroke();
      text(c, tr('Buyurtmalar'), 80, 61, 19, 600);
      text(c, isRu ? `Бот «${d.shop}»` : `${d.shop} boti`, 80, 83, 13.5, 400, MUTED, w - 100);
      pill(c, 15, h - 62, w - 30, 46, 23, 'rgba(255,255,255,0.85)');
      text(c, tr('Xabar'), 36, h - 39, 15, 400, '#8a8f9b');
    });
  }

  // ---------- Harakatlanuvchi karta: xabar, CRM kartasi yoki so'rov ----------
  const mover = new Group();
  world.add(mover);
  const M = { w: 2.72, h: 3.1 };
  const msg = new Group();
  // Ikki holat (yangi, qabul qilingan) oldindan chizilgan: tugma bosilganda faqat almashadi, kadr tutilmaydi
  const pair = (w, h, r, scale, z, parent) =>
    [0, 1].map(() => {
      const f = new Paper(w, h, { r, scale, transparent: false });
      f.mesh.position.z = z;
      parent.add(f.mesh);
      return f;
    });
  msg.add(slab(M.w, M.h, 0.2, 0.06, white(), 0.02));
  const msgFace = pair(M.w - 0.02, M.h - 0.02, 0.19, 220, 0.036, msg);
  const keys = [0, 1].map((i) => {
    const g = new Group();
    const face = pair(M.w / 2 - 0.06, 0.46, 0.13, 200, 0.041, g);
    g.add(slab(M.w / 2 - 0.04, 0.48, 0.14, 0.07, white(), 0.02));
    g.position.set((i ? 1 : -1) * (M.w / 4 + 0.01), -M.h / 2 - 0.31, 0);
    msg.add(g);
    return { g, face };
  });
  const ring = new Mesh(new RingGeometry(0.2, 0.25, 40), new MeshBasicMaterial({ color: '#2f9be8', transparent: true, depthWrite: false }));
  msg.add(ring);

  function drawMsg(d, done) {
    msgFace[done].drawPx((c, w, h) => {
      c.fillStyle = '#fff';
      c.fillRect(0, 0, w, h);
      text(c, tr('🛒 Buyurtma #128'), 18, 32, 20, 600);
      text(c, d.shop, 18, 57, 14.5, 400, MUTED, 150);
      pill(c, 16, 76, done ? 150 : 88, 32, 10, done ? '#d5f6e4' : '#daf4ff');
      text(c, tr(done ? '✅ Qabul qilindi' : '🆕 Yangi'), 26, 93, 15.5, 600);
      text(c, `👤 ${BUYER}`, 18, 134, 16.5);
      text(c, '📞 +998 90 123 45 67', 18, 160, 16.5, 500, LINK);
      c.fillStyle = '#ececef';
      c.fillRect(18, 182, w - 36, 1.5);
      text(c, `1. ${d.product}`, 18, 206, 16.5, 500, INK, w - 36);
      text(c, `1 × ${d.price} ${tr("so'm")}`, 34, 230, 15, 400, MUTED);
      text(c, `${tr('Jami')}: ${d.price} ${tr("so'm")}`, 18, 268, 20, 600, INK, w - 36);
      c.textAlign = 'right';
      text(c, '09:42', w - 14, h - 15, 12.5, 400, '#8a8f9b');
      c.textAlign = 'left';
    });
    (done ? ['📦 Bajarildi', '❌ Bekor qilish'] : ['✅ Qabul qilish', '❌ Bekor qilish']).forEach((s, i) =>
      keys[i].face[done].drawPx((c, w, h) => {
        c.fillStyle = i || done ? '#fff' : '#e3f5ff';
        c.fillRect(0, 0, w, h);
        c.textAlign = 'center';
        text(c, tr(s), w / 2, h / 2 + 1, 14.5, 600, INK, w - 10);
        c.textAlign = 'left';
      }),
    );
  }

  function setAccepted(done) {
    accepted = done;
    for (const f of [msgFace, ...keys.map((k) => k.face)]) f.forEach((x, i) => (x.mesh.visible = i === Number(done)));
  }

  // ---------- CRM ----------
  const board = new Group();
  world.add(board);
  const panel = new Group(), bar = new Group();
  board.add(panel, bar);
  const sheetMat = new MeshStandardMaterial({ color: '#f1f1f4', roughness: 0.6 });
  const flat = (w, h, r, color) =>
    new Paper(w, h, { r, scale: 12, transparent: false }).draw((c) => {
      c.fillStyle = color;
      c.fillRect(0, 0, w, h);
    }).mesh;
  if (!small) {
    const f = flat(BW - 0.08, BH - 0.08, 0.37, '#fafafb');
    f.position.z = -0.125;
    const s = slab(BW, BH, 0.4, 0.14, sheetMat, 0.04);
    s.position.z = -0.2;
    panel.add(s, f);
  }
  const colX = (i) => -BW / 2 + COL.gap + COL.w / 2 + i * (COL.w + COL.gap);
  const top = BH / 2 - BAR;
  const cardY = (n) => top - 0.12 - 0.5 - 0.17 - K.h / 2 - n * (K.h + K.gap);
  const columns = COLS.map(([label, tone], i) => {
    const g = new Group();
    g.position.x = colX(i);
    const s = slab(COL.w, COL.h, 0.28, 0.08, sheetMat, 0.02);
    s.position.set(0, top - COL.h / 2, -0.07);
    const f = flat(COL.w - 0.04, COL.h - 0.04, 0.26, '#ececef');
    f.position.set(0, top - COL.h / 2, -0.028);
    const head = new Paper(COL.w - 0.24, 0.5, { r: 0.16, scale: 160, transparent: false });
    head.mesh.position.set(0, top - 0.12 - 0.25, 0);
    g.add(s, f, head.mesh);
    panel.add(g);
    const draw = (n) =>
      head.drawPx((c, w, h) => {
        c.fillStyle = grad(c, 0, 0, w, 0, TONE[tone]);
        c.fillRect(0, 0, w, h);
        text(c, label, 15, h / 2 + 1, 17, 600);
        c.textAlign = 'right';
        text(c, String(n), w - 15, h / 2 + 1, 17, 600);
        c.textAlign = 'left';
      });
    return { draw, base: STAFF.filter(([k]) => k === i).length };
  });

  function kanbanCard() {
    const g = new Group(), toy = new Group();
    const face = new Paper(K.w - 0.02, K.h - 0.02, { r: 0.17, scale: 170, transparent: false });
    face.mesh.position.z = 0.042;
    const sh = shadow.clone();
    sh.scale.set(K.w / 2.3, K.h / 3, 1);
    sh.position.z = -0.045;
    toy.position.set(-K.w / 2 + 0.45, 0.27, 0.36);
    toy.scale.setScalar(0.42);
    g.add(sh, slab(K.w, K.h, 0.18, 0.08, white(), 0.02), face.mesh, toy);
    const draw = (kind, name, item, price, col) => {
      face.drawPx((c, w, h) => {
        c.fillStyle = '#fff';
        c.fillRect(0, 0, w, h);
        pill(c, 12, 14, 64, 64, 16, grad(c, 12, 14, 64, 64, KINDS[kind].color));
        text(c, name, 88, 31, 18, 600, INK, w - 98);
        text(c, item, 88, 57, 14, 400, MUTED, w - 98);
        text(c, `${price} ${tr("so'm")}`, 14, 100, 18, 600, INK, w - 26);
        pill(c, 14, 121, 11, 11, 5.5, TONE[COLS[col][1]][1]);
        text(c, COLS[col][0], 32, 127, 13, 500, MUTED);
      });
    };
    const setToy = (kind) => {
      toy.clear();
      toy.add(product(kind));
    };
    return { g, toy, draw, setToy };
  }
  const rows = {};
  const staff = STAFF.map(([col, name]) => {
    const card = kanbanCard();
    const row = (rows[col] = (rows[col] ?? -1) + 1);
    card.g.position.set(colX(col), cardY(row), 0.1);
    panel.add(card.g);
    return { ...card, col, name };
  });
  const slotAt = COLS.map((_, i) => {
    const o = new Object3D();
    o.position.set(colX(i), cardY(columns[i].base), 0.16);
    panel.add(o);
    return o;
  });
  const hero = kanbanCard();
  mover.add(hero.g);

  // tepa qator: do'kon nomi va bugungi savdo
  const BARW = small ? 5.1 : BW - 0.4;
  const title = new Paper(BARW, BAR - 0.2, { scale: 150 });
  bar.position.set(0, BH / 2 - BAR / 2 + 0.02, 0.05);
  bar.add(title.mesh);
  let shown = '';
  function drawBar(d, value, up) {
    const key = `${d.shop}|${value}`;
    if (key === shown) return;
    shown = key;
    title.drawPx((c, w, h) => {
      const box = small ? 218 : 270;
      pill(c, 4, h / 2 - 29, 58, 58, 19, brand(c, 4, h / 2 - 29, 58, 58));
      c.textAlign = 'center';
      text(c, [...d.shop.trim()][0]?.toUpperCase() ?? 'D', 33, h / 2 + 2, 28, 600, '#fff');
      c.textAlign = 'left';
      text(c, d.shop, 76, h / 2 - 11, 24, 600, small ? ink : INK, w - box - 92);
      text(c, 'CRM', 76, h / 2 + 18, 17, 400, small ? soft : MUTED);
      pill(c, w - box, h / 2 - 41, box - 4, 82, 24, grad(c, w - box, 0, box, 0, up ? TONE.green : ['#ffffff', '#f1f1f4']));
      text(c, tr('Bugun sotildi'), w - box + 18, h / 2 - 17, 15, 500, '#3c4049');
      text(c, `${money(value)} ${tr("so'm")}`, w - box + 18, h / 2 + 13, 25, 600, INK, box - 36);
    });
  }
  // telefonda tepa qator to'g'ridan-to'g'ri sahifa fonida: tunda oq yozuv
  let ink = INK, soft = MUTED;
  function readTheme() {
    const dark = document.documentElement.getAttribute('data-theme') === 'dark';
    ink = dark ? '#f6f7f9' : INK;
    soft = dark ? '#9ba1ae' : MUTED;
    shown = '';
  }
  readTheme();
  new MutationObserver(readTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  // ---------- Mijozning o'z so'rovi ----------
  const R = { w: 4.1, h: 4.7 };
  const req = new Group();
  const reqFace = new Paper(R.w - 0.02, R.h - 0.02, { r: 0.33, scale: 170, transparent: false });
  reqFace.mesh.position.z = 0.056;
  const reqToy = new Group();
  reqToy.position.set(1.15, 1.5, 0.75);
  req.add(slab(R.w, R.h, 0.35, 0.1, white(), 0.03), reqFace.mesh, reqToy);
  mover.add(msg, req);
  function drawReq(d) {
    reqFace.drawPx((c, w, h) => {
      c.fillStyle = '#fff';
      c.fillRect(0, 0, w, h);
      pill(c, 14, 14, w - 28, 148, 24, brand(c, 14, 14, w - 28, 148));
      text(c, tr("Sizning"), 36, 66, 33, 600);
      text(c, tr("so'rovingiz"), 36, 104, 33, 600);
      [["Do'kon", d.shop], ['Nima kerak', tr("Kanaldan onlayn do'kon")], ['Birinchi mahsulot', d.product]].forEach(([k, v], i) => {
        text(c, tr(k), 34, 194 + i * 62, 15, 400, MUTED);
        text(c, v, 34, 218 + i * 62, 21, 600, INK, w - 68);
      });
      pill(c, 26, h - 92, w - 54, 66, 22, '#f1f1f4');
      text(c, tr('Telefon yoki Telegram'), 46, h - 58, 18, 500, MUTED);
      c.fillStyle = INK;
      c.fillRect(w - 62, h - 72, 2.5, 27);
    });
  }

  // OneCoder belgisi: uchta yumaloq chiziq
  const logo = new Group();
  [[3.4, '#ffa04d', 0.9], [2.1, '#ff5cc4', 0], [0.85, '#3fa6ff', -0.9]].forEach(([w, color, y]) => {
    const m = slab(w, 0.6, 0.29, 0.5, new MeshStandardMaterial({ color, roughness: 0.3 }), 0.12);
    m.position.y = y;
    logo.add(m);
  });
  world.add(logo);

  // ---------- Holatlar ----------
  let pose, data, kind, col = -1, accepted = null, sold = 0;
  const v = new Vector3(), v2 = new Vector3(), q = new Quaternion(), qa = new Quaternion();
  const at = (o) => {
    o.matrixWorld.decompose(v, q, v2);
    return { p: v.clone(), q: q.clone(), s: v2.x };
  };
  function go(a, b, t, lift = 0) {
    mover.position.lerpVectors(a.p, b.p, t);
    mover.position.z += Math.sin(t * Math.PI) * lift;
    qa.copy(a.q).slerp(b.q, t);
    mover.quaternion.copy(qa);
    mover.scale.setScalar(mix(a.s, b.s, t));
  }
  const still = new Object3D();
  const fixed = (a) => {
    still.position.set(a[0], a[1], a[2]);
    still.rotation.set(a[3], a[4], a[5]);
    still.scale.setScalar(a[6]);
    still.updateMatrixWorld(true);
    return at(still);
  };

  function setCol(i) {
    if (i === col) return;
    col = i;
    hero.draw(kind, BUYER, data.product, data.price, Math.max(0, i));
    columns.forEach((c, n) => c.draw(c.base + (n === i ? 1 : 0)));
  }

  return {
    BH, atNotice,
    setPose(p) {
      pose = p;
    },
    setData(d, k) {
      const changed = k !== kind;
      kind = k;
      data = { ...d };
      drawChat(d);
      drawReq(d);
      col = -1;
      shown = '';
      if (changed) {
        const list = neighbours(k, staff.length);
        sold = 0;
        staff.forEach((s, i) => {
          const [n, j] = list[i % list.length];
          const [name, price] = KINDS[n].items[j];
          s.setToy(n);
          s.draw(n, s.name, name, price, s.col);
          if (s.col === COLS.length - 1) sold += sum(price);
        });
        hero.setToy(k);
        reqToy.clear();
        reqToy.add(product(k));
      }
      setCol(0);
      drawMsg(d, 0);
      drawMsg(d, 1);
      setAccepted(false);
      drawBar(d, sold, false);
    },
    /** toast — do'kondan uchib chiqqan bildirishnoma, pointer — sichqoncha */
    frameAt(t, time, pointer, toast) {
      const on = t > 0;
      chat.mesh.visible = on;
      mover.visible = t > 0.13;
      board.visible = t > 0.36 && t < 0.97;
      logo.visible = t > 0.82;
      if (!on) return null;

      // bildirishnoma telefonga qo'nadi va xabar bo'lib ochiladi
      const fly = ease(seg(t, 0, 0.14)), grow = seg(t, 0.14, 0.2);
      const n = at(atNotice);
      toast.position.lerp(n.p, fly);
      toast.position.z += Math.sin(fly * Math.PI) * 1.5;
      toast.quaternion.slerp(n.q, fly);
      toast.scale.setScalar(Math.max(0.001, mix(toast.scale.x, n.s * 0.7, fly) * (1 - ease(grow))));
      toast.visible = grow < 1;

      const ok = t > 0.285;
      if (ok !== accepted) setAccepted(ok);
      const press = Math.sin(seg(t, 0.255, 0.315) * Math.PI);
      keys[0].g.position.z = -press * 0.08;
      keys[0].g.scale.setScalar(1 - press * 0.06);
      const wave = seg(t, 0.265, 0.34);
      ring.visible = wave > 0 && wave < 1;
      ring.position.set(keys[0].g.position.x, keys[0].g.position.y, 0.12);
      ring.scale.setScalar(0.6 + wave * 3);
      ring.material.opacity = (1 - wave) * 0.8;

      // CRM taxtasi
      const come = out(seg(t, 0.36, 0.52)), leave = ease(seg(t, 0.84, 0.95));
      const step = [0.55, 0.64, 0.73].map((a) => ease(seg(t, a, a + 0.07)));
      const where = step[0] + step[1] + step[2];
      const [bx, by, bz, , ry, , bs] = pose.board;
      // telefonda to'rt ustun sig'maydi: taxta kartaning orqasidan suriladi
      let pan = 0;
      if (small) {
        const off = Math.max(0, pose.W / 2 - (COL.w / 2 + 0.1) * bs);
        pan = -colX(where) * bs + mix(-off, off, where / 3);
        bar.scale.setScalar(Math.min(1, (pose.W * 0.95) / (BARW * bs)));
      }
      board.position.set(bx + (1 - come) * (small ? 0 : 4), mix(by - 11, by, come) - leave * 12, mix(-9, bz, come) - leave * 5);
      board.rotation.set((1 - come) * 0.9 + pointer.y * 0.04 + leave * 0.5, ry + pointer.x * 0.07, 0);
      board.scale.setScalar(bs);
      panel.position.x = pan / bs;
      board.updateMatrixWorld(true);
      staff.forEach((s, i) => {
        const k = back(seg(t, 0.42 + i * 0.012, 0.5 + i * 0.012));
        s.g.scale.setScalar(Math.max(0.001, k));
        s.toy.rotation.set(0.24, -0.4 + Math.sin(time * 0.6 + i * 2) * 0.35, 0);
      });

      // karta yo'li
      const flip = ease(seg(t, 0.4, 0.54)), turn = ease(seg(t, 0.84, 0.95));
      if (turn > 0) go(at(slotAt[3]), fixed(pose.req), turn, 2);
      else if (where > 0) {
        const i = Math.min(2, Math.floor(where));
        go(at(slotAt[i]), at(slotAt[i + 1]), where - i, 1.1);
      } else {
        go(at(atMessage), at(slotAt[0]), flip, 2.4);
        if (flip === 0) mover.scale.multiplyScalar(Math.max(0.001, back(grow)));
      }
      // yonboshi bilan turganda yuzi almashadi: xabar → karta → so'rov
      const spin = flip < 1 ? flip : turn;
      mover.rotateY((spin < 0.5 ? spin : spin - 1) * Math.PI);
      msg.visible = flip < 0.5;
      hero.g.visible = flip >= 0.5 && turn < 0.5;
      req.visible = turn >= 0.5;
      hero.toy.rotation.set(0.24, -0.4 + Math.sin(time * 0.8) * 0.4 + where * Math.PI * 2, 0);
      if (req.visible) {
        mover.position.y += Math.sin(time * 0.9) * 0.07;
        mover.rotateY(pointer.x * 0.12);
        reqToy.rotation.set(0.26, -0.4 + Math.sin(time * 0.6) * 0.4 + (1 - turn) * 8, 0);
        reqToy.scale.setScalar(1.15);
      }
      setCol(where >= 2.5 ? 3 : where >= 1.5 ? 2 : where >= 0.5 ? 1 : 0);
      const gain = out(seg(t, 0.785, 0.84));
      drawBar(data, sold + Math.round((sum(data.price) * gain) / 1000) * 1000 * (gain < 1) + sum(data.price) * (gain === 1), gain > 0);

      const lg = out(seg(t, 0.86, 0.98)), g = pose.logo;
      // telefonda yondan kiradi: matn ustidan o'tmasin
      logo.position.set(g[0] + (small ? (1 - lg) * 6 : 0), g[1] + (small ? 0 : (1 - lg) * 7) + Math.sin(time * 0.7) * 0.08, g[2]);
      logo.rotation.set(0.1 + pointer.y * 0.1, g[4] + (1 - lg) * 3 + pointer.x * 0.2 + Math.sin(time * 0.4) * 0.08, 0.06);
      logo.scale.setScalar(g[6]);

      // uchqun: qabul qilinganda va sotilganda
      mover.updateMatrixWorld(true);
      const b1 = seg(t, 0.29, 0.4), b2 = seg(t, 0.795, 0.9);
      if (b1 > 0 && b1 < 1) return { center: keys[0].g.getWorldPosition(v), power: b1 };
      if (b2 > 0 && b2 < 1) return { center: slotAt[3].getWorldPosition(v), power: b2 };
      return null;
    },
  };
}
