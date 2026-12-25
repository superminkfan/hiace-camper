// Основные режимы автономного файла. Подробный осмотр узлов проверяет 014.cjs.
const assert = require('node:assert/strict');
const {pathToFileURL} = require('node:url');
const {chromium} = require('playwright');

async function checkModes(browser, url, width, height, touch) {
  const page = await browser.newPage({
    viewport: {width, height}, hasTouch: touch, reducedMotion: 'reduce'
  });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('request', r => { if (/^https?:/.test(r.url())) errors.push(r.url()); });
  await page.context().setOffline(true);
  page.setDefaultTimeout(15000);
  const press = async id => {
    const button = page.locator('#' + id);
    await (touch ? button.tap() : button.click());
  };
  const check = async fn => {
    await page.waitForFunction(fn).catch(e => {
      throw new Error(`${width}×${height} · ${fn} · ${errors.join(', ') || e.message}`);
    });
  };

  await page.goto(url);
  await check(() => $('loading').hidden && !$('failed').getClientRects().length && mode === 'outside');
  await check(() => {
    const buttons = [...document.querySelectorAll('nav.modes button')];
    return buttons.length === 9 && buttons.every(b => {
      const r = b.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && r.left >= 0 && r.right <= innerWidth &&
        r.top >= 0 && r.bottom <= innerHeight;
    });
  });
  await press('sleep');
  await check(() => mode === 'sleep' && bunk.visible && day.visible && !night.visible);
  await press('bothBeds');
  await check(() => bunk.visible && night.visible && !day.visible);
  await press('photos');
  await check(() => $('gallery').open && $('count').textContent === '32 / 39');
  await press('next');
  await check(() => $('count').textContent === '33 / 39' && $('photo').naturalWidth > 0);
  await page.evaluate(async () => {
    for (const [, , src] of photoset) {
      const img = new Image();
      img.src = src;
      await img.decode();
    }
  });
  await page.locator('#gallery [data-close]').click();

  await press('galley');
  await check(() => mode === 'galley' && leaf.rotation.x > 1.55);
  await press('table');
  await check(() => leaf.rotation.x === 0);
  await press('lounge');
  await check(() => mode === 'lounge' && !roof.visible && day.visible);
  await press('seats');
  await check(() => mode === 'seats' && activeSeat === 0 && !seatHeads[0].visible);
  await press('nextSeat');
  await check(() => activeSeat === 1 && !seatHeads[1].visible);
  await press('camp');
  await check(() => mode === 'camp' && canopy.visible && gear7.visible);
  await press('groundPosts');
  await check(() => sticks.every(s => s.sole.visible));
  await press('outside');
  await press('walk');
  await check(() => mode === 'walk' && !$('walker').hidden && yard.visible);
  await press('leave6');
  await press('draft');
  await check(() => mode === 'draft' && sheet.spec.dims.length > 0 && !$('drafter').hidden);
  await press('leave6');
  await press('climate');
  await check(() => mode === 'climate' && $('card14').getClientRects().length > 0);
  await press('leave9');
  await check(() => mode === 'outside' && !renderer.getContext().isContextLost());
  await page.close();
  assert.deepEqual(errors, []);
  console.log(`${width}×${height} · 9 режимов и галерея, без ошибок и внешних запросов`);
}

(async () => {
  assert(process.argv[2], 'node tests/015.cjs <HTML>');
  const url = pathToFileURL(process.argv[2]).href;
  const options = {args: ['--enable-unsafe-swiftshader', '--disable-background-networking']};
  if (process.platform === 'darwin') options.executablePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
  const browser = await chromium.launch(options);
  try {
    await checkModes(browser, url, 1366, 850, false);
    await checkModes(browser, url, 390, 844, true);
  } finally {
    await browser.close();
  }
})().catch(err => { console.error(err); process.exitCode = 1; });
