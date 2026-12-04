// index.html (o'zbekcha, asosiy) dan ruscha sahifa yasaydi. Tarjimasi yo'q matn topilsa — xato: sahifa yarim tarjima bo'lib chiqmaydi.
import { RU, SAME } from './ru.mjs';

const ATTR = /\b(placeholder|aria-label|alt|title|content)="([^"]*)"/g;
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&ldquo;/g, '“').replace(/\s+/g, ' ').trim();
const encode = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const words = (s) => /[A-Za-zА-Яа-я]{2}/.test(s);

export function toRussian(html, missing = new Set()) {
  const tr = (s) => {
    const key = decode(s);
    if (!words(key) || SAME.some((re) => re.test(key))) return null;
    if (RU[key] === undefined) missing.add(key);
    return RU[key] ?? null;
  };
  let out = html.replace(/<!--(?!\[)[\s\S]*?-->/g, '');
  // teg, skript va matn bo'laklari
  out = out.replace(/<(script|style)\b[\s\S]*?<\/\1>|<[^>]+>|[^<]+/g, (part) => {
    if (/^<(script|style)\b/.test(part)) return /ld\+json/.test(part) ? part.replace(/"(description|priceRange)":"([^"]*)"/g, (m, k, v) => `"${k}":"${tr(v) ?? v}"`).replace('"url":"https://onecoder.uz/"', '"url":"https://onecoder.uz/ru/"') : part;
    if (part[0] === '<') return /^<meta (name="(viewport|theme-color|twitter)|property="og:(type|url|image"|image:w|image:h|locale))/.test(part) ? part : part.replace(ATTR, (m, name, v) => { const t = tr(v); return t === null ? m : `${name}="${encode(t)}"`; });
    const t = tr(part);
    return t === null ? part : (/^[.,:]/.test(t) ? '' : part.match(/^\s*/)[0]) + t.replace(/&/g, '&amp;').replace(/</g, '&lt;') + part.match(/\s*$/)[0];
  });
  if (missing.size) throw new Error(`Ruscha tarjimasi yo'q (i18n/ru.mjs):\n${[...missing].map((s) => `  ${JSON.stringify(s)}: '',`).join('\n')}`);
  return out
    .replace('<html lang="uz">', '<html lang="ru">')
    .replaceAll('images/og-uz.png', 'images/og-ru.png')
    .replace('content="uz_UZ"', 'content="ru_RU"')
    .replace('property="og:url" content="https://onecoder.uz/"', 'property="og:url" content="https://onecoder.uz/ru/"')
    .replace('rel="canonical" href="https://onecoder.uz/"', 'rel="canonical" href="https://onecoder.uz/ru/"')
    .replace(/<a class="lang"[^>]*>[^<]*<\/a>/, '<a class="lang" href="/" hreflang="uz" lang="uz" aria-label="O\'zbekcha">UZ</a>')
    .replace(/\b(href|src)="(images\/|style\.css|script\.js)/g, '$1="/$2');
}
