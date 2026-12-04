import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';

const root = import.meta.dirname, page = path.join(root, 'index.html'), ru = path.join(root, 'ru/index.html');

/** ru/index.html ni index.html va i18n/ru.mjs dan yasaydi (git'da yo'q). `npm run dev` da o'zgarish darhol ko'rinadi. */
function russian() {
  const write = async () => {
    const { toRussian } = await import("./i18n/translate.mjs");
    mkdirSync(path.dirname(ru), { recursive: true });
    writeFileSync(ru, toRussian(readFileSync(page, 'utf8')));
  };
  return {
    name: 'russian-page',
    config: () => write(),
    configureServer(server) {
      server.watcher.add(page);
      server.watcher.on('change', (f) => f === page && write().catch((e) => server.config.logger.error(e.message)));
    },
  };
}

/** Yig'ilmaydigan fayllar o'z manzilida qoladi: script.js tema uchun sahifadan oldin ishlaydi, og-* havola kartasida (og-image eskidan ulashilgan havolalar uchun) */
const plain = () => ({
  name: 'plain-files',
  apply: 'build',
  // script.js nomi o'zgarmaydi, Cloudflare uni keshlaydi: mazmuni o'zgarsa, ?v= ham o'zi o'zgaradi
  transformIndexHtml: (html) => html.replace(/script\.js\?v=\w+/g, `script.js?v=${createHash('sha256').update(readFileSync(path.join(root, 'script.js'))).digest('hex').slice(0, 8)}`),
  writeBundle({ dir }) {
    mkdirSync(path.join(dir, 'images'), { recursive: true });
    for (const f of ['script.js', 'images/og-uz.png', 'images/og-ru.png', 'images/og-image.png', 'images/favicon-32.png', 'robots.txt', 'sitemap.xml']) copyFileSync(path.join(root, f), path.join(dir, f));
  },
});

export default defineConfig({
  plugins: [russian(), plain()],
  build: { rollupOptions: { input: { uz: page, ru } } },
});
