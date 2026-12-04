// Demo do'kon ("OneCoder Market") katalogi. Nomlar, narxlar va xususiyatlar to'qima namuna.
// kind — src/story/products.js dagi 3D buyum, swap — uning ranglarini almashtirish, bg — rasm foni.
const BLUE = ['#e4f6ff', '#a9e2fb'], PINK = ['#ffeaf7', '#ffc2e6'], AMBER = ['#fff3de', '#ffd79c'], GREEN = ['#e6faef', '#aee9c8'], VIOLET = ['#f1eaff', '#cfbdff'], GRAY = ['#f5f6f8', '#dcdfe6'];

export const CATEGORIES = [
  { slug: 'elektronika', uz: 'Elektronika', ru: 'Электроника' },
  { slug: 'maishiy-texnika', uz: 'Texnika', ru: 'Техника' },
  { slug: 'mebel', uz: 'Mebel', ru: 'Мебель' },
  { slug: 'kiyim', uz: 'Kiyim', ru: 'Одежда' },
  { slug: 'aksessuarlar', uz: 'Aksessuar', ru: 'Аксессуары' },
];

export const ATTRS = {
  rang: ['Rangi', 'Цвет', true], xotira: ['Xotira', 'Память', true], ekran: ['Ekran', 'Экран', true], protsessor: ['Protsessor', 'Процессор', false],
  aloqa: ['Ulanish', 'Подключение', false], batareya: ['Batareya', 'Батарея', false], hajm: ['Hajmi', 'Объём', true], energiya: ['Energiya sinfi', 'Класс энергии', true],
  material: ['Materiali', 'Материал', true], olcham: ["O'lchami", 'Размер', false], kafolat: ['Kafolat', 'Гарантия', false],
};

// [turkum, buyum, uz, ru, narx, eski narx, {xususiyat}, swap, bg, tavsif uz, tavsif ru]
const P = [
  ['elektronika', 'noutbuk', 'Noutbuk 14 dyuym, 16/512 GB', 'Ноутбук 14", 16/512 ГБ', 6400000, null, { ekran: '14 dyuym', protsessor: 'Core i5', xotira: '512 GB', rang: 'Kumush', kafolat: '12 oy' }, {}, BLUE, "O'qish va ish uchun yengil noutbuk. Metall korpus, yoritilgan klaviatura.", 'Лёгкий ноутбук для учёбы и работы. Металлический корпус, подсветка клавиатуры.'],
  ['elektronika', 'noutbuk', 'Noutbuk 16 dyuym, 32 GB/1 TB', 'Ноутбук 16", 32 ГБ/1 ТБ', 9800000, 10900000, { ekran: '16 dyuym', protsessor: 'Core i7', xotira: '1 TB', rang: "To'q kulrang", kafolat: '12 oy' }, { '#c9ced8': '#4a4f5c', '#b4bac6': '#5a6070' }, VIOLET, 'Montaj, chizma va katta jadvallar uchun. Bir vaqtda ko\'p dastur ochilsa ham sekinlashmaydi.', 'Для монтажа, чертежей и больших таблиц.'],
  ['elektronika', 'telefon', 'Smartfon 128 GB, pushti', 'Смартфон 128 ГБ, розовый', 2900000, null, { ekran: '6,1 dyuym', xotira: '128 GB', rang: 'Pushti', batareya: '4500 mAh', kafolat: '12 oy' }, {}, PINK, 'Ikki kamerali ixcham telefon. Quti ichida kabel va himoya oynasi bor.', 'Компактный телефон с двойной камерой. В комплекте кабель и защитное стекло.'],
  ['elektronika', 'telefon', "Smartfon 256 GB, ko'k", 'Смартфон 256 ГБ, синий', 3700000, 3950000, { ekran: '6,1 dyuym', xotira: '256 GB', rang: "Ko'k", batareya: '4500 mAh', kafolat: '12 oy' }, { '#f7b7dd': '#7fb4ee' }, BLUE, "Ko'p rasm va video saqlaydiganlar uchun katta xotira.", 'Большая память для фото и видео.'],
  ['elektronika', 'quloqchin', 'Simsiz quloqchin, sariq', 'Беспроводные наушники, жёлтые', 450000, null, { aloqa: 'Bluetooth 5.3', batareya: '40 soat', rang: 'Sariq', kafolat: '6 oy' }, {}, AMBER, 'Yumshoq yostiqchali katta quloqchin. Bir zaryadda 40 soatgacha ishlaydi.', 'Полноразмерные наушники с мягкими амбушюрами, до 40 часов работы.'],
  ['elektronika', 'quloqchin', 'Simsiz quloqchin, oq', 'Беспроводные наушники, белые', 520000, 590000, { aloqa: 'Bluetooth 5.3', batareya: '50 soat', rang: 'Oq', kafolat: '6 oy' }, { '#2a2d35': '#eef0f4', '#ffb04f': '#ff9bd6' }, PINK, 'Shovqinni kamaytiradi, mikrofoni bor.', 'С шумоподавлением и микрофоном.'],
  ['elektronika', 'televizor', 'Televizor 43 dyuym, 4K', 'Телевизор 43", 4K', 3200000, null, { ekran: '43 dyuym', aloqa: 'Wi-Fi, HDMI', kafolat: '12 oy' }, {}, PINK, "Oshxona yoki yotoqxona uchun qulay o'lcham. Internetga o'zi ulanadi.", 'Удобный размер для кухни или спальни. Подключается к интернету.'],
  ['elektronika', 'soat', 'Aqlli soat, qora tasma', 'Умные часы, чёрный ремешок', 690000, null, { aloqa: 'Bluetooth 5.2', batareya: '7 kun', rang: 'Qora', kafolat: '6 oy' }, {}, GREEN, "Qadam, uyqu va yurak urishini ko'rsatadi, telefondagi xabarlarni chiqaradi.", 'Шаги, сон, пульс и уведомления с телефона.'],
  ['elektronika', 'soat', 'Aqlli soat, pushti tasma', 'Умные часы, розовый ремешок', 740000, null, { aloqa: 'Bluetooth 5.2', batareya: '7 kun', rang: 'Pushti', kafolat: '6 oy' }, { '#2a2d35': '#f58fc9' }, VIOLET, 'Yumshoq silikon tasma, suvdan himoyalangan.', 'Мягкий силиконовый ремешок, защита от воды.'],
  ['maishiy-texnika', 'muzlatgich', 'Muzlatgich 350 litr', 'Холодильник 350 л', 4600000, 4900000, { hajm: '350 litr', energiya: 'A+', rang: 'Kumush', kafolat: '24 oy' }, {}, BLUE, "Katta oila uchun. Muz qotmaydi, alohida muzlatish bo'limi bor.", 'Для большой семьи. No Frost, отдельная морозильная камера.'],
  ['maishiy-texnika', 'muzlatgich', 'Muzlatgich 240 litr, qizil', 'Холодильник 240 л, красный', 3700000, null, { hajm: '240 litr', energiya: 'A+', rang: 'Qizil', kafolat: '24 oy' }, { '#dfe4ec': '#e0626c', '#b9c0cc': '#c94f5a' }, AMBER, 'Kichik oshxonaga mos, oshxonaga rang qo\'shadi.', 'Для небольшой кухни, яркий акцент.'],
  ['maishiy-texnika', 'kirmoshina', 'Kir yuvish mashinasi 7 kg', 'Стиральная машина 7 кг', 3900000, null, { hajm: '7 kg', energiya: 'A++', rang: 'Oq', kafolat: '24 oy' }, {}, VIOLET, '15 ta dastur, 30 daqiqalik tez yuvish.', '15 программ, быстрая стирка за 30 минут.'],
  ['mebel', 'divan', "Ikki kishilik divan, ko'k", 'Диван двухместный, синий', 3500000, null, { material: 'Velyur', olcham: '180 × 85 sm', rang: "Ko'k", kafolat: '12 oy' }, {}, GREEN, "Yostiqlari yechiladi va yuviladi. Yig'ib beriladi.", 'Съёмные моющиеся подушки. Доставляется в сборе.'],
  ['mebel', 'divan', 'Ikki kishilik divan, yashil', 'Диван двухместный, зелёный', 3800000, 4200000, { material: 'Velyur', olcham: '180 × 85 sm', rang: 'Yashil', kafolat: '12 oy' }, { '#5b8fd6': '#4d9a78', '#7fabe6': '#74b999' }, AMBER, "Yostiqlari yechiladi va yuviladi. Yig'ib beriladi.", 'Съёмные моющиеся подушки. Доставляется в сборе.'],
  ['mebel', 'stol', 'Oshxona stoli, 6 kishilik', 'Кухонный стол на 6 человек', 1400000, null, { material: "Yog'och", olcham: '140 × 80 sm', rang: 'Jigarrang', kafolat: '12 oy' }, {}, PINK, "Qattiq yog'ochdan, usti suv o'tkazmaydigan lak bilan qoplangan.", 'Массив дерева, влагостойкое покрытие.'],
  ['mebel', 'stul', 'Oshxona stuli', 'Стул кухонный', 310000, null, { material: "Yog'och", olcham: '45 × 90 sm', rang: 'Jigarrang', kafolat: '12 oy' }, {}, AMBER, "Yumshoq o'rindiqli. 4 ta va undan ko'p olinsa, yig'ib beriladi.", 'Мягкое сиденье. От 4 штук собираем сами.'],
  ['mebel', 'stul', "Stul, ko'k o'rindiq", 'Стул, синее сиденье', 340000, null, { material: "Yog'och", olcham: '45 × 90 sm', rang: "Ko'k", kafolat: '12 oy' }, { '#b87b4a': '#f3eee6', '#fff6ea': '#6fa3e0' }, BLUE, "Oq yog'och va yumshoq ko'k o'rindiq.", 'Белое дерево и мягкое синее сиденье.'],
  ['kiyim', 'kiyim', 'Paxta futbolka, oq', 'Футболка из хлопка, белая', 120000, null, { material: '100% paxta', olcham: 'S, M, L, XL', rang: 'Oq' }, {}, GREEN, 'Qalin paxta, yuvilganda cho\'zilmaydi.', 'Плотный хлопок, не растягивается после стирки.'],
  ['kiyim', 'kiyim', "Paxta futbolka, to'q ko'k", 'Футболка из хлопка, тёмно-синяя', 120000, 150000, { material: '100% paxta', olcham: 'M, L, XL, XXL', rang: "Ko'k" }, { '#ffffff': '#31456f', '#4fd394': '#ffb04f' }, BLUE, 'Qalin paxta, yuvilganda cho\'zilmaydi.', 'Плотный хлопок, не растягивается после стирки.'],
  ['kiyim', 'krossovka', 'Yengil krossovka, oq va pushti', 'Лёгкие кроссовки, бело-розовые', 420000, null, { material: "To'qima", olcham: '36 dan 41 gacha', rang: 'Oq' }, {}, BLUE, 'Har kuni kiyish uchun, tagi yumshoq.', 'На каждый день, мягкая подошва.'],
  ['kiyim', 'krossovka', 'Yugurish krossovkasi, qora', 'Беговые кроссовки, чёрные', 510000, null, { material: "To'qima", olcham: '40 dan 45 gacha', rang: 'Qora' }, { '#ffffff': '#2f333d', '#ff79cf': '#ffb04f', '#2f9be8': '#ffffff', '#2a2d35': '#ffb04f' }, AMBER, "Yugurish va mashg'ulot uchun, oyoqni ushlab turadi.", 'Для бега и тренировок, хорошая фиксация.'],
  ['aksessuarlar', 'sumka', 'Charm sumka, jigarrang', 'Сумка кожаная, коричневая', 380000, null, { material: 'Charm', olcham: '30 × 22 sm', rang: 'Jigarrang' }, {}, AMBER, 'Hujjat, hamyon va telefon sig\'adi, ichida cho\'ntagi bor.', 'Вмещает документы, кошелёк и телефон.'],
  ['aksessuarlar', 'sumka', 'Charm sumka, qizil', 'Сумка кожаная, красная', 410000, 460000, { material: 'Charm', olcham: '30 × 22 sm', rang: 'Qizil' }, { '#a55f35': '#c43d52', '#8a4b28': '#a52f44' }, PINK, 'Oqshomga ham, ishga ham mos.', 'Подходит и на вечер, и на работу.'],
  ['aksessuarlar', 'atir', 'Ayollar atiri, 50 ml', 'Женский парфюм, 50 мл', 340000, null, { hajm: '50 ml', rang: 'Pushti' }, {}, PINK, 'Gulli, yengil hid. Sovg\'a qutisida beriladi.', 'Лёгкий цветочный аромат в подарочной коробке.'],
];

const slugify = (s) => s.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const PRODUCTS = P.map(([cat, kind, uz, ru, price, oldPrice, specs, swap, bg, descUz, descRu], i) => ({
  id: i + 1, slug: slugify(uz), cat, kind, uz, ru, price, oldPrice, specs, swap, bg, descUz, descRu,
}));
