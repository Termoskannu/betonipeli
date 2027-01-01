// Piirtää valmiit kohteet pikselikuviksi karttaa ja valikoita varten: npm run build && npm run kuvat && npm run build
// Tarvitsee Playwrightin (npm i -g playwright). Kuvat syntyvät samalla piirtimellä kuin työmaa.
import fs from 'fs';
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 390, height: 844 } }); await p.goto('file://' + process.cwd() + '/../index.html'); await p.waitForTimeout(800);
const ids = [...fs.readFileSync('src/data.js', 'utf8').matchAll(/\{ id: '(\w+)', n: '[^']+', c: \d/g)].map(m => m[1]), out = {};
for (const id of ids) out[id] = await p.evaluate(id => { const c = __b2.PX.shot(id, 480, 440, 72), o = document.createElement('canvas'); o.width = 320; o.height = 293; const g = o.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, 320, 293); return o.toDataURL('image/webp', .72); }, id);
await b.close(); if (process.argv[2]) for (const id of ids) fs.writeFileSync(`${process.argv[2]}/${id}.webp`, Buffer.from(out[id].split(',')[1], 'base64'));
fs.writeFileSync('src/kuvat.gen.js', '// Luotu automaattisesti (tools/kuvat.mjs)\nexport default ' + JSON.stringify(out) + ';\n'); console.log(ids.length + ' kuvaa', (fs.statSync('src/kuvat.gen.js').size / 1024).toFixed(0) + ' kt');
