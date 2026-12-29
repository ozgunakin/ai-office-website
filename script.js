// Install tabs: pick the visitor's system, keep every install box on the page in sync.
const boxes = [...document.querySelectorAll('.install')];
function pick(os) {
  for (const box of boxes) {
    for (const tab of box.querySelectorAll('[role=tab]')) {
      const on = tab.dataset.os === os;
      tab.setAttribute('aria-selected', on);
      tab.tabIndex = on ? 0 : -1;
    }
    for (const pane of box.querySelectorAll('.pane')) pane.hidden = pane.dataset.os !== os;
  }
}
for (const box of boxes) {
  const tabs = [...box.querySelectorAll('[role=tab]')];
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => pick(tab.dataset.os));
    tab.addEventListener('keydown', (e) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      const next = tabs[(i + step + tabs.length) % tabs.length];
      pick(next.dataset.os);
      next.focus();
    });
  });
}
pick(/Windows/.test(navigator.userAgent) ? 'win' : 'mac');

const touchOnly = /iPhone|iPad|Android/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
if (touchOnly) for (const n of document.querySelectorAll('.install-note')) n.textContent = 'Install it on your Mac or PC first, then connect this device by scanning a QR code.';

for (const b of document.querySelectorAll('.copy')) {
  b.addEventListener('click', async () => {
    const pre = b.parentElement.querySelector('pre');
    try {
      await navigator.clipboard.writeText(pre.textContent.trim());
      b.textContent = 'Copied';
    } catch {
      getSelection().selectAllChildren(pre);
      b.textContent = 'Selected';
    }
    setTimeout(() => { b.textContent = 'Copy'; }, 1800);
  });
}

// Sample sessions for two demos. Nothing runs.
// Handover: pick who continues after Claude hits its limit.
const relay = document.querySelector('.relay');
const heirs = [['ChatGPT', '#76d6aa'], ['Gemini', '#70a4ff'], ['Kimi', '#be92ff']];
const ends = [36, 132, 228];
function paintRelay(pick) {
  const fan = (flip) => `<svg viewBox="0 0 110 264" preserveAspectRatio="none" aria-hidden="true">${heirs.map(([n, c], i) => {
    const d = flip ? `M0 ${ends[i]}C60 ${ends[i]} 50 132 110 132` : `M0 132C60 132 50 ${ends[i]} 110 ${ends[i]}`;
    return `<path d="${d}" style="--c:${c}"${n === pick ? ' class="on"' : ''}/>`;
  }).join('')}</svg>`;
  const color = heirs.find(([n]) => n === pick)?.[1];
  relay.innerHTML = `<div class="run"><header>Claude <span>Limit reached</span></header><h3>Redesign the pricing page</h3><div class="meter"><i></i></div>Out of tokens. Resets in 4 h 12 min</div>
    ${fan(false)}<div class="picks" role="group" aria-label="Who continues">${heirs.map(([n, c]) => `<button type="button" style="--c:${c}" aria-pressed="${n === pick}">${n}</button>`).join('')}</div>${fan(true)}
    ${pick ? `<div class="run live" style="--c:${color}"><header>${pick} <span>Working</span></header><h3>Redesign the pricing page</h3><dl><dt>Task</dt><dd>Three plans side by side</dd><dt>Last</dt><dd>The new page is ready. I’ll run the build.</dd><dt>Ran</dt><dd><code>npm run build</code></dd></dl></div>` : '<div class="run empty">Pick who continues</div>'}`;
}
relay.addEventListener('click', (e) => {
  const name = e.target.closest('button')?.textContent;
  if (!name) return;
  paintRelay(name);
  [...relay.querySelectorAll('button')].find((b) => b.textContent === name).focus({ preventScroll: true });
});
paintRelay();

// Approvals: a laptop and a phone show the same queue, so an answer on one clears both.
const screens = [...document.querySelectorAll('[data-asks]')];
const ASKS = [['Redesign the pricing page', 'Website relaunch', 'npm run build'], ['Nightly import from the CRM', 'Data pipeline', 'psql -f 012_customer_ids.sql']];
let asks = ASKS;
function paintAsks() {
  for (const s of screens) s.innerHTML = asks.length
    ? `<h3>Needs you: ${asks.length}</h3>${asks.map(([t, p, c], i) => `<div class="ask"><b>${t}</b>${p}<code>${c}</code><div class="acts" data-i="${i}"><button class="yes" type="button">Allow</button><button type="button">Deny</button></div></div>`).join('')}`
    : '<h3>Needs you: 0</h3><p class="done">Answered. The agents are back at work.</p><button class="again" type="button">Start over</button>';
}
for (const s of screens) s.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  asks = b.className === 'again' ? ASKS : asks.filter((_, i) => i !== +b.parentElement.dataset.i);
  paintAsks();
  s.querySelector('button').focus({ preventScroll: true });
});
paintAsks();

// Screens: one picture, loaded when its tab is chosen.
const rooms = [...document.querySelectorAll('[data-room]')];
const room = document.querySelector('.room');
function enter(tab) {
  for (const r of rooms) { r.setAttribute('aria-selected', r === tab); r.tabIndex = r === tab ? 0 : -1; }
  const img = room.querySelector('img'), src = (w) => `assets/tour-${tab.dataset.room}-${w}.webp`;
  room.setAttribute('aria-label', tab.textContent);
  room.querySelector('p').textContent = tab.dataset.say;
  if (img.getAttribute('src') === src(2000)) return;
  img.srcset = `${src(1000)} 1000w, ${src(2000)} 2000w`;
  img.src = src(2000);
  img.alt = `The ${tab.textContent} screen in AI Office`;
}
rooms.forEach((r, i) => {
  r.addEventListener('click', () => enter(r));
  r.addEventListener('keydown', (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    const next = rooms[(i + step + rooms.length) % rooms.length];
    enter(next);
    next.focus();
  });
});
enter(rooms[0]);

// The video loads from YouTube only after a click, in a dialog.
const cinema = document.querySelector('.cinema');
document.querySelector('.watch').addEventListener('click', (e) => {
  if (e.metaKey || e.ctrlKey || !cinema.showModal) return;
  e.preventDefault();
  const frame = document.createElement('iframe');
  frame.src = 'https://www.youtube-nocookie.com/embed/oF_aoDWwFN8?autoplay=1&rel=0';
  frame.title = 'AI Office in 45 seconds';
  frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  frame.referrerPolicy = 'strict-origin-when-cross-origin';
  frame.allowFullscreen = true;
  cinema.querySelector('div').replaceChildren(frame);
  cinema.showModal();
});
cinema.addEventListener('click', (e) => { if (e.target === cinema || e.target.closest('button')) cinema.close(); });
cinema.addEventListener('close', () => cinema.querySelector('div').replaceChildren());

// Canvas helper: draws only while visible, and a single still frame when motion is reduced.
const still = matchMedia('(prefers-reduced-motion: reduce)');
function animate(cv, draw) {
  const cx = cv.getContext('2d');
  let w = 0, h = 0, seen = false, raf = 0, clock = 0, prev = 0;
  const paint = () => w && h && draw(cx, w, h, still.matches ? 8 : clock);
  const loop = (ms) => {
    raf = 0;
    if (ms - prev > 24) { clock += Math.min(0.05, (ms - prev) / 1000); prev = ms; paint(); }
    if (seen && !still.matches) raf = requestAnimationFrame(loop);
  };
  const play = () => { if (still.matches) paint(); else if (seen && !raf) raf = requestAnimationFrame(loop); };
  new ResizeObserver(() => {
    const d = Math.min(devicePixelRatio || 1, 2);
    w = cv.clientWidth; h = cv.clientHeight;
    cv.width = w * d; cv.height = h * d;
    cx.setTransform(d, 0, 0, d, 0, 0);
    paint();
  }).observe(cv);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; play(); }).observe(cv);
  still.addEventListener('change', play);
  document.fonts?.ready.then(paint);
}

// Memory graph: sample areas, what belongs to them, and why they connect.
// Area: name, color, center on wide and narrow screens (0..1), items as [label, kind].
const AREAS = [
  ['Website relaunch', '#2563eb', [0.05, 0.12], [0.05, 0.06], [['Yearly price toggle', 'decision'], ['Next.js site', 'system'], ['RSS feed', 'built'], ['Old blog redirects', 'open']]],
  ['Sales reporting', '#ea580c', [0.42, 0.06], [0.56, 0.06], [['Sales dashboard', 'system'], ['Q4 targets', 'open'], ['Revenue by region', 'built']]],
  ['Weekly reports', '#0f9f6e', [0.75, 0.2], [0.56, 0.4], [['Mondays at 08:30', 'decision'], ['Add churn numbers', 'open']]],
  ['Customer data', '#d99a00', [0.08, 0.62], [0.05, 0.4], [['Nightly CRM import', 'system'], ['Duplicates merged', 'built'], ['Late import alert', 'open']]],
  ['Support assistant', '#7c3aed', [0.72, 0.62], [0.56, 0.74], [['Tickets by product', 'built'], ['FAQ answers only', 'decision']]],
  ['Mobile app', '#db2777', [0.42, 0.76], [0.05, 0.74], [['React Native 0.80', 'system'], ['Push settings', 'open']]],
];
// Tie: [area, item], [area, item], reason.
const TIES = [
  [[0, 0], [4, 0], 'Billing tickets rose after the pricing change.'],
  [[2, 0], [1, 0], 'The Monday report reads the same sales export.'],
  [[3, 0], [1, 0], 'Dashboard numbers come from the nightly import.'],
  [[2, 1], [3, 1], 'Churn needs the cleaned customer list.'],
  [[5, 0], [4, 1], 'The app opens the same FAQ answers.'],
];
const mem = document.querySelector('.mem');
const memSvg = mem.querySelector('svg');
const mark = (kind, x, y) => kind === 'built' ? `<rect class="mark" x="${x - 4.5}" y="${y - 4.5}" width="9" height="9"/>`
  : kind === 'decision' ? `<rect class="mark" x="${x - 4.5}" y="${y - 4.5}" width="9" height="9" transform="rotate(45 ${x} ${y})"/>`
  : `<circle class="mark ${kind}" cx="${x}" cy="${y}" r="5"/>`;
let area = 0;
function paintMem() {
  const w = memSvg.clientWidth, h = memSvg.clientHeight, slim = w < 680;
  const hub = AREAS.map((a) => { const p = a[slim ? 3 : 2]; return [p[0] * w, p[1] * h]; });
  const spot = (a, i) => {
    const n = slim ? 2 : AREAS[a][4].length;
    return slim ? [hub[a][0] + 16 - i * 8, hub[a][1] + 34 + i * 28] : [hub[a][0] + 18 + (n - 1 - i) * 22, hub[a][1] + 46 + i * 32];
  };
  const ties = TIES.map(([p, q]) => {
    const [x1, y1] = spot(...p), [x2, y2] = spot(...q), bend = slim ? 14 : 36;
    return `<path class="tie" d="M${x1} ${y1}Q${(x1 + x2) / 2 - bend} ${(y1 + y2) / 2 - bend} ${x2} ${y2}"/>`;
  }).join('');
  memSvg.innerHTML = ties + AREAS.map(([name, color, , , items], a) => {
    const [x, y] = hub[a], shown = slim ? items.slice(0, 2) : items;
    return `<g class="area" tabindex="0" role="button" aria-label="${name}: ${items.map(([t]) => t).join(', ')}" data-a="${a}" style="--c:${color}">
      <rect x="${x - 20}" y="${y - 20}" width="${slim ? w * 0.42 : 210}" height="${slim ? 96 : 60 + items.length * 32}" fill="transparent"/>
      ${shown.map((_, i) => { const [ix, iy] = spot(a, i); return `<line x1="${x}" y1="${y}" x2="${ix}" y2="${iy}"/>`; }).join('')}
      <circle class="halo" cx="${x}" cy="${y}" r="${slim ? 14 : 19}"/><circle class="hub" cx="${x}" cy="${y}" r="${slim ? 7 : 9}"/>
      <text class="name" x="${x + (slim ? 14 : 20)}" y="${y}">${name}</text>
      ${shown.map(([t, kind], i) => { const [ix, iy] = spot(a, i); return `${mark(kind, ix, iy)}<text x="${ix + 13}" y="${iy}">${t}</text>`; }).join('')}</g>`;
  }).join('');
  showArea(area);
}
function showArea(a) {
  area = a;
  const mine = TIES.map(([p, q]) => p[0] === a || q[0] === a);
  const near = new Set([a, ...TIES.flatMap(([p, q], i) => (mine[i] ? [p[0], q[0]] : []))]);
  memSvg.querySelectorAll('.tie').forEach((t, i) => { t.classList.toggle('on', mine[i]); t.classList.toggle('dim', !mine[i]); });
  memSvg.querySelectorAll('.area').forEach((g, i) => g.classList.toggle('dim', !near.has(i)));
  mem.querySelector('figcaption p').textContent = TIES.filter((_, i) => mine[i]).map((t) => t[2]).join(' ');
}
// It walks through the areas by itself until someone points at one.
let touched = false, memSeen = false;
const choose = (e) => { const g = e.target.closest?.('.area'); if (g) { touched = true; showArea(+g.dataset.a); } };
for (const type of ['pointerover', 'click', 'focusin']) memSvg.addEventListener(type, choose);
new IntersectionObserver(([e]) => { memSeen = e.isIntersecting; }, { threshold: 0.4 }).observe(memSvg);
setInterval(() => { if (memSeen && !touched && !matchMedia('(prefers-reduced-motion: reduce)').matches) showArea((area + 1) % AREAS.length); }, 3500);
new ResizeObserver(paintMem).observe(memSvg);

// Hero graph: four agents as separate clusters, then linked to one memory in the middle.
let seed = 11;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const shell = (r) => { const u = rnd() * 2 - 1, a = rnd() * Math.PI * 2, q = Math.sqrt(1 - u * u); return [r * q * Math.cos(a), r * u, r * q * Math.sin(a)]; };
const AGENTS = [
  { name: 'Claude', rgb: '238,143,102', at: [-0.78, -0.5, 0.2] },
  { name: 'Codex', rgb: '118,214,170', at: [0.8, -0.52, -0.2] },
  { name: 'Gemini', rgb: '112,164,255', at: [0.74, 0.58, 0.25] },
  { name: 'Kimi', rgb: '190,146,255', at: [-0.76, 0.56, -0.25] },
];
const CORE = '214,228,255';
const near = (pts, n) => pts.flatMap((p, i) => pts.map((q, j) => [j, Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])]).filter(([j]) => j > i).sort((a, b) => a[1] - b[1]).slice(0, n).map(([j]) => [i, j]));
for (const a of AGENTS) {
  a.pts = Array.from({ length: 30 }, () => shell(0.13 + 0.22 * rnd()));
  a.edges = near(a.pts, 2);
  a.links = Array.from({ length: 7 }, () => [Math.floor(rnd() * 30), Math.floor(rnd() * 44), rnd()]);
}
const core = Array.from({ length: 44 }, () => shell(0.1 + 0.17 * rnd()));
const coreEdges = near(core, 3);
const ease = (x) => { const c = Math.min(1, Math.max(0, x)); return c * c * (3 - 2 * c); };
const spin = ([x, y, z], a, b) => { const x1 = x * Math.cos(a) + z * Math.sin(a), z1 = z * Math.cos(a) - x * Math.sin(a); return [x1, y * Math.cos(b) - z1 * Math.sin(b), z1 * Math.cos(b) + y * Math.sin(b)]; };
function drawGraph(cx, w, h, t) {
  const on = ease((t - 1.6) / 2.6), R = Math.min(w * 0.46, h * 0.41);
  const put = (p) => { const k = 2.6 / (2.6 - p[2]); return [w / 2 + p[0] * R * k, h / 2 + p[1] * R * k, k]; };
  const dot = (p, rgb, r, a) => { cx.fillStyle = `rgba(${rgb},${a})`; cx.beginPath(); cx.arc(p[0], p[1], r * p[2], 0, 7); cx.fill(); };
  const line = (p, q, rgb, a, lw = 1) => { cx.strokeStyle = `rgba(${rgb},${a})`; cx.lineWidth = lw; cx.beginPath(); cx.moveTo(p[0], p[1]); cx.lineTo(q[0], q[1]); cx.stroke(); };
  const glow = (p, rgb, r, a) => { const g = cx.createRadialGradient(p[0], p[1], 0, p[0], p[1], r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); cx.fillStyle = g; cx.fillRect(p[0] - r, p[1] - r, 2 * r, 2 * r); };
  cx.clearRect(0, 0, w, h);
  cx.globalCompositeOperation = 'lighter';
  const sway = Math.sin(t * 0.18) * 0.42 * on, tilt = 0.1 * Math.sin(t * 0.13);
  const mid = core.map((p) => put(spin(spin(p, t * 0.25, 0), sway, tilt)));
  const labels = [];
  if (on > 0) {
    glow([w / 2, h / 2], '90,140,240', R * 0.62, 0.34 * on);
    for (const [i, j] of coreEdges) line(mid[i], mid[j], CORE, 0.2 * on);
    for (const p of mid) dot(p, CORE, 1.9, 0.9 * on);
  }
  AGENTS.forEach((a, n) => {
    const out = 1.1 - 0.1 * on, drift = (1 - on) * 0.03;
    const c = [a.at[0] * out + drift * Math.sin(t * 0.9 + n * 2), a.at[1] * out + drift * Math.cos(t * 0.7 + n), a.at[2]];
    const world = (p) => put(spin([p[0] + c[0], p[1] + c[1], p[2] + c[2]], sway, tilt));
    const pts = a.pts.map((p) => world(spin(p, t * 0.3 * (n % 2 ? -1 : 1), 0.3)));
    const hub = world([0, 0, 0]);
    glow(hub, a.rgb, R * 0.42, 0.16);
    for (const [i, j] of a.edges) line(pts[i], pts[j], a.rgb, 0.24);
    pts.forEach((p, i) => { if (i % 3 === 0) line(hub, p, a.rgb, 0.3); dot(p, a.rgb, i % 5 ? 1.7 : 2.8, 0.85); });
    dot(hub, a.rgb, 6.5, 1);
    a.links.forEach(([i, j, s], m) => {
      const from = m ? pts[i] : hub, to = mid[j];
      const grow = ease(on * 1.6 - s * 0.6);
      if (!grow) return;
      const tip = [from[0] + (to[0] - from[0]) * grow, from[1] + (to[1] - from[1]) * grow, 1];
      line(from, tip, a.rgb, m ? 0.22 : 0.6, m ? 1 : 1.6);
      if (grow < 1) { dot(tip, a.rgb, 2.6, 1); return; }
      const f = (t * 0.28 + s * 3) % 1, k = m % 2 ? f : 1 - f;
      const pulse = [from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k, 1];
      glow(pulse, a.rgb, 9, 0.6); dot(pulse, '255,255,255', 1.7, 0.95);
    });
    labels.push([a.name, hub[0], Math.min(h - 12, Math.max(12, hub[1] + (a.at[1] < 0 ? -1 : 1) * R * 0.44 * hub[2])), 1]);
  });
  cx.globalCompositeOperation = 'source-over';
  labels.push(['Shared memory', w / 2, h / 2 + R * 0.38, on]);
  cx.font = '500 15px "Plus Jakarta Sans", sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
  for (const [text, x, y, a] of labels) { cx.fillStyle = `rgba(238,242,249,${a})`; cx.fillText(text, x, y); }
}
animate(document.querySelector('.graph'), drawGraph);

// Privacy: everything moves inside the laptop and bounces off its edges. One line leads to the AI provider, one to your phone.
const wave = (x) => 1 - Math.abs((((x % 2) + 2) % 2) - 1); // 0..1..0, so points turn back at the walls
const motes = Array.from({ length: 64 }, () => ({ x: rnd() * 2, y: rnd() * 2, vx: (rnd() - 0.5) * 0.16, vy: (rnd() - 0.5) * 0.2, r: 1.2 + rnd() * 1.6 }));
const KEEP = [['Sessions', 0.24, 0.3, '238,143,102'], ['Memory', 0.7, 0.27, '118,214,170'], ['Graph', 0.3, 0.72, '112,164,255'], ['API keys', 0.74, 0.7, '190,146,255']];
animate(document.querySelector('.vault'), (cx, w, h, t) => {
  const tall = w < 760, lw = tall ? Math.min(w - 40, 460) : Math.min(w * 0.5, 580), lh = lw * 0.62;
  const L = (w - lw) / 2, T = tall ? 40 : (h - lh) / 2 - 8, B = T + lh, R = L + lw;
  const say = (text, x, y, color = '#a3adc2', font = '400 15px') => { cx.font = `${font} "Plus Jakarta Sans", sans-serif`; cx.fillStyle = color; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(text, x, y); };
  const dot = (x, y, r, c) => { cx.fillStyle = c; cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.fill(); };
  const glow = (x, y, r, rgb, a) => { const g = cx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); cx.fillStyle = g; cx.fillRect(x - r, y - r, 2 * r, 2 * r); };
  const box = (x, y, bw, bh, r) => { cx.beginPath(); cx.roundRect(x, y, bw, bh, r); };
  cx.clearRect(0, 0, w, h);

  // Laptop
  box(L - 12, T - 12, lw + 24, lh + 24, 20); cx.fillStyle = '#0b0f1a'; cx.fill(); cx.strokeStyle = '#6d7fa6'; cx.lineWidth = 1.5; cx.stroke();
  box(L, T, lw, lh, 10); cx.fillStyle = '#071026'; cx.fill();
  const lip = tall ? 18 : 56, base = cx.createLinearGradient(0, B + 12, 0, B + 27);
  base.addColorStop(0, '#6d7fa6'); base.addColorStop(1, '#2a3348');
  box(L - lip, B + 12, lw + 2 * lip, 15, [2, 2, 14, 14]); cx.fillStyle = base; cx.fill();

  // Inside
  cx.save(); box(L, T, lw, lh, 10); cx.clip();
  const pad = 7;
  const pts = motes.map((m) => {
    const u = wave(m.x + m.vx * t), v = wave(m.y + m.vy * t);
    return [L + pad + u * (lw - 2 * pad), T + pad + v * (lh - 2 * pad), m.r, Math.min(u, 1 - u, v, 1 - v)];
  });
  const keep = KEEP.map(([name, x, y, rgb], i) => [L + (x + 0.03 * Math.sin(t * 0.5 + i * 2)) * lw, T + (y + 0.04 * Math.cos(t * 0.4 + i)) * lh, name, rgb]);
  cx.lineWidth = 1;
  pts.forEach((p, i) => {
    for (let j = i + 1; j < pts.length; j++) {
      const d = Math.hypot(p[0] - pts[j][0], p[1] - pts[j][1]), max = lw * 0.13;
      if (d < max) { cx.strokeStyle = `rgba(169,196,238,${0.3 * (1 - d / max)})`; cx.beginPath(); cx.moveTo(p[0], p[1]); cx.lineTo(pts[j][0], pts[j][1]); cx.stroke(); }
    }
    for (const k of keep) {
      const d = Math.hypot(p[0] - k[0], p[1] - k[1]), max = lw * 0.2;
      if (d < max) { cx.strokeStyle = `rgba(${k[3]},${0.55 * (1 - d / max)})`; cx.beginPath(); cx.moveTo(p[0], p[1]); cx.lineTo(k[0], k[1]); cx.stroke(); }
    }
    if (p[3] < 0.025) glow(p[0], p[1], 16, '169,196,238', 0.6 * (1 - p[3] / 0.025));
    dot(p[0], p[1], p[2], 'rgba(200,216,246,.85)');
  });
  for (const [x, y, name, rgb] of keep) {
    glow(x, y, 44, rgb, 0.35); dot(x, y, 7, `rgb(${rgb})`);
    say(name, x, y + 24, '#eef2f9', `550 ${tall ? 14 : 16}px`);
  }
  cx.restore();

  // Outside: your phone on one side, the provider on the other
  const py = tall ? h - 96 : T + lh / 2;
  const phone = tall ? [w * 0.24, py] : [Math.max(62, L * 0.28), py], cloud = tall ? [w * 0.76, py] : [w - Math.max(62, L * 0.28), py];
  const link = (from, to, rgb, both) => {
    cx.setLineDash([3, 6]); cx.strokeStyle = `rgba(${rgb},.6)`; cx.lineWidth = 1.5; cx.beginPath(); cx.moveTo(...from); cx.lineTo(...to); cx.stroke(); cx.setLineDash([]);
    for (const s of both ? [0, 0.5] : [0]) {
      const f = (t * 0.3 + s) % 1, k = s ? 1 - f : f, x = from[0] + (to[0] - from[0]) * k, y = from[1] + (to[1] - from[1]) * k;
      glow(x, y, 12, rgb, 0.7); dot(x, y, 2.4, '#fff');
    }
  };
  link(tall ? [phone[0], B + 28] : [L - 13, py], tall ? [phone[0], py - 40] : [phone[0] + 26, py], '118,214,170', true);
  link(tall ? [cloud[0], B + 28] : [R + 13, py], tall ? [cloud[0], py - 32] : [cloud[0] - 32, py], '240,160,69', false);
  box(phone[0] - 19, py - 36, 38, 72, 9); cx.fillStyle = '#0b0f1a'; cx.fill(); cx.strokeStyle = '#6d7fa6'; cx.lineWidth = 1.5; cx.stroke();
  cx.setLineDash([4, 5]); cx.beginPath(); cx.arc(cloud[0], py, 30, 0, 7); cx.stroke(); cx.setLineDash([]); dot(cloud[0], py, 5, '#a3adc2');
  say('Your phone', phone[0], py + 56, '#eef2f9', '550 15px');
  say('private network', phone[0], py + 76, '#a3adc2', '400 14px');
  say('AI provider', cloud[0], py + 56, '#eef2f9', '550 15px');
  say('only what you send', cloud[0], py + 76, '#a3adc2', '400 14px');
});
