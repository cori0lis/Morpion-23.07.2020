const assert = require('node:assert/strict');
const { resolve } = require('node:path');
const { test } = require('node:test');
const { pathToFileURL } = require('node:url');
const { chromium, webkit } = require('playwright');

test('offline play, keyboard navigation and star controls', async t => {
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const page = await browser.newPage({ offline: true, reducedMotion: 'no-preference' });
  page.setDefaultTimeout(4000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('requestfailed', request => errors.push(request.url()));
  page.on('request', request => {
    if (!/^(file|data|blob):/.test(request.url())) errors.push(request.url());
  });
  await page.goto(pathToFileURL(resolve(__dirname, '..', 'index.html')).href);

  const cells = page.locator('#board button');
  const press = key => page.keyboard.press(key);
  const status = () => page.locator('#status').textContent();
  const play = moves => cells.evaluateAll((buttons, indices) => {
    for (const i of indices) buttons[i].click();
  }, moves);
  async function score(moves, rounds) {
    assert.equal(await page.locator('#moves').textContent(), String(moves));
    assert.equal(await page.locator('#rounds').textContent(), String(rounds));
  }
  async function navigate(key, index) {
    await press(key);
    assert.ok(await cells.nth(index).evaluate(c => c === document.activeElement),
      key + ' should focus cell ' + index);
  }

  assert.equal(await cells.count(), 9);
  await score(0, 0);
  await navigate('Tab', 0);
  await navigate('Tab', 1);
  await navigate('Shift+Tab', 0);
  await navigate('Control+End', 8);
  await navigate('Home', 6);
  await navigate('End', 8);
  await navigate('Control+Home', 0);
  await navigate('ArrowLeft', 0);
  await navigate('ArrowUp', 0);
  await press('Enter');
  assert.match(await status(), /X, Ligne 1, colonne 1.*À O/);
  await press('Space'); // Occupied. O still plays next.
  await score(1, 0);
  assert.equal(await page.locator('#player').getAttribute('alt'), 'O');
  await navigate('ArrowDown', 3);
  await navigate('ArrowLeft', 3);
  await press('Space');
  await navigate('ArrowUp', 0);
  await navigate('ArrowRight', 1);
  await press('Enter');
  await navigate('ArrowDown', 4);
  await press('Space');
  await navigate('ArrowDown', 7);
  await navigate('ArrowDown', 7);
  await navigate('ArrowRight', 8);
  await navigate('ArrowUp', 5);
  await navigate('ArrowRight', 5);
  await navigate('ArrowUp', 2);
  await press('Enter');
  assert.match(await status(), /Victoire de X/);
  assert.match(await status(), /5 coups, ligne 1/);
  await navigate('ArrowDown', 5);
  await press('Space');
  await play([8]);
  await score(5, 1);
  await press('Tab');
  assert.ok(await page.locator('#restart').evaluate(c => c === document.activeElement));
  await navigate('Shift+Tab', 0);
  assert.match(await status(), /Victoire de X/);
  await press('Tab');
  await press('Enter');
  await score(0, 1);
  await play([0, 1, 2, 4, 3, 5, 7, 6, 8]);
  assert.match(await status(), /Match nul/i);
  await score(9, 2);
  await page.locator('#reset').press('Space');
  await score(0, 0);

  await play([4, 8]);
  await page.locator('#restart').press('Enter');
  await score(0, 0);
  assert.equal(await page.locator('#board img').count(), 0);
  assert.equal(await page.getByRole('button', { name: /vide$/ }).count(), 9);
  await navigate('Tab', 1);

  const lines = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]
  ];
  async function checkWinningCells(line, player) {
    const descriptions = await cells.evaluateAll(buttons => buttons.map(cell => cell.getAttribute('aria-description')));
    assert.deepEqual(descriptions, Array.from({ length: 9 }, (_, i) =>
      line.includes(i) ? 'Alignement gagnant de ' + player + '.' : null));
  }
  for (const line of lines) {
    const [a, b, c] = line;
    // The first two and last free squares never form a competing line.
    const free = [0, 1, 2, 3, 4, 5, 6, 7, 8].filter(i => !line.includes(i));
    await play([a, free[0], b, free[1], c]);
    assert.match(await status(), /Victoire de X/, 'X on ' + line);
    await score(5, 1);
    await checkWinningCells(line, 'X');
    await page.locator('#reset').press('Enter');
    await checkWinningCells([]);
    await play([free[0], a, free[1], b, free[5], c]);
    assert.match(await status(), /Victoire de O/, 'O on ' + line);
    await score(6, 1);
    await checkWinningCells(line, 'O');
    await page.locator('#reset').press('Enter');
  }

  const stars = page.locator('button#stars');
  const moving = () => page.waitForFunction(() => {
    const layers = document.getAnimations();
    return layers.length === 2 && layers.every(a => a.playState === 'running' && a.currentTime > 0);
  });
  const still = () => page.evaluate(() =>
    document.getAnimations().every(a => a.playState === 'paused'));
  assert.equal(await stars.getAttribute('aria-pressed'), 'true');
  await moving();
  await stars.press('Space');
  assert.equal(await stars.getAttribute('aria-pressed'), 'false');
  assert.ok(await still());
  await page.locator('#restart').press('Enter');
  assert.ok(await still());
  for (const reducedMotion of ['reduce', 'no-preference']) {
    await page.emulateMedia({ reducedMotion });
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    assert.equal(await stars.getAttribute('aria-pressed'), 'false');
    assert.ok(await still());
  }
  await stars.press('Enter');
  assert.equal(await stars.getAttribute('aria-pressed'), 'true');
  await moving();
  await page.waitForFunction(() => {
    const position = pseudo => new DOMMatrix(getComputedStyle(document.body, pseudo).transform).m42;
    const far = position('::before'), near = position('::after');
    return far < -0.5 && near < 2 * far;
  });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.waitForSelector('#stars[aria-pressed="false"]');
  assert.ok(await still());
  await page.reload();
  assert.equal(await stars.getAttribute('aria-pressed'), 'false');
  assert.ok(await still());
  assert.deepEqual(errors, []);
});

for (const engine of [chromium, webkit]) {
  test(engine.name() + ' keeps the turn through rotation and simulated tab changes', async t => {
    const browser = await engine.launch();
    t.after(() => browser.close());
    const page = await browser.newPage({ offline: true, reducedMotion: 'no-preference', viewport: { width: 390, height: 844 } });
    await page.goto(pathToFileURL(resolve(__dirname, '..', 'index.html')).href);
    const cells = page.locator('#board button');
    await cells.nth(0).focus();
    await page.keyboard.down('Enter');
    await page.keyboard.down('Enter');
    await page.keyboard.up('Enter');
    assert.equal(await page.locator('#moves').textContent(), '1');
    const before = await cells.evaluateAll(items => items.map(b => b.getAttribute('aria-label')));
    await page.setViewportSize({ width: 844, height: 390 });
    for (const paused of [false, true]) {
      if (paused) await page.locator('#stars').press('Enter');
      for (const hidden of [true, false]) {
        await page.evaluate(hidden => {
          Object.defineProperty(document, 'hidden', { value: hidden, configurable: true });
          document.dispatchEvent(new Event('visibilitychange'));
        }, hidden);
        assert.equal(await page.evaluate(() => document.body.classList.contains('stars-moving')), !hidden && !paused);
        assert.deepEqual(await cells.evaluateAll(items => items.map(b => b.getAttribute('aria-label'))), before);
        assert.equal(await page.locator('#player').getAttribute('alt'), 'O');
        assert.equal(await page.locator('#moves').textContent(), '1');
      }
    }
    for (const i of [3, 1, 4, 2]) await cells.nth(i).press('Enter');
    assert.match(await page.locator('#status').textContent(), /Victoire de X/);
    await page.locator('#reset').press('Enter');
    assert.equal(await page.locator('#rounds').textContent(), '0');
    assert.equal(await page.locator('#moves').textContent(), '0');
    assert.ok(await cells.first().evaluate(cell => cell === document.activeElement));
  });
}
