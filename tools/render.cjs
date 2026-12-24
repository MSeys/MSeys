// Renders the pictures of the profile README into assets/: its header, wide for a computer and stacked for a phone
// (tools/header/header.html), and a card for each brand (tools/header/brand.html). At twice their size with see-through
// corners, so they fit GitHub's light and dark theme alike.
//   npm install && node tools/render.cjs
// CHROME points to a browser of your own; without it, Playwright's.
const { chromium } = require('playwright-core');
const sharp = require('sharp');
const path = require('path');
const { pathToFileURL } = require('url');

const page = name => pathToFileURL(path.join(__dirname, 'header', name)).href;
const PICTURES = [
  ['header-wide', page('header.html'), '.header'],
  ['header-narrow', page('header.html') + '?narrow', '.header'],
  ...['subcoris', 'exoris', 'altioris'].map(brand => [brand, page('brand.html') + '?' + brand, '.card']),
];

(async () => {
  const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  try {
    // Dark, so the marks take the colours they have on a dark ground.
    const tab = await browser.newPage({ viewport: { width: 1400, height: 800 }, deviceScaleFactor: 2, colorScheme: 'dark' });
    for (const [name, url, element] of PICTURES) {
      await tab.goto(url, { waitUntil: 'networkidle' });
      await tab.evaluate(() => document.fonts.ready);
      const shot = await tab.locator(element).screenshot({ omitBackground: true });
      await sharp(shot).webp({ quality: 86, alphaQuality: 100 }).toFile(path.join(__dirname, '..', 'assets', name + '.webp'));
      console.log('rendered ' + name);
    }
  } finally {
    await browser.close();
  }
})();
