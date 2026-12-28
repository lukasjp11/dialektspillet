/* New Year: the decorations and the fireworks of nytaar.html. The game works without this file. */
(function () {
  'use strict';

  const COLORS = ['#F6D05C', '#FFF6D8', '#F29CB0', '#8FB4F5', '#F3A65B'], GOLD = COLORS[0], WHITE = COLORS[1];
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  const random = (a, b) => a + Math.random() * (b - a);
  const pick = (list) => list[Math.floor(Math.random() * list.length)];

  let live = null;           // The fireworks that run now.

  /* The classroom is 1600 x 900. Other shapes of screens have more space at the two sides, or above and below. */
  function space() {
    const k = Math.min(innerWidth / 1600, innerHeight / 900);
    return [(innerWidth / k - 1600) / 2, (innerHeight / k - 900) / 2];
  }
  function fill() {
    space().forEach((n, i) => document.documentElement.style.setProperty(['--side', '--above'][i], `${n.toFixed(1)}px`));
    live?.fit();
  }
  window.addEventListener('resize', fill);
  fill();

  // The town and the stars are the same each time.
  let seed = 7;
  const fixed = (a, b) => { seed = (seed * 16807) % 2147483647; return a + seed / 2147483647 * (b - a); };

  /* ---------- Drawings ---------- */

  function town(from, to) {
    let x = from, line = `M${from} 900`, windows = '';
    for (let i = 0; x < to; i++) {
      const w = fixed(46, 92), low = x + w > 930 && x < 1580, h = low ? fixed(26, 44) : fixed(34, 62), y = 900 - h;
      line += i % 6 === 3 && !low ? `V${y}H${x + w * 0.36}L${x + w * 0.5} ${y - 46}L${x + w * 0.64} ${y}H${x + w}`
        : i % 2 ? `V${y}L${x + w / 2} ${y - 13}L${x + w} ${y}` : `V${y}H${x + w}`;
      for (let k = 0; k < 3; k++) {
        if (fixed(0, 1) < 0.5) windows += `<rect x="${(x + 10 + k * (w - 20) / 3).toFixed(0)}" y="${(y + 12).toFixed(0)}" width="6" height="8" fill="${GOLD}" opacity="${fixed(0.5, 1).toFixed(2)}"/>`;
      }
      x += w;
    }
    return `<path d="${line}V900Z" fill="#0C1330"/>${windows}`;
  }

  const stars = Array.from({ length: 70 }, (_, i) => `<circle class="star" style="--d:${-fixed(0, 8).toFixed(1)}s" cx="${fixed(0, 1600).toFixed(0)}" cy="${fixed(0, 900).toFixed(0)}" r="${fixed(1, 2.6).toFixed(1)}" fill="${i % 4 ? '#DCE4FA' : GOLD}"/>`).join('');
  const houses = town(-10, 1610);
  // Outside the classroom. These stars are still, so that a slow TV has less to draw.
  const more = [[-900, 0, 0, 900, 40], [1600, 2500, 0, 900, 40], [0, 1600, -400, 0, 30], [0, 1600, 900, 1300, 30]].map(([left, right, top, bottom, n]) => Array.from({ length: n }, () => `<circle cx="${fixed(left, right).toFixed(0)}" cy="${fixed(top, bottom).toFixed(0)}" r="${fixed(1, 2.6).toFixed(1)}" fill="#DCE4FA" opacity="${fixed(0.3, 0.9).toFixed(2)}"/>`).join('')).join('');
  const sky = `<svg class="night" aria-hidden="true"><g class="stars">${stars}${more}</g><g class="town">${town(-900, -10)}${town(1610, 2500)}${houses}</g></svg>`;

  const glass = (x) => `<g transform="translate(${x} 0)"><g class="glass"><path d="M3 1h14l-1.6 17q-1 7-5.4 7t-5.4-7z" fill="#F3F1E7"/><path d="M4 9h12l-1 9.5q-.8 6-5 6t-5-6z" fill="#F5C84B"/>
    <circle class="bubble" cx="8" cy="20" r="1.2"/><circle class="bubble" style="--d:-.7s" cx="12" cy="21" r="1"/><circle class="bubble" style="--d:-1.3s" cx="10" cy="22" r=".9"/>
    <path class="rim" d="M10 25v15M4 41h12M3 1h14l-1.6 17q-1 7-5.4 7t-5.4-7z"/></g></g>`;
  const cake = Array.from({ length: 5 }, (_, i) => `<rect x="${i * 4.5}" y="${35 - i * 7.5}" width="${46 - i * 9}" height="8" rx="4" fill="#D9A25B" stroke="#0A1026" stroke-width="1.8"/><path d="M${i * 4.5 + 4} ${39 - i * 7.5}q3 3 6 0${i < 4 ? 't6 0' : ''}" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>`).join('') +
    '<path d="M23 5v-14" stroke="#F6F0DF" stroke-width="1.5"/><path d="M23-9h12v8h-12z" fill="#D7263D"/><path d="M27-9v8M23-5h12" stroke="#fff" stroke-width="2"/>';
  const ledge = `<svg class="treat" style="left:14px" width="44" height="43" viewBox="0 0 44 43" aria-hidden="true">${glass(0)}${glass(23)}</svg><svg class="treat" style="left:436px" width="48" height="44" viewBox="0 0 48 44" aria-hidden="true">${cake}</svg>`;

  /* A firework in chalk on the first screen. */
  const chalk = (cx, cy, from, to, rays, color, delay) => Array.from({ length: rays }, (_, i) => {
    const a = i / rays * 2 * Math.PI, end = to * (i % 2 ? 0.78 : 1), at = (r) => `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
    return `<path pathLength="1" style="--d:${(delay + 0.02 * i).toFixed(2)}s" d="M${at(from)}L${at(end)}" stroke="${color}"/>`;
  }).join('');
  /* The first screen has no sets. It has a string with one lamp for each clip, and they light one after another. */
  function start(clips) {
    const LAMPS = [WHITE, '#F6D05C', '#F29CB0', '#8FB4F5', '#F3A65B'], arcs = 3, wide = 890 / arcs;
    const at = (x) => { const t = ((x + 20) % wide) / wide; return 214 + 46 * 4 * t * (1 - t); };
    const wire = Array.from({ length: arcs }, (_, i) => `M${-20 + i * wide} 214q${wide / 2} 92 ${wide} 0`).join('');
    const lamps = Array.from({ length: clips }, (_, i) => {
      const x = 22 + i * 806 / Math.max(1, clips - 1), y = at(x), color = LAMPS[i % LAMPS.length];
      return `<g class="lamp" style="--d:${(1.2 + i * 0.09).toFixed(2)}s;--c:${color}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle class="glow" cy="15" r="17"/><path class="glass-lamp" d="M-4 6h8q5 6 4 11a8 8 0 0 1-16 0q-1-5 4-11z"/><path class="cap" d="M-4 0h8v7h-8z"/></g>`;
    }).join('');
    return `<svg class="sparks" viewBox="0 0 850 770" aria-hidden="true">${chalk(676, 104, 14, 64, 20, '#F29CB0', 1.1)}${chalk(548, 58, 8, 30, 14, '#8FB4F5', 1.5)}${chalk(590, 164, 6, 24, 10, '#F3A65B', 1.8)}${chalk(520, 128, 4, 14, 8, WHITE, 2)}</svg>
      <svg class="string" viewBox="0 0 850 770" aria-hidden="true"><path class="wire" d="${wire}"/>${lamps}</svg>
      <div class="year"><h1><span class="write" style="--d:.5s">Nytår 2026/27</span></h1></div>`;
  }

  /* ---------- Fireworks ---------- */

  /* plan(seconds, fire) starts the rockets. It gives true when it has no more. */
  function run(parent, width, height, plan) {
    stop();
    if (calm.matches) return;
    const canvas = document.createElement('canvas'), g = canvas.getContext('2d');
    const bits = [];
    canvas.className = 'fireworks';
    let side = 0, above = 0;
    /* A new size also resets how the canvas draws. */
    function fit() {
      if (parent.matches('.stage')) [side, above] = space().map(Math.ceil);
      canvas.width = width + 2 * side;
      canvas.height = height + 2 * above;
      canvas.style.left = `${-side}px`;
      canvas.style.top = `${-above}px`;
      g.translate(side, above);
      g.lineCap = 'round';
    }
    fit();
    parent.append(canvas);

    const add = (x, y, angle, speed, more) => bits.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, t: 0, ...more });

    /* 0: rings. 1: a palm of gold. 2: a ball that crackles. */
    function burst(x, y, size, kind = Math.floor(random(0, 3))) {
      const one = pick(COLORS), two = pick(COLORS);
      bits.push({ glow: 150 * size, x, y, t: 0, life: 0.45, color: one });
      if (kind === 0) {
        for (let i = 0; i < 44; i++) add(x, y, i / 44 * 2 * Math.PI, [300, 210, 120][i % 3] * size, { life: random(1, 1.4), color: [one, WHITE, two][i % 3], drag: 2.4, fall: 70, tail: 0.1, width: 3.2 });
      } else if (kind === 1) {
        for (let i = 0; i < 38; i++) add(x, y - 10 * size, random(0, 2 * Math.PI), random(90, 300) * size, { life: random(1.6, 2.4), color: i % 4 ? GOLD : WHITE, drag: 1.5, fall: 150, tail: 0.2, width: 2.6 });
      } else {
        const crackle = (b) => { for (let k = 0; k < 4; k++) add(b.x, b.y, random(0, 2 * Math.PI), random(20, 90), { t: -random(0, 0.25), life: random(0.15, 0.35), color: WHITE, drag: 2, fall: 60, tail: 0.08, width: 2 }); };
        for (let i = 0; i < 40; i++) add(x, y, i / 40 * 2 * Math.PI, random(200, 260) * size, { life: random(0.8, 1), color: one, drag: 2.6, fall: 50, tail: 0.05, width: 3.4, end: i % 2 ? null : crackle });
      }
    }

    /* A rocket goes up from the height "from", and then it bursts. */
    const rocket = (x, y, size, from = height + 10, kind) => bits.push({ from: [x + random(-50, 50), from], to: [x, y], trail: [], t: 0, life: random(0.55, 0.8), end: () => burst(x, y, size, kind) });

    function draw(b) {
      if (b.glow) {
        const light = g.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.glow);
        light.addColorStop(0, b.color);
        light.addColorStop(1, 'transparent');
        g.globalAlpha = 0.35 * (1 - b.t / b.life);
        g.fillStyle = light;
        g.fillRect(b.x - b.glow, b.y - b.glow, b.glow * 2, b.glow * 2);
      } else if (b.to) {
        b.trail.forEach(([x, y], n, all) => {
          g.globalAlpha = (n + 1) / all.length * 0.9;
          g.fillStyle = n % 3 ? GOLD : WHITE;
          g.beginPath();
          g.arc(x, y, 0.8 + 1.9 * n / all.length, 0, 7);
          g.fill();
        });
      } else {
        g.globalAlpha = Math.min(1, (b.life - b.t) * 2.5);
        g.strokeStyle = b.color;
        g.lineWidth = b.width;
        g.beginPath();
        g.moveTo(b.x, b.y);
        g.lineTo(b.x - b.vx * b.tail, b.y - b.vy * b.tail);
        g.stroke();
      }
    }

    function move(b, dt) {
      if (b.to) {
        const k = 1 - (1 - b.t / b.life) ** 2;
        b.trail.push([0, 1].map((n) => b.from[n] + (b.to[n] - b.from[n]) * k));
        if (b.trail.length > 14) b.trail.shift();
      } else if (!b.glow) {
        b.vx *= 1 - b.drag * dt;
        b.vy += (b.fall - b.vy * b.drag) * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
      }
    }

    const begin = performance.now();
    let last = begin, done = false, clean = true;
    function step(now) {
      if (!canvas.isConnected) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      done ||= Boolean(plan((now - begin) / 1000, { burst, rocket }));
      if (bits.length || !clean) g.clearRect(-side, -above, canvas.width, canvas.height);
      clean = !bits.length;
      for (let i = bits.length - 1; i >= 0; i--) {
        const b = bits[i];
        b.t += dt;
        if (b.t < 0) continue;
        if (b.t > b.life) {
          bits.splice(i, 1);
          b.end?.(b);
          continue;
        }
        move(b, dt);
        draw(b);
      }
      if (done && !bits.length) return canvas.remove();
      requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
    live = { canvas, burst, fit };
  }

  function stop() {
    live?.canvas.remove();
    live = null;
  }

  /* Rockets one after another, with a time between them. */
  function often(first, shoot) {
    let next = first;
    return (t, fire) => { if (t >= next) next = t + shoot(t, fire); };
  }

  /* The first screens: only where there is no text. */
  function waiting(stage, name) {
    const wall = [[1480, 470], [957, 760], [1574, 180], [1574, 560], [957, 120]];
    const places = name === 'start' ? [...wall, [1300, 210], [1420, 260], [1380, 360]] : name === 'lobby' ? [...wall.slice(1), [856, 130], [850, 260]] : wall.slice(1);
    run(stage, 1600, 900, often(1.6, (t, { rocket }) => {
      const [x, y] = pick(places);
      rocket(x + random(-14, 14), y + random(-14, 14), random(0.5, 0.85), Math.min(y + 330, 860));
      return random(0.5, 1.3);
    }));
  }

  /* One large burst over the place. Then rockets over the sea, away from the place. */
  function answer(stage, [x, y], time) {
    const sea = [[1290, 200, 0.7], [1420, 300, 0.55], [1340, 330, 0.6], [1470, 380, 0.5], [1250, 150, 0.55]].filter(([a, b]) => Math.hypot(a - x, b - y) > 130);
    const show = [[time, ({ burst }) => burst(x, y, 0.85, 0)], [time + 0.35, ({ burst }) => burst(x, y, 0.5, 2)],
      ...sea.map(([a, b, size], i) => [time + 0.8 + i * 0.42, ({ rocket }) => rocket(a, b, size, 770)])];
    run(stage, 1600, 900, (t, fire) => {
      while (show.length && t >= show[0][0]) show.shift()[1](fire);
      return !show.length;
    });
  }

  /* The large show is on the board, behind the names. */
  function end(board, time) {
    run(board, 1472, 700, often(time, (t, { rocket }) => {
      const busy = t < time + 14;
      for (let i = busy && Math.random() < 0.45 ? 2 : 1; i > 0; i--) rocket(random(90, 1382), random(70, 330), random(0.8, 1.6));
      return busy ? random(0.3, 0.65) : random(1, 2);
    }));
  }

  window.Party = {
    title: 'Nytår 2026/27', greeting: 'Godt nytår 2027!', sky, ledge, start, stop, waiting, answer, end,
    /* The question is calm. There is only a small spark when a player is ready. */
    question(stage) { run(stage, 1600, 900, () => false); },
    ready(x, y) { live?.burst(x, y, 0.22, 2); }
  };
})();
