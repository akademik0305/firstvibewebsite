// Havola kartasi rasmlari (Telegram, Facebook): node tools/og.mjs   (npm run dev ishlab tursin, chromium kerak)
// images/og-uz.png va images/og-ru.png, 1200×630: saytning o'z 3D sahnasi va sarlavha.
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const TEXT = { uz: ['/', 'Sayt, Telegram bot va CRM'], ru: ['/ru/', 'Сайты, Telegram-боты и CRM'] };
const dir = mkdtempSync(path.join(tmpdir(), 'og-')), port = 9300 + Math.floor(Math.random() * 500), wait = (ms) => new Promise((r) => setTimeout(r, ms));
const ch = spawn('chromium', ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${dir}`, '--hide-scrollbars', '--use-angle=gl', '--enable-gpu', '--ignore-gpu-blocklist', 'about:blank'], { stdio: 'ignore' });
try {
  let tab;
  for (let i = 0; i < 40 && !tab; i++) {
    await wait(250);
    tab = await fetch(`http://127.0.0.1:${port}/json`).then((r) => r.json()).then((l) => l.find((x) => x.type === 'page')).catch(() => null);
  }
  const ws = new WebSocket(tab.webSocketDebuggerUrl), calls = new Map();
  await new Promise((r) => (ws.onopen = r));
  let id = 0;
  ws.onmessage = (m) => { const d = JSON.parse(m.data); calls.get(d.id)?.(d.result); };
  const cmd = (method, params = {}) => new Promise((r) => { calls.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  const ev = async (expression) => (await cmd('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result?.value;
  await cmd('Emulation.setDeviceMetricsOverride', { width: 1200, height: 630, deviceScaleFactor: 1, mobile: false });
  await cmd('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'light' }] });
  for (const [lang, [url, sub]] of Object.entries(TEXT)) {
    await cmd('Page.navigate', { url: `http://localhost:8766${url}` });
    for (let i = 0; i < 80 && !(await ev("document.getElementById('story')?.classList.contains('ready')")); i++) await wait(250);
    await ev(`(() => {
      const css = document.createElement('style');
      css.textContent = '.nav-links,.nav-right,.try,.samples{display:none!important}.nav-bar{position:absolute!important;left:0;right:0;background:none!important}.story{margin-top:0!important}.nav{padding-top:44px!important}.container{max-width:none!important;padding-left:64px!important}.logo{font-size:34px!important;gap:16px!important}.logo-mark{width:56px!important;height:56px!important}.step{padding-top:60px!important}.step>*{max-width:700px!important}.step .hero-title{font-size:${lang === 'ru' ? 78 : 88}px!important;line-height:1.04!important;margin-bottom:26px!important}.step .about{display:block!important;font-size:32px!important;max-width:620px!important;line-height:1.3!important}';
      document.head.append(css);
      document.querySelector('[data-step=hero] .about').textContent = ${JSON.stringify(sub)};
    })()`);
    await wait(2500);
    const shot = await cmd('Page.captureScreenshot', { format: 'png' });
    writeFileSync(`images/og-${lang}.png`, Buffer.from(shot.data, 'base64'));
  }
} finally {
  ch.kill();
  await wait(500);
  rmSync(dir, { recursive: true, force: true });
}
