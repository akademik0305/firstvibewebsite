// Demo do'kon ma'lumoti: node tools/demo/build.mjs   (avval render.mjs rasmlarni tools/demo/out ga chizadi)
// Natija: ../previews/onecoder-market/site (data.json + uploads) — dokon-shablon ko'rgazma rejimi shuni o'qiydi.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ATTRS, CATEGORIES, PRODUCTS } from './catalog.mjs';

const here = path.dirname(fileURLToPath(import.meta.url)), SLUG = 'onecoder-market';
const out = path.resolve(here, '../../../previews', SLUG, 'site'), base = `/p/${SLUG}/uploads`;
rmSync(path.join(out, 'uploads'), { recursive: true, force: true });
mkdirSync(path.join(out, 'uploads/products'), { recursive: true });
mkdirSync(path.join(out, 'uploads/shop'), { recursive: true });

const logo = readFileSync(path.resolve(here, '../../images/favicon.svg'));
writeFileSync(path.join(out, 'uploads/shop/logo.svg'), logo);

const categories = CATEGORIES.map((c, i) => ({
  id: i + 1, slug: c.slug, parentId: null, name: { uz: c.uz, ru: c.ru }, sort: i, productCount: PRODUCTS.filter((p) => p.cat === c.slug).length,
  imageUrl: `${base}/products/${PRODUCTS.find((p) => p.cat === c.slug).slug}-1.webp`,
}));
const keys = Object.keys(ATTRS);
const used = (c, k) => PRODUCTS.some((p) => p.cat === c.slug && p.specs[k]);
const attributes = categories.flatMap((c) => keys.filter((k) => used(c, k)).map((k) => ({ key: k, categoryId: c.id, name: { uz: ATTRS[k][0], ru: ATTRS[k][1] }, filterable: ATTRS[k][2], visible: true, options: null, sort: keys.indexOf(k) })));

const start = Date.UTC(2026, 10, 1);
// Yangi kelganlar aralash chiqsin: har turkumdan bittadan
const turn = PRODUCTS.map((p) => PRODUCTS.filter((x) => x.cat === p.cat && x.id < p.id).length * 10 + categories.findIndex((c) => c.slug === p.cat));
const products = PRODUCTS.map((p, i) => {
  const images = [1, 2, 3].map((v) => {
    const src = path.join(here, 'out', `${p.slug}-${v}.png`), dest = path.join(out, 'uploads/products', `${p.slug}-${v}`);
    for (const [w, ext, q] of [[1200, '.webp', 84], [800, '.w800.webp', 80], [400, '.w400.webp', 80]]) execFileSync('magick', [src, '-resize', `${w}x${w}`, '-quality', String(q), dest + ext]);
    return `${base}/products/${p.slug}-${v}.webp`;
  });
  const category = categories.find((c) => c.slug === p.cat);
  const specs = Object.entries(p.specs).sort(([a], [b]) => keys.indexOf(a) - keys.indexOf(b));
  return {
    id: p.id, slug: p.slug, categoryId: category.id, name: { uz: p.uz, ru: p.ru }, price: p.price, oldPrice: p.oldPrice, currency: 'UZS',
    stockStatus: 'in_stock', featured: Boolean(p.oldPrice), image: images[0], images, specs: specs.map(([key, value]) => ({ key, value })),
    description: { uz: p.descUz, ru: p.descRu }, category: (({ productCount, ...c }) => c)(category),
    attributes: specs.map(([key, value]) => ({ key, name: { uz: ATTRS[key][0], ru: ATTRS[key][1] }, value })),
    createdAt: new Date(start - turn[i] * 3600e3).toISOString(), values: p.specs,
  };
});

const t = (uz, ru) => ({ uz, ru });
const shop = {
  name: 'OneCoder Market', tagline: t("Uy, texnika va kiyim: hammasi bitta do'konda", 'Дом, техника и одежда в одном магазине'),
  phone: '+998 33 180 10 08', telegram: 'onecoder_admin', instagram: '', address: t('', ''), workingHours: t('Har kuni 08:00 dan 20:00 gacha', 'Ежедневно с 08:00 до 20:00'),
  theme: { primary: '#1f6fd6', accent: '#ff6cc4', neutral: 'zinc', style: 'market', mode: 'light' },
  logoUrl: `${base}/shop/logo.svg`, faviconUrl: `${base}/shop/logo.svg`, demo: true, showcase: true, usdRate: null,
  home: {
    features: [],
    sections: [
      { title: t('Yangi kelganlar', 'Новые поступления'), query: { sort: 'new' }, limit: 10 },
      { title: t('Narxi tushgan', 'Сниженные цены'), query: { featured: '1' }, limit: 5 },
      { title: t('Elektronika', 'Электроника'), query: { category: 'elektronika' }, limit: 5 },
      { title: t('Mebel', 'Мебель'), query: { category: 'mebel' }, limit: 5 },
    ],
    quickLinks: [
      { label: t("500 ming so'mgacha", 'До 500 тысяч сум'), query: { priceMax: '500000', priceCurrency: 'UZS' } },
      { label: t('Noutbuklar', 'Ноутбуки'), query: { q: 'noutbuk' } },
      { label: t('Divanlar', 'Диваны'), query: { q: 'divan' } },
      { label: t('Krossovkalar', 'Кроссовки'), query: { q: 'krossovka' } },
    ],
  },
};
writeFileSync(path.join(out, 'data.json'), JSON.stringify({ version: 1, slug: SLUG, generatedAt: new Date().toISOString(), shop, categories, attributes, products }));
console.log(`${products.length} mahsulot, ${categories.length} turkum → ${out}`);
