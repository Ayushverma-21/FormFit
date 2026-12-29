import { chromium } from 'playwright-core';
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const server = createServer((r, s) => {
  if (['/scan-detector.js', '/engines/opencv-4.12.js'].includes(r.url)) {
    s.setHeader('Content-Type', 'application/javascript');
    s.end(readFileSync('public' + r.url));
  } else s.end('test');
});
await new Promise((r) => server.listen(4194, '127.0.0.1', r));
const b = await chromium.launch();
try {
  const p = await b.newPage();
  p.on('console', (e) => console.log(e.text().slice(0, 200)));
  await p.goto('http://127.0.0.1:4194/');
  const results = await p.evaluate(async () => {
    const w = new Worker('/scan-detector.js');
    const next = () =>
      new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(Error('timeout')), 15000);
        w.onmessage = (e) => {
          clearTimeout(timer);
          resolve(e.data);
        };
        w.onerror = (e) => reject(Error(e.message));
      });
    const ready = await next();
    if (!ready.ready) throw Error(JSON.stringify(ready));
    const c = document.createElement('canvas');
    c.width = 320;
    c.height = 360;
    const ctx = c.getContext('2d'),
      responses = [];
    for (const mode of [
      'dark',
      'empty',
      'circle',
      'small',
      'clipped',
      'paper',
      'tilted',
      'tilted',
      'tilted',
    ]) {
      ctx.fillStyle = mode === 'dark' ? 'black' : '#414141';
      ctx.fillRect(0, 0, 320, 360);
      ctx.fillStyle = 'white';
      if (mode === 'circle') {
        ctx.beginPath();
        ctx.arc(160, 180, 128, 0, Math.PI * 2);
        ctx.fill();
      }
      if (mode === 'small') ctx.fillRect(100, 80, 105, 145);
      if (mode === 'clipped') ctx.fillRect(0, 50, 255, 240);
      if (mode === 'paper') ctx.fillRect(32, 35, 256, 290);
      if (mode === 'tilted') {
        ctx.beginPath();
        ctx.moveTo(50, 20);
        ctx.lineTo(290, 49);
        ctx.lineTo(266, 317);
        ctx.lineTo(39, 329);
        ctx.fill();
        ctx.fillStyle = '#222';
        for (let i = 0; i < 12; i++) ctx.fillRect(88, 88 + 14 * i, 128, 4);
      }
      w.postMessage(ctx.getImageData(0, 0, 320, 360));
      responses.push(await next());
    }
    w.terminate();
    return responses;
  });
  console.log(results);
  assert.deepEqual(
    results.map((r) => r.hint),
    ['dark', 'align', 'align', 'closer', 'align', 'detected', 'detected', 'detected', 'detected'],
  );
  for (const r of results.slice(-3)) assert.ok(Math.abs(r.points[0][0] - 50 / 320) < 0.02);
} finally {
  await b.close();
  server.close();
}
