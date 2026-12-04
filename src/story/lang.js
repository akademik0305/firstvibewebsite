// Sahna ichidagi (canvas) yozuvlar. Sahifa matnlari i18n/ru.mjs da, bular alohida: faqat 3D ichida chiziladi.
export const isRu = globalThis.document?.documentElement.lang === 'ru';
const RU = {
  'Telegram kanal': 'Telegram-канал', Savatga: 'В корзину', Qidirish: 'Поиск', 'Yangi buyurtma': 'Новый заказ', "so'm": 'сум', "Sizning do'koningiz": 'Ваш магазин',
  Buyurtmalar: 'Заказы', Xabar: 'Сообщение', '🛒 Buyurtma #128': '🛒 Заказ #128', '🆕 Yangi': '🆕 Новый', '✅ Qabul qilindi': '✅ Принят', '✅ Qabul qilish': '✅ Принять', '❌ Bekor qilish': '❌ Отменить', '📦 Bajarildi': '📦 Выполнен', Jami: 'Итого',
  Yangi: 'Новый', "Bog'landik": 'Связались', Yetkazishda: 'Доставка', Sotildi: 'Продано', 'Bugun sotildi': 'Продано сегодня',
  Sizning: 'Ваша', "so'rovingiz": 'заявка', "Do'kon": 'Магазин', 'Nima kerak': 'Что нужно', "Kanaldan onlayn do'kon": 'Магазин из канала', 'Birinchi mahsulot': 'Первый товар', 'Telefon yoki Telegram': 'Телефон или Telegram', Mahsulot: 'Товар', Narxi: 'Цена',
  Dilnoza: 'Дильноза', Jasur: 'Жасур', Kamola: 'Камола', Sardor: 'Сардор', Nodira: 'Нодира', Bekzod: 'Бекзод', Umida: 'Умида',
  // mahsulotlar
  "Sovg'a to'plami": 'Подарочный набор', "Bayram to'plami": 'Праздничный набор', 'Charm sumka': 'Кожаная сумка', 'Ayollar sumkasi': 'Женская сумка', 'Yengil krossovka': 'Лёгкие кроссовки', 'Yugurish uchun': 'Для бега', 'Paxta futbolka': 'Футболка, хлопок', 'Oq futbolka': 'Белая футболка',
  'Ayollar atiri': 'Женский парфюм', 'Erkaklar atiri': 'Мужской парфюм', 'Muzlatgich 350 l': 'Холодильник 350 л', 'Muzlatgich 240 l': 'Холодильник 240 л', 'Kir yuvish mashinasi': 'Стиральная машина', 'Kir mashinasi 6 kg': 'Стиралка 6 кг', 'Televizor 43 dyuym': 'Телевизор 43"', 'Monitor 27 dyuym': 'Монитор 27"',
  'Yumshoq divan': 'Мягкий диван', "Yig'ma divan": 'Раскладной диван', 'Oshxona stuli': 'Кухонный стул', 'Yumshoq stul': 'Мягкий стул', 'Oshxona stoli': 'Кухонный стол', 'Yozuv stoli': 'Письменный стол', 'Simsiz quloqchin': 'Наушники', "O'yin quloqchini": 'Игровые наушники', 'Aqlli soat': 'Умные часы', "Qo'l soati": 'Наручные часы',
  'Noutbuk Core i5': 'Ноутбук Core i5', 'Noutbuk Core i7': 'Ноутбук Core i7', 'Smartfon 256 GB': 'Смартфон 256 ГБ', Mahsulotingiz: 'Ваш товар',
  // xususiyatlar ("Yangi" kartada "Новый")
  'Quti bilan': 'В коробке', Charm: 'Кожа', Jigarrang: 'Коричневая', '38 dan 44 gacha': '38–44', '39 dan 45 gacha': '39–45', 'S dan XL gacha': 'S–XL', 'M dan XXL gacha': 'M–XXL', Paxta: 'Хлопок', '50 ml': '50 мл', '100 ml': '100 мл', '350 l': '350 л', '240 l': '240 л', '7 kg': '7 кг', '6 kg': '6 кг', '43 dyuym': '43"', '27 dyuym': '27"',
  '3 kishilik': '3 места', '2 kishilik': '2 места', "Yog'och": 'Дерево', Mikrofonli: 'С микрофоном', 'Charm tasma': 'Кожаный ремешок', '16 GB': '16 ГБ', '512 GB SSD': '512 ГБ SSD', '1 TB SSD': '1 ТБ SSD', '128 GB': '128 ГБ', '256 GB': '256 ГБ',
};
/** Ruscha sahifada tarjima, o'zbekchada matnning o'zi */
export const t = (uz) => (isRu ? (RU[uz] ?? uz) : uz);
