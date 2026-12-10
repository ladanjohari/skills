#!/usr/bin/env node
// One-time setup of a video folder: node setup.js <video-folder>
// Installs a pinned puppeteer there (not inside the skill), gitignores heavy output, checks Node and ffmpeg.
const { execSync } = require('child_process');
const fs = require('fs'), path = require('path');

const PUPPETEER = '25.18.1';
const dir = path.resolve(process.argv[2] || 'video');
const ok = (m) => console.log('ok    ' + m), fail = (m) => { console.log('FIX   ' + m); bad = true; };
let bad = false;

const major = +process.versions.node.split('.')[0];
major >= 18 ? ok(`node ${process.versions.node}`) : fail(`node ${process.versions.node}: need 18 or newer`);
try { execSync('ffmpeg -version', { stdio: 'ignore' }); ok('ffmpeg'); }
catch { fail('ffmpeg missing. macOS: brew install ffmpeg | Windows: winget install ffmpeg | Linux: apt install ffmpeg'); }

fs.mkdirSync(dir, { recursive: true });
const pkg = path.join(dir, 'package.json');
if (!fs.existsSync(pkg)) fs.writeFileSync(pkg, JSON.stringify({ name: 'videos', private: true, dependencies: { puppeteer: PUPPETEER } }, null, 2) + '\n');
const gi = path.join(dir, '.gitignore'), want = ['node_modules/', 'render/', 'study/', '*/render/', '*/study/'];   // the film folder itself (proto/<project>/video) or films inside it
const have = fs.existsSync(gi) ? fs.readFileSync(gi, 'utf8') : '';
const add = want.filter(l => !have.split('\n').includes(l));
if (add.length) fs.appendFileSync(gi, (have && !have.endsWith('\n') ? '\n' : '') + add.join('\n') + '\n');
ok(`${path.relative(process.cwd(), gi) || gi} ignores node_modules and renders`);

console.log(`...   installing puppeteer ${PUPPETEER} in ${dir} (downloads Chrome once, about 150 MB)`);
try { execSync(`npm install --no-audit --no-fund puppeteer@${PUPPETEER}`, { cwd: dir, stdio: 'inherit' }); ok('puppeteer'); }
catch { fail('npm install failed (see above)'); }

process.exit(bad ? 1 : 0);
