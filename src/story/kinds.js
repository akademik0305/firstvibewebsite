// Mijoz yozgan mahsulot nomidan buyum turi. Har tur uchun 3D shakl (products.js), rang va namuna mahsulotlar.
// Tartib muhim: aniq so'z ("muzlatgich", "stol") umumiyidan ("samsung", "kompyuter") oldin tekshiriladi.
// Tanilmagan mahsulot "boshqa" bo'ladi: oddiy quti, noto'g'ri buyum ko'rsatilmaydi.
const BLUE = ['#c4f1ff', '#45cdfb'], PINK = ['#ffd0ee', '#ff79cf'], AMBER = ['#ffe2b8', '#ffb04f'], GREEN = ['#c8f5dc', '#4fd394'], VIOLET = ['#e3d6ff', '#a98bff'];

import { t as tr } from './lang.js';

// items: [nomi, narxi, xususiyatlari] — birinchisi namuna, qolganlari do'kondagi qo'shni kartalar
export const KINDS = {
  sovga: { test: /sovg'a|подар/, group: 'umumiy', color: VIOLET, items: [["Sovg'a to'plami", '250 000', ['Yangi', 'Quti bilan']], ["Bayram to'plami", '320 000', ['Yangi', 'Quti bilan']]] },
  // Aksessuar va shakli yo'q buyumlar: nomida "telefon" yoki "stol" bo'lsa ham quti
  quti: { test: /chexol|g'ilof|zaryad|kabel|adapter|sichqoncha|klaviatura|himoya|batareya|lampa|choyshab|dasturxon|чехол|кабел|заряд|мышь|мышк|клавиатур|лампа|скатерт|защитн/ },
  sumka: { test: /sumka|ryukzak|portfel|сумк|рюкзак/, group: 'kiyim', color: AMBER, items: [['Charm sumka', '380 000', ['Charm', 'Jigarrang']], ['Ayollar sumkasi', '290 000', ['Yangi', 'Charm']]] },
  krossovka: { test: /krossovka|krosovka|poyabzal|oyoq kiyim|botinka|tufli|\bkeda|nike|adidas|кроссов|обув|пойабзал/, group: 'kiyim', color: BLUE, items: [['Yengil krossovka', '420 000', ['38 dan 44 gacha', 'Yangi']], ['Yugurish uchun', '510 000', ['39 dan 45 gacha', 'Yangi']]] },
  kiyim: { test: /kiyim|futbolka|ko'yla|koyla|kofta|kurtka|\bshim(lar|i)?\b|xudi|hudi|palto|kostyum|libos|футбол|одежд|куртк|кийим|рубаш|плать|кофт|брюк|худи/, group: 'kiyim', color: GREEN, items: [['Paxta futbolka', '120 000', ['S dan XL gacha', 'Paxta']], ['Oq futbolka', '95 000', ['M dan XXL gacha', 'Paxta']]] },
  atir: { test: /\batir|parfyum|duxi|krem\b|shampun|kosmetika|парфюм|духи|атир/, group: 'kiyim', color: PINK, items: [['Ayollar atiri', '340 000', ['50 ml', 'Yangi']], ['Erkaklar atiri', '390 000', ['100 ml', 'Yangi']]] },
  muzlatgich: { test: /muzlatgich|muzlatkich|xolodilnik|holodilnik|холодильник|музлатгич/, group: 'uy', color: BLUE, items: [['Muzlatgich 350 l', '4 600 000', ['350 l', 'Yangi']], ['Muzlatgich 240 l', '3 400 000', ['240 l', 'Yangi']]] },
  kirmoshina: { test: /kir (yuv|mosh|mash)|kirmoshina|stiralka|стирал|кир юв/, group: 'uy', color: VIOLET, items: [['Kir yuvish mashinasi', '3 900 000', ['7 kg', 'Yangi']], ['Kir mashinasi 6 kg', '3 300 000', ['6 kg', 'Yangi']]] },
  televizor: { test: /televizor|\btv\b|monitor|телевизор|монитор/, group: 'elektronika', color: PINK, items: [['Televizor 43 dyuym', '3 200 000', ['43 dyuym', 'Yangi']], ['Monitor 27 dyuym', '2 100 000', ['27 dyuym', 'Yangi']]] },
  divan: { test: /divan|kreslo|sofa|mebel|диван|кресло|мебел/, group: 'uy', color: GREEN, items: [['Yumshoq divan', '3 500 000', ['3 kishilik', 'Yangi']], ["Yig'ma divan", '2 900 000', ['2 kishilik', 'Yangi']]] },
  stul: { test: /\bstul|(^|\s)стул/, group: 'uy', color: AMBER, items: [['Oshxona stuli', '310 000', ["Yog'och", 'Yangi']], ['Yumshoq stul', '360 000', ["Yog'och", 'Yangi']]] },
  stol: { test: /\bstol|\bparta|(^|\s)стол/, group: 'uy', color: PINK, items: [['Oshxona stoli', '1 400 000', ["Yog'och", 'Yangi']], ['Yozuv stoli', '1 100 000', ["Yog'och", 'Yangi']]] },
  quloqchin: { test: /quloqchin|naushnik|airpods|наушник|кулокчин/, group: 'elektronika', color: AMBER, items: [['Simsiz quloqchin', '450 000', ['Bluetooth', 'Yangi']], ["O'yin quloqchini", '380 000', ['Mikrofonli', 'Yangi']]] },
  soat: { test: /\bsoat|smart ?watch|\bwatch|часы|соат/, group: 'elektronika', color: GREEN, items: [["Aqlli soat", '690 000', ['Bluetooth', 'Yangi']], ["Qo'l soati", '540 000', ['Charm tasma', 'Yangi']]] },
  noutbuk: { test: /noutbuk|laptop|notebook|macbook|thinkpad|vivobook|ноутбук/, group: 'elektronika', color: BLUE, items: [['Noutbuk Core i5', '5 200 000', ['16 GB', '512 GB SSD']], ['Noutbuk Core i7', '7 400 000', ['16 GB', '1 TB SSD']]] },
  telefon: { test: /telefon|iphone|smartfon|galaxy|redmi|\bpoco\b|телефон|айфон|смартфон/, group: 'elektronika', color: PINK, items: [['iPhone 15', '9 800 000', ['128 GB', 'Yangi']], ['Smartfon 256 GB', '3 700 000', ['256 GB', 'Yangi']]] },
  boshqa: { test: /./, group: 'umumiy', color: VIOLET, items: [['Mahsulotingiz', '250 000', ['Yangi']]] },
};

for (const k of Object.values(KINDS)) k.items = k.items?.map(([name, price, tags]) => [tr(name), price, tags.map((x) => (x === 'Yangi' && tr(x) !== x ? 'Новинка' : tr(x)))]);

/** Faqat brend va model yozilgan bo'lsa ("Samsung S24", "Xiaomi 14 Pro") — telefon. "Samsung changyutgich" telefon emas. */
const PHONE = /^(samsung|xiaomi|honor|huawei|realme|vivo|oppo|apple)(\s+(\S*\d\S*|note|pro|max|ultra|plus|lite|fe|gb))+$/;
export const clean = (text) => text.toLowerCase().replace(/[’‘ʻʼ`´]/g, "'").replace(/\s+/g, ' ').trim();
export function kindOf(text) {
  const t = clean(text);
  if (PHONE.test(t)) return 'telefon';
  const k = Object.keys(KINDS).find((n) => KINDS[n].test.test(t)) ?? 'boshqa';
  return k === 'quti' ? 'boshqa' : k;
}

/** Nomning o'zida yozilgan xususiyatlar: "350 litr", "16 GB", "43 dyuym" */
export function tagsOf(text, kind) {
  const found = text.match(/\d+([.,]\d+)?\s?(gb|tb|гб|тб|litr|l|л|литр(?:ов|а)?|kg|кг|sm|см|mm|мм|ml|мл|dyuym|дюйм(?:ов|а)?|mah|w|vt)(?![a-zа-я])/gi) ?? [];
  return [...new Set(found), ...KINDS[kind].items[0][2].filter((t) => !found.length || !/\d/.test(t))].slice(0, 2);
}

// Do'kondagi qo'shni kartalar mijoz sohasiga mos
const GROUPS = {
  elektronika: ['telefon', 'noutbuk', 'quloqchin', 'televizor', 'soat'],
  uy: ['divan', 'stol', 'muzlatgich', 'stul', 'kirmoshina'],
  kiyim: ['krossovka', 'kiyim', 'sumka', 'atir', 'soat'],
  umumiy: ['telefon', 'kiyim', 'divan', 'quloqchin', 'krossovka', 'sumka', 'televizor'],
};
/** [tur, namuna raqami] ro'yxati: avval boshqa turlar, keyin ikkinchi namunalar */
export function neighbours(kind, count) {
  const g = GROUPS[KINDS[kind].group].filter((k) => k !== kind);
  const own = KINDS[kind].items[1] ? [[kind, 1]] : [];
  return [...g.map((k) => [k, 0]), ...own, ...g.map((k) => [k, 1])].slice(0, count);
}
