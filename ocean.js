// Pixel-art ocean background. Low-res canvas scaled up with crisp pixels.
window.Ocean = (() => {
  const cv = document.getElementById("ocean");
  const ctx = cv.getContext("2d");
  const MPP = 3;               // metres per pixel
  const FLOOR = 7150;          // seabed depth
  let W = 192, H = 108, subY = 36;
  let depth = 0, target = 0, time = 0, last = performance.now();
  const snow = [], bubbles = [], mobs = [], fx = [];

  // ---------- sprites ----------
  function sprite(rows, pal) {
    const h = rows.length, w = rows[0].length;
    const mk = (flip) => {
      const c = document.createElement("canvas"); c.width = w; c.height = h;
      const x = c.getContext("2d");
      rows.forEach((r, j) => { for (let i = 0; i < w; i++) { const p = pal[r[i]]; if (p) { x.fillStyle = p; x.fillRect(flip ? w - 1 - i : i, j, 1, 1); } } });
      return c;
    };
    return { n: mk(false), f: mk(true), w, h };
  }
  const SUB = sprite([
    ".........oo.........",
    ".........oyo........",
    ".........oyo........",
    ".....oooooooooo.....",
    "...ooyyyyyyyyyyoo...",
    ".o.oyyggyyggyyyyyo..",
    "opooyygwyygwyyyyyyor",
    "opooyyggyyggyyyyyyor",
    ".o.oYyyyyyyyyyyyyo..",
    "...ooYYYYYYYYYYoo...",
    ".....oooooooooo.....",
  ], { o: "#14142b", y: "#ffc93c", Y: "#d98e04", g: "#5fc8ff", w: "#ffffff", p: "#9aa0b5", r: "#ff5d5d" });

  const FISH_ROWS = [
    "..oooo...",
    ".offffo.o",
    "oeffffoof",
    "offffffoo",
    ".offffo.o",
    "..oooo...",
  ];
  const FISH = ["#ff8c42", "#ffd23f", "#3ddc97", "#ff5e8a"].map((f) =>
    sprite(FISH_ROWS, { o: "#1b1b33", f, e: "#ffffff" }));
  const JELLY = sprite([
    "..ppp..",
    ".pPPPp.",
    "pPPwPPp",
    "pPPPPPp",
    "ppppppp",
    ".p.p.p.",
    ".p.p.p.",
    "p..p..p",
    "...p...",
  ], { p: "#ff6bd6", P: "#ffb3ec", w: "#ffffff" });
  const ANGLER = sprite([
    "..l...........",
    "...l..........",
    "....oooooo....",
    "..oaaaaaaaoo..",
    ".oaeaaaaaaaaoo",
    "oaaaaaaaaaaaoa",
    "otwtwtaaaaaaoa",
    ".oaaaaaaaaaoo.",
    "..oooooooo....",
  ], { l: "#7b5ea7", o: "#120c24", a: "#3d2f66", e: "#fff04d", w: "#e8e8ff", t: "#120c24" });
  const WHALE = sprite([
    ".......bbbbbbbbbb.......",
    "....bbbbbbbbbbbbbbbb...b",
    "..bbbebbbbbbbbbbbbbbbbbb",
    ".bbbbbbbbbbbbbbbbbbbbbb.",
    "bBBBBBBBBbbbbbbbbbbbb..b",
    ".BBBBBBBBBBbbbbbbbbb....",
    "...BBBBBBBBBbbbbb.......",
    ".......BBBBB............",
  ], { b: "#2f5d8a", B: "#a7c7e7", e: "#0a0a14" });
  const KRILL = sprite([".ppp.", "p.p.p"], { p: "#ff8fa3" });

  const SPECIES = [
    { min: 10, max: 1300, w: 6, make: () => ({ s: FISH[(Math.random() * 4) | 0], v: 8 + Math.random() * 10, school: 1 + ((Math.random() * 4) | 0) }) },
    { min: 0, max: 2600, w: 3, make: () => ({ s: KRILL, v: 3 + Math.random() * 3, school: 4 + ((Math.random() * 5) | 0) }) },
    { min: 700, max: 3800, w: 3, make: () => ({ s: JELLY, v: 1.5 + Math.random() * 2, bob: 3, alpha: 0.85 }) },
    { min: 1100, max: 3200, w: 1, make: () => ({ s: WHALE, v: 4 + Math.random() * 2 }) },
    { min: 3000, max: 7200, w: 4, make: () => ({ s: ANGLER, v: 3 + Math.random() * 3, lure: true }) },
    { min: 4500, max: 7200, w: 2, make: () => ({ s: JELLY, v: 1 + Math.random(), bob: 3, alpha: 0.9, glow: true }) },
  ];

  // ---------- helpers ----------
  const STOPS = [[0, [86, 190, 236]], [250, [44, 146, 214]], [900, [28, 104, 184]], [1900, [19, 70, 146]], [3100, [13, 43, 104]], [4600, [8, 24, 68]], [6000, [5, 12, 40]], [7400, [2, 5, 16]]];
  function water(d) {
    if (d <= STOPS[0][0]) return STOPS[0][1];
    for (let i = 1; i < STOPS.length; i++) if (d <= STOPS[i][0]) {
      const [d0, c0] = STOPS[i - 1], [d1, c1] = STOPS[i], t = (d - d0) / (d1 - d0);
      return c0.map((v, k) => v + (c1[k] - v) * t);
    }
    return STOPS[STOPS.length - 1][1];
  }
  const band = (c) => `rgb(${c.map((v) => Math.round(v / 9) * 9).join(",")})`;
  const sy = (wd) => subY + (wd - depth) / MPP;          // world depth → screen y
  const viewTop = () => depth - subY * MPP, viewBot = () => depth + (H - subY) * MPP;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  function resize() {
    W = innerWidth >= 1000 ? 256 : innerWidth >= 600 ? 208 : 150;
    H = Math.max(100, Math.round((W * innerHeight) / innerWidth));
    cv.width = W; cv.height = H;
    subY = Math.max(16, Math.round(H * 0.15));
    ctx.imageSmoothingEnabled = false;
  }

  function spawnMob(anywhere) {
    const top = Math.max(0, viewTop() - 40), bot = Math.min(FLOOR - 30, viewBot() + 40);
    if (bot <= top) return;
    const wd = top + Math.random() * (bot - top);
    const opts = SPECIES.filter((s) => wd >= s.min && wd <= s.max);
    if (!opts.length) return;
    let r = Math.random() * opts.reduce((a, s) => a + s.w, 0), sp = opts[0];
    for (const s of opts) { if ((r -= s.w) <= 0) { sp = s; break; } }
    const m = sp.make();
    const dir = Math.random() < 0.5 ? -1 : 1;
    const n = m.school || 1;
    for (let k = 0; k < n; k++) {
      mobs.push({
        ...m, dir, phase: Math.random() * 6,
        x: anywhere ? Math.random() * W : dir > 0 ? -m.s.w - k * (m.s.w + 3) - Math.random() * 10 : W + k * (m.s.w + 3) + Math.random() * 10,
        wd: wd + (k ? (Math.random() - 0.5) * 30 : 0),
      });
    }
  }
  function spawnSnow(anywhere) {
    const top = viewTop(), bot = viewBot();
    snow.push({ x: Math.random() * W, wd: anywhere ? top + Math.random() * (bot - top) : (target > depth ? bot : top + Math.random() * (bot - top)), v: 1 + Math.random() * 3, c: Math.random() < 0.5 ? 1 : 2 });
  }

  // ---------- frame ----------
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now; time += dt;
    const prev = depth;
    const diff = target - depth;
    depth += Math.abs(diff) < 1 ? diff : diff * Math.min(1, dt * 1.6) + Math.sign(diff) * Math.min(Math.abs(diff), 30 * dt);
    const moving = Math.abs(depth - prev) > 0.5;

    // water bands
    const surf = sy(0);
    for (let y = Math.max(0, Math.floor(surf)); y < H; y++) {
      ctx.fillStyle = band(water(depth + (y - subY) * MPP));
      ctx.fillRect(0, y, W, 1);
    }
    // sky
    if (surf > 0) {
      for (let y = 0; y < surf; y++) {
        const t = y / Math.max(1, surf);
        ctx.fillStyle = band([255 - 20 * (1 - t), 170 + 60 * t, 140 + 70 * t]);
        ctx.fillRect(0, y, W, 1);
      }
      // sun
      ctx.fillStyle = "#fff3b0";
      const sx = W * 0.8, sY = surf - 8;
      for (let dy = -4; dy <= 4; dy++) { const w = Math.round(Math.sqrt(16 - dy * dy)); ctx.fillRect(sx - w, sY + dy, w * 2, 1); }
      // clouds
      ctx.fillStyle = "#ffffff";
      [[0.15, 9, 14], [0.5, 13, 10], [0.9, 6, 8]].forEach(([fx0, h, w]) => {
        const cx = ((fx0 * W + time * 2) % (W + 30)) - 15, cy = surf - h;
        if (cy > -4) { ctx.fillRect(cx, cy, w, 2); ctx.fillRect(cx + 2, cy - 2, w - 5, 2); }
      });
      // waves
      for (let x = 0; x < W; x++) {
        const yy = Math.round(surf + Math.sin(x * 0.3 + time * 2.2) * 1.2);
        ctx.fillStyle = "#e9fbff"; ctx.fillRect(x, yy - 1, 1, 1);
        ctx.fillStyle = "#56bee8"; ctx.fillRect(x, yy, 1, 2);
      }
    }
    // light rays
    const rayA = clamp(1 - depth / 1400, 0, 1) * 0.13;
    if (rayA > 0.01) {
      ctx.fillStyle = `rgba(255,255,230,${rayA})`;
      for (let i = 0; i < 4; i++) {
        const x0 = ((i * W) / 3.2 + time * 3) % (W + 60) - 50;
        for (let y = Math.max(0, Math.floor(surf)); y < H; y += 1) ctx.fillRect(Math.round(x0 + y * 0.45), y, 5 + (i % 2) * 3, 1);
      }
    }
    // seabed
    const fy = sy(FLOOR);
    if (fy < H + 10) {
      for (let x = 0; x < W; x++) {
        const bump = Math.round(Math.sin(x * 0.11) * 2 + Math.sin(x * 0.37) * 1);
        ctx.fillStyle = "#3a2f4a"; ctx.fillRect(x, fy + bump, 1, H);
        ctx.fillStyle = "#5a4a66"; ctx.fillRect(x, fy + bump, 1, 1);
      }
      // treasure chest
      const cx = Math.round(W * 0.62), cy = Math.round(fy - 6);
      ctx.fillStyle = "#7a4a1e"; ctx.fillRect(cx, cy, 10, 7);
      ctx.fillStyle = "#a8682c"; ctx.fillRect(cx, cy, 10, 3);
      ctx.fillStyle = "#ffd23f"; ctx.fillRect(cx + 4, cy + 3, 2, 2); ctx.fillRect(cx, cy + 2, 10, 1);
      ctx.fillStyle = `rgba(255,210,63,${0.25 + Math.sin(time * 3) * 0.1})`; ctx.fillRect(cx - 3, cy - 4, 16, 3);
      // seaweed
      ctx.fillStyle = "#2f7a5a";
      [0.1, 0.27, 0.4, 0.83, 0.93].forEach((p, i) => {
        const bx = Math.round(W * p);
        for (let k = 0; k < 10 + i * 2; k++) ctx.fillRect(bx + Math.round(Math.sin(time * 1.5 + k * 0.5 + i) * 1.5), fy - k, 1, 1);
      });
    }

    // marine snow
    while (snow.length < (W * H) / 260) spawnSnow(snow.length === 0 || !moving);
    for (let i = snow.length - 1; i >= 0; i--) {
      const p = snow[i]; p.wd += p.v * dt * 2; p.x += Math.sin(time + p.wd) * 0.05;
      const y = sy(p.wd);
      if (y < -2 || y > H + 2 || p.wd < 0) { snow.splice(i, 1); continue; }
      ctx.fillStyle = p.c === 1 ? "rgba(220,240,255,.55)" : "rgba(220,240,255,.3)";
      ctx.fillRect(Math.round(p.x), Math.round(y), 1, 1);
    }

    // creatures
    if (mobs.length < 7 && Math.random() < dt * 1.2) spawnMob(false);
    const dark = clamp((depth - 2200) / 3200, 0, 0.92);
    for (let i = mobs.length - 1; i >= 0; i--) {
      const m = mobs[i];
      m.x += m.v * m.dir * dt;
      const y = Math.round(sy(m.wd) + Math.sin(time * 1.5 + m.phase) * (m.bob || 0.8));
      if (m.x < -60 || m.x > W + 60 || y < -40 || y > H + 40) { mobs.splice(i, 1); continue; }
      const dist = Math.hypot(m.x - W / 2, y - subY) / (W * 0.55);
      const a = clamp(1 - dark * dist, 0.08, 1) * (m.alpha || 1);
      if (m.lure || m.glow) {
        const lx = m.lure ? (m.dir > 0 ? m.x + m.s.w - 3 : m.x + 2) : m.x + 3, ly = m.lure ? y : y + 2;
        const g = 0.35 + Math.sin(time * 4 + m.phase) * 0.15;
        ctx.fillStyle = m.lure ? `rgba(255,240,120,${g * 0.35})` : `rgba(255,140,230,${g * 0.3})`;
        ctx.fillRect(lx - 3, ly - 2, 7, 5); ctx.fillRect(lx - 2, ly - 3, 5, 7);
        ctx.fillStyle = m.lure ? "#fff8a0" : "#ffc8f2"; ctx.fillRect(lx, ly, 1, 1);
      }
      ctx.globalAlpha = a;
      ctx.drawImage(m.dir > 0 ? m.s.f : m.s.n, Math.round(m.x), y);
      ctx.globalAlpha = 1;
    }

    // submarine
    const bob = Math.round(Math.sin(time * 2) * 1);
    const sx = Math.round(W / 2 - SUB.w / 2), syy = subY - Math.round(SUB.h / 2) + bob + (depth < 5 ? -3 : 0);
    if (depth > 1200) {
      const la = clamp((depth - 1200) / 2000, 0, 1);
      for (let i = 0; i < 70; i++) {
        const hh = Math.round(1 + i * 0.32);
        ctx.fillStyle = `rgba(255,245,190,${0.10 * la * (1 - i / 70)})`;
        ctx.fillRect(sx + SUB.w + i, syy + 6 - hh, 1, hh * 2 + 1);
      }
    }
    ctx.drawImage(SUB.n, sx, syy);
    if ((time * 8) % 2 < 1) { ctx.fillStyle = "#14142b"; ctx.fillRect(sx, syy + 6, 1, 2); }
    if ((moving && Math.random() < 0.6) || Math.random() < dt * 2)
      bubbles.push({ x: sx + 1, y: syy + 6 + Math.random() * 2, v: 8 + Math.random() * 10, life: 1 });
    for (let i = bubbles.length - 1; i >= 0; i--) {
      const b = bubbles[i]; b.y -= b.v * dt + (depth - prev) / MPP; b.x -= 4 * dt; b.life -= dt * 0.5;
      if (b.life <= 0 || b.y < sy(0)) { bubbles.splice(i, 1); continue; }
      ctx.fillStyle = `rgba(210,240,255,${0.7 * b.life})`; ctx.fillRect(Math.round(b.x), Math.round(b.y), 1, 1);
    }

    // celebration bursts
    for (let i = fx.length - 1; i >= 0; i--) {
      const p = fx[i]; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 30 * dt; p.life -= dt;
      if (p.life <= 0) { fx.splice(i, 1); continue; }
      ctx.fillStyle = p.c; ctx.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s);
    }
    requestAnimationFrame(frame);
  }

  resize();
  addEventListener("resize", resize);
  for (let i = 0; i < 4; i++) spawnMob(true);
  requestAnimationFrame(frame);

  return {
    setDepth(d) { target = clamp(d, 0, FLOOR - 40); },
    jump(d) { depth = target = clamp(d, 0, FLOOR - 40); mobs.length = 0; snow.length = 0; for (let i = 0; i < 4; i++) spawnMob(true); },
    burst(colors, n = 60) {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2, s = 20 + Math.random() * 50;
        fx.push({ x: W / 2, y: subY, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 20, life: 0.8 + Math.random() * 0.8, c: colors[i % colors.length], s: Math.random() < 0.3 ? 2 : 1 });
      }
    },
  };
})();
