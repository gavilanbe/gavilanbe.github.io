// Prueba de humo en un navegador de verdad sobre la colección publicada o de la edición anterior con --legacy:
// título, START, coger un cartucho de la lista, buscar, y START abre el juego.
// Uso: npm run smoke   (con -- --shots deja capturas en dist/smoke/)
import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readFile, mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {join, extname, normalize} from 'node:path';
import assert from 'node:assert/strict';

const root = fileURLToPath(new URL('../', import.meta.url));
const MIME = {'.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml'};
const server = createServer(async (req, res) => {
  try { let p = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, ''); if (p.endsWith('/')) p += 'index.html'; res.writeHead(200, {'content-type': MIME[extname(p)] || 'application/octet-stream'}); res.end(await readFile(join(root, p))); }
  catch { res.writeHead(404); res.end(); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const legacy = process.argv.includes('--legacy');
const base = `http://127.0.0.1:${server.address().port}/${legacy ? 'g64/' : ''}`;
const shots = process.argv.includes('--shots') ? join(root, 'dist/smoke') : null;
if (shots) await mkdir(shots, {recursive: true});
const browser = await chromium.launch({args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader']});

for (const [name, viewport, mobile] of [['escritorio', {width: 1440, height: 900}, false], ['movil', {width: 390, height: 844}, true]]) {
  const page = await browser.newPage({viewport, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: mobile ? 2 : 1});
  const errors = [], missing = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('response', r => { if (r.status() >= 400) missing.push(r.url()); });
  if (!legacy) {
    // Solo se prueba el reproductor. Los propios juegos se ejecutan en sus repositorios.
    await page.route('https://gavilanbe.github.io/**', route => route.fulfill({contentType:'text/html', body:'<p>Juego</p>'}));
    await page.goto(base);
    await page.locator('#powerOn').waitFor({state:'hidden'});
    const capture = async id => { if(shots) await page.screenshot({path:join(shots,`${name}-${id}.png`)}); };
    await page.locator(mobile ? '#pLCD' : '#splashAction').waitFor({state:'visible'});
    await capture('1-titulo');
    if (mobile) await page.locator('#pStart').tap();
    else await page.keyboard.press('Enter');
    await page.locator(mobile ? '.pHand:not(.pTitle):not(.pExchange) #pGame' : 'body:not(.starting) #roomHud').waitFor({state:'visible'});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth));
    await capture('2-habitacion');
    await page.locator(mobile ? '#pSelect' : '#controller .catalogBtn').click();
    await page.locator('#query').fill('zzzz no existe');
    assert.ok(await page.locator('#empty').isVisible());
    await page.locator('#query').fill('glup');
    assert.equal(await page.locator('#grid .item').count(),1);
    await capture('3-catalogo');
    await page.locator('#grid [data-cart="glup"]').click();
    await page.waitForURL('**/#glup');
    await page.locator(mobile ? '.pHand:not(.pExchange) #pName' : 'body:not(.swapping) #specTitle').filter({hasText:/glup/i}).waitFor();
    await capture('4-cartucho');
    if(!mobile){
      await page.locator('nav [data-do="shelf"]').click();
      await page.locator('#findPak').fill('glup');
      assert.equal(await page.locator('#sockets [data-pak="glup"]').count(),1);
      await page.locator('nav [data-do="unit"]').click();
    }
    await page.locator(mobile ? '#pKeyA' : '#enjoy').click();
    await page.locator('#player iframe').waitFor({state:'visible'});
    assert.match(await page.locator('#player iframe').getAttribute('src'),/\/glup\//);
    await page.locator('[data-do="closeGame"]').click();
    assert.deepEqual(errors, [], name);
    assert.deepEqual(missing, [], name);
    await page.close();
    console.log(`✔ ${name}`);
    continue;
  }
  await page.addInitScript(() => { window.__went = []; window.__g64Nav = u => window.__went.push(u); });
  await page.goto(base);
  await page.waitForFunction(() => window.G64 && G64.room, null, {timeout: 40000});
  await page.waitForFunction(() => !document.querySelector('#boot').classList.contains('wait'), null, {timeout: 10000});
  assert.equal(await page.evaluate(() => document.body.classList.contains('intro')), true, 'empieza en la pantalla de título');
  if (shots) await page.screenshot({path: join(shots, `${name}-1-titulo.png`)});
  mobile ? await page.tap('#start') : await page.keyboard.press('Enter');
  await page.waitForFunction(() => !document.body.classList.contains('intro'), null, {timeout: 5000});
  await page.waitForTimeout(4500);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, 'sin desbordes a lo ancho');
  const first = await page.evaluate(() => G64.current.name);
  if (shots) await page.screenshot({path: join(shots, `${name}-2-habitacion.png`)});

  // buscar y coger un cartucho de la lista
  await page.locator('#open-list').click();
  await page.locator('#q').fill('zzzz no existe');
  assert.equal(await page.locator('.none').count(), 1, 'aviso de búsqueda vacía');
  await page.locator('#q').fill('glup');
  assert.equal(await page.locator('.row').count(), 1, 'la búsqueda encuentra el juego');
  await page.locator('.row').click();
  await page.waitForTimeout(4200);
  assert.equal(await page.evaluate(() => G64.current.name), 'glup', 'el cartucho elegido está en la consola');
  assert.notEqual(first, 'glup');
  assert.equal(await page.evaluate(() => G64.room.station), 'tv', 'la cámara va a la tele');
  assert.equal(await page.evaluate(() => location.hash.slice(1)), 'glup', 'enlace directo al juego');
  if (mobile === false) { await page.keyboard.press('Escape'); await page.waitForTimeout(300); }
  if (shots) await page.screenshot({path: join(shots, `${name}-3-consola.png`)});

  // las vistas y START
  assert.equal(await page.evaluate(() => G64.POCKET), mobile, 'en el teléfono sale la portátil; en escritorio, la habitación');
  await page.locator(mobile ? '#keys [data-act="b"]' : '.tabs button[data-go="wall"]').click(); await page.waitForTimeout(1600);
  assert.equal(await page.evaluate(() => G64.room.station), 'wall');
  if (!mobile) assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('#card')).visibility), 'hidden', 'la ficha no tapa la colección');
  if (shots) await page.screenshot({path: join(shots, `${name}-4-coleccion.png`)});
  if (mobile) {   // en el estuche: saltar de modelo, coger un cartucho con el dedo y volver a la consola
    await page.locator('#jump .chip').nth(2).click(); await page.waitForTimeout(900);
    assert.ok(await page.evaluate(() => G64.room.debug.scroll > .5), 'los saltos por modelo mueven el estuche');
    await page.evaluate(() => { G64.room.debug.scroll = 0; }); await page.waitForTimeout(400);
    // La primera edición puede tener un único cartucho, en la ranura izquierda.
    await page.touchscreen.tap(viewport.width * .28, viewport.height * .3); await page.waitForTimeout(4200);
    assert.notEqual(await page.evaluate(() => G64.current.name), 'glup', 'tocar un cartucho del estuche lo mete en la consola');
    assert.equal(await page.evaluate(() => G64.room.station), 'tv', 'y la consola vuelve a la mano');
    await page.evaluate(() => G64.select(G64.byName.get('glup'))); await page.waitForTimeout(1800);
  }
  await page.locator(mobile ? '#keys [data-act="a"]' : '.tabs button[data-go="tv"]').click(); await page.waitForTimeout(mobile ? 0 : 1200);
  if (!mobile) await page.locator('#play').click();
  await page.waitForFunction(() => window.__went.length > 0, null, {timeout: 6000});
  assert.match(await page.evaluate(() => window.__went[0]), /\/glup\//, 'START lleva al juego');

  assert.deepEqual(errors, [], `${name}: sin errores en consola`);
  assert.deepEqual(missing, [], `${name}: sin ficheros que falten`);
  await page.close();
  console.log(`✔ ${name}`);
}
await browser.close(); server.close();
