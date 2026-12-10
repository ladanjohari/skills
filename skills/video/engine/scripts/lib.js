// Shared helpers: find puppeteer in the user's video folder (never inside the skill), file URLs that work on every OS.
const path = require('path'), fs = require('fs'), { createRequire } = require('module'), { pathToFileURL } = require('url');

// Walks up from dir to the folder that has node_modules/puppeteer (set up by setup.js).
function loadPuppeteer(dir) {
  try { return createRequire(path.join(path.resolve(dir), 'noop.js'))('puppeteer'); } catch {
    console.error(`puppeteer not found from ${dir}.\nRun once, in the folder that holds your video projects:\n  node ${path.join(__dirname, 'setup.js')} <video-folder>`);
    process.exit(1);
  }
}

const sceneUrl = (dir, query = '') => pathToFileURL(path.join(path.resolve(dir), 'scene.html')).href + query;

function requireScene(dir) {
  if (!fs.existsSync(path.join(path.resolve(dir), 'scene.html'))) { console.error(`No scene.html in ${path.resolve(dir)}`); process.exit(1); }
}

// A page that can film prototypes: film-clock.js runs in every child frame before its own scripts.
async function newPage(browser) {
  const page = await browser.newPage();
  await page.evaluateOnNewDocument(fs.readFileSync(path.join(__dirname, 'film-clock.js'), 'utf8'));
  return page;
}

const opt = (args, k) => { const a = args.find(s => s.startsWith(`--${k}=`)); return a && a.slice(k.length + 3); };

module.exports = { loadPuppeteer, sceneUrl, requireScene, opt, newPage };
