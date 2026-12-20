const assert = require('node:assert/strict');
const { test } = require('node:test');
const { createHash } = require('node:crypto');
const { readFileSync, writeFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

test('board appearance on the reference platform', async t => {
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const platform = [process.platform, process.arch, browser.version()].join('-');
  const path = resolve(__dirname, 'appearance.json');
  const record = process.env.RECORD_BOARD === '1';
  const reference = record ? {} : JSON.parse(readFileSync(path, 'utf8'));
  if (!record && platform !== reference.platform) {
    return t.skip('Reference fonts and Chromium build require ' + reference.platform);
  }
  const images = {};
  const states = {
    start: [],
    win: [0, 3, 1, 4, 2],
    draw: [0, 1, 2, 4, 3, 5, 7, 6, 8]
  };
  const page = await browser.newPage({ offline: true, reducedMotion: 'no-preference' });
  for (const width of [320, 390, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    for (const [state, moves] of Object.entries(states)) {
      await page.goto(pathToFileURL(resolve(__dirname, '..', 'index.html')).href);
      await page.evaluate(async indices => {
        for (const animation of document.getAnimations()) {
          animation.pause();
          animation.currentTime = 1000;
        }
        const cells = document.querySelectorAll('#board button');
        for (const index of indices) cells[index].click();
        await document.fonts.ready;
        await Promise.all([...document.images].map(image => image.decode()));
      }, moves);
      const name = width + '-' + state;
      const bytes = await page.screenshot({ fullPage: true });
      if (process.env.BOARD_DIR) writeFileSync(resolve(process.env.BOARD_DIR, name + '.png'), bytes);
      images[name] = createHash('sha256').update(bytes).digest('hex');
    }
  }
  if (record) writeFileSync(path, JSON.stringify({ platform, images }, null, 2) + '\n');
  else assert.deepEqual(images, reference.images);
});
