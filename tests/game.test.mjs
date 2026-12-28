/* A TV and phones in a real browser, with the real server. It needs Chrome. The variable CHROME can give its place. */
import { describe, test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { serve, browser, sleep } from './serve.mjs';

const PORT = 8801, SITE = `http://127.0.0.1:${PORT}`;
let server, chrome;
before(async () => { [server, chrome] = await Promise.all([serve(PORT), browser(PORT + 500)]); });
after(() => { chrome?.stop(); server?.stop(); });

const SCENE = "document.querySelector('.stage').dataset.scene";
const STATE = "JSON.parse(localStorage.getItem('hvor-snakker-de-saadan-test'))";

async function openTv(still = true) {
  const tv = await chrome.page(`${SITE}/index.html?test`, { width: 1600, height: 900, still });
  await tv.until(`${SCENE} === 'start'`);
  await forward(tv);
  tv.code = await tv.until("!document.querySelector('.empty')?.textContent.includes('Ingen') && document.querySelector('.poster .code').textContent");
  return tv;
}

async function joinPhone(code, name, options) {
  const phone = await chrome.page(`${SITE}/deltag?${code}`, { width: 390, height: 844, ...options, phone: true });
  await phone.until("document.querySelector('#name')");
  await phone.run(`(() => { const i = document.querySelector('#name'); i.value = ${JSON.stringify(name)}; i.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  await phone.click('.button');
  await phone.until("document.body.innerText.includes('Du er med')");
  return phone;
}

/* The TV ignores a click just after a new screen. */
async function forward(tv) {
  await sleep(500);
  await tv.click('.go');
}

/* Where a place is on the screen of the phone. */
const spot = (phone, lon, lat) => phone.run(`(() => { const [x, y] = DKMap.project([${lon}, ${lat}]), m = document.querySelector('.guess .map'), [a, b, w, h] = m.getAttribute('viewBox').split(' ').map(Number); return [(x - a) / w * innerWidth, (y - b) / h * innerHeight]; })()`);
const pinOf = (tv, i) => tv.run(`(() => { const s = ${STATE}; return s.pins[s.order[s.pos]]?.[${i}]; })()`);
const near = (a, b, d) => assert.ok(a && Math.abs(a[0] - b[0]) < d && Math.abs(a[1] - b[1]) < d, `${a} is not near ${b}`);

describe('the game', { concurrency: true }, () => {

test('a full game: join, tap, zoom, drag, lock, answer, end and a new game', { timeout: 45000 }, async () => {
  const tv = await openTv();
  const [mor, ida] = await Promise.all([joinPhone(tv.code, 'Mor'), joinPhone(tv.code, 'Ida')]);
  await tv.until("document.querySelectorAll('.person').length === 2");
  const order = await tv.run(`${STATE}.players.map((p) => p.name)`), i = order.indexOf('Ida');
  await forward(tv);
  await ida.until("!document.querySelector('.guess').hidden");
  await mor.until("!document.querySelector('.guess').hidden");
  await sleep(150);
  assert.equal(await ida.run("document.querySelector('.guess').innerText.includes('?')"), false, 'no question on the phone');
  assert.equal(await ida.run("document.querySelector('.lock').hidden"), true);

  await ida.tap(...await spot(ida, 10, 56));
  await ida.until("!document.querySelector('.lock').hidden");
  await tv.until(`Object.keys(${STATE}.pins[${STATE}.order[0]] || {}).length === 1`);
  near(await pinOf(tv, i), [10, 56], 0.02);

  // Two fingers zoom, and do not put a pin.
  await ida.swipe([[150, 400], [240, 400]], [[60, 400], [330, 400]]);
  await sleep(100);
  const zoom = await ida.run("innerWidth / Number(document.querySelector('.guess .map').getAttribute('viewBox').split(' ')[2])");
  assert.ok(zoom > 3, `the zoom works: ${zoom}`);
  near(await pinOf(tv, i), [10, 56], 0.02);

  // One finger moves the map, and does not put a pin.
  const old = await spot(ida, 10, 56);
  await ida.swipe([[60, 650]], [[110, 600]]);
  await sleep(100);
  const now = await spot(ida, 10, 56);
  assert.ok(Math.abs(now[0] - old[0] - 50) < 3 && Math.abs(now[1] - old[1] + 50) < 3, `the map moves with the finger: ${old} ${now}`);
  near(await pinOf(tv, i), [10, 56], 0.02);

  // A pin that you drag stays above the finger.
  await ida.swipe([[now[0] + 4, now[1] - 25]], [[now[0] + 64, now[1] + 95]]);
  await sleep(200);
  const moved = await spot(ida, ...await pinOf(tv, i));
  assert.ok(Math.abs(moved[0] - now[0] - 64) < 4 && Math.abs(moved[1] - now[1] - 61) < 4, `the pin follows the finger: ${now} ${moved}`);

  await ida.click('.lock');
  await tv.until("document.querySelectorAll('.ready .score:not(.waiting)').length === 1");
  const locked = await pinOf(tv, i);
  await ida.tap(100, 300);
  await sleep(200);
  assert.deepEqual(await pinOf(tv, i), locked, 'a locked pin does not move');
  assert.equal(await tv.run("document.querySelector('.overlay').innerHTML"), '', 'the TV does not show the pins');

  await mor.tap(...await spot(mor, 12, 55.5));
  await mor.click('.lock');
  await tv.until(`${SCENE} === 'answer'`);
  await ida.until("/point/.test(document.querySelector('.points').textContent)");
  assert.equal(await ida.run("document.querySelectorAll('.small-map .pin').length"), 2, 'all pins are on the phone');
  const width = "Number(document.querySelector('.small-map .map').getAttribute('viewBox').split(' ')[2])";
  const [whole, top] = [await ida.run(width), await ida.run("document.querySelector('.small-map').getBoundingClientRect().top")];
  await ida.swipe([[150, top + 200], [240, top + 200]], [[60, top + 200], [330, top + 200]]);
  await sleep(120);
  const part = await ida.run(width);
  assert.ok(part < whole / 2.5, `the answer map zooms: ${whole} ${part}`);
  const left = "Number(document.querySelector('.small-map .map').getAttribute('viewBox').split(' ')[0])", x = await ida.run(left);
  await ida.swipe([[200, top + 200]], [[150, top + 200]]);
  await sleep(120);
  assert.ok(await ida.run(left) > x + 5, 'one finger moves the answer map');
  assert.equal(await ida.run("document.querySelectorAll('.small-map .pin').length"), 2);
  assert.ok(await ida.run("getComputedStyle(document.querySelector('.small-map .towns')).display !== 'none'"), 'the town names show when it is zoomed');
  await ida.tap(200, top + 200);
  await ida.tap(200, top + 200);
  await sleep(120);
  assert.equal(await ida.run(width), whole, 'two taps zoom out again');
  const gained = await tv.run("Object.fromEntries([...document.querySelectorAll('.view:not(.leaving) .standing li')].map((s) => [s.querySelector('.name').textContent, s.querySelectorAll('.draw').length]))");
  const sums = await tv.run("[...document.querySelectorAll('.view:not(.leaving) .standing .sum')].map((s) => Number(s.textContent))");
  assert.deepEqual(sums, sums.toSorted((a, b) => b - a), 'the player with the most points is first');
  assert.equal(await ida.run("Number(document.querySelector('.points').textContent.match(/\\d+/)[0])"), gained.Ida);
  assert.equal(await mor.run("Number(document.querySelector('.points').textContent.match(/\\d+/)[0])"), gained.Mor);
  assert.equal(Math.max(...Object.values(gained)) > 0, true);
  assert.equal(await tv.run("[...document.querySelectorAll('.view:not(.leaving) .standing .away')].every((e) => /^([\\d.]+ km|I området)$/.test(e.textContent))"), true, 'the board shows the distance of each player');
  assert.equal(await tv.run("document.querySelectorAll('.map.pale .reach').length"), 1, 'a line shows how far away a pin gives a point');
  assert.deepEqual(await ida.run("[document.querySelectorAll('.small-map .reach').length, document.querySelectorAll('.small-map .pin.own').length]"), [1, 1]);

  for (const last of [false, true]) {
    await forward(tv);
    await ida.until("!document.querySelector('.guess').hidden");
    assert.equal(await ida.run("document.querySelector('.lock').hidden"), true, 'a new clip has no pin');
    await ida.tap(...await spot(ida, 10.4, 55.4));
    await tv.until(`Object.keys(${STATE}.pins[${STATE}.order[${last ? 2 : 1}]] || {}).length === 1`);
    await sleep(300);
    await forward(tv);
    await mor.until("document.body.innerText.includes('Du satte ingen nål')");
  }
  await forward(tv);
  await ida.until("document.querySelectorAll('.ranks li').length === 2");
  await tv.until(`${SCENE} === 'end'`);
  await ida.click('[data-action=again]');
  await tv.until(`${SCENE} === 'lobby' && document.querySelectorAll('.person').length === 2`);
  await mor.until("document.body.innerText.includes('Spillet starter snart')");
  assert.deepEqual(chrome.errors, []);
});

test('the TV and the phone show the answer at the same time', { timeout: 45000 }, async () => {
  const tv = await openTv(false);
  const [mor, ida] = [await joinPhone(tv.code, 'Mor', { still: false }), await joinPhone(tv.code, 'Ida')];
  await tv.until("document.querySelectorAll('.person').length === 2");
  await forward(tv);
  for (const [phone, lon] of [[mor, 10], [ida, 9]]) {
    await phone.until("!document.querySelector('.guess').hidden");
    await phone.tap(...await spot(phone, lon, 56));
    await phone.until("!document.querySelector('.lock').hidden");
  }
  const watch = (parts) => `(() => {
    window.seen = {};
    const parts = ${JSON.stringify(parts)};
    const look = () => {
      for (const [name, part] of Object.entries(parts)) {
        const all = [...document.querySelectorAll(part)];
        if (!seen[name] && all.length && all.every((e) => getComputedStyle(e).opacity > 0.5)) seen[name] = Date.now();
      }
      requestAnimationFrame(look);
    };
    look();
  })()`;
  const phoneParts = { place: '.small-map .target', pins: '.small-map .pin', distance: '.result .far', points: '.result .points' };
  await tv.run(watch({ place: '.overlay .target', pins: '.pale .overlay .pin', distance: '.standing .away', points: '.standing .sum' }));
  await Promise.all([mor, ida].map((phone) => phone.run(watch(phoneParts))));
  await Promise.all([mor, ida].map((phone) => phone.click('.lock')));
  await tv.until('Boolean(seen.points)', 15000);
  await sleep(600);
  const board = await tv.run('seen');
  assert.ok(board.points - board.place > 2000, 'the points come after the place');
  for (const phone of [mor, ida]) {
    const hand = await phone.run('seen');
    for (const part of Object.keys(phoneParts)) assert.ok(Math.abs(hand[part] - board[part]) < 500, `${part}: the phone is ${hand[part] - board[part]} ms after the TV`);
  }

  await ida.cdp('Page.reload');
  const shown = await ida.until("document.querySelector('.points') && getComputedStyle(document.querySelector('.points')).opacity");
  assert.equal(shown, '1', 'a phone that comes back does not wait');
  assert.deepEqual(chrome.errors, []);
});

test('a lost connection, a reload of the TV and a late player', { timeout: 45000 }, async () => {
  const tv = await openTv();
  const ida = await joinPhone(tv.code, 'Ida');
  await tv.until("document.querySelectorAll('.person').length === 1");
  await forward(tv);
  await ida.until("!document.querySelector('.guess').hidden");
  await sleep(150);

  await ida.cdp('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
  await ida.run("window.dispatchEvent(new Event('online'))");
  await ida.tap(...await spot(ida, 9.5, 56.2));
  await ida.until("!document.querySelector('.offline').hidden", 12000);
  await ida.cdp('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  await ida.until("document.querySelector('.offline').hidden");
  await tv.until(`Object.keys(${STATE}.pins[${STATE}.order[0]] || {}).length === 1`);
  near(await pinOf(tv, 0), [9.5, 56.2], 0.02);

  await tv.cdp('Page.reload');
  await tv.until(`${SCENE} === 'phrase' && document.querySelectorAll('.ready .score').length === 1`);
  await ida.cdp('Page.reload');
  await ida.until("!document.querySelector('.guess').hidden && !document.querySelector('.lock').hidden");
  const late = await chrome.page(`${SITE}/deltag?${tv.code}`, { width: 360, height: 640, phone: true });
  await late.until("document.querySelector('#name')");
  await late.run("(() => { const i = document.querySelector('#name'); i.value = 'Sen'; i.dispatchEvent(new Event('input', { bubbles: true })); })()");
  await late.click('.button');
  await late.until("!document.querySelector('.guess').hidden");
  await tv.until("document.querySelectorAll('.ready .score').length === 2");
  await ida.click('.lock');
  await sleep(1900);
  assert.equal(await tv.run(SCENE), 'phrase', 'the round waits for the late player');
  await forward(tv);
  await late.until("document.body.innerText.includes('Du satte ingen nål')");
  assert.deepEqual(chrome.errors, []);
});

test('a phone with an open form follows the game, and a phone that leaves the page does not hold the round', { timeout: 40000 }, async () => {
  const tv = await openTv();
  const [ida, bo] = await Promise.all([joinPhone(tv.code, 'Ida'), joinPhone(`${tv.code}&fbclid=IwAR3tvx`, 'Bo')]);
  await tv.until("document.querySelectorAll('.person').length === 2");
  await bo.click('[data-action=rename]');
  await bo.run("(() => { const i = document.querySelector('#name'); i.value = 'Bodil'; i.dispatchEvent(new Event('input', { bubbles: true })); })()");
  await forward(tv);
  await bo.until("!document.querySelector('.guess').hidden");
  await tv.until("document.querySelector('.ready').innerText.includes('Bodil')");
  await sleep(1000);
  await bo.run("location.href = '/kort.html'; 1");
  await ida.tap(...await spot(ida, 10, 56));
  await ida.click('.lock');
  await tv.until(`${SCENE} === 'answer'`);
  await bo.run('history.back(); 1');
  await bo.until("document.querySelector('.offline')?.hidden && document.body.innerText.includes('Du satte ingen nål')");
  assert.deepEqual(chrome.errors, []);
});

test('the host shows the code again, and the round waits for the new player', { timeout: 40000 }, async () => {
  const tv = await openTv();
  await tv.click('[data-action=time][data-n="45"]');
  const ida = await joinPhone(tv.code, 'Ida');
  await tv.until("document.querySelectorAll('.person').length === 1");
  await forward(tv);
  await tv.click('.player button');
  await tv.until("Number(document.querySelector('.clock').textContent) < 45");
  await ida.until("!document.querySelector('.guess').hidden");
  await tv.click('[data-action=invite]');
  assert.equal(await tv.run("document.querySelector('.invite-note .code').textContent"), tv.code);
  assert.match(await tv.run("document.querySelector('.invite-note .address').textContent"), /\/deltag$/);
  const left = await tv.run("document.querySelector('.clock').textContent");
  await ida.tap(...await spot(ida, 10, 56));
  await ida.click('.lock');
  await sleep(2200);
  assert.equal(await tv.run(SCENE), 'phrase', 'the round waits when the note is open');
  assert.equal(await tv.run("document.querySelector('.clock').textContent"), left, 'the time waits when the note is open');
  const late = await chrome.page(`${SITE}/deltag?${tv.code}`, { width: 390, height: 844, phone: true });
  await late.until("document.querySelector('#name')");
  await late.run("(() => { const i = document.querySelector('#name'); i.value = 'Sen'; i.dispatchEvent(new Event('input', { bubbles: true })); })()");
  await late.click('.button');
  await late.until("!document.querySelector('.guess').hidden");
  await tv.until("document.querySelectorAll('.ready .score').length === 2");
  await tv.click('.invite-note .close');
  assert.equal(await tv.run("document.querySelector('.note-layer') === null && document.activeElement.dataset.action"), 'invite');
  await late.tap(...await spot(late, 10, 56));
  await late.click('.lock');
  await tv.until(`${SCENE} === 'answer'`);

  const last = await chrome.page(`${SITE}/deltag?${tv.code}`, { width: 390, height: 844, phone: true });
  await last.until("document.querySelector('#name')");
  await last.run("(() => { const i = document.querySelector('#name'); i.value = 'Bo'; i.dispatchEvent(new Event('input', { bubbles: true })); })()");
  await last.click('.button');
  await tv.until(`${STATE}.players.length === 3`);
  await sleep(300);
  assert.match(await last.run('document.body.innerText'), /Du er med fra næste klip/);
  await forward(tv);
  await last.until("!document.querySelector('.guess').hidden");
  assert.deepEqual(chrome.errors, []);
});

test('the timer ends the round, and printed maps close the room', { timeout: 40000 }, async () => {
  const tv = await openTv();
  const ida = await joinPhone(tv.code, 'Ida');
  await tv.click('[data-action=time][data-n="45"]');
  await tv.until("document.querySelectorAll('.person').length === 1");
  await forward(tv);
  await tv.until("document.querySelector('.clock').textContent === '45'");
  await sleep(1300);
  assert.equal(await tv.run("document.querySelector('.clock').textContent"), '45', 'the time waits for the clip');
  await tv.click('.player button');
  await tv.until("Number(document.querySelector('.clock').textContent) < 45");
  await tv.run("(() => { const now = Date.now; Date.now = () => now() + 44000; })()");
  await tv.until(`${SCENE} === 'answer'`);
  await ida.until("document.body.innerText.includes('Du satte ingen nål')");
  await tv.click('[data-action=finish]');
  await forward(tv);
  await tv.click('[data-action=paper]');
  await ida.until("document.body.innerText.includes('Spillet er slut')");
  assert.equal(await tv.run("document.querySelectorAll('.seat').length"), 3);
  await tv.run("(() => { const i = document.querySelector('.seat input'); i.value = 'Klokkerne'; i.dispatchEvent(new Event('input', { bubbles: true })); })()");
  await forward(tv);
  await sleep(500);
  assert.equal(await tv.run("document.querySelector('.go').textContent"), 'Alle nåle er sat');
  assert.equal(await tv.run("document.querySelector('.scores').innerText.replace(/\\s+/g, ' ').trim()"), '1 Klokkerne 2 Hold 2 3 Hold 3');
  await forward(tv);
  // All the pins are too far away for a zone or a distance point. The last team is closest and gets the only point.
  for (const away of [2.6, 2.4, 2.2]) {
    await tv.run(`(() => { const s = JSON.parse(localStorage.getItem('hvor-snakker-de-saadan-test')), p = PHRASES.find((p) => p.id === s.order[s.pos]), map = document.querySelector('.map');
      const [x, y] = DKMap.project([p.lon > 10.4 ? p.lon - ${away} : p.lon + ${away}, p.lat]), at = new DOMPoint(x, y).matrixTransform(map.getScreenCTM());
      map.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: at.x, clientY: at.y })); })()`);
    await sleep(60);
  }
  await forward(tv);
  assert.deepEqual(await tv.run("[...document.querySelectorAll('.view:not(.leaving) .standing li')].map((li) => [li.querySelector('.name').textContent, li.querySelector('.sum').textContent])"),
    [['Hold 3', '1'], ['Hold 2', '0'], ['Klokkerne', '0']], 'with the same points, the closest pin is first');
  await tv.click('[data-action=finish]');
  await forward(tv);
  assert.equal(await tv.run(SCENE), 'teams');
  assert.deepEqual(await tv.run("[...document.querySelectorAll('.view:not(.leaving) .seat input')].map((i) => i.value)"), ['Klokkerne', '', '']);
  assert.deepEqual(chrome.errors, []);
});

test('a clip plays from its start to its end, and no more', { timeout: 40000 }, async () => {
  const first = "{ const Real = window.Audio; window.Audio = function () { return (window.player = new Real()); }; window.blocked = []; document.addEventListener('securitypolicyviolation', (e) => window.blocked.push(e.blockedURI)); }";
  const tv = await chrome.page(`${SITE}/index.html?test`, { width: 1600, height: 900, first });
  await tv.until(`${SCENE} === 'start'`);
  await forward(tv);
  await tv.click('[data-action=paper]');
  await forward(tv);
  const [from, to] = await tv.run(`(() => { const s = ${STATE}, k = PHRASES.find((p) => p.id === s.order[0]).klip; return [k.fra, k.til]; })()`);
  await tv.click('.player button');
  await tv.until('!player.paused && player.currentTime > 0');
  const at = await tv.run('player.currentTime');
  assert.ok(at >= from && at < from + 1, `starts at ${at}, not at ${from}`);
  await tv.run(`player.currentTime = ${to} - 0.4`);
  await tv.until('player.paused');
  assert.ok(Math.abs(await tv.run('player.currentTime') - from) < 0.1, 'goes back to the start of the clip');

  await forward(tv);
  await tv.until(`${SCENE} === 'pins'`);
  await tv.run("(() => { const m = document.querySelector('.map'), r = m.getBoundingClientRect(); m.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 })); })()");
  await forward(tv);
  await tv.click('.view-answer .info');
  await tv.click('.story-note .player button');
  await tv.until('!player.paused && player.currentTime > 0');
  assert.ok(await tv.run('player.currentTime') < 1, 'the note plays the full recording from the start');
  await tv.until("document.querySelector('.story-note .player button').getAttribute('aria-label') === 'Pause'");
  await tv.click('.story-note .close');
  assert.equal(await tv.run('player.paused'), true, 'the sound stops with the note');

  assert.deepEqual(await tv.run('blocked'), []);
  assert.deepEqual(chrome.errors, []);
});

test('a wrong code, and a phone that opens the front page', { timeout: 30000 }, async () => {
  const phone = await chrome.page(`${SITE}/deltag?ZZZZ`, { width: 390, height: 844, phone: true });
  await phone.until("document.body.innerText.includes('Spillet ZZZZ findes ikke')");
  const other = await chrome.page(`${SITE}/`, { width: 390, height: 844, phone: true });
  await other.until("location.pathname === '/deltag' && document.querySelector('#code')");
  assert.deepEqual(chrome.errors, []);
});

test('New Year: its own page, its own saved game, and the phones follow it', { timeout: 45000 }, async () => {
  const tv = await chrome.page(`${SITE}/index.html?test`, { width: 1600, height: 900 });
  await tv.until(`${SCENE} === 'start'`);
  for (const [page, name] of [['nytaar', 'nytaar'], ['index', ''], ['nytaar', 'nytaar']]) {
    await tv.click(`.links a[href^="${page}"]`);
    await tv.until(`document.documentElement.className === '${name}' && ${SCENE} === 'start'`);
  }
  assert.match(await tv.run('document.body.innerText'), /2026\/27/);
  assert.equal(await tv.run("matchMedia('(prefers-reduced-motion: reduce)').matches || Boolean(document.querySelector('.fireworks'))"), true);
  await forward(tv);
  const code = await tv.until("!document.querySelector('.empty')?.textContent.includes('Ingen') && document.querySelector('.poster .code').textContent");
  const ida = await joinPhone(code, 'Ida');
  assert.equal(await ida.run("document.documentElement.className"), 'nytaar');
  assert.equal(await ida.run("document.querySelectorAll('.city').length"), 1);
  await tv.until("document.querySelectorAll('.person').length === 1");
  await forward(tv);
  await ida.until("!document.querySelector('.guess').hidden");
  await ida.tap(...await spot(ida, 10, 56));
  await ida.until("!document.querySelector('.lock').hidden");
  await ida.click('.lock');
  await tv.until(`${SCENE} === 'answer'`);
  assert.equal(await tv.run("localStorage.getItem('hvor-snakker-de-saadan-test')"), null, 'the usual game is not changed');
  const usual = await joinPhone((await openTv()).code, 'Bo');
  assert.equal(await usual.run("document.documentElement.className"), '');
  assert.equal(await usual.run("document.querySelectorAll('.city').length"), 0);
});

});
