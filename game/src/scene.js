// Painting one snow court. Both panels call drawCourt with the same level;
// the right panel passes side='right', and each named difference in the
// level quietly alters exactly one detail — a chime bell, a lantern's
// light, a koi. Everything else, down to the falling snow, is identical,
// so the only disagreements are the ones the player is hunting.

function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function branch(ctx, pts, width, colour) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i][0] + pts[i + 1][0]) / 2;
    const my = (pts[i][1] + pts[i + 1][1]) / 2;
    ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
  }
  ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}

function blossomCluster(ctx, x, y, r, palette, deep) {
  const rand = seeded(Math.round(x * 7 + y * 13));
  for (let i = 0; i < 16; i++) {
    const a = rand() * Math.PI * 2;
    const d = rand() * r;
    const px = x + Math.cos(a) * d;
    const py = y + Math.sin(a) * d * 0.72;
    const pr = 5 + rand() * 7;
    for (let p = 0; p < 5; p++) {
      const pa = (p / 5) * Math.PI * 2 + rand();
      circle(ctx, px + Math.cos(pa) * pr * 0.55, py + Math.sin(pa) * pr * 0.55, pr * 0.52,
        deep ? palette.blossomDeep : palette.blossom);
    }
    circle(ctx, px, py, pr * 0.3, '#fff3d6');
  }
}

function drawSky(ctx, p, changed, time) {
  const grad = ctx.createLinearGradient(0, 0, 0, 380);
  grad.addColorStop(0, p.skyTop);
  grad.addColorStop(0.55, p.skyMid);
  grad.addColorStop(1, p.skyLow);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 580, 580);

  const rand = seeded(20261216);
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 70; i++) {
    const x = rand() * 580;
    const y = rand() * 300;
    const tw = 0.5 + 0.5 * Math.sin(time / 900 + i * 1.7);
    ctx.globalAlpha = 0.25 + 0.55 * tw;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;

  // The moon, whole on the left; on the right it may lose a bite.
  const halo = ctx.createRadialGradient(492, 84, 8, 492, 84, 74);
  halo.addColorStop(0, 'rgba(255,240,200,0.55)');
  halo.addColorStop(1, 'rgba(255,240,200,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(408, 0, 172, 172);
  circle(ctx, 492, 84, 30, '#f7ead0');
  circle(ctx, 482, 74, 6, 'rgba(210,190,160,0.5)');
  circle(ctx, 502, 96, 4.5, 'rgba(210,190,160,0.45)');
  if (changed('moon')) circle(ctx, 514, 72, 26, p.skyMid);

  // Snow hills and a far pagoda.
  ctx.beginPath();
  ctx.moveTo(0, 330);
  ctx.quadraticCurveTo(120, 250, 260, 316);
  ctx.quadraticCurveTo(400, 258, 580, 322);
  ctx.lineTo(580, 400);
  ctx.lineTo(0, 400);
  ctx.closePath();
  ctx.fillStyle = p.hill;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, 330);
  ctx.quadraticCurveTo(120, 250, 260, 316);
  ctx.quadraticCurveTo(400, 258, 580, 322);
  ctx.lineTo(580, 340);
  ctx.quadraticCurveTo(400, 282, 260, 336);
  ctx.quadraticCurveTo(120, 276, 0, 350);
  ctx.closePath();
  ctx.fillStyle = p.hillSnow;
  ctx.globalAlpha = 0.85;
  ctx.fill();
  ctx.globalAlpha = 1;

  ctx.fillStyle = 'rgba(20,30,48,0.55)';
  for (const [w, y] of [[46, 268], [36, 240], [26, 214]]) {
    ctx.beginPath();
    ctx.moveTo(52 - w / 2 - 8, y);
    ctx.quadraticCurveTo(52, y - 14, 52 + w / 2 + 8, y);
    ctx.lineTo(52 + w / 2, y + 7);
    ctx.lineTo(52 - w / 2, y + 7);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(52 - w / 4, y + 7, w / 2, 22);
  }
  circle(ctx, 52, 252, 3, p.glow);
  circle(ctx, 52, 280, 3, p.glow);
}

function drawEave(ctx, p) {
  // Pavilion eave across the top, snow along its ridge.
  ctx.beginPath();
  ctx.moveTo(-6, 52);
  ctx.quadraticCurveTo(290, 6, 586, 52);
  ctx.lineTo(586, 30);
  ctx.quadraticCurveTo(290, -14, -6, 30);
  ctx.closePath();
  ctx.fillStyle = p.roof;
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.28)';
  ctx.lineWidth = 2;
  for (let x = 14; x < 580; x += 26) {
    ctx.beginPath();
    ctx.moveTo(x, 18 + Math.abs(x - 290) * 0.055);
    ctx.lineTo(x, 46 + Math.abs(x - 290) * 0.055);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(-6, 34);
  ctx.quadraticCurveTo(290, -10, 586, 34);
  ctx.lineTo(586, 26);
  ctx.quadraticCurveTo(290, -16, -6, 26);
  ctx.closePath();
  ctx.fillStyle = p.roofSnow;
  ctx.fill();
  ctx.fillStyle = p.beam;
  ctx.fillRect(0, 50, 580, 9);
}

function drawWindChime(ctx, p, changed, time) {
  // Hanging at x=96: a glass dome, three bells, a paper strip.
  const sway = Math.sin(time / 1400) * 3;
  ctx.strokeStyle = 'rgba(240,230,210,0.85)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(96, 58);
  ctx.lineTo(96 + sway, 168);
  ctx.stroke();
  ellipse(ctx, 96 + sway, 176, 21, 13, 'rgba(190,225,235,0.85)');
  ellipse(ctx, 90 + sway, 171, 7, 4, 'rgba(255,255,255,0.8)', -0.5);
  const bells = changed('chime') ? [-14, 14] : [-16, 0, 16];
  for (const dx of bells) {
    const bx = 96 + sway + dx;
    ctx.beginPath();
    ctx.moveTo(96 + sway, 184);
    ctx.lineTo(bx, 202);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(bx - 7, 216);
    ctx.quadraticCurveTo(bx, 196, bx + 7, 216);
    ctx.closePath();
    ctx.fillStyle = '#d9a84e';
    ctx.fill();
    circle(ctx, bx, 219, 2.6, '#8a5f22');
  }
  ctx.fillStyle = '#f3e6c8';
  ctx.fillRect(90 + sway, 224, 12, 34);
  ctx.fillStyle = '#b8452e';
  ctx.font = 'bold 11px serif';
  ctx.textAlign = 'center';
  ctx.fillText('風', 96 + sway, 240);
}

function drawHangingLantern(ctx, p, changed, time) {
  const sway = Math.sin(time / 1600 + 1.2) * 2.5;
  const teal = changed('lantern');
  ctx.strokeStyle = 'rgba(240,230,210,0.85)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(498, 58);
  ctx.lineTo(498 + sway, 168);
  ctx.stroke();
  const glow = ctx.createRadialGradient(498 + sway, 208, 6, 498 + sway, 208, 66);
  glow.addColorStop(0, teal ? 'rgba(120,230,210,0.5)' : 'rgba(255,190,110,0.55)');
  glow.addColorStop(1, 'rgba(255,190,110,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(424, 134, 148, 148);
  ellipse(ctx, 498 + sway, 208, 27, 34, teal ? '#2e8f86' : '#c8432b');
  ctx.strokeStyle = 'rgba(0,0,0,0.22)';
  ctx.lineWidth = 1.4;
  for (const k of [-0.62, -0.3, 0, 0.3, 0.62]) {
    ctx.beginPath();
    ctx.ellipse(498 + sway, 208, Math.max(3, 27 * Math.cos(k * 1.4)), 34, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#3a2a1e';
  ctx.fillRect(486 + sway, 170, 24, 7);
  ctx.fillRect(486 + sway, 239, 24, 7);
  ctx.fillStyle = '#f3e6c8';
  ctx.font = 'bold 19px serif';
  ctx.textAlign = 'center';
  ctx.fillText('雪', 498 + sway, 215);
  ctx.strokeStyle = teal ? '#2e8f86' : '#c8432b';
  ctx.lineWidth = 2.4;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(498 + sway + i * 3, 246);
    ctx.lineTo(498 + sway + i * 4.5, 268);
    ctx.stroke();
  }
}

function drawPlumTree(ctx, p, changed) {
  branch(ctx, [[168, 486], [176, 392], [188, 300], [206, 214], [240, 150]], 17, p.trunk);
  branch(ctx, [[206, 214], [258, 168], [338, 118]], 9, p.trunk);
  branch(ctx, [[196, 268], [150, 214], [118, 158]], 8, p.trunk);
  branch(ctx, [[240, 150], [292, 104], [352, 84]], 6, p.trunk);
  branch(ctx, [[188, 300], [252, 262], [318, 244]], 7, p.trunk);
  branch(ctx, [[176, 392], [128, 352], [92, 318]], 6, p.trunk);
  // Snow resting on the limbs.
  ctx.strokeStyle = 'rgba(245,250,252,0.9)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(206, 208);
  ctx.quadraticCurveTo(262, 160, 334, 112);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(190, 294);
  ctx.quadraticCurveTo(254, 256, 314, 238);
  ctx.stroke();

  blossomCluster(ctx, 128, 150, 30, p, false);
  blossomCluster(ctx, 240, 140, 34, p, true);
  blossomCluster(ctx, 352, 82, 26, p, false);
  blossomCluster(ctx, 318, 240, 28, p, false);
  blossomCluster(ctx, 96, 312, 22, p, true);
  // The branch at (338,118): pale buds — or, on the right, full pink bloom.
  blossomCluster(ctx, 338, 118, 32, p, changed('blossom'));
  if (!changed('blossom')) blossomCluster(ctx, 338, 118, 20, { ...p, blossom: '#f6e8ec' }, false);

  if (!changed('bird')) {
    // A round winter bird on the branch at (196,152).
    ellipse(ctx, 196, 152, 17, 14, '#7a9ab5', -0.35);
    ellipse(ctx, 200, 158, 11, 8, '#f2ead8', -0.35);
    circle(ctx, 210, 140, 10, '#5d7f9c');
    circle(ctx, 213, 138, 2.2, '#16202c');
    ctx.beginPath();
    ctx.moveTo(219, 141);
    ctx.lineTo(228, 144);
    ctx.lineTo(219, 147);
    ctx.closePath();
    ctx.fillStyle = '#e09a3e';
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(182, 160);
    ctx.lineTo(162, 176);
    ctx.lineTo(186, 170);
    ctx.closePath();
    ctx.fillStyle = '#4c6a86';
    ctx.fill();
    ellipse(ctx, 194, 150, 10, 6, '#4c6a86', -0.5);
  }
}

function drawFenceAndFriends(ctx, p, changed) {
  // Bamboo fence across the middle of the court.
  for (let x = 8; x < 580; x += 30) {
    const shade = (x / 30) % 2 ? '#7d8f5e' : '#93a56e';
    ctx.fillStyle = shade;
    ctx.fillRect(x, 322, 15, 74);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(x, 344, 15, 3);
    ctx.fillRect(x, 370, 15, 3);
    ellipse(ctx, x + 7.5, 322, 9, 4.5, '#eef4f6');
  }
  ctx.fillStyle = '#5d4a32';
  ctx.fillRect(0, 338, 580, 6);
  ctx.fillRect(0, 376, 580, 6);

  // Plaque on the fence: 雪 — or 梅 on the right.
  ctx.fillStyle = '#4a3423';
  ctx.fillRect(268, 258, 60, 60);
  ctx.strokeStyle = '#c9a45c';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(273, 263, 50, 50);
  ctx.fillStyle = '#f3e6c8';
  ctx.font = 'bold 34px serif';
  ctx.textAlign = 'center';
  ctx.fillText(changed('sign') ? '梅' : '雪', 298, 302);
  ellipse(ctx, 298, 258, 34, 6, '#eef4f6');

  if (!changed('cat')) {
    // Cat sitting on the fence at (428,306), tail curled.
    ellipse(ctx, 428, 312, 20, 15, '#3c4654');
    circle(ctx, 428, 290, 14, '#46525f');
    for (const dx of [-9, 9]) {
      ctx.beginPath();
      ctx.moveTo(428 + dx - 6, 282);
      ctx.lineTo(428 + dx, 268);
      ctx.lineTo(428 + dx + 6, 282);
      ctx.closePath();
      ctx.fillStyle = '#46525f';
      ctx.fill();
    }
    circle(ctx, 423, 290, 2.2, '#ffd98a');
    circle(ctx, 433, 290, 2.2, '#ffd98a');
    ctx.strokeStyle = '#3c4654';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(446, 318);
    ctx.quadraticCurveTo(468, 316, 466, 296);
    ctx.stroke();
    ellipse(ctx, 428, 276, 12, 4, '#eef4f6');
  }

  // Ribbon tied to the last fence post.
  const ribbon = changed('ribbon') ? '#d9a84e' : '#c8432b';
  circle(ctx, 540, 372, 6, ribbon);
  ctx.beginPath();
  ctx.moveTo(540, 372);
  ctx.quadraticCurveTo(522, 384, 520, 404);
  ctx.lineTo(534, 400);
  ctx.quadraticCurveTo(538, 386, 540, 372);
  ctx.closePath();
  ctx.fillStyle = ribbon;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(540, 372);
  ctx.quadraticCurveTo(558, 384, 560, 404);
  ctx.lineTo(546, 400);
  ctx.quadraticCurveTo(542, 386, 540, 372);
  ctx.closePath();
  ctx.fill();
}

function drawGround(ctx, p) {
  const grad = ctx.createLinearGradient(0, 390, 0, 580);
  grad.addColorStop(0, p.ground);
  grad.addColorStop(1, p.groundShade);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 392, 580, 188);
  ellipse(ctx, 90, 410, 130, 26, p.ground);
  ellipse(ctx, 500, 402, 150, 24, p.ground);
  ellipse(ctx, 300, 566, 240, 34, 'rgba(255,255,255,0.35)');
  // Stepping stones and a trail of footprints.
  const rand = seeded(777);
  for (let i = 0; i < 5; i++) {
    const x = 286 + Math.sin(i * 1.4) * 26;
    const y = 428 + i * 34;
    ellipse(ctx, x, y, 30 - i * 2, 11, '#8d9aa6');
    ellipse(ctx, x - 4, y - 3, 20 - i * 2, 6, '#e8eff4');
  }
  ctx.fillStyle = 'rgba(120,145,168,0.5)';
  for (let i = 0; i < 8; i++) {
    ellipse(ctx, 210 + i * 13 + (i % 2) * 7, 540 - i * 9, 5, 3, 'rgba(120,145,168,0.5)', 0.6);
  }
  for (let i = 0; i < 40; i++) {
    circle(ctx, rand() * 580, 400 + rand() * 170, 1.4, 'rgba(255,255,255,0.85)');
  }
}

function drawStoneLantern(ctx, p, changed) {
  const lit = !changed('stone');
  if (lit) {
    const glow = ctx.createRadialGradient(118, 436, 6, 118, 436, 84);
    glow.addColorStop(0, 'rgba(255,205,120,0.65)');
    glow.addColorStop(1, 'rgba(255,205,120,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(28, 346, 180, 180);
  }
  ctx.fillStyle = '#7e8b96';
  ctx.fillRect(92, 500, 52, 14);            // base
  ctx.fillRect(110, 458, 16, 44);           // pillar
  ctx.fillRect(96, 450, 44, 10);            // platform
  ctx.fillRect(98, 414, 40, 38);            // fire box
  ctx.fillStyle = lit ? p.glow : '#2c343c';
  ctx.fillRect(108, 422, 20, 22);
  if (lit) circle(ctx, 118, 433, 6, '#fff3d0');
  ctx.fillStyle = '#6d7a86';
  ctx.beginPath();                           // cap
  ctx.moveTo(84, 416);
  ctx.quadraticCurveTo(118, 388, 152, 416);
  ctx.lineTo(142, 422);
  ctx.lineTo(94, 422);
  ctx.closePath();
  ctx.fill();
  ellipse(ctx, 118, 402, 30, 8, '#eef4f6');
  circle(ctx, 118, 390, 7, '#7e8b96');
  ellipse(ctx, 118, 385, 8, 4, '#eef4f6');
}

function drawSnowman(ctx, p, changed) {
  ellipse(ctx, 248, 502, 44, 12, 'rgba(120,145,168,0.35)');
  circle(ctx, 248, 482, 34, '#f4f8fa');
  circle(ctx, 248, 430, 24, '#fafcfd');
  const scarf = changed('scarf') ? '#3a6ea8' : '#c8432b';
  ctx.strokeStyle = scarf;
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.arc(248, 450, 21, 0.25, Math.PI - 0.25);
  ctx.stroke();
  ctx.fillStyle = scarf;
  ctx.fillRect(262, 452, 13, 34);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(262, 478, 13, 4);
  circle(ctx, 240, 426, 2.8, '#22303c');
  circle(ctx, 256, 426, 2.8, '#22303c');
  ctx.beginPath();
  ctx.moveTo(248, 432);
  ctx.lineTo(272, 437);
  ctx.lineTo(248, 440);
  ctx.closePath();
  ctx.fillStyle = '#e07f2e';
  ctx.fill();
  ctx.strokeStyle = '#5a4030';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(218, 472);
  ctx.lineTo(188, 448);
  ctx.moveTo(196, 456);
  ctx.lineTo(186, 440);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(278, 472);
  ctx.lineTo(306, 450);
  ctx.stroke();
  circle(ctx, 248, 476, 3.4, '#22303c');
  circle(ctx, 248, 492, 3.4, '#22303c');
  ellipse(ctx, 248, 408, 17, 6, '#ffffff');
}

function drawKoi(ctx, x, y, angle, body, patch) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(-26, 0);
  ctx.quadraticCurveTo(-40, -13, -46, -4);
  ctx.quadraticCurveTo(-40, 2, -46, 10);
  ctx.quadraticCurveTo(-38, 12, -26, 4);
  ctx.closePath();
  ctx.fillStyle = body;
  ctx.globalAlpha = 0.75;
  ctx.fill();
  ctx.globalAlpha = 1;
  ellipse(ctx, 0, 0, 30, 12.5, body);
  ellipse(ctx, 8, -3, 13, 7, patch);
  ellipse(ctx, -12, 4, 9, 5.5, patch);
  circle(ctx, 22, -4, 2.4, '#1c2830');
  ctx.restore();
}

function drawPond(ctx, p, changed, time) {
  ellipse(ctx, 442, 508, 138, 60, p.pondDeep);
  ellipse(ctx, 442, 504, 130, 55, p.pond);
  const rand = seeded(4242);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 7; i++) {
    const x = 350 + rand() * 180;
    const y = 472 + rand() * 66;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 22 + rand() * 30, y + (rand() - 0.5) * 6);
    ctx.stroke();
  }
  // Lily pads, and the lotus that may be missing.
  ellipse(ctx, 362, 528, 26, 11, '#4a7d5a');
  ellipse(ctx, 520, 486, 22, 9, '#558a64');
  ellipse(ctx, 402, 472, 17, 7, '#4a7d5a');
  if (!changed('lotus')) {
    for (const [dx, dy, rot] of [[-11, 2, -0.7], [0, -4, 0], [11, 2, 0.7], [-6, 5, -0.35], [6, 5, 0.35]]) {
      ellipse(ctx, 362 + dx, 518 + dy, 7, 13, '#f0a8bc', rot);
    }
    circle(ctx, 362, 518, 5, '#ffd98a');
  }
  const drift = Math.sin(time / 2200) * 5;
  drawKoi(ctx, 408 + drift, 492, 0.25, '#e8e2d4', '#c8432b');
  drawKoi(ctx, 492 - drift, 530, Math.PI - 0.3, '#d8dde2', '#3a4a58');
  if (changed('koi')) drawKoi(ctx, 458, 498, -0.5, '#e07f2e', '#f6e3c8');
  // Snow rim and reeds.
  ctx.strokeStyle = 'rgba(240,247,250,0.95)';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.ellipse(442, 506, 134, 57, 0, Math.PI * 0.95, Math.PI * 1.95);
  ctx.stroke();
  ctx.strokeStyle = '#6a7d4e';
  ctx.lineWidth = 3;
  for (const x of [322, 332, 556, 566]) {
    ctx.beginPath();
    ctx.moveTo(x, 512);
    ctx.quadraticCurveTo(x - 4, 472, x + 3, 448);
    ctx.stroke();
    ellipse(ctx, x + 3, 446, 4, 10, '#8a6a42');
  }
}

function drawSnowfall(ctx, time) {
  const rand = seeded(13579);
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (let i = 0; i < 90; i++) {
    const baseX = rand() * 580;
    const speed = 14 + rand() * 26;
    const y = (rand() * 580 + (time / 1000) * speed) % 580;
    const x = baseX + Math.sin(time / 1300 + i * 2.1) * 9;
    ctx.globalAlpha = 0.35 + rand() * 0.6;
    circle(ctx, x, y, 1.2 + rand() * 2.2, 'rgba(255,255,255,0.9)');
  }
  ctx.globalAlpha = 1;
}

export function drawCourt(ctx, ox, oy, level, side, time) {
  const p = level.palette;
  const changed = (id) => side === 'right' && level.differences.includes(id);
  ctx.save();
  ctx.translate(ox, oy);
  ctx.beginPath();
  ctx.rect(0, 0, 580, 580);
  ctx.clip();
  drawSky(ctx, p, changed, time);
  drawGround(ctx, p);
  drawFenceAndFriends(ctx, p, changed);
  drawPlumTree(ctx, p, changed);
  drawStoneLantern(ctx, p, changed);
  drawSnowman(ctx, p, changed);
  drawPond(ctx, p, changed, time);
  drawWindChime(ctx, p, changed, time);
  drawHangingLantern(ctx, p, changed, time);
  drawEave(ctx, p);
  drawSnowfall(ctx, time);
  ctx.restore();
}
