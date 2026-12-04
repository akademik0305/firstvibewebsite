// Demo mahsulot rasmlarini chizadi: node tools/demo/render.mjs <papka>   (npm run dev ishlab turgan bo'lsin, chromium kerak)
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { PRODUCTS } from './catalog.mjs';

const out = path.resolve(process.argv[2] ?? 'tools/demo/out'), only = process.argv[3]?.split(',').map(Number);
mkdirSync(out, { recursive: true });
const dir = mkdtempSync(path.join(tmpdir(), 'demo-')), port = 9300 + Math.floor(Math.random() * 500);
const ch = spawn('chromium', ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${dir}`, '--use-angle=gl', '--enable-gpu', '--ignore-gpu-blocklist', 'about:blank'], { stdio: 'ignore' });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
try {
  let tab;
  for (let i = 0; i < 40 && !tab; i++) {
    await wait(250);
    tab = await fetch(`http://127.0.0.1:${port}/json`).then((r) => r.json()).then((l) => l.find((x) => x.type === 'page')).catch(() => null);
  }
  const ws = new WebSocket(tab.webSocketDebuggerUrl), calls = new Map();
  await new Promise((r) => (ws.onopen = r));
  let id = 0;
  ws.onmessage = (m) => { const d = JSON.parse(m.data); calls.get(d.id)?.(d.result); if (d.method === 'Runtime.exceptionThrown') console.error(d.params.exceptionDetails.exception?.description); };
  const cmd = (method, params = {}) => new Promise((r) => { calls.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  const ev = async (expression) => (await cmd('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result?.value;
  await cmd('Runtime.enable');
  await cmd('Page.navigate', { url: 'http://localhost:8766/tools/demo/render.html' });
  for (let i = 0; i < 60 && !(await ev('window.ready')); i++) await wait(250);
  for (const p of PRODUCTS) {
    if (only && !only.includes(p.id)) continue;
    for (const v of [0, 1, 2]) writeFileSync(path.join(out, `${p.slug}-${v + 1}.png`), Buffer.from(await ev(`shot(${p.id},${v})`), 'base64'));
  }
  console.log(`${(only ?? PRODUCTS).length} mahsulot → ${out}`);
} finally {
  ch.kill();
  await wait(500);
  rmSync(dir, { recursive: true, force: true });
}
