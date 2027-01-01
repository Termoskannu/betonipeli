// Kokoaa pelin yhdeksi tiedostoksi: npm install && npm run build  →  ../index.html (etusivu)
import { build } from 'esbuild';
import fs from 'fs';
const src = fs.readdirSync('src').filter(f => f.endsWith('.js') && f !== 'icons.gen.js').map(f => fs.readFileSync('src/' + f, 'utf8')).join('\n') + fs.readFileSync('src/index.html', 'utf8');
const have = new Set(fs.readdirSync('node_modules/lucide-static/icons').map(f => f.slice(0, -4))), used = new Set([...src.matchAll(/['"`:]([a-z][a-z0-9-]+)['"`]/g)].map(m => m[1]).filter(n => have.has(n)));
const icons = {}; for (const n of [...used].sort()) icons[n] = fs.readFileSync(`node_modules/lucide-static/icons/${n}.svg`, 'utf8').replace(/<!--[\s\S]*?-->/g, '').replace(/[\s\S]*?<svg[\s\S]*?>/, '').replace('</svg>', '').replace(/\s+/g, ' ').trim();
fs.writeFileSync('src/icons.gen.js', '// Luotu automaattisesti (build.mjs). Kuvakkeet: Lucide, ISC-lisenssi.\nexport default ' + JSON.stringify(icons) + ';\n');
const r = await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', target: 'es2020', write: false, legalComments: 'inline' });
const font = f => fs.readFileSync('fontit/' + f + '.woff2').toString('base64');
const css = fs.readFileSync('src/style.css', 'utf8').replace('LILITA', font('lilita')).replace('NUNITO', font('nunito')), js = r.outputFiles[0].text.replace(/<\/script/g, '<\\/script');
fs.writeFileSync('../index.html', fs.readFileSync('src/index.html', 'utf8').replace('/*CSS*/', () => css).replace('/*JS*/', () => js));
console.log('index.html', (fs.statSync('../index.html').size / 1024).toFixed(0) + ' kt', Object.keys(icons).length + ' kuvaketta');
