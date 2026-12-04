// Mijoz yozgan mahsulot nomidan buyum turi. Har tur uchun 3D shakl (products.js), namuna xususiyatlar va rang.
export const KINDS = {
  noutbuk: { test: /noutbuk|laptop|notebook|macbook|kompyuter|thinkpad|ноутбук/i, sample: 'Noutbuk Core i5', price: '5 200 000', tags: ['16 GB', '512 GB SSD'], from: '#c4f1ff', to: '#45cdfb' },
  telefon: { test: /telefon|iphone|samsung|redmi|xiaomi|smartfon|телефон/i, sample: 'iPhone 15', price: '9 800 000', tags: ['128 GB', 'Yangi'], from: '#ffd0ee', to: '#ff79cf' },
  quloqchin: { test: /quloqchin|naushnik|airpods|kolonka|наушник/i, sample: 'Simsiz quloqchin', price: '450 000', tags: ['Bluetooth', 'Kafolat'], from: '#ffe2b8', to: '#ffb04f' },
  kiyim: { test: /kiyim|futbolka|ko'?ylak|kofta|kurtka|shim|xudi|футбол|одежд/i, sample: 'Paxta futbolka', price: '120 000', tags: ['S dan XL gacha', 'Paxta'], from: '#c8f5dc', to: '#4fd394' },
  boshqa: { test: /./, sample: "Sovg'a to'plami", price: '250 000', tags: ['Yangi', 'Yetkazish bor'], from: '#e3d6ff', to: '#a98bff' },
};
export const kindOf = (text) => Object.keys(KINDS).find((k) => KINDS[k].test.test(text)) ?? 'boshqa';
