# OneCoder sayti (onecoder.uz)

## Loyiha nima
OneCoder — dasturchi Azizbek yuritadigan brend. Maqsad: bizneslar xizmatlar bilan tanishib, so'rov qoldirishi.
Aloqa: telefon +998331801008, Telegram @onecoder_admin, bot @my_work_agent_99_bot (`?start=sayt`).
Asosiy mahsulot: Telegram kanaldan onlayn do'kon. Boshqa xizmatlar: saytlar, Telegram botlar, CRM va ERP.
Umumiy tizim rejasi: `../sotuv-crm/PLAN.md`.

## Uslub
- Asosiy til o'zbekcha (lotin yozuvi): `index.html`. Ruscha sahifa (`/ru/`) undan `i18n/ru.mjs` lug'ati bilan yasaladi (`ru/` papkasi git'da yo'q). Matn o'zgarsa, lug'atni ham yangila: tarjima qolib ketsa `npm run build` xato beradi. 3D ichidagi yozuvlar `src/story/lang.js`, skriptdagilari `script.js`dagi `T(uz, ru)`.
- Matn uslubi: Ohang: professional, samimiy, qisqa.
- Dizayn CRM paneli (`../sotuv-crm/frontend`) bilan bir xil: och kulrang fon, yumaloq oq kartalar, qora tugma. Biri o'zgarsa, ikkinchisini ham moslashtir.
- Ranglar `style.css` boshidagi `:root` va `.blue/.pink/.amber/.green` da. Gradient faqat karta, belgi va faol menyuda, tugmalar qora.
- Shrift: Onest (300–600). Sarlavhaning ikkinchi qismi yupqa va kulrang (`.hl`).
- Oldingi lime dizayn (Unbounded, qora va lime) saqlangan: `dizayn-lime` branch, `lime-2026-12-04` tegi.
- Light va dark tema doim ikkalasi ham ishlashi kerak.
- Oddiylik: ortiqcha bezak qo'shma.
- Animatsiya faqat yengil: 0.5 soniyadan qisqa, 16px dan ko'p siljimaydi,
  aylanish/kattalashish/tebranish yo'q. "Animatsiyani kamaytirish"
  (`prefers-reduced-motion`) yoqilganda hammasi o'chadi.

## Texnik chegaralar
- Sayt faqat 3 fayl: `index.html`, `style.css`, `script.js`. Rasmlar `images/` papkasida.
  Bundan tashqari repoda faqat deploy uchun `.github/workflows/deploy.yml` bor.
  So'rov shakli alohida CRM'ga yuboradi, bu repoda backend yo'q.
- Framework, build vositasi, npm yo'q. Faqat sof HTML, CSS va JS.
- Tashqi resurs faqat Google Fonts va CRM'ga so'rov (`https://crm.onecoder.uz/api/public/leads`).
- `style.css`, `script.js` yoki belgilar o'zgarsa, `index.html`dagi `?v=` raqamini oshir: Cloudflare va brauzer eskisini bir necha soat saqlaydi.
- Telefon ekraniga mos bo'lsin: 320px va 375px kenglikda gorizontal skroll bo'lmasin.
  Telefonda bosiladigan joylar kamida 44px.
- Parol, token yoki API kalitlarni hech qachon faylga yozma.

## Sahifa tuzilishi
- Bo'limlar tartibi: `#hero` → `#dokon` → `#xizmatlar` → `#ishlarim` → `#narxlar` → `#tartib` →
  `#haqimizda` → (`#fikrlar` — yashirin) → `#savollar` → `#aloqa`.
- Narx, muddat, kafolat va savol-javoblar manbasi — botning bilim bazasi (`../myAgent/bilim/`). Ikkalasi bir xil bo'lsin, yangi va'da o'ylab topma.
- Hikoya 5 sahna: post va do'kon (`scene.js`), buyurtma boti, CRM, mijozning so'rovi (`finale.js`). Matnlari `index.html`dagi `data-step`, vaqti `main.js`dagi `FROM`. Xaridor ismlari va raqami to'qima namuna.
- Hikoyadagi (`src/story`) mahsulotlar — kodda yasalgan namuna, turlari `kinds.js` da. Tanilmagan mahsulot oddiy quti bo'lib chiqadi. Haqiqiy do'konning nomi, rasmi yoki demosini egasining roziligisiz qo'yma.
- `#aloqa`dagi shakl: xatolar maydon tagida, CRM javob bermasa matn saqlanib, Telegram va telefon ko'rsatiladi. `data-service` bor havola kerakli xizmatni tanlab qo'yadi.
  Manba (utm yoki oldingi sayt) lidga yoziladi. Lokalda shakl `localhost:4200` dagi CRM'ga yuboradi.
- Menyu yopishqoq (`.nav-bar`), telefonda ☰ orqali ochiladi. Yangi bo'lim
  qo'shilsa, `#nav-links` ga havola qo'sh va bo'limga `section container` klasslarini ber,
  shunda menyu sarlavhani to'sib qo'ymaydi.
- Scroll'da paydo bo'lish klasslarini (`.reveal`) `script.js` o'zi qo'yadi —
  HTML'ga qo'shish shart emas.
- Savol-javob — brauzerning `<details>` elementi, JS kerak emas.

## Ochiq ishlar
- **Mijozlar fikri** `index.html` da izohga olingan. Faqat haqiqiy sharhlar
  (mijoz roziligi bilan) bo'lganda qaytariladi. To'qima sharh yozma.
- **Ishlar** — 4 ta haqiqiy loyiha (Azizbek o'zi qilgan), havolalari bilan. Mijoz nomlari
  sarlavhada yozilmaydi, faqat turi.
## Rasmlar (`images/`)
- `favicon.svg`, `favicon-32.png`, `apple-touch-icon.png` — gradientli uch chiziq, CRM bilan bir xil belgi.
- `project-*.webp` — Ishlarim kartalaridagi sayt skrinshotlari, 800×450 (16:9), WebP.
- `og-image.png` — havola kartasi rasmi, 1200×630 PNG (Telegram SVG'ni ko'rsatmaydi).
- Logo, sarlavha yoki aloqa ma'lumoti o'zgarsa, favicon PNG'lari va `og-image.png`
  ni qayta yasa. Rasm yasash uchun vaqtinchalik fayllar loyiha papkasiga yozilmaydi.

## Joylash (deploy)
- Repo: github.com/akademik0305/firstvibewebsite (ochiq).
- Sayt: **https://onecoder.uz** — o'z VPS (DigitalOcean, Ubuntu 24.04, Nginx), Cloudflare proxy orqali.
  Server IP'sini repoga yozma — u Cloudflare ortida yashirin turishi kerak.
- HTTPS: Cloudflare Origin Certificate, rejim Full (strict), Always Use HTTPS yoqilgan.
  Firewall 80/443 ni faqat Cloudflare IP'lariga ochadi (ro'yxat serverda oyiga bir marta avtomatik yangilanadi).
- Nginx faqat oq ro'yxatdagi fayllarni beradi (`index.html`, `style.css`, `script.js`, `images/`).
  Yangi fayl yoki papka qo'shilsa, serverdagi Nginx sozlamasiga ham qo'shish kerak.
- `main` ga push → GitHub Actions (`.github/workflows/deploy.yml`): `check` → `deploy`.
  Deploy SSH orqali serverdagi `/usr/local/bin/onecoder-deploy` ni ishga tushiradi
  (GitHub kaliti faqat shu buyruqqa cheklangan). Build/migratsiya kabi yangi qadamlar shu skriptga qo'shiladi.
  Secrets: `DEPLOY_SSH_KEY`, `DEPLOY_HOST`, `DEPLOY_KNOWN_HOSTS`.
- GitHub Pages (https://akademik0305.github.io/firstvibewebsite/) hozircha ham ishlaydi —
  o'chiriladi yoki onecoder.uz ga yo'naltiriladi.
- Push faqat foydalanuvchi aytganda.
- Sayt manzili `<head>` dagi `og:url`, `og:image` va `canonical` da to'liq yozilgan —
  domen o'zgarsa, ularni ham almashtir.
- Telegram havola kartasini eslab qoladi; yangilash uchun havolani @WebpageBot ga yuborish kerak.

## Ish qoidalari
- Kodga tegishdan oldin qisqa reja ko'rsat va tasdiqlashni kut.
- Kichik qadamlar bilan ishla: bitta o'zgarish, keyin tekshiruv.
- Har o'zgarishdan keyin brauzerda tekshir: light/dark tema, kompyuter va telefon ekrani.
- Kompyuterda ko'rish: `.claude/launch.json` dagi `site` serveri (8765-port).
  Brauzer eski CSS/JS ni keshdan olishi mumkin — keshsiz yangilab tekshir.
- Loyihalar, ko'nikmalar va fikrlardagi namunaviy ma'lumotlarni haqiqiy deb ko'rsatma.
- Commit xabarlari o'zbek tilida.
- Javoblar o'zbek tilida, qisqa va aniq bo'lsin.

## Demo do'kon
- "OneCoder Market": to'qima 24 mahsulot, rasmlari hikoyadagi 3D buyumlardan chizilgan (`tools/demo`). Saytdagi `data-demo` havolalar `https://demo.onecoder.uz` ga, lokalda 3100-portga boradi.
- Yangilash: `npm run dev` yoqiq turganda `node tools/demo/render.mjs && node tools/demo/build.mjs`. Natija `../previews/onecoder-market/site`, uni `../dokon-shablon` ko'rgazma rejimi ochadi.
- Buyurtma hech qayerga yuborilmaydi (`shop.showcase`), mijozga Telegram xabari namunasi ko'rsatiladi.
