// Mobile navigation
const toggle = document.querySelector('.nav-toggle');
const nav = document.getElementById('menu');

function setMenu(open) {
  toggle.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
}
toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); toggle.focus(); }
});

// Gallery: hide missing screenshots; if none load, hide the section and its menu link
const gallery = document.getElementById('gallery');
function dropImage(img) {
  img.closest('figure').remove();
  if (!gallery.querySelector('figure')) {
    gallery.hidden = true;
    document.querySelector('[data-gallery-link]').hidden = true;
  }
}
gallery.querySelectorAll('img').forEach((img) => {
  if (img.complete && img.naturalWidth === 0) dropImage(img);
  else img.addEventListener('error', () => dropImage(img));
});

// Interactive menu preview. Columns → panels → rows.
// Row: [name, true/false] = switch (on/off), [name, 'text'] = value, [name] = action without switch.
const GUI_PANELS = [
  [
    ['HUD', [['HUD', true], ['FPS', false], ['Ping', false], ['Keystrokes', false], ['CPS', false], ['ARMOR HUD', false],
      ['Status effects', false], ['Attack cooldown', false], ['Coordinates', true], ['Clock + FPS', true], ['Edit HUD layout']]],
  ],
  [
    ['Crosshair', [['Custom crosshair', false]]],
    ['CHEATS', [['ESP', false], ['Item ESP', false], ['Fast Bridge', false], ['God Bridge', false], ['Freecam', false],
      ['Silent Aim', false], ['W Tap', false], ['Shield Breaker', false], ['Jump Reset', false], ['Anti Web', false],
      ['Attack Range', false], ['Hit Fix', false], ['NOFALL', false], ['Auto Totem', false]]],
  ],
  [
    ['Profiles', [['HUD profiles', 'Minimal']]],
    ['Effects', [['Hide Weather Particles', true], ['Admin', false], ['Totem Animation', false], ['Zoom', true], ['Tung Tung Sahur', false]]],
    ['Social', [['Hotkeys', false], ['Discord Presence', true], ['Spotify HUD', false]]],
  ],
  [
    ['Performance', [['Performance', true], ['Potato Mode', false], ['Video settings']]],
    ['Navigation', [['Waypoints', false]]],
    ['Inventory', [['Shulker Box Tooltip', true], ['Mouse Tweaks', true]]],
    ['Appearance', [['Anti Resource Pack', false], ['Aspect Ratio', false], ['Fullbright', true], ['Small Held Items', true],
      ['Custom Name', false], ['Moving stars', true]]],
  ],
];

const guiRoot = document.getElementById('gui-panels');
const guiEmpty = document.getElementById('gui-empty');
const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text) n.textContent = text;
  return n;
};

for (const column of GUI_PANELS) {
  const col = el('div', 'gui-col');
  for (const [title, rows] of column) {
    const panel = el('section', 'gui-panel');
    const head = el('h3', 'gui-head', title);
    head.prepend(el('span', 'gui-grip'));
    panel.append(head);
    const list = el('ul', 'gui-rows');
    for (const [name, value] of rows) {
      const li = el('li', 'gui-row');
      li.dataset.name = name.toLowerCase();
      if (typeof value === 'boolean') {
        const btn = el('button', 'gui-toggle');
        btn.type = 'button';
        btn.setAttribute('role', 'switch');
        btn.setAttribute('aria-checked', String(value));
        btn.append(el('span', 'gui-name', name), el('span', 'gui-switch'));
        btn.addEventListener('click', () => btn.setAttribute('aria-checked', String(btn.getAttribute('aria-checked') !== 'true')));
        li.append(btn);
      } else {
        li.tabIndex = 0; // focusable so Shift+F10 / the Menu key can open its details too
        li.append(el('span', 'gui-name', name));
        if (value) li.append(el('span', 'gui-value', value));
      }
      li.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        openModule(name, li);
      });
      list.append(li);
    }
    panel.append(list);
    col.append(panel);
  }
  guiRoot.append(col);
}

// Right-click a module: detail view with what it does (texts taken from the client itself)
const GUI_INFO = {
  'HUD': 'Shows or hides the complete client HUD. The layout editor can move individual widgets.',
  'FPS': 'Shows how many frames per second Minecraft is rendering.',
  'Ping': 'Shows your latency to the current multiplayer server.',
  'Keystrokes': 'Shows movement, jump and mouse inputs, with a CPS counter for each mouse button.',
  'CPS': 'Shows recent left and right mouse clicks per second.',
  'ARMOR HUD': 'Shows your main hand, armor and offhand with remaining durability or item counts.',
  'Status effects': 'Shows your active status effects and their remaining time.',
  'Attack cooldown': 'Shows how much of the vanilla attack cooldown has recovered.',
  'Coordinates': 'Shows your current X, Y and Z coordinates.',
  'Clock + FPS': 'Shows the current time and FPS at the top of the screen.',
  'Edit HUD layout': 'Move and resize HUD widgets and adjust each panel opacity in a live preview.',
  'Custom crosshair': 'Replaces the default crosshair. Choose a shape, color, size or a rotating David star.',
  'ESP': 'Highlights players and mobs through blocks, up to 128 blocks away.',
  'Item ESP': 'Highlights dropped items through walls and marks distant items up to 128 blocks away.',
  'Fast Bridge': 'Automatically sneaks on block edges.',
  'God Bridge': 'Hold blocks and walk to place them under your feet without sneaking.',
  'Freecam': 'Fly through loaded terrain with the mouse and movement keys. Jump rises and Sneak descends.',
  'Silent Aim': 'Redirects missed swings to visible targets in reach.',
  'W Tap': 'Resets sprint after a confirmed sprint hit. Keep moving forward to resume sprinting.',
  'Shield Breaker': 'Swaps to a hotbar axe when you attack a target with its shield raised. Auto attacks when you aim at such a target.',
  'Jump Reset': 'Jumps when attack knockback lands while you are on the ground.',
  'Anti Web': 'Uses a water bucket from either hand or the hotbar to clear cobwebs.',
  'Attack Range': 'Increases melee attack range in local worlds. Chance applies to extended hits.',
  'Hit Fix': 'Delays your melee hit until the target is grounded and ready to take damage.',
  'NOFALL': 'Prevents fall damage in local worlds. In multiplayer, places water from a bucket before landing.',
  'Auto Totem': 'Refills your empty offhand, including in your inventory. After a totem pops, it skips the refill delay.',
  'HUD profiles': 'Switch HUD and client settings together. Copy your current settings to Custom to make an editable preset.',
  'Hide Weather Particles': 'Hides falling rain, snowflakes and weather splashes.',
  'Admin': 'Adds cosmetic sky and landing effects. The stars on the sky flags follow the rotation of the large sky star.',
  'Totem Animation': 'Sets the speed of the totem pop animation.',
  'Zoom': 'Hold the Zoom key to narrow your field of view. Change its strength or transition below.',
  'Tung Tung Sahur': 'Replaces your player model in third person with an animated Tung Tung Sahur.',
  'Hotkeys': 'Shows assigned module keys on the HUD. Open Controls to see and edit all shortcuts.',
  'Discord Presence': 'Automatically shares your game activity with the open Discord desktop app.',
  'Spotify HUD': 'Displays the current Spotify Desktop track and artist from your Windows media session.',
  'Performance': 'Disables fog and clouds and reduces particle effects.',
  'Potato Mode': 'Uses flat colors and reduces render distance, weather, shadows and particles to improve FPS.',
  'Video settings': 'Open Minecraft video settings or apply the low graphics preset. The preset reduces render and simulation distance and turns clouds off.',
  'Waypoints': 'Save and edit coordinates for this world and dimension. Track a waypoint to show its direction and distance.',
  'Shulker Box Tooltip': 'Hold Shift while hovering over a shulker box to preview the contents.',
  'Mouse Tweaks': 'Move items with the mouse wheel and sort or distribute stacks by dragging across slots.',
  'Anti Resource Pack': 'Declines server resource packs before downloading them. Servers may require a pack to join.',
  'Aspect Ratio': 'Changes the proportions of the 3D view without resizing the game window.',
  'Fullbright': 'Brightens blocks and entities in dark areas without changing the game brightness setting.',
  'Small Held Items': 'Makes first-person items 45% smaller in both hands.',
  'Custom Name': 'Shows a private name tag above your character in third person (F5).',
  'Moving stars': 'Animates the starfield behind client menus. The density also applies while it is still.',
};
// Extra switches shown in a module's detail view (state kept while the page is open)
const GUI_SUBSETTINGS = {
  'ESP': [['Players', true], ['Hostile mobs', true], ['Passive mobs', true], ['Outlines', true], ['Boxes', false], ['Tracers', true]],
};

const gui = document.querySelector('.gui');
const detail = el('div', 'gui-detail');
detail.hidden = true;
detail.setAttribute('role', 'dialog');
detail.setAttribute('aria-modal', 'true');
detail.setAttribute('aria-labelledby', 'gui-detail-title');
detail.innerHTML = `
  <div class="gui-detail-card">
    <div class="gui-detail-head">
      <h3 id="gui-detail-title"></h3>
      <button type="button" class="gui-back">Back</button>
    </div>
    <p class="gui-detail-desc"></p>
    <ul class="gui-detail-rows"></ul>
  </div>`;
gui.append(detail);
let detailOpener = null;

function makeSwitch(name, checked, onChange) {
  const btn = el('button', 'gui-toggle');
  btn.type = 'button';
  btn.setAttribute('role', 'switch');
  btn.setAttribute('aria-checked', String(checked));
  btn.append(el('span', 'gui-name', name), el('span', 'gui-switch'));
  btn.addEventListener('click', () => {
    const on = btn.getAttribute('aria-checked') !== 'true';
    btn.setAttribute('aria-checked', String(on));
    onChange(on);
  });
  return btn;
}

function openModule(name, li) {
  detailOpener = li.querySelector('button') || li;
  detail.querySelector('h3').textContent = name;
  detail.querySelector('.gui-detail-desc').textContent = GUI_INFO[name] || '';
  const rows = detail.querySelector('.gui-detail-rows');
  rows.replaceChildren();
  const mainToggle = li.querySelector('.gui-toggle');
  if (mainToggle) {
    // same switch as in the panel, kept in sync
    const row = el('li', 'gui-row');
    row.append(makeSwitch(name, mainToggle.getAttribute('aria-checked') === 'true',
      (on) => mainToggle.setAttribute('aria-checked', String(on))));
    rows.append(row);
  }
  for (const setting of GUI_SUBSETTINGS[name] || []) {
    const row = el('li', 'gui-row');
    row.append(makeSwitch(setting[0], setting[1], (on) => { setting[1] = on; }));
    rows.append(row);
  }
  detail.hidden = false;
  detail.querySelector('.gui-back').focus();
}

function closeModule() {
  if (detail.hidden) return;
  detail.hidden = true;
  if (detailOpener) detailOpener.focus();
}
detail.querySelector('.gui-back').addEventListener('click', closeModule);
detail.addEventListener('click', (e) => { if (e.target === detail) closeModule(); });
detail.addEventListener('contextmenu', (e) => e.preventDefault());
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModule(); });

document.getElementById('gui-search').addEventListener('input', (e) => {
  const q = e.target.value.trim().toLowerCase();
  let any = false;
  guiRoot.querySelectorAll('.gui-panel').forEach((panel) => {
    let visible = 0;
    panel.querySelectorAll('.gui-row').forEach((row) => {
      const match = !q || row.dataset.name.includes(q);
      row.hidden = !match;
      if (match) visible++;
    });
    panel.hidden = visible === 0;
    if (visible) any = true;
  });
  guiEmpty.hidden = any;
});

// GitHub Releases: real download count + download buttons pointing to the newest release JAR
// (GitHub only counts downloads made from its own links).
// Set your repository here, e.g. 'yourname/noctis-client'. While it is empty or GitHub fails,
// the counter stays hidden and the buttons keep downloading the local file in downloads/.
const GITHUB_REPO = 'einsteinistvanovy-sys/noctis-client';

async function loadGithubRelease() {
  if (!/^[\w.-]+\/[\w.-]+$/.test(GITHUB_REPO)) return;
  const cacheKey = 'noctis-release:' + GITHUB_REPO;
  let info = null;
  try { info = JSON.parse(sessionStorage.getItem(cacheKey)); } catch { info = null; } // avoid GitHub's rate limit on reloads
  if (!info || Date.now() - (info.at || 0) > 5 * 60 * 1000) { // refresh at most every 5 minutes
    try {
      info = { total: 0, url: '', at: Date.now() };
      let newest = '';
      for (let page = 1; page <= 10; page++) {
        const res = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/releases?per_page=100&page=${page}`,
          { headers: { Accept: 'application/vnd.github+json' } });
        if (!res.ok) return;
        const releases = await res.json();
        for (const release of releases) {
          for (const asset of release.assets || []) {
            if (!asset.name.endsWith('.jar')) continue;
            info.total += asset.download_count;
            // newest by publish date: all tags sit on one commit, so GitHub's own order is not reliable
            if (!release.draft && !release.prerelease && (!info.url || release.published_at > newest)) {
              info.url = asset.browser_download_url;
              newest = release.published_at;
            }
          }
        }
        if (releases.length < 100) break;
      }
      sessionStorage.setItem(cacheKey, JSON.stringify(info));
    } catch {
      return; // offline or blocked: keep the local download and hide the counter
    }
  }
  if (info.url) {
    document.querySelectorAll('a[href^="downloads/"]').forEach((a) => {
      a.href = info.url;
      a.removeAttribute('download'); // ignored cross-origin anyway
    });
  }
  if (!info.total) return; // no downloads yet: keep the counter hidden
  document.getElementById('downloads-count').textContent = info.total.toLocaleString('en-US');
  document.getElementById('downloads-word').textContent = info.total === 1 ? 'download' : 'downloads';
  document.getElementById('downloads').hidden = false;
}
loadGithubRelease();

// Copy mods path
document.querySelectorAll('[data-copy]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    const text = document.getElementById(btn.dataset.copy).textContent;
    try {
      await navigator.clipboard.writeText(text);
      btn.textContent = 'Copied';
    } catch {
      btn.textContent = 'Copy failed';
    }
    setTimeout(() => { btn.textContent = 'Copy'; }, 1800);
  });
});

// Highlight the nav link of the section in view
const navLinks = [...nav.querySelectorAll('a[href^="#"]')];
const spy = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    navLinks.forEach((a) => {
      if (a.getAttribute('href') === '#' + e.target.id) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  });
}, { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('main section[id]').forEach((s) => spy.observe(s));

// Scroll reveal (skipped when the user prefers reduced motion)
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.documentElement.classList.add('js-reveal');
  const reveal = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); reveal.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach((el) => reveal.observe(el));
}

// Starry background
const canvas = document.getElementById('stars');
const ctx = canvas.getContext('2d');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let stars = [];
let frame = 0;
let lastWidth = 0;

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = innerWidth * dpr;
  canvas.height = innerHeight * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  // on mobile the height changes while scrolling (browser bar) – don't regenerate stars
  if (stars.length && innerWidth === lastWidth) return;
  lastWidth = innerWidth;
  const count = Math.round((innerWidth * innerHeight) / 5000);
  stars = Array.from({ length: count }, () => ({
    x: Math.random() * innerWidth,
    y: Math.random() * innerHeight,
    r: Math.random() * 1.2 + 0.2,
    phase: Math.random() * Math.PI * 2,
    speed: Math.random() * 0.6 + 0.2,
    drift: Math.random() * 0.06 + 0.01,
    ice: Math.random() < 0.25,
  }));
}

function draw(t) {
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  for (const s of stars) {
    const a = 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(t * 0.001 * s.speed + s.phase));
    ctx.fillStyle = s.ice ? `rgba(160, 220, 255, ${a})` : `rgba(255, 255, 255, ${a})`;
    ctx.beginPath();
    ctx.arc(s.x + (s.ox || 0), s.y + (s.oy || 0), s.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

// Comet: every 7 seconds one flies corner to corner, from top-left off-screen to bottom-right off-screen
const COMET_EVERY = 7000;
const COMET_FLIGHT = 2.4; // seconds to cross the screen
let comet = null;
let lastComet = -COMET_EVERY + 1500; // first one shortly after load
let lastT = 0;
let cometFromRight = true; // flipped before each comet, so the first one starts top-left

function spawnComet() {
  const diag = Math.hypot(innerWidth, innerHeight);
  const tail = Math.min(380, Math.max(140, diag * 0.2));
  // start/end beyond the edges so the whole comet (head + tail) crosses the full screen
  let x0 = -tail * 0.2, x1 = innerWidth + tail;
  const y0 = innerHeight * (Math.random() * 0.2 - 0.08);
  const y1 = innerHeight * (0.85 + Math.random() * 0.2) + tail * 0.5;
  // alternate corners: top-left → bottom-right, then top-right → bottom-left
  cometFromRight = !cometFromRight;
  if (cometFromRight) { x0 = innerWidth - x0; x1 = innerWidth - x1; }
  comet = { x0, y0, x1, y1, tail, p: 0 };
}

function drawComet(dt) {
  comet.p += dt / COMET_FLIGHT;
  const { x0, y0, x1, y1, tail, p } = comet;
  const len = Math.hypot(x1 - x0, y1 - y0);
  const ux = (x1 - x0) / len, uy = (y1 - y0) / len;
  // swerve sideways around the cursor, then glide back to the path
  const px = x0 + (x1 - x0) * p, py = y0 + (y1 - y0) * p;
  let sx = 0, sy = 0;
  if (mouse) {
    const dx = px - mouse.x, dy = py - mouse.y;
    const d = Math.hypot(dx, dy);
    if (d < COMET_DODGE_RADIUS) {
      // pick the side once (the one the comet already leans to) and keep it, so it never flips
      if (!comet.side) comet.side = (dx * -uy + dy * ux) + ((comet.ox || 0) * -uy + (comet.oy || 0) * ux) >= 0 ? 1 : -1;
      const k = 1 - d / COMET_DODGE_RADIUS;
      const push = k * k * (3 - 2 * k) * COMET_DODGE_PUSH * comet.side; // smoothstep falloff
      sx = -uy * push;
      sy = ux * push;
    }
  }
  comet.ox = (comet.ox || 0) + (sx - (comet.ox || 0)) * 0.1;
  comet.oy = (comet.oy || 0) + (sy - (comet.oy || 0)) * 0.1;
  const x = px + comet.ox, y = py + comet.oy;

  // the tail follows the real flight path, so it bends around the cursor instead of jumping
  if (!comet.trail) comet.trail = [];
  comet.trail.push([x, y]);
  let total = 0;
  for (let i = comet.trail.length - 1; i > 0; i--) {
    total += Math.hypot(comet.trail[i][0] - comet.trail[i - 1][0], comet.trail[i][1] - comet.trail[i - 1][1]);
    if (total > tail) { comet.trail.splice(0, i - 1); break; }
  }
  // until the trail is long enough, extend it straight back along the path
  const pts = comet.trail.slice();
  if (total < tail) {
    const [fx, fy] = pts[0];
    pts.unshift([fx - ux * (tail - total), fy - uy * (tail - total)]);
  }

  ctx.lineCap = 'round';
  let dist = 0;
  for (let i = pts.length - 1; i > 0; i--) {
    const [ax, ay] = pts[i], [bx, by] = pts[i - 1];
    const f0 = 1 - dist / tail;
    dist += Math.hypot(ax - bx, ay - by);
    const f = Math.max(0, f0);
    ctx.strokeStyle = `rgba(143, 216, 255, ${0.25 * f})`;
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
    ctx.strokeStyle = `rgba(${Math.round(180 + 60 * f)}, ${Math.round(228 + 22 * f)}, 255, ${0.95 * f * f})`;
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
  }
  // head
  ctx.fillStyle = '#f4fbff';
  ctx.shadowColor = 'rgba(143, 216, 255, 0.95)';
  ctx.shadowBlur = 16;
  ctx.beginPath(); ctx.arc(x, y, 2.3, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;

  if (p >= 1) comet = null;
}

// Stars inside the menu preview ("Moving stars"): drift slowly and flee from the cursor too
const guiEl = document.querySelector('.gui');
const guiCanvas = document.createElement('canvas');
guiCanvas.className = 'gui-stars';
guiCanvas.setAttribute('aria-hidden', 'true');
guiEl.append(guiCanvas);
const gctx = guiCanvas.getContext('2d');
let guiStars = [];
function resizeGuiStars() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const w = guiEl.clientWidth, h = guiEl.clientHeight;
  guiCanvas.width = w * dpr;
  guiCanvas.height = h * dpr;
  gctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  guiStars = Array.from({ length: Math.round(w * h / 6400) }, () => ({
    x: Math.random() * w, y: Math.random() * h,
    r: Math.random() * 0.6 + 0.7, a: Math.random() * 0.35 + 0.6, ox: 0, oy: 0,
  }));
  drawGuiStars(0);
}
function drawGuiStars(dt) {
  const w = guiEl.clientWidth, h = guiEl.clientHeight;
  const rect = guiEl.getBoundingClientRect();
  if (rect.bottom < 0 || rect.top > innerHeight) return; // off screen
  const m = mouse && { x: mouse.x - rect.left, y: mouse.y - rect.top };
  gctx.clearRect(0, 0, w, h);
  gctx.fillStyle = '#fff';
  for (const s of guiStars) {
    s.x += 2 * dt; // slow sideways drift, like the client's moving stars
    if (s.x > w + 2) s.x = -2;
    let tx = 0, ty = 0;
    if (m) {
      const dx = s.x - m.x, dy = s.y - m.y;
      const d = Math.hypot(dx, dy);
      if (d < REPEL_RADIUS && d > 0.01) {
        const push = (1 - d / REPEL_RADIUS) ** 2 * REPEL_PUSH;
        tx = (dx / d) * push;
        ty = (dy / d) * push;
      }
    }
    s.ox += (tx - s.ox) * 0.12;
    s.oy += (ty - s.oy) * 0.12;
    gctx.globalAlpha = s.a;
    gctx.beginPath();
    gctx.arc(s.x + s.ox, s.y + s.oy, s.r, 0, Math.PI * 2);
    gctx.fill();
  }
  gctx.globalAlpha = 1;
}
new ResizeObserver(resizeGuiStars).observe(guiEl);

// Cursor: soft white glow, and stars move out of its way (mouse devices only)
const REPEL_RADIUS = 140; // px around the cursor
const REPEL_PUSH = 55;    // how far the nearest stars are pushed, px
const COMET_DODGE_RADIUS = 180; // px around the cursor where the comet swerves
const COMET_DODGE_PUSH = 90;    // max sideways swerve, px
let mouse = null;
if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
  const glow = document.createElement('div');
  glow.className = 'cursor-glow';
  glow.setAttribute('aria-hidden', 'true');
  document.body.append(glow);
  addEventListener('pointermove', (e) => {
    mouse = { x: e.clientX, y: e.clientY };
    glow.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
    glow.classList.add('on');
  });
  document.documentElement.addEventListener('pointerleave', () => {
    mouse = null;
    glow.classList.remove('on');
  });
}

function loop(t) {
  const dt = Math.min((t - lastT) / 1000, 0.05); // cap after a hidden tab
  lastT = t;
  for (const s of stars) {
    s.y -= s.drift;
    if (s.y < -2) s.y = innerHeight + 2;
    // stars flee from the cursor, then ease back to their place
    let tx = 0, ty = 0;
    if (mouse) {
      const dx = s.x - mouse.x, dy = s.y - mouse.y;
      const d = Math.hypot(dx, dy);
      if (d < REPEL_RADIUS && d > 0.01) {
        const push = (1 - d / REPEL_RADIUS) ** 2 * REPEL_PUSH;
        tx = (dx / d) * push;
        ty = (dy / d) * push;
      }
    }
    s.ox = (s.ox || 0) + (tx - (s.ox || 0)) * 0.12;
    s.oy = (s.oy || 0) + (ty - (s.oy || 0)) * 0.12;
  }
  draw(t);
  if (!comet && t - lastComet >= COMET_EVERY) { spawnComet(); lastComet = t; }
  if (comet) drawComet(dt);
  drawGuiStars(dt);
  frame = requestAnimationFrame(loop);
}

function start() {
  cancelAnimationFrame(frame);
  resize();
  if (reduceMotion.matches) draw(0); // static stars, no motion
  else frame = requestAnimationFrame(loop);
}

addEventListener('resize', start);
reduceMotion.addEventListener('change', start);
start();
