// Renders the header of the profile README from tools/header/header.html into assets/, wide for a computer and stacked
// for a phone, at twice its size with see-through corners, so it fits GitHub's light and dark theme alike.
//   npm install && node tools/render.cjs
// CHROME points to a browser of your own; without it, Playwright's.
const { chromium } = require('playwright-core');
const sharp = require('sharp');
const path = require('path');
const { pathToFileURL } = require('url');

const page = pathToFileURL(path.join(__dirname, 'header', 'header.html')).href;

(async () => {
  const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  try {
    const tab = await browser.newPage({ viewport: { width: 1400, height: 800 }, deviceScaleFactor: 2 });
    for (const [name, query] of [['header-wide', ''], ['header-narrow', '?narrow']]) {
      await tab.goto(page + query, { waitUntil: 'networkidle' });
      await tab.evaluate(() => document.fonts.ready);
      const shot = await tab.locator('.header').screenshot({ omitBackground: true });
      await sharp(shot).webp({ quality: 86, alphaQuality: 100 }).toFile(path.join(__dirname, '..', 'assets', name + '.webp'));
      console.log('rendered ' + name);
    }
  } finally {
    await browser.close();
  }
})();
