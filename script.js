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

// Two small demos with sample sessions: approvals, and handing work to another agent. Nothing runs.
const card = (code, color, project, chip, title, body) => `<div class="ask">
  <div class="ask-top"><span class="logo" style="background:${color}" aria-hidden="true">${code}</span>${project}${chip}</div>
  <h4>${title}</h4>${body}</div>`;
const wait = (t) => `<span class="chip">${t}</span>`;

const queue = document.querySelector('.queue');
const asks = [
  ['WR', '#2563eb', 'Website relaunch', 'Redesign the pricing page', 'npm run build'],
  ['DP', '#5b6f91', 'Data pipeline', 'Nightly import from the CRM', 'psql -f migrations/012_customer_ids.sql'],
];
let turn = 0;
function paintQueue(focus) {
  const a = asks[turn];
  queue.innerHTML = a
    ? card(a[0], a[1], a[2], wait(turn ? 'Needs you' : 'Needs you, 1 more'), a[3], `<code>${a[4]}</code><div class="acts"><button class="yes" type="button">Allow</button><button type="button">Always</button><button type="button">Deny</button></div>`)
    : '<p class="was">Nothing is waiting for you.</p><button class="again" type="button">Start over</button>';
  if (focus) queue.querySelector('button').focus({ preventScroll: true });
}
queue.addEventListener('click', (e) => {
  if (!e.target.closest('button')) return;
  turn = turn < asks.length ? turn + 1 : 0;
  paintQueue(true);
});
paintQueue();

const relay = document.querySelector('.relay');
const site = ['WR', '#2563eb', 'Website relaunch'];
function paintRelay(to, focus) {
  relay.innerHTML = to
    ? `<p class="was">Claude, version 1: limit reached</p>${card(...site, '<span class="chip ok">Working</span>', `${to} continues, version 2`, '<dl class="note"><dt>Task</dt><dd>Redesign the pricing page</dd><dt>Last</dt><dd>The new page is ready. I’ll run the build.</dd><dt>Ran</dt><dd>npm run build</dd></dl>')}<button class="again" type="button">Start over</button>`
    : card(...site, wait('Limit reached'), 'Redesign the pricing page', '<div class="meter"><i></i></div><p class="pick">Claude is out of tokens. Continue with</p><div class="acts"><button type="button" data-to="ChatGPT">ChatGPT</button><button type="button" data-to="Gemini">Gemini</button><button type="button" data-to="Kimi">Kimi</button></div>');
  if (focus) relay.querySelector('button').focus({ preventScroll: true });
}
relay.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (b) paintRelay(b.dataset.to, true);
});
paintRelay();

// The video loads from YouTube only after a click.
const video = document.querySelector('.video');
video.addEventListener('click', (e) => {
  e.preventDefault();
  const frame = document.createElement('iframe');
  frame.src = 'https://www.youtube-nocookie.com/embed/nakh961Ysn4?autoplay=1&rel=0';
  frame.title = 'AI Office in 45 seconds';
  frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  frame.referrerPolicy = 'strict-origin-when-cross-origin';
  frame.allowFullscreen = true;
  const box = document.createElement('div');
  box.className = 'video w7';
  box.append(frame);
  video.replaceWith(box);
});

// Hero graph: four agents as separate clusters, then linked to one memory in the middle.
const cv = document.querySelector('.graph');
const cx = cv.getContext('2d');
const still = matchMedia('(prefers-reduced-motion: reduce)');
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
let w = 0, h = 0, seen = false, raf = 0, clock = 0, prev = 0;
function draw(t) {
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
  cx.font = '500 15px Geist, sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
  for (const [text, x, y, a] of labels) { cx.fillStyle = `rgba(238,242,249,${a})`; cx.fillText(text, x, y); }
}
function loop(ms) {
  raf = 0;
  if (ms - prev > 24) { clock += Math.min(0.05, (ms - prev) / 1000); prev = ms; draw(clock); }
  if (seen && !still.matches) raf = requestAnimationFrame(loop);
}
const play = () => { if (still.matches) { clock = 8; draw(clock); } else if (seen && !raf) raf = requestAnimationFrame(loop); };
new ResizeObserver(() => {
  const d = Math.min(devicePixelRatio || 1, 2);
  w = cv.clientWidth; h = cv.clientHeight;
  cv.width = w * d; cv.height = h * d;
  cx.setTransform(d, 0, 0, d, 0, 0);
  draw(still.matches ? 8 : clock);
}).observe(cv);
new IntersectionObserver(([e]) => { seen = e.isIntersecting; play(); }).observe(cv);
still.addEventListener('change', play);
document.fonts?.ready.then(() => draw(still.matches ? 8 : clock));
