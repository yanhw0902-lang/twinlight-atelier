// Twinlight Atelier — original code-drawn scenes.
// Every picture is painted with Canvas 2D primitives at runtime; no image
// assets, no fonts, no network. Each level paints the same scene twice; the
// right-hand copy receives a Set of "altered" difference ids and the painter
// branches on them, so a difference is a real change in the artwork (a colour
// swapped, an object missing, a clock showing another time), never a sticker
// pasted on top.

export const W = 800;
export const H = 600;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function ellipse(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function poly(ctx, pts, fill) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function line(ctx, x1, y1, x2, y2, stroke, width = 3, cap = 'round') {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.lineCap = cap; ctx.stroke();
}
function grad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [o, c] of stops) g.addColorStop(o, c);
  return g;
}
function shadow(ctx, x, y, rx, alpha = 0.16) {
  ellipse(ctx, x, y, rx, rx * 0.22, `rgba(40,25,60,${alpha})`);
}
function cloud(ctx, x, y, s, fill = 'rgba(255,255,255,.92)') {
  ellipse(ctx, x, y, 46 * s, 20 * s, fill);
  ellipse(ctx, x - 34 * s, y + 6 * s, 32 * s, 15 * s, fill);
  ellipse(ctx, x + 36 * s, y + 6 * s, 34 * s, 16 * s, fill);
  ellipse(ctx, x + 2 * s, y - 13 * s, 30 * s, 17 * s, fill);
}
function bird(ctx, x, y, s, stroke) {
  ctx.beginPath();
  ctx.arc(x - 9 * s, y, 9 * s, Math.PI * 1.15, Math.PI * 1.95);
  ctx.arc(x + 9 * s, y, 9 * s, Math.PI * 1.05, Math.PI * 1.85);
  ctx.strokeStyle = stroke; ctx.lineWidth = 2.6 * s; ctx.lineCap = 'round'; ctx.stroke();
}
function star(ctx, x, y, r, fill, rot = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = rot + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}
function heart(ctx, x, y, s, fill) {
  ctx.beginPath();
  ctx.moveTo(x, y + 14 * s);
  ctx.bezierCurveTo(x - 26 * s, y - 4 * s, x - 14 * s, y - 24 * s, x, y - 10 * s);
  ctx.bezierCurveTo(x + 14 * s, y - 24 * s, x + 26 * s, y - 4 * s, x, y + 14 * s);
  ctx.fillStyle = fill; ctx.fill();
}
function flower(ctx, x, y, s, petal, centre = '#ffd166') {
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    ellipse(ctx, x + Math.cos(a) * 8 * s, y + Math.sin(a) * 8 * s, 7 * s, 5 * s, petal, a);
  }
  circle(ctx, x, y, 4.6 * s, centre);
}
function windowPane(ctx, x, y, w, h, lit, frame = '#5b4636') {
  rr(ctx, x - 4, y - 4, w + 8, h + 8, 6); ctx.fillStyle = frame; ctx.fill();
  rr(ctx, x, y, w, h, 3);
  ctx.fillStyle = lit ? grad(ctx, x, y, x, y + h, [[0, '#ffe9a8'], [1, '#ffb85c']])
                      : grad(ctx, x, y, x + w, y + h, [[0, '#bfe3f2'], [0.55, '#8fc7e8'], [1, '#cfeef7']]);
  ctx.fill();
  line(ctx, x + w / 2, y, x + w / 2, y + h, frame, 4);
  line(ctx, x, y + h / 2, x + w, y + h / 2, frame, 4);
  if (!lit) { // glass shine
    ctx.save(); rr(ctx, x, y, w, h, 3); ctx.clip();
    poly(ctx, [[x + w * 0.12, y + h], [x + w * 0.45, y], [x + w * 0.68, y], [x + w * 0.35, y + h]], 'rgba(255,255,255,.35)');
    ctx.restore();
  }
}
function lampPost(ctx, x, yBase, lit, hgt = 150) {
  line(ctx, x, yBase, x, yBase - hgt, '#33414f', 7);
  line(ctx, x, yBase - hgt, x + 26, yBase - hgt - 8, '#33414f', 6);
  if (lit) {
    const g = ctx.createRadialGradient(x + 30, yBase - hgt - 2, 2, x + 30, yBase - hgt - 2, 62);
    g.addColorStop(0, 'rgba(255,214,120,.85)'); g.addColorStop(1, 'rgba(255,214,120,0)');
    circle(ctx, x + 30, yBase - hgt - 2, 62, g);
  }
  poly(ctx, [[x + 16, yBase - hgt - 18], [x + 44, yBase - hgt - 18], [x + 38, yBase - hgt + 14], [x + 22, yBase - hgt + 14]], '#33414f');
  circle(ctx, x + 30, yBase - hgt - 2, 10, lit ? '#ffe29a' : '#aebfc9');
  rr(ctx, x - 12, yBase - 8, 24, 10, 3); ctx.fillStyle = '#33414f'; ctx.fill();
}
function tree(ctx, x, yBase, s, leaf, fruit, fruitCount = 7) {
  poly(ctx, [[x - 9 * s, yBase], [x - 4 * s, yBase - 78 * s], [x + 5 * s, yBase - 78 * s], [x + 10 * s, yBase]], '#7a5230');
  line(ctx, x, yBase - 62 * s, x - 34 * s, yBase - 96 * s, '#7a5230', 8 * s);
  line(ctx, x, yBase - 70 * s, x + 36 * s, yBase - 104 * s, '#7a5230', 8 * s);
  const blobs = [[0, -138, 58], [-46, -108, 42], [46, -110, 44], [-18, -160, 40], [24, -158, 38]];
  for (const [dx, dy, r] of blobs) circle(ctx, x + dx * s, yBase + dy * s, r * s, leaf);
  for (const [dx, dy, r] of blobs) circle(ctx, x + (dx - 12) * s, yBase + (dy - 14) * s, r * 0.55 * s, 'rgba(255,255,255,.14)');
  const spots = [[-38, -128], [18, -172], [48, -118], [-8, -104], [30, -146], [-56, -96], [4, -132], [58, -140]];
  for (let i = 0; i < Math.min(fruitCount, spots.length); i++) {
    const [dx, dy] = spots[i];
    circle(ctx, x + dx * s, yBase + dy * s, 7 * s, fruit);
    circle(ctx, x + (dx - 2) * s, yBase + (dy - 2) * s, 2.2 * s, 'rgba(255,255,255,.7)');
  }
}
function cat(ctx, x, y, s, fur = '#f4a259', stripe = '#bc6c25') {
  ellipse(ctx, x, y, 26 * s, 15 * s, fur);                       // body
  circle(ctx, x + 24 * s, y - 12 * s, 14 * s, fur);              // head
  poly(ctx, [[x + 13 * s, y - 22 * s], [x + 17 * s, y - 36 * s], [x + 24 * s, y - 24 * s]], fur);
  poly(ctx, [[x + 26 * s, y - 25 * s], [x + 33 * s, y - 36 * s], [x + 36 * s, y - 21 * s]], fur);
  ctx.beginPath();                                              // tail curl
  ctx.arc(x - 30 * s, y - 8 * s, 13 * s, Math.PI * 0.4, Math.PI * 1.7);
  ctx.strokeStyle = fur; ctx.lineWidth = 7 * s; ctx.lineCap = 'round'; ctx.stroke();
  for (let i = -1; i <= 1; i++) line(ctx, x + i * 11 * s, y - 13 * s, x + i * 11 * s - 3 * s, y + 2 * s, stripe, 3.4 * s);
  circle(ctx, x + 28 * s, y - 13 * s, 2 * s, '#263238');
  circle(ctx, x + 36 * s, y - 8 * s, 2.4 * s, '#e76f8a');
  line(ctx, x + 14 * s, y + 12 * s, x + 30 * s, y + 12 * s, fur, 6 * s);
}

/* ------------------------------------------------------------------ */
/* Level 1 — Bakery Lane, a sunny morning street                       */
/* ------------------------------------------------------------------ */
function paintBakery(ctx, alt) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, H, [[0, '#7ec8f7'], [0.55, '#cdeffd'], [1, '#fff3d6']]);
  ctx.fillRect(0, 0, W, H);

  // sun (difference: rays) -------------------------------------------
  const sx = 692, sy = 86;
  if (!alt.has('sun-rays')) {
    ctx.save(); ctx.translate(sx, sy);
    for (let i = 0; i < 12; i++) {
      ctx.rotate(Math.PI / 6);
      poly(ctx, [[0, -64], [7, -44], [-7, -44]], 'rgba(255,196,64,.85)');
    }
    ctx.restore();
  }
  circle(ctx, sx, sy, 40, '#ffd166');
  circle(ctx, sx, sy, 33, '#ffe29a');
  circle(ctx, sx - 11, sy - 4, 3.4, '#8a5a19'); circle(ctx, sx + 11, sy - 4, 3.4, '#8a5a19');
  ctx.beginPath(); ctx.arc(sx, sy + 4, 13, Math.PI * 0.15, Math.PI * 0.85);
  ctx.strokeStyle = '#8a5a19'; ctx.lineWidth = 3.4; ctx.lineCap = 'round'; ctx.stroke();
  ellipse(ctx, sx - 20, sy + 8, 7, 4.4, 'rgba(244,130,110,.65)');
  ellipse(ctx, sx + 20, sy + 8, 7, 4.4, 'rgba(244,130,110,.65)');

  cloud(ctx, 128, 74, 1); cloud(ctx, 392, 52, 0.75); cloud(ctx, 560, 118, 0.6, 'rgba(255,255,255,.8)');
  bird(ctx, 268, 108, 1, '#3d5a73'); bird(ctx, 322, 84, 0.8, '#3d5a73');
  if (!alt.has('bird')) bird(ctx, 470, 140, 0.9, '#3d5a73');   // difference: third bird

  // distant rooftops
  poly(ctx, [[0, 300], [90, 238], [190, 300]], '#a8c6dd');
  poly(ctx, [[560, 300], [680, 224], [800, 300]], '#9dbfdd');
  ctx.fillStyle = '#bcd6e8'; ctx.fillRect(0, 292, W, 40);

  // left house (blue) -------------------------------------------------
  ctx.fillStyle = '#fdf6e9'; ctx.fillRect(28, 300, 196, 196);
  poly(ctx, [[12, 306], [126, 214], [240, 306]], '#e76f51');
  poly(ctx, [[12, 306], [126, 214], [240, 306], [222, 306], [126, 232], [30, 306]], '#c8553d');
  rr(ctx, 176, 232, 26, 48, 4); ctx.fillStyle = '#b08968'; ctx.fill(); // chimney
  ellipse(ctx, 189, 218, 12, 8, 'rgba(255,255,255,.85)');
  ellipse(ctx, 200, 200, 16, 10, 'rgba(255,255,255,.7)');
  windowPane(ctx, 52, 330, 52, 62, false);
  windowPane(ctx, 146, 330, 52, 62, alt.has('window-lit'));      // difference: lit window
  // door + step
  rr(ctx, 96, 410, 56, 86, 24); ctx.fillStyle = '#2a9d8f'; ctx.fill();
  rr(ctx, 104, 418, 40, 34, 16); ctx.fillStyle = '#8fd8cf'; ctx.fill();
  circle(ctx, 140, 456, 4.4, '#ffd166');
  ctx.fillStyle = '#cbb79b'; ctx.fillRect(86, 494, 76, 10);
  // flower boxes
  for (const fx of [52, 146]) {
    rr(ctx, fx - 4, 394, 60, 16, 4); ctx.fillStyle = '#8a5a3b'; ctx.fill();
    flower(ctx, fx + 8, 390, 0.9, '#ef6f9c'); flower(ctx, fx + 26, 386, 1, '#f4a259');
    flower(ctx, fx + 44, 390, 0.9, '#c77dff');
  }

  // bakery (centre) ---------------------------------------------------
  ctx.fillStyle = '#fff1dc'; ctx.fillRect(252, 286, 296, 210);
  poly(ctx, [[236, 292], [400, 196], [564, 292]], '#9d4edd');
  poly(ctx, [[236, 292], [400, 196], [564, 292], [542, 292], [400, 214], [258, 292]], '#7b2cbf');
  // round attic window with the cat (difference: cat)
  circle(ctx, 400, 262, 30, '#5b4636'); circle(ctx, 400, 262, 24, '#bfe3f2');
  line(ctx, 400, 238, 400, 286, '#5b4636', 4); line(ctx, 376, 262, 424, 262, '#5b4636', 4);
  if (!alt.has('cat')) cat(ctx, 388, 282, 0.62);
  // hanging sign (difference: croissant swirl vs star)
  line(ctx, 286, 300, 286, 330, '#5b4636', 5); line(ctx, 286, 302, 330, 302, '#5b4636', 5);
  line(ctx, 324, 302, 324, 322, '#5b4636', 3);
  circle(ctx, 324, 348, 27, '#8a5a3b'); circle(ctx, 324, 348, 21, '#fff3d6');
  if (alt.has('sign')) star(ctx, 324, 348, 14, '#e76f51');
  else {
    ctx.beginPath(); ctx.arc(324, 348, 12, Math.PI * 0.2, Math.PI * 1.75);
    ctx.strokeStyle = '#d98e4a'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.stroke();
    circle(ctx, 324, 348, 4.6, '#b96a25');
  }
  // awning (difference: stripe colour)
  const awnA = alt.has('awning') ? '#2a9d8f' : '#e63946';
  for (let i = 0; i < 8; i++) {
    const x = 268 + i * 33;
    poly(ctx, [[x, 356], [x + 33, 356], [x + 27, 398], [x + 6, 398]], i % 2 ? '#fff8ec' : awnA);
    ellipse(ctx, x + 16.5, 398, 13.5, 7, i % 2 ? '#fff8ec' : awnA);
  }
  // shop window with bread shelves
  rr(ctx, 282, 404, 150, 92, 8); ctx.fillStyle = '#5b4636'; ctx.fill();
  rr(ctx, 288, 410, 138, 80, 5); ctx.fillStyle = '#ffe9c4'; ctx.fill();
  for (let shelf = 0; shelf < 2; shelf++) {
    const y = 444 + shelf * 34;
    ctx.fillStyle = '#b08968'; ctx.fillRect(292, y + 12, 130, 5);
    for (let i = 0; i < 4; i++) {
      const bx = 308 + i * 33;
      ellipse(ctx, bx, y + 4, 13, 8.4, shelf ? '#e0a458' : '#c97b3f');
      line(ctx, bx - 6, y, bx - 2, y + 6, 'rgba(120,70,25,.55)', 2.4);
      line(ctx, bx + 1, y - 1, bx + 5, y + 5, 'rgba(120,70,25,.55)', 2.4);
    }
  }
  // bakery door + clock (difference: clock hands)
  rr(ctx, 456, 404, 64, 92, 8); ctx.fillStyle = '#7b2cbf'; ctx.fill();
  windowPane(ctx, 468, 416, 40, 44, true, '#4a1d73');
  circle(ctx, 510, 452, 4.4, '#ffd166');
  circle(ctx, 488, 330, 25, '#5b4636'); circle(ctx, 488, 330, 20, '#fffdf5');
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    circle(ctx, 488 + Math.sin(a) * 16, 330 - Math.cos(a) * 16, 1.7, '#8a7a63');
  }
  if (alt.has('clock')) { line(ctx, 488, 330, 488, 316, '#333', 4); line(ctx, 488, 330, 500, 336, '#333', 3.4); }
  else { line(ctx, 488, 330, 479, 319, '#333', 4); line(ctx, 488, 330, 488, 314, '#333', 3.4); }
  circle(ctx, 488, 330, 3, '#e63946');

  // right house (pink) + bunting --------------------------------------
  ctx.fillStyle = '#ffe5ec'; ctx.fillRect(576, 318, 196, 178);
  poly(ctx, [[560, 324], [674, 238], [788, 324]], '#4361ee');
  poly(ctx, [[560, 324], [674, 238], [788, 324], [770, 324], [674, 256], [578, 324]], '#3a0ca3');
  windowPane(ctx, 600, 348, 50, 58, false);
  windowPane(ctx, 694, 348, 50, 58, false);
  rr(ctx, 646, 424, 56, 72, 22); ctx.fillStyle = '#e63946'; ctx.fill();
  circle(ctx, 690, 462, 4.2, '#ffd166');
  heart(ctx, 674, 446, 0.8, '#fff3d6');
  // bunting across the street (difference: one flag colour)
  ctx.beginPath(); ctx.moveTo(224, 330); ctx.quadraticCurveTo(400, 384, 576, 330);
  ctx.strokeStyle = 'rgba(90,70,50,.7)'; ctx.lineWidth = 2.6; ctx.stroke();
  const flagCols = ['#ef6f9c', '#ffd166', '#2a9d8f', '#4361ee', '#f4a259', '#c77dff', '#ef6f9c', '#ffd166', '#2a9d8f'];
  for (let i = 0; i < 9; i++) {
    const t = (i + 0.5) / 9;
    const x = 224 + (576 - 224) * t;
    const y = 330 + 2 * t * (1 - t) * 54;
    const col = (i === 4 && alt.has('bunting')) ? '#e63946' : flagCols[i];
    poly(ctx, [[x - 13, y], [x + 13, y], [x, y + 26]], col);
  }

  // ground / street -----------------------------------------------------
  ctx.fillStyle = grad(ctx, 0, 496, 0, H, [[0, '#f2d8a7'], [1, '#e3b978']]);
  ctx.fillRect(0, 496, W, H - 496);
  ctx.fillStyle = '#d9c39a'; ctx.fillRect(0, 496, W, 12);
  for (let i = 0; i < 14; i++) ellipse(ctx, 36 + i * 56, 548 + (i % 3) * 18, 20, 6, 'rgba(160,120,70,.35)');
  shadow(ctx, 126, 502, 110); shadow(ctx, 400, 502, 150); shadow(ctx, 674, 502, 110);

  // apple tree (difference: fruit colour) ------------------------------
  tree(ctx, 92, 540, 0.92, '#57a773', alt.has('apples') ? '#ffd166' : '#e63946', 8);
  shadow(ctx, 92, 544, 64);

  // bicycle with flower basket (difference: basket flowers) -----------
  const bx = 618, by = 528;
  shadow(ctx, bx + 34, by + 34, 76);
  for (const wx of [bx, bx + 76]) {
    circle(ctx, wx, by + 22, 24, null);
    ctx.beginPath(); ctx.arc(wx, by + 22, 24, 0, Math.PI * 2);
    ctx.strokeStyle = '#33414f'; ctx.lineWidth = 5; ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI;
      line(ctx, wx - Math.cos(a) * 22, by + 22 - Math.sin(a) * 22, wx + Math.cos(a) * 22, by + 22 + Math.sin(a) * 22, 'rgba(90,110,130,.6)', 2);
    }
    circle(ctx, wx, by + 22, 4.4, '#33414f');
  }
  line(ctx, bx, by + 22, bx + 34, by - 12, '#e63946', 6);
  line(ctx, bx + 34, by - 12, bx + 68, by - 8, '#e63946', 6);
  line(ctx, bx + 68, by - 8, bx + 76, by + 22, '#e63946', 6);
  line(ctx, bx + 34, by - 12, bx + 40, by + 22, '#e63946', 6);
  line(ctx, bx + 40, by + 22, bx + 76, by + 22, '#e63946', 5);
  line(ctx, bx + 30, by - 16, bx + 44, by - 16, '#5b4636', 7);      // saddle
  line(ctx, bx + 68, by - 8, bx + 74, by - 24, '#33414f', 5);       // handlebar stem
  poly(ctx, [[bx + 78, by - 26], [bx + 112, by - 26], [bx + 104, by + 2], [bx + 84, by + 2]], '#b08968');
  const basketCol = alt.has('basket') ? '#4361ee' : '#ef6f9c';
  flower(ctx, bx + 86, by - 30, 1, basketCol); flower(ctx, bx + 98, by - 34, 1.1, '#ffd166');
  flower(ctx, bx + 108, by - 28, 0.95, basketCol);

  lampPost(ctx, 238, 540, alt.has('lamp'), 132);                    // difference: lamp lit
  // crates of oranges by the bakery
  for (const [cx, cy] of [[452, 512], [452, 486], [500, 512]]) {
    rr(ctx, cx, cy, 44, 26, 4); ctx.fillStyle = '#a9744f'; ctx.fill();
    line(ctx, cx, cy + 9, cx + 44, cy + 9, '#8a5a3b', 3); line(ctx, cx, cy + 18, cx + 44, cy + 18, '#8a5a3b', 3);
    circle(ctx, cx + 11, cy - 2, 8, '#f4842c'); circle(ctx, cx + 24, cy - 5, 8, '#ffa04d'); circle(ctx, cx + 35, cy - 2, 8, '#f4842c');
  }
  // foreground flowers
  for (let i = 0; i < 12; i++) {
    const fx = 24 + i * 66 + (i % 2) * 18, fy = 578 - (i % 3) * 7;
    line(ctx, fx, fy + 14, fx, fy, '#4e9a51', 3);
    flower(ctx, fx, fy - 4, 0.8, ['#ef6f9c', '#ffd166', '#c77dff', '#ffffff'][i % 4]);
  }
}

/* ------------------------------------------------------------------ */
/* Level 2 — Harbor at dusk                                            */
/* ------------------------------------------------------------------ */
function paintHarbor(ctx, alt) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, H, [[0, '#2b2d5c'], [0.42, '#7b4b94'], [0.68, '#e76f8a'], [0.82, '#ffb26b']]);
  ctx.fillRect(0, 0, W, H);
  // stars
  const stars = [[60, 60], [150, 110], [240, 44], [340, 88], [430, 40], [520, 96], [610, 52], [720, 120], [110, 170], [660, 170], [300, 150], [760, 60]];
  for (const [x, y] of stars) star(ctx, x, y, 5, 'rgba(255,244,214,.9)');
  // moon (difference: crescent vs full)
  circle(ctx, 72, 84, 34, '#fdf3d8');
  if (!alt.has('moon')) circle(ctx, 90, 74, 30, '#37306b');
  else { circle(ctx, 58, 72, 6, 'rgba(210,190,150,.6)'); circle(ctx, 82, 96, 4.6, 'rgba(210,190,150,.6)'); }
  cloud(ctx, 330, 120, 0.9, 'rgba(90,70,130,.55)');
  cloud(ctx, 600, 84, 0.8, 'rgba(90,70,130,.5)');
  bird(ctx, 452, 150, 1, '#2e2a52'); bird(ctx, 512, 124, 0.85, '#2e2a52');
  if (!alt.has('gull')) bird(ctx, 396, 182, 0.9, '#2e2a52');       // difference: gull

  // sea
  ctx.fillStyle = grad(ctx, 0, 400, 0, H, [[0, '#f2a65a'], [0.16, '#7d5ba6'], [0.5, '#33477d'], [1, '#1d2b53']]);
  ctx.fillRect(0, 400, W, H - 400);
  // sun path shimmer
  for (let i = 0; i < 26; i++) {
    const y = 412 + i * 7.4, wdt = 26 + i * 4.6 + (i % 3) * 14;
    rr(ctx, 400 - wdt / 2 + ((i * 37) % 40) - 20, y, wdt, 3.4, 2);
    ctx.fillStyle = `rgba(255,190,110,${0.5 - i * 0.014})`; ctx.fill();
  }
  for (let i = 0; i < 34; i++) {
    const x = (i * 97) % 780 + 10, y = 420 + ((i * 53) % 160);
    rr(ctx, x, y, 22 + (i % 4) * 9, 3, 2);
    ctx.fillStyle = 'rgba(190,220,255,.28)'; ctx.fill();
  }

  // headland + lighthouse ---------------------------------------------
  poly(ctx, [[0, 600], [0, 452], [120, 408], [238, 428], [300, 600]], '#26324f');
  poly(ctx, [[0, 470], [110, 426], [226, 444], [268, 600], [0, 600]], '#2f3d5e');
  const lx = 128;
  // beam (difference: beam on/off)
  if (!alt.has('beam')) {
    const bg = ctx.createLinearGradient(lx + 18, 196, 560, 120);
    bg.addColorStop(0, 'rgba(255,236,170,.75)'); bg.addColorStop(1, 'rgba(255,236,170,0)');
    poly(ctx, [[lx + 16, 182], [580, 96], [580, 196], [lx + 16, 212]], bg);
  }
  // tower stripes (difference: stripe colour)
  const stripe = alt.has('stripes') ? '#2a9d8f' : '#e63946';
  for (let i = 0; i < 5; i++) {
    const y0 = 416 - i * 44, w0 = 62 - i * 5, w1 = 62 - (i + 1) * 5;
    poly(ctx, [[lx - w0 / 2, y0], [lx + w0 / 2, y0], [lx + w1 / 2, y0 - 44], [lx - w1 / 2, y0 - 44]],
      i % 2 ? '#fdf6e9' : stripe);
  }
  rr(ctx, lx - 24, 168, 48, 30, 4); ctx.fillStyle = '#33414f'; ctx.fill();   // gallery
  rr(ctx, lx - 16, 174, 32, 20, 3); ctx.fillStyle = '#ffe29a'; ctx.fill();   // lamp room
  poly(ctx, [[lx - 28, 170], [lx, 138], [lx + 28, 170]], '#26324f');         // roof
  circle(ctx, lx, 134, 5, '#ffd166');
  windowPane(ctx, lx - 10, 300, 20, 28, true, '#33414f');
  rr(ctx, lx - 13, 376, 26, 42, 10); ctx.fillStyle = '#33414f'; ctx.fill();
  // keeper's cottage (difference: window lit)
  ctx.fillStyle = '#f4e9d8'; ctx.fillRect(196, 392, 104, 66);
  poly(ctx, [[186, 396], [248, 352], [310, 396]], '#8a4b3a');
  windowPane(ctx, 212, 408, 30, 32, !alt.has('cottage'), '#5b4636');
  rr(ctx, 262, 410, 28, 48, 6); ctx.fillStyle = '#5b7a99'; ctx.fill();
  rr(ctx, 276, 360, 16, 30, 3); ctx.fillStyle = '#a9744f'; ctx.fill();
  ellipse(ctx, 284, 348, 9, 6, 'rgba(255,255,255,.55)');
  ellipse(ctx, 294, 332, 12, 8, 'rgba(255,255,255,.4)');

  // sailboat (difference: sail colour, flag) ---------------------------
  const bx = 468, by = 452;
  shadow(ctx, bx + 40, by + 66, 96, 0.22);
  line(ctx, bx + 40, by - 118, bx + 40, by + 26, '#5b4636', 6);              // mast
  const sail = alt.has('sail') ? '#ffd166' : '#fdf6e9';
  poly(ctx, [[bx + 46, by - 112], [bx + 46, by + 18], [bx + 118, by + 18]], sail);
  poly(ctx, [[bx + 34, by - 100], [bx + 34, by + 18], [bx - 34, by + 18]], alt.has('sail') ? '#fdf6e9' : '#ffd166');
  ctx.beginPath(); ctx.moveTo(bx + 46, by - 112); ctx.lineTo(bx + 46, by + 18); ctx.lineTo(bx + 118, by + 18);
  ctx.strokeStyle = 'rgba(120,90,60,.5)'; ctx.lineWidth = 2.4; ctx.stroke();
  if (!alt.has('flag')) poly(ctx, [[bx + 40, by - 118], [bx + 74, by - 108], [bx + 40, by - 97]], '#e63946');
  else poly(ctx, [[bx + 40, by - 118], [bx + 74, by - 108], [bx + 40, by - 97]], '#2a9d8f');
  poly(ctx, [[bx - 58, by + 26], [bx + 138, by + 26], [bx + 112, by + 58], [bx - 30, by + 58]], '#8a4b3a');
  poly(ctx, [[bx - 58, by + 26], [bx + 138, by + 26], [bx + 130, by + 38], [bx - 48, by + 38]], '#a85f47');
  circle(ctx, bx + 6, by + 44, 7, '#fdf6e9'); circle(ctx, bx + 40, by + 44, 7, '#fdf6e9'); circle(ctx, bx + 74, by + 44, 7, '#fdf6e9');
  cat(ctx, bx + 92, by + 14, 0.66, '#5b6470', '#39424e');                    // ship's cat
  // reflection
  ellipse(ctx, bx + 40, by + 78, 92, 9, 'rgba(255,180,120,.35)');

  // small rowboat (difference: oar) ------------------------------------
  const rx = 676, ry = 516;
  poly(ctx, [[rx - 56, ry], [rx + 62, ry], [rx + 42, ry + 26], [rx - 36, ry + 26]], '#2a9d8f');
  poly(ctx, [[rx - 56, ry], [rx + 62, ry], [rx + 56, ry + 9], [rx - 48, ry + 9]], '#21867a');
  line(ctx, rx - 30, ry + 2, rx + 34, ry + 2, '#8a5a3b', 6);
  if (!alt.has('oar')) {
    line(ctx, rx + 18, ry - 4, rx + 64, ry + 30, '#b08968', 6);
    ellipse(ctx, rx + 68, ry + 34, 13, 6, '#b08968', 0.7);
  }
  circle(ctx, rx - 14, ry - 12, 13, '#e76f51');                              // lantern buoy ball
  line(ctx, rx - 14, ry - 24, rx - 14, ry - 2, '#5b4636', 3);

  // buoy (difference: stripes) -----------------------------------------
  const ux = 330, uy = 540;
  ellipse(ctx, ux, uy + 26, 34, 7, 'rgba(190,220,255,.3)');
  poly(ctx, [[ux - 20, uy + 22], [ux + 20, uy + 22], [ux + 12, uy - 16], [ux - 12, uy - 16]], alt.has('buoy') ? '#ffd166' : '#e63946');
  ctx.fillStyle = '#fdf6e9'; ctx.fillRect(ux - 16, uy - 2, 32, 9);
  circle(ctx, ux, uy - 24, 7, '#ffe29a');
  line(ctx, ux, uy - 16, ux, uy - 20, '#33414f', 4);

  // pier + crates + lamp -------------------------------------------------
  ctx.fillStyle = '#4a3a2c'; ctx.fillRect(560, 430, 240, 14);
  for (let i = 0; i < 5; i++) ctx.fillRect(578 + i * 48, 444, 12, 66);
  for (let i = 0; i < 8; i++) line(ctx, 566 + i * 30, 430, 566 + i * 30, 444, 'rgba(0,0,0,.35)', 3);
  for (const [cx, cy] of [[596, 404], [596, 378], [640, 404]]) {
    rr(ctx, cx, cy, 42, 26, 3); ctx.fillStyle = '#a9744f'; ctx.fill();
    line(ctx, cx, cy + 8, cx + 42, cy + 8, '#8a5a3b', 3); line(ctx, cx, cy + 17, cx + 42, cy + 17, '#8a5a3b', 3);
  }
  circle(ctx, 617, 372, 9, '#f4842c'); circle(ctx, 632, 374, 8, '#ffa04d');
  lampPost(ctx, 724, 432, true, 104);
  // barrels
  for (const bxr of [700, 736]) {
    rr(ctx, bxr, 396, 30, 36, 8); ctx.fillStyle = '#7a5230'; ctx.fill();
    line(ctx, bxr, 406, bxr + 30, 406, '#5b4636', 4); line(ctx, bxr, 420, bxr + 30, 420, '#5b4636', 4);
  }
}

/* ------------------------------------------------------------------ */
/* Level 3 — The Night Greenhouse                                      */
/* ------------------------------------------------------------------ */
function paintGreenhouse(ctx, alt) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, H, [[0, '#0e2a2e'], [0.6, '#14424a'], [1, '#1d5c4d']]);
  ctx.fillRect(0, 0, W, H);
  const stars = [[70, 54], [180, 96], [300, 40], [420, 78], [540, 44], [650, 92], [740, 48], [120, 150], [700, 150]];
  for (const [x, y] of stars) star(ctx, x, y, 4.6, 'rgba(255,244,214,.85)');
  circle(ctx, 716, 84, 27, '#fdf3d8');
  circle(ctx, 730, 76, 24, '#123a40');

  // glass dome ----------------------------------------------------------
  const domeGrad = grad(ctx, 0, 90, 0, 520, [[0, 'rgba(170,230,220,.20)'], [1, 'rgba(170,230,220,.05)']]);
  ctx.beginPath(); ctx.arc(400, 520, 372, Math.PI, 0); ctx.closePath();
  ctx.fillStyle = domeGrad; ctx.fill();
  ctx.strokeStyle = 'rgba(190,240,230,.75)'; ctx.lineWidth = 5; ctx.stroke();
  for (const r of [300, 224, 148]) {
    ctx.beginPath(); ctx.arc(400, 520, r, Math.PI, 0);
    ctx.strokeStyle = 'rgba(190,240,230,.4)'; ctx.lineWidth = 3; ctx.stroke();
  }
  for (let i = 0; i <= 6; i++) {
    const a = Math.PI + (i / 6) * Math.PI;
    line(ctx, 400, 520, 400 + Math.cos(a) * 372, 520 + Math.sin(a) * 372, 'rgba(190,240,230,.35)', 3);
  }
  circle(ctx, 400, 148, 12, '#ffd166');                                     // dome finial
  star(ctx, 400, 148, 9, '#fff3d6');

  // string lights (difference: one bulb colour) -------------------------
  const swags = [[70, 210, 400, 300, 730, 210]];
  for (const [x0, y0, cx, cy, x1, y1] of swags) {
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(cx, cy, x1, y1);
    ctx.strokeStyle = 'rgba(20,40,40,.8)'; ctx.lineWidth = 2.6; ctx.stroke();
    for (let i = 0; i < 13; i++) {
      const t = (i + 0.5) / 13;
      const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1;
      const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y1;
      const cols = ['#ffd166', '#ef6f9c', '#8fd8cf', '#f4a259'];
      const col = (i === 6 && alt.has('bulb')) ? '#4361ee' : cols[i % 4];
      const g = ctx.createRadialGradient(x, y + 12, 1, x, y + 12, 20);
      g.addColorStop(0, col); g.addColorStop(1, 'rgba(255,255,255,0)');
      circle(ctx, x, y + 12, 20, g);
      line(ctx, x, y, x, y + 7, '#223', 2.4);
      circle(ctx, x, y + 12, 6, col);
    }
  }

  // ground --------------------------------------------------------------
  ctx.fillStyle = grad(ctx, 0, 500, 0, H, [[0, '#1e6b52'], [1, '#123f31']]);
  ctx.fillRect(0, 500, W, H - 500);
  ellipse(ctx, 400, 556, 210, 30, '#d9c39a');                               // gravel path
  ellipse(ctx, 400, 552, 196, 25, '#e8d3ac');
  for (let i = 0; i < 16; i++) ellipse(ctx, 250 + (i * 53) % 310, 540 + (i % 4) * 9, 9, 3.4, 'rgba(150,120,80,.4)');

  // big monstera-style plant left (difference: leaf count via flower) ---
  function bigPlant(x, yBase, s, leafCol) {
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI / 2 + (i - 3) * 0.34;
      const tx = x + Math.cos(a) * 118 * s, ty = yBase + Math.sin(a) * 128 * s;
      ctx.beginPath(); ctx.moveTo(x, yBase);
      ctx.quadraticCurveTo(x + Math.cos(a) * 60 * s, yBase + Math.sin(a) * 70 * s, tx, ty);
      ctx.strokeStyle = '#2e7d5b'; ctx.lineWidth = 6 * s; ctx.stroke();
      ellipse(ctx, tx, ty, 34 * s, 20 * s, leafCol, a + 0.5);
      ellipse(ctx, tx - 6 * s, ty - 5 * s, 20 * s, 11 * s, 'rgba(255,255,255,.13)', a + 0.5);
    }
    poly(ctx, [[x - 34 * s, yBase], [x + 34 * s, yBase], [x + 26 * s, yBase + 44 * s], [x - 26 * s, yBase + 44 * s]], '#c96f4a');
    rr(ctx, x - 38 * s, yBase - 8 * s, 76 * s, 14 * s, 5); ctx.fillStyle = '#a8542f'; ctx.fill();
  }
  bigPlant(118, 486, 1.06, '#2f9e6e');
  bigPlant(688, 492, 0.94, '#37b57f');
  if (!alt.has('orchid')) {                                                 // difference: orchid bloom
    line(ctx, 150, 420, 178, 356, '#2e7d5b', 4);
    flower(ctx, 182, 348, 1.5, '#ef6f9c'); flower(ctx, 168, 372, 1.25, '#f78fb3'); flower(ctx, 192, 376, 1.15, '#c77dff');
  }

  // central fountain (difference: water arc) ----------------------------
  const fx = 400, fy = 512;
  shadow(ctx, fx, fy + 40, 130, 0.25);
  ellipse(ctx, fx, fy + 26, 118, 26, '#8fb8c9');
  ellipse(ctx, fx, fy + 20, 118, 26, '#bfe3f2');
  ellipse(ctx, fx, fy + 20, 96, 19, '#7cc7e8');
  for (let i = 0; i < 7; i++) ellipse(ctx, fx - 70 + i * 24, fy + 16 + (i % 2) * 7, 11, 3, 'rgba(255,255,255,.65)');
  poly(ctx, [[fx - 118, fy + 20], [fx + 118, fy + 20], [fx + 100, fy + 48], [fx - 100, fy + 48]], '#6d93a8');
  rr(ctx, fx - 13, fy - 62, 26, 84, 8); ctx.fillStyle = '#8fb8c9'; ctx.fill();
  ellipse(ctx, fx, fy - 58, 52, 13, '#bfe3f2');
  ellipse(ctx, fx, fy - 60, 40, 9, '#7cc7e8');
  circle(ctx, fx, fy - 92, 13, '#ffd166'); star(ctx, fx, fy - 92, 9, '#fff3d6');
  if (!alt.has('fountain')) {
    for (const dir of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(fx, fy - 84);
      ctx.quadraticCurveTo(fx + dir * 58, fy - 96, fx + dir * 82, fy + 12);
      ctx.strokeStyle = 'rgba(190,235,255,.85)'; ctx.lineWidth = 4.4; ctx.lineCap = 'round'; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(fx, fy - 80);
      ctx.quadraticCurveTo(fx + dir * 34, fy - 88, fx + dir * 44, fy - 48);
      ctx.strokeStyle = 'rgba(190,235,255,.7)'; ctx.lineWidth = 3.4; ctx.stroke();
    }
  }

  // bench + watering can (difference: can colour) -----------------------
  const benchX = 196, benchY = 520;
  shadow(ctx, benchX + 56, benchY + 44, 74, 0.22);
  for (let i = 0; i < 3; i++) { rr(ctx, benchX, benchY - 34 + i * 13, 112, 9, 4); ctx.fillStyle = '#a9744f'; ctx.fill(); }
  rr(ctx, benchX, benchY + 8, 112, 10, 4); ctx.fillStyle = '#b9835a'; ctx.fill();
  line(ctx, benchX + 12, benchY + 18, benchX + 12, benchY + 42, '#33414f', 7);
  line(ctx, benchX + 100, benchY + 18, benchX + 100, benchY + 42, '#33414f', 7);
  cat(ctx, benchX + 56, benchY - 2, 0.8, '#e8e3d9', '#b8ab94');
  const canCol = alt.has('can') ? '#e63946' : '#2a9d8f';
  rr(ctx, 330, 528, 40, 30, 7); ctx.fillStyle = canCol; ctx.fill();
  poly(ctx, [[330, 540], [306, 522], [312, 514], [332, 530]], canCol);
  ellipse(ctx, 308, 518, 9, 6, canCol, -0.6);
  ctx.beginPath(); ctx.arc(352, 528, 15, Math.PI, 0); ctx.strokeStyle = canCol; ctx.lineWidth = 6; ctx.stroke();

  // shelves of pots right (difference: one pot missing) -----------------
  const shX = 556, shY = 356;
  for (let shelf = 0; shelf < 3; shelf++) {
    const y = shY + shelf * 58;
    rr(ctx, shX, y + 34, 168, 9, 4); ctx.fillStyle = '#7a5230'; ctx.fill();
    for (let i = 0; i < 4; i++) {
      if (shelf === 1 && i === 2 && alt.has('pot')) continue;
      const px = shX + 14 + i * 42;
      poly(ctx, [[px, y + 14], [px + 30, y + 14], [px + 25, y + 36], [px + 5, y + 36]], ['#c96f4a', '#e9c46a', '#8fb8c9', '#ef6f9c'][(i + shelf) % 4]);
      for (let leaf = 0; leaf < 5; leaf++) {
        const a = -Math.PI / 2 + (leaf - 2) * 0.42;
        ellipse(ctx, px + 15 + Math.cos(a) * 15, y + 12 + Math.sin(a) * 15, 11, 6, '#37b57f', a + 0.5);
      }
      if ((i + shelf) % 3 === 0) flower(ctx, px + 15, y - 4, 0.85, '#ffd166');
    }
  }
  line(ctx, shX + 6, shY, shX + 6, shY + 176, '#5b4636', 7);
  line(ctx, shX + 162, shY, shX + 162, shY + 176, '#5b4636', 7);

  // hanging planters (difference: heart vs star charm) ------------------
  for (const hx of [212, 588]) {
    line(ctx, hx, 196, hx, 252, 'rgba(220,240,230,.7)', 2.6);
    poly(ctx, [[hx - 30, 252], [hx + 30, 252], [hx + 20, 286], [hx - 20, 286]], '#c96f4a');
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI / 2 + (i - 2.5) * 0.4;
      ellipse(ctx, hx + Math.cos(a) * 30, 248 + Math.sin(a) * 26, 17, 10, '#2f9e6e', a + 0.5);
    }
    for (const dir of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(hx + dir * 24, 262);
      ctx.quadraticCurveTo(hx + dir * 40, 300, hx + dir * 30, 330);
      ctx.strokeStyle = '#2e7d5b'; ctx.lineWidth = 3.4; ctx.stroke();
      circle(ctx, hx + dir * 33, 306, 6, '#37b57f'); circle(ctx, hx + dir * 30, 330, 5.4, '#37b57f');
    }
  }
  if (alt.has('charm')) star(ctx, 588, 306, 13, '#ffd166');
  else heart(ctx, 588, 306, 0.85, '#ef6f9c');

  // fireflies (difference: extra firefly cluster) -----------------------
  const flies = [[150, 300], [262, 380], [520, 330], [640, 430], [330, 300], [470, 430]];
  for (const [x, y] of flies) {
    const g = ctx.createRadialGradient(x, y, 1, x, y, 16);
    g.addColorStop(0, 'rgba(255,240,160,.95)'); g.addColorStop(1, 'rgba(255,240,160,0)');
    circle(ctx, x, y, 16, g); circle(ctx, x, y, 3, '#fff7c4');
  }
  if (!alt.has('fireflies')) {
    for (const [x, y] of [[96, 392], [122, 416], [84, 428]]) {
      const g = ctx.createRadialGradient(x, y, 1, x, y, 16);
      g.addColorStop(0, 'rgba(255,240,160,.95)'); g.addColorStop(1, 'rgba(255,240,160,0)');
      circle(ctx, x, y, 16, g); circle(ctx, x, y, 3, '#fff7c4');
    }
  }
  // foreground grass + mushrooms (difference: mushroom spots) -----------
  for (let i = 0; i < 26; i++) {
    const gx = 18 + i * 31, gy = 592 - (i % 3) * 5;
    line(ctx, gx, gy, gx - 5, gy - 20, '#2e7d5b', 3.4);
    line(ctx, gx + 6, gy, gx + 11, gy - 17, '#37b57f', 3.4);
  }
  for (const [mx, my, s] of [[516, 566, 1], [548, 574, 0.72]]) {
    rr(ctx, mx - 6 * s, my - 16 * s, 12 * s, 18 * s, 5); ctx.fillStyle = '#f4ead8'; ctx.fill();
    ctx.beginPath(); ctx.arc(mx, my - 14 * s, 20 * s, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = '#e63946'; ctx.fill();
    if (!alt.has('mushroom')) {
      circle(ctx, mx - 8 * s, my - 24 * s, 3.6 * s, '#fff');
      circle(ctx, mx + 6 * s, my - 28 * s, 3 * s, '#fff');
      circle(ctx, mx + 1 * s, my - 18 * s, 2.6 * s, '#fff');
    }
  }
}

export const LEVELS = [
  {
    id: 'bakery',
    name: 'Bakery Lane',
    sub: 'A sunny morning street',
    paint: paintBakery,
    time: 150,
    diffs: [
      { id: 'sun-rays', x: 692, y: 86, r: 58, label: 'The sun lost its rays' },
      { id: 'bird', x: 470, y: 140, r: 34, label: 'A bird flew away' },
      { id: 'cat', x: 400, y: 268, r: 42, label: 'The window cat is gone' },
      { id: 'sign', x: 324, y: 348, r: 38, label: 'The bakery sign changed' },
      { id: 'awning', x: 302, y: 380, r: 44, label: 'The awning changed colour' },
      { id: 'clock', x: 488, y: 330, r: 36, label: 'The clock shows another time' },
      { id: 'bunting', x: 400, y: 370, r: 40, label: 'One bunting flag changed colour' },
      { id: 'apples', x: 92, y: 420, r: 62, label: 'The apples turned golden' },
      { id: 'basket', x: 712, y: 496, r: 44, label: 'The bicycle flowers changed colour' },
      { id: 'lamp', x: 268, y: 406, r: 42, label: 'The street lamp is lit' },
      { id: 'window-lit', x: 172, y: 361, r: 44, label: 'A window lit up' },
    ],
  },
  {
    id: 'harbor',
    name: 'Harbor at Dusk',
    sub: 'Lighthouse, sails and gulls',
    paint: paintHarbor,
    time: 150,
    diffs: [
      { id: 'moon', x: 72, y: 84, r: 46, label: 'The moon became full' },
      { id: 'gull', x: 396, y: 182, r: 36, label: 'A gull is missing' },
      { id: 'beam', x: 300, y: 158, r: 52, label: 'The lighthouse beam went out' },
      { id: 'stripes', x: 128, y: 330, r: 52, label: 'The lighthouse stripes changed colour' },
      { id: 'cottage', x: 227, y: 424, r: 42, label: 'The cottage window went dark' },
      { id: 'sail', x: 548, y: 386, r: 62, label: 'The sails swapped colours' },
      { id: 'flag', x: 525, y: 344, r: 36, label: 'The mast flag changed colour' },
      { id: 'oar', x: 724, y: 532, r: 46, label: 'The oar is missing' },
      { id: 'buoy', x: 330, y: 532, r: 42, label: 'The buoy changed colour' },
    ],
  },
  {
    id: 'greenhouse',
    name: 'The Night Greenhouse',
    sub: 'Glass, fireflies and ferns',
    paint: paintGreenhouse,
    time: 170,
    diffs: [
      { id: 'bulb', x: 400, y: 268, r: 40, label: 'One string-light bulb changed colour' },
      { id: 'orchid', x: 180, y: 362, r: 48, label: 'The orchid blooms vanished' },
      { id: 'fountain', x: 400, y: 446, r: 62, label: 'The fountain stopped flowing' },
      { id: 'can', x: 338, y: 532, r: 44, label: 'The watering can changed colour' },
      { id: 'pot', x: 662, y: 438, r: 42, label: 'A plant pot is missing' },
      { id: 'charm', x: 588, y: 306, r: 38, label: 'The hanging charm changed shape' },
      { id: 'fireflies', x: 104, y: 412, r: 48, label: 'A cluster of fireflies drifted off' },
      { id: 'mushroom', x: 530, y: 548, r: 44, label: 'The mushrooms lost their spots' },
    ],
  },
];
