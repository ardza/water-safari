/* Scene backgrounds + "too loud" weather, all drawn in code. Logical size 1600 x 900.
   Scene.draw(ctx, id, t, view) paints everything; view = {w,h,scale,ox,oy} (device px) so the
   sky/ground can extend beyond the 16:9 frame on tablets. */
(function () {
  const TAU = Math.PI * 2, W = 1600, H = 900;
  const U = () => Art.util;

  function mod(a, n) { return ((a % n) + n) % n; }
  function bigCloud(c, x, y, s, a) {
    c.fillStyle = `rgba(255,255,255,${a})`;
    c.beginPath(); c.arc(x, y, s * 0.5, 0, TAU); c.arc(x + s * 0.55, y + s * 0.08, s * 0.42, 0, TAU); c.arc(x - s * 0.55, y + s * 0.1, s * 0.38, 0, TAU);
    c.arc(x + s * 0.1, y - s * 0.3, s * 0.4, 0, TAU); c.fill();
  }
  function sun(c, x, y, r, t) {
    const g = c.createRadialGradient(x, y, r * 0.5, x, y, r * 3.2); g.addColorStop(0, 'rgba(255,240,170,.75)'); g.addColorStop(1, 'rgba(255,240,170,0)');
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 3.2, 0, TAU); c.fill();
    c.save(); c.translate(x, y); c.rotate(t * 0.05); c.strokeStyle = 'rgba(255,225,110,.55)'; c.lineWidth = 6; c.lineCap = 'round';
    for (let i = 0; i < 12; i++) { c.rotate(TAU / 12); c.beginPath(); c.moveTo(r * 1.35, 0); c.lineTo(r * 1.75, 0); c.stroke(); } c.restore();
    c.fillStyle = '#ffd84a'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    c.fillStyle = '#fff3a8'; c.beginPath(); c.arc(x - r * 0.25, y - r * 0.25, r * 0.55, 0, TAU); c.fill();
  }
  function pine(c, x, y, s, col) {
    c.fillStyle = '#6b4a2b'; c.fillRect(x - s * 0.05, y - s * 0.1, s * 0.1, s * 0.25);
    for (let i = 0; i < 3; i++) { c.fillStyle = col || '#2f7d46'; c.beginPath(); c.moveTo(x, y - s * (0.95 - i * 0.0) + i * s * 0.22 - s * 0.05); c.lineTo(x + s * (0.28 + i * 0.1), y - s * 0.12 + i * 0.0 - (2 - i) * s * 0.2 + s * 0.2 * (i === 2 ? 0 : 0) ); c.lineTo(x - s * (0.28 + i * 0.1), y - s * 0.12 - (2 - i) * s * 0.2); c.closePath(); c.fill(); }
  }
  function drift(c, t, list) { for (const [x, y, s, v, a] of list) bigCloud(c, mod(x + t * v + 300, W + 600) - 300, y, s, a); }
  function sky(c, v, top, bot, y1) {
    const g = c.createLinearGradient(0, -400, 0, y1); g.addColorStop(0, top); g.addColorStop(1, bot);
    c.fillStyle = g; c.fillRect(-1500, -1500, W + 3000, y1 + 1500);
  }

  /* ---- spline sampling for the river ---- */
  function catmull(pts, step) {
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      for (let k = 0; k < step; k++) {
        const u = k / step, u2 = u * u, u3 = u2 * u;
        out.push([0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * u + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * u2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * u3),
          0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * u + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * u2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * u3)]);
      }
    }
    out.push(pts[pts.length - 1]); return out;
  }
  const RIVER = catmull([[430, 300], [470, 370], [420, 470], [500, 560], [680, 600], [900, 650], [1100, 640], [1260, 690], [1400, 730], [1700, 760]], 14);

  /* ===================== SCENE 1: RIVER JOURNEY ===================== */
  function river(c, t, v) {
    sky(c, v, '#5fb8ee', '#dff4ff', 520);
    sun(c, 1330, 130, 52, t);
    drift(c, t, [[100, 110, 120, 6, .9], [700, 70, 150, 4, .85], [1100, 200, 100, 8, .8]]);
    // far mountains
    c.fillStyle = '#9db8d6'; c.beginPath(); c.moveTo(-1500, 520); c.lineTo(580, 520); c.lineTo(740, 250); c.lineTo(900, 400); c.lineTo(1040, 280); c.lineTo(1260, 520); c.lineTo(3000, 520); c.lineTo(3000, 900); c.lineTo(-1500, 900); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(740, 250); c.lineTo(690, 322); c.lineTo(722, 312); c.lineTo(750, 338); c.lineTo(790, 306); c.lineTo(760, 270); c.fill();
    c.beginPath(); c.moveTo(1040, 280); c.lineTo(1000, 340); c.lineTo(1030, 330); c.lineTo(1050, 350); c.lineTo(1080, 320); c.lineTo(1066, 304); c.fill();
    // big mountain (left)
    const mg = c.createLinearGradient(0, 40, 0, 560); mg.addColorStop(0, '#8e9bb0'); mg.addColorStop(1, '#5d6c82');
    c.fillStyle = mg; c.beginPath(); c.moveTo(-1500, 600); c.lineTo(-100, 600); c.lineTo(150, 300); c.lineTo(250, 190); c.lineTo(330, 90); c.lineTo(410, 190); c.lineTo(480, 270); c.lineTo(560, 380); c.lineTo(680, 600); c.lineTo(-100, 600); c.fill();
    c.fillStyle = '#eaf6ff'; c.beginPath(); c.moveTo(330, 90); c.lineTo(250, 190); c.lineTo(290, 182); c.lineTo(310, 226); c.lineTo(350, 190); c.lineTo(380, 240); c.lineTo(410, 190); c.fill();
    const gg = c.createLinearGradient(0, 180, 0, 400); gg.addColorStop(0, '#f3fcff'); gg.addColorStop(1, '#a8dcf4');
    c.fillStyle = gg; c.beginPath(); c.moveTo(290, 230); c.lineTo(380, 240); c.lineTo(410, 300); c.lineTo(450, 340); c.lineTo(420, 372); c.lineTo(350, 330); c.lineTo(300, 300); c.fill();
    c.strokeStyle = 'rgba(90,160,210,.45)'; c.lineWidth = 3; c.beginPath(); c.moveTo(330, 250); c.lineTo(350, 310); c.moveTo(380, 260); c.lineTo(402, 330); c.stroke();
    // shading
    c.fillStyle = 'rgba(20,40,70,.18)'; c.beginPath(); c.moveTo(330, 90); c.lineTo(410, 190); c.lineTo(480, 270); c.lineTo(560, 380); c.lineTo(680, 600); c.lineTo(500, 600); c.lineTo(420, 330); c.fill();
    // ground
    const gr = c.createLinearGradient(0, 400, 0, 900); gr.addColorStop(0, '#8fd16a'); gr.addColorStop(1, '#4f9f45');
    c.fillStyle = gr; c.beginPath(); c.moveTo(-1500, 900 + 1000); c.lineTo(-1500, 470); c.bezierCurveTo(-200, 430, 300, 400, 560, 450); c.bezierCurveTo(800, 500, 1000, 470, 1300, 500); c.lineTo(3000, 480); c.lineTo(3000, 1900); c.fill();
    c.fillStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.ellipse(900, 560, 500, 70, 0, 0, TAU); c.fill();
    // sea on right
    c.save(); c.beginPath(); c.moveTo(1380, 1900); c.lineTo(1380, 700); c.bezierCurveTo(1450, 640, 1520, 650, 1600, 640); c.lineTo(3000, 640); c.lineTo(3000, 1900); c.closePath(); c.clip();
    const sg = c.createLinearGradient(0, 640, 0, 900); sg.addColorStop(0, '#4db4f5'); sg.addColorStop(1, '#1d63ad'); c.fillStyle = sg; c.fillRect(1300, 600, 2000, 1500);
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 3;
    for (let k = 0; k < 5; k++) { c.beginPath(); for (let x = 1380; x <= 1700; x += 6) { const y = 690 + k * 42 + Math.sin(x / 38 + t * 2 + k) * 4; x === 1380 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); }
    c.restore();
    // trees
    for (const [x, y, s] of [[90, 560, 120], [150, 600, 90], [1000, 520, 80], [1060, 540, 100], [1160, 510, 70], [40, 700, 130], [1300, 600, 90], [740, 520, 70], [600, 470, 70], [280, 560, 90]]) pine(c, x, y, s, '#2f7d46');
    // river
    const R = RIVER, n = R.length;
    for (let i = 0; i < n; i++) { const r = 12 + (i / n) * 30; c.fillStyle = '#5b8d42'; c.beginPath(); c.arc(R[i][0], R[i][1], r + 7, 0, TAU); c.fill(); }
    for (let i = 0; i < n; i++) { const r = 12 + (i / n) * 30; const g = (i / n); c.fillStyle = `rgb(${72 - g * 12},${170 - g * 20},${240 - g * 10})`; c.beginPath(); c.arc(R[i][0], R[i][1], r, 0, TAU); c.fill(); }
    for (let i = 0; i < n; i++) { const r = 12 + (i / n) * 30; const a = Math.max(0, Math.sin(i * 0.42 - t * 3.2)); if (a > 0.5) { c.fillStyle = `rgba(255,255,255,${(a - 0.5) * 0.7})`; c.beginPath(); c.ellipse(R[i][0], R[i][1], r * 0.55, r * 0.28, 0.5, 0, TAU); c.fill(); } }
    // meltwater from glacier
    c.strokeStyle = '#5ab9f6'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(410, 350); c.lineTo(430, 300); c.stroke();
  }
  /* ===================== SCENE 2: OCEAN & SKY ===================== */
  function ocean(c, t, v) {
    sky(c, v, '#58b4f0', '#e8f9ff', 560);
    sun(c, 210, 150, 50, t);
    drift(c, t, [[300, 90, 130, 7, .9], [900, 160, 160, 5, .9], [1300, 80, 110, 9, .85], [600, 260, 90, 6, .8]]);
    // soft vapor rising from sea (ambient water cycle)
    c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 10; c.lineCap = 'round';
    for (let i = 0; i < 9; i++) { c.beginPath(); for (let y = 0; y < 150; y += 6) { const x = 120 + i * 170 + Math.sin(y * 0.06 + t * 1.5 + i) * 10; y === 0 ? c.moveTo(x, 560) : c.lineTo(x, 560 - y); } c.stroke(); }
    // horizon band and far ships
    c.fillStyle = '#8fd1ee'; c.fillRect(-1500, 548, W + 3000, 20);
    // sea
    const g = c.createLinearGradient(0, 550, 0, 900); g.addColorStop(0, '#3fa6ea'); g.addColorStop(1, '#14518f'); c.fillStyle = g; c.fillRect(-1500, 560, W + 3000, 1900);
    for (let k = 0; k < 8; k++) {
      c.beginPath(); for (let x = -50; x <= W + 50; x += 8) { const y = 590 + k * 44 + Math.sin(x / (50 + k * 8) + t * (1.4 + k * 0.1) + k * 2) * (3 + k); x === -50 ? c.moveTo(x, y) : c.lineTo(x, y); }
      c.strokeStyle = `rgba(255,255,255,${0.14 + k * 0.045})`; c.lineWidth = 3 + k * 0.4; c.stroke();
    }
    // sun glitter
    c.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 18; i++) { const x = 140 + Math.sin(i * 7.1 + t * 1.2) * 60, y = 575 + i * 8; c.fillRect(x - 12 + (i % 3) * 6, y, 24 - i, 3); }
    // sailboat
    c.save(); c.translate(1000, 590 + Math.sin(t * 1.5) * 3); c.rotate(Math.sin(t * 1.1) * 0.04);
    c.fillStyle = '#b4503f'; c.beginPath(); c.moveTo(-40, 0); c.lineTo(40, 0); c.lineTo(28, 20); c.lineTo(-28, 20); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(2, -4); c.lineTo(2, -64); c.lineTo(34, -4); c.fill(); c.fillStyle = '#ffe9a8'; c.beginPath(); c.moveTo(-3, -4); c.lineTo(-3, -52); c.lineTo(-26, -4); c.fill(); c.restore();
    // gulls
    c.strokeStyle = '#33415c'; c.lineWidth = 3; c.lineCap = 'round';
    for (const [bx, by, sp] of [[600, 190, 14], [680, 230, 11], [1260, 300, 12]]) { const x = mod(bx + t * sp, W + 200) - 100, y = by + Math.sin(t * 1.5 + bx) * 8, f = Math.sin(t * 5 + bx) * 5; c.beginPath(); c.moveTo(x - 14, y - f); c.quadraticCurveTo(x - 6, y - 6, x, y); c.quadraticCurveTo(x + 6, y - 6, x + 14, y - f); c.stroke(); }
  }
  /* ===================== SCENE 3: WATER TOWN ===================== */
  function town(c, t, v) {
    sky(c, v, '#69bdf0', '#e6f7ff', 480);
    sun(c, 1500, 110, 44, t);
    drift(c, t, [[150, 90, 120, 5, .9], [800, 150, 140, 4, .85], [1250, 70, 100, 7, .8]]);
    // far hills + reservoir lake high up
    c.fillStyle = '#98c987'; c.beginPath(); c.moveTo(-1500, 470); c.lineTo(-1500, 330); c.bezierCurveTo(-200, 300, 200, 220, 560, 300); c.bezierCurveTo(900, 360, 1100, 250, 1400, 320); c.bezierCurveTo(1600, 350, 2000, 280, 3000, 330); c.lineTo(3000, 470); c.fill();
    c.fillStyle = '#7bb86d'; c.beginPath(); c.moveTo(-1500, 480); c.lineTo(-1500, 400); c.bezierCurveTo(-100, 330, 300, 380, 700, 400); c.bezierCurveTo(1000, 410, 1300, 350, 1600, 400); c.lineTo(3000, 380); c.lineTo(3000, 480); c.fill();
    // town
    const hs = [[60, 80, '#f2c46d', '#c9543f'], [190, 100, '#f5e4b8', '#4a6fa5'], [330, 70, '#e9a07a', '#7a4b3a'], [450, 110, '#d8e8f4', '#c9543f'], [610, 85, '#f2d36d', '#3f7a6b'], [760, 95, '#f5c6c0', '#4a6fa5'], [900, 75, '#d4e8c8', '#a24a3a'], [1040, 105, '#f2c46d', '#4a6fa5'], [1180, 80, '#e9d6f2', '#7a4b3a'], [1330, 95, '#f5e4b8', '#c9543f'], [1470, 85, '#f2c46d', '#3f7a6b']];
    const gy = 640;
    c.fillStyle = '#70b862'; c.fillRect(-1500, 440, W + 3000, 600);
    for (const [x, w, wall, roof] of hs) { const h = w * 0.8; c.fillStyle = wall; c.fillRect(x - w / 2, gy - h - 100, w, h); c.fillStyle = roof; c.beginPath(); c.moveTo(x - w / 2 - 8, gy - h - 100); c.lineTo(x, gy - h - 100 - w * 0.45); c.lineTo(x + w / 2 + 8, gy - h - 100); c.fill(); c.fillStyle = '#bfe6ff'; c.fillRect(x - w * 0.28, gy - h - 80, w * 0.2, w * 0.2); c.fillRect(x + w * 0.08, gy - h - 80, w * 0.2, w * 0.2); c.fillStyle = '#7a4b2a'; c.fillRect(x - 8, gy - 100 - w * 0.32, 16, w * 0.32); }
    // street + field
    c.fillStyle = '#c9c2b2'; c.fillRect(-1500, 560, W + 3000, 30);
    c.fillStyle = '#8fcf6b'; c.fillRect(-1500, 590, W + 3000, 130);
    // canal band
    c.fillStyle = '#b9ae98'; c.fillRect(-1500, 700, W + 3000, 20);
    const cg = c.createLinearGradient(0, 710, 0, 810); cg.addColorStop(0, '#4aaaf0'); cg.addColorStop(1, '#2670c0'); c.fillStyle = cg; c.fillRect(-1500, 720, W + 3000, 90);
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 3; for (let k = 0; k < 3; k++) { c.beginPath(); for (let x = -50; x <= W + 50; x += 8) { const y = 745 + k * 24 + Math.sin(x / 40 + t * 2 + k * 2) * 3; x === -50 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); }
    c.fillStyle = '#b9ae98'; c.fillRect(-1500, 810, W + 3000, 14);
    c.fillStyle = '#6fba5a'; c.fillRect(-1500, 824, W + 3000, 1200);
    // foreground bridge
    c.fillStyle = '#c8bda6'; c.beginPath(); c.moveTo(1180, 700); c.lineTo(1400, 700); c.lineTo(1400, 724); c.lineTo(1180, 724); c.fill(); c.strokeStyle = '#8a7e66'; c.lineWidth = 4; c.stroke();
    // trees
    for (const [x, y] of [[120, 640], [680, 650], [1020, 640], [1540, 650]]) { const U_ = U(); U_.tree(c, x, y, 80, '#4fa84a'); }
    // field rows on right
    c.strokeStyle = 'rgba(70,120,40,.55)'; c.lineWidth = 6; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(1240 + i * 60, 600); c.lineTo(1200 + i * 80, 690); c.stroke(); }
  }
  const DRAW = { river, ocean, town };

  /* ========================= WEATHER (too loud) ========================= */
  function weather(c, id, t, a) {
    if (a <= 0.003) return;
    c.save();
    if (id === 'river') {            // storm clouds + rain
      c.fillStyle = `rgba(45,60,90,${0.62 * a})`; c.fillRect(-1500, -1500, W + 3000, H + 3000);
      for (let i = 0; i < 9; i++) { const x = i * 220 - 40 + Math.sin(t * 0.3 + i) * 30, y = -20 + (i % 2) * 40 - (1 - a) * 300; c.fillStyle = `rgba(60,72,98,${0.9 * a})`; c.beginPath(); c.arc(x, y, 130, 0, TAU); c.arc(x + 100, y + 30, 110, 0, TAU); c.fill(); }
      c.strokeStyle = `rgba(190,215,245,${0.55 * a})`; c.lineWidth = 3; c.lineCap = 'round';
      for (let i = 0; i < 140; i++) { const x = mod(i * 97 + t * 90, W + 200) - 60, y = mod(i * 53 + t * 1000 * (0.8 + (i % 5) * 0.08), H + 100) - 50; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 10, y + 34); c.stroke(); }
    } else if (id === 'ocean') {      // sea fog
      c.fillStyle = `rgba(198,214,226,${0.55 * a})`; c.fillRect(-1500, -1500, W + 3000, H + 3000);
      for (let i = 0; i < 12; i++) { const x = mod(i * 190 + t * (10 + i * 2), W + 600) - 300, y = 250 + (i * 73) % 600; const g = c.createRadialGradient(x, y, 20, x, y, 330); g.addColorStop(0, `rgba(235,242,248,${0.8 * a})`); g.addColorStop(1, 'rgba(235,242,248,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, 330, 0, TAU); c.fill(); }
    } else {                          // murky smog
      c.fillStyle = `rgba(122,110,80,${0.5 * a})`; c.fillRect(-1500, -1500, W + 3000, H + 3000);
      for (let i = 0; i < 11; i++) { const x = mod(i * 170 + t * (8 + i), W + 600) - 300, y = 150 + (i * 91) % 700; const g = c.createRadialGradient(x, y, 20, x, y, 300); g.addColorStop(0, `rgba(150,138,104,${0.75 * a})`); g.addColorStop(1, 'rgba(150,138,104,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, 300, 0, TAU); c.fill(); }
      c.fillStyle = `rgba(90,86,80,${0.28 * a})`; c.fillRect(-1500, -1500, W + 3000, 700);
    }
    c.restore();
  }

  /* ========================= terms on the scene ========================= */
  const RARITY_COL = { common: null, uncommon: '#bfe6ff', rare: '#ffd23f' };
  function label(c, text, x, y, size) {
    c.font = `800 ${size}px "Trebuchet MS","Segoe UI",system-ui,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    const w = c.measureText(text).width + 34, h = size * 1.5;
    c.fillStyle = 'rgba(14,40,80,.82)'; c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, h / 2); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 3; c.stroke();
    c.fillStyle = '#fff'; c.fillText(text, x, y + 1);
  }
  /* present entry p: {word, x, y, born, state, fx, ft, phase} */
  function drawTerm(c, p, now, animT, frozen) {
    const w = p.word, age = now - p.born;
    let x = p.x, y = p.y, sc = 1, alpha = 1;
    if (p.state === 'in' || age < 1.4) { const k = Math.min(1, age / 1.2); const e = 1 - Math.pow(1 - k, 3); sc = e * (1 + Math.sin(k * Math.PI) * 0.18); y += (1 - e) * 90; alpha = Math.min(1, k * 2.2); }
    let bob = Math.sin(animT * 1.7 + p.phase) * 5; if (frozen) bob = 0;
    if (p.state === 'fleeing') {
      const k = Math.min(1, p.ft / 1.6); x = p.x + p.dir * (k * k * 1100 + k * 100); y = p.y - Math.abs(Math.sin(p.ft * 9)) * 40 * (1 - k * 0.3); alpha = 1; sc = 1; bob = 0;
    }
    if (alpha <= 0.01 || sc <= 0.01) return;
    c.save(); c.globalAlpha = alpha; c.translate(x, y + bob);
    const rc = RARITY_COL[w.rarity];
    if (rc) { // sparkle ring
      const n = w.rarity === 'rare' ? 5 : 3;
      for (let i = 0; i < n; i++) { const a = animT * (w.rarity === 'rare' ? 0.8 : 0.5) + i * TAU / n; const r = 112 + Math.sin(animT * 2 + i) * 6; const s = (w.rarity === 'rare' ? 12 : 8) * (0.7 + 0.3 * Math.sin(animT * 3 + i * 2)); Art.util.sparkle(c, Math.cos(a) * r, Math.sin(a) * r * 0.8 - 8, s * sc, rc); }
      if (w.rarity === 'rare') { const g = c.createRadialGradient(0, 0, 40, 0, 0, 120); g.addColorStop(0, 'rgba(255,225,100,.0)'); g.addColorStop(0.8, 'rgba(255,225,100,.28)'); g.addColorStop(1, 'rgba(255,225,100,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 120, 0, TAU); c.fill(); }
    }
    c.save(); c.scale(sc, sc); Art.draw(c, w.art, 0, 0, 158, animT + p.phase); c.restore();
    label(c, w.term, 0, 104 * Math.max(0.6, sc), 34);
    c.restore();
  }

  window.Scenes = { W, H, draw(c, id, t) { (DRAW[id] || river)(c, t); }, weather, drawTerm, label };
})();
