// "Bitta postning sayohati": matn va tugmalar oddiy HTML, 3D keyin yuklanadi va skrollga bog'lanadi.
import { KINDS, kindOf } from './kinds.js';
import { isRu, t } from './lang.js';

const story = document.getElementById('story');
let canvas = document.getElementById('story-canvas');
const stage = story.querySelector('.stage');
const form = document.getElementById('story-form');
const steps = [...story.querySelectorAll('[data-step]')];
const DEFAULT = { shop: t("Sizning do'koningiz"), product: KINDS.noutbuk.items[0][0] };
const val = (n) => form.elements[n].value.trim();

const digits = (s) => s.replace(/\D/g, '').slice(0, 12).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
function read() {
  const product = val('product') || DEFAULT.product;
  return { shop: val('shop') || DEFAULT.shop, product, price: digits(val('price')) || KINDS[kindOf(product)].items[0][1] };
}

// ---------- Skroll ----------
// Orqa fondagi tabda oyna o'lchami 0 bo'lishi mumkin: nolga bo'linmasin
const progress = () => 2 * Math.min(1, Math.max(0, -story.getBoundingClientRect().top / Math.max(1, story.offsetHeight - stage.offsetHeight)));
// Sahnalar orasida matn yo'qolib qolmasin: biri tugagan joyda keyingisi boshlanadi
// Hikoya vaqti 0..2: 1 gacha post do'konga aylanadi, keyin buyurtma, CRM va so'rov
const FROM = { hero: -1, split: 0.14, shop: 0.6, order: 1.04, crm: 1.41, you: 1.86 };
// "Animatsiyani kamaytirish" yoqilgan bo'lsa, har qadamda bitta tayyor kadr turadi
const STILL = { hero: 0, split: 0.5, shop: 1, order: 1.24, crm: 1.6, you: 2 };
const stepAt = (p) => steps.findLast((el) => p >= FROM[el.dataset.step]);
function showSteps(p) {
  const now = stepAt(p);
  for (const el of steps) el.classList.toggle('on', el === now);
}

const names = () => {
  const d = read();
  story.querySelectorAll('[data-shop]').forEach((e) => (e.textContent = d.shop));
  story.classList.toggle('long-name', d.shop.length > 19);
  form.elements.price.placeholder = d.price; // namuna narx mahsulotga mos
};

// Yozilganlar so'rov shakliga ham o'tadi. Mijoz u yerda o'zi yozgan bo'lsa, tegilmaydi.
const message = document.getElementById('f-message');
let filled = '';
function fillRequest() {
  if (message.value && message.value !== filled) return;
  const parts = [[t("Do'kon"), val('shop')], [t('Mahsulot'), val('product')], [t('Narxi'), val('price') && `${digits(val('price'))} ${t("so'm")}`]];
  message.value = filled = parts.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join('\n');
}
form.addEventListener('input', (e) => {
  if (e.target.name === 'price') e.target.value = digits(e.target.value);
  names();
  fillRequest();
});
names();
showSteps(progress());

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const webgl = (() => {
  try {
    return !!document.createElement('canvas').getContext('webgl2');
  } catch {
    return false;
  }
})();

if (!webgl) story.classList.add('flat');
else start();

/** Har qadamda sarlavha bilan tugma orasidagi bo'sh joy (px): telefonda 3D shu joyni to'liq egallaydi */
function areas() {
  const out = {};
  for (const el of steps) {
    const of = (sel) => [...el.querySelectorAll(sel)].filter((x) => x.offsetHeight);
    const top = Math.max(0, ...of(':scope > h1, :scope > h2, :scope > .about').map((x) => x.offsetTop + x.offsetHeight));
    const bottom = Math.min(el.offsetHeight - 10, ...of(':scope > .try, :scope > .hero-actions, :scope > .skip').map((x) => x.offsetTop));
    out[el.dataset.step] = [top, bottom];
  }
  return out;
}

/** Kirill harflari alohida shrift fayli: canvas ularni o'zi yuklamaydi */
function loadFont() {
  const s = val('shop') + val('product');
  return isRu || /[а-яё]/i.test(s) ? Promise.all([300, 400, 500, 600].map((w) => document.fonts.load(`${w} 20px Onest`, `Aя${s}`))).catch(() => {}) : null;
}

async function start() {
  const { createScene } = await import('./scene.js');
  const sized = () => canvas.clientWidth > 0 && canvas.clientHeight > 0;
  while (!sized()) await new Promise((r) => setTimeout(r, 200));
  let scene;
  async function build() {
    await loadFont();
    const next = await createScene(canvas, areas);
    story.querySelectorAll('[data-label]').forEach((el) => (next.labels[el.dataset.label] = el));
    next.setData(read());
    await next.warm();
    next.resize();
    scene = next;
  }
  await build();

  let p = progress(), last = performance.now(), running = false, raf = 0;
  const began = last;
  const stats = (window.__story = { frames: 0, slow: 0, ms: [] });
  // ?sinov — telefonda tezlikni ko'rish: hozirgi va eng past kadr/s, ekran o'lchami, videokarta
  if (new URLSearchParams(location.search).has('sinov')) {
    const box = document.body.appendChild(document.createElement('div'));
    box.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:99;padding:6px 10px;border-radius:10px;background:#111317;color:#fff;font:500 13px/1.4 monospace;pointer-events:none;white-space:pre';
    const gl = scene.renderer.getContext(), info = gl.getExtension('WEBGL_debug_renderer_info');
    const gpu = String(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : '?').replace(/ANGLE \(|\)$/g, '').slice(0, 38);
    let low = 999;
    setInterval(() => {
      if (!running || stats.ms.length < 60) return;
      const ms = stats.ms.slice(-60), fps = Math.round(60000 / ms.reduce((a, b) => a + b, 0));
      low = Math.min(low, fps);
      box.textContent = `${fps} kadr/s, eng past ${low}\n${innerWidth}x${innerHeight} @${devicePixelRatio}\n${gpu}`;
    }, 500);
  }
  function loop(now) {
    raf = running ? requestAnimationFrame(loop) : 0;
    const dt = Math.min(0.1, (now - last) / 1000);
    stats.ms.push(now - last);
    if (stats.ms.length > 240) stats.ms.shift();
    last = now;
    const target = progress();
    p = calm ? target : p + (target - p) * (1 - Math.exp(-dt * 7));
    if (Math.abs(target - p) < 0.0004) p = target;
    scene.frameAt(calm ? STILL[stepAt(p).dataset.step] : p, calm ? 0 : (now - began) / 1000);
    showSteps(p);
    document.body.classList.toggle('in-story', story.getBoundingClientRect().bottom > 120);
    stats.p = p;
  }
  // Ko'rinmasa — chizilmaydi (batareya)
  const toggle = (on) => {
    if (!on) document.body.classList.remove('in-story');
    if (on === running) return;
    running = on;
    last = performance.now();
    if (on) raf = requestAnimationFrame(loop);
    else cancelAnimationFrame(raf);
  };
  new IntersectionObserver(([e]) => toggle(e.isIntersecting)).observe(story);

  const watch = new ResizeObserver(() => sized() && scene.resize());
  watch.observe(canvas);
  // Telefon va kompyuter tartibi boshqa-boshqa: chegaradan o'tsa sahna qayta quriladi
  let queue = Promise.resolve();
  matchMedia('(max-width: 820px)').addEventListener('change', () => {
    queue = queue.then(async () => {
      if (!sized() || scene.small === matchMedia('(max-width: 820px)').matches) return;
      const old = scene.renderer, fresh = canvas.cloneNode(false);
      watch.disconnect();
      canvas.replaceWith(fresh);
      canvas = fresh;
      await build();
      old.dispose();
      old.forceContextLoss();
      watch.observe(canvas);
    });
  });
  if (matchMedia('(hover: hover)').matches) addEventListener('pointermove', (e) => scene.point((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1), { passive: true });

  let timer;
  form.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(async () => {
      await loadFont();
      if (scene.small) scene.resize(); // uzun nom sarlavhani ikki qatorga tushirishi mumkin
      scene.setData(read());
    }, 60);
  });
  story.classList.add('ready');
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  document.activeElement?.blur();
  if (!webgl) return story.querySelector('[data-step="shop"]').scrollIntoView();
  const top = story.offsetTop + (story.offsetHeight - stage.offsetHeight) * 0.21;
  scrollTo({ top, behavior: calm ? 'auto' : 'smooth' });
});
story.querySelectorAll('[data-sample]').forEach((b) =>
  b.addEventListener('click', () => {
    const k = KINDS[b.dataset.sample];
    form.elements.product.value = k.items[0][0];
    form.elements.price.value = k.items[0][1];
    form.dispatchEvent(new Event('input', { bubbles: true }));
  }),
);
