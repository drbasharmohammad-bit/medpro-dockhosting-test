// Inside Out engine: the COMPONENT ZOO. Every reusable thing on screen lives here.
// All functions draw immediately with the shared ctx, in 1080x1920 canvas pixels unless a scale is given.
import { ctx, C, W, H, TAU, lerp, clamp, rnd, rr, circle, ell, line, fillAll } from './lib.js';

// ═════════════════════════ PROPS ═════════════════════════
/** a piece of gum (pill shape). s = scale (1 = 80x52 px) */
export function gum(x, y, s, rot = 0, sx = 1, sy = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * sx, s * sy);
  rr(-40, -26, 80, 52, 24); ctx.fillStyle = C.gum; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.gumEdge; ctx.stroke();
  ell(-14, -11, 14, 6, C.white, -0.3);
  circle(14, 8, 4, '#E2DCD0'); circle(24, -4, 3, '#E2DCD0'); circle(-4, 10, 3, '#E2DCD0');
  ctx.restore();
}

/** the J-shaped stomach (flat, pink, highlight). s = scale; pulse 0..1 swells it */
function stomachPath() {
  ctx.beginPath(); ctx.moveTo(-30, -110);
  ctx.bezierCurveTo(-30, -40, -120, -20, -100, 50);
  ctx.bezierCurveTo(-80, 120, 40, 120, 90, 60);
  ctx.bezierCurveTo(120, 25, 110, -10, 95, -20);
}
export function stomach(x, y, s, pulse = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  stomachPath(); ctx.strokeStyle = C.pinkDark; ctx.lineWidth = 92 + pulse * 14; ctx.stroke();
  stomachPath(); ctx.strokeStyle = C.pink; ctx.lineWidth = 80 + pulse * 14; ctx.stroke();
  ctx.save(); ctx.translate(-8, -8); stomachPath(); ctx.strokeStyle = C.pinkLight; ctx.globalAlpha = 0.7; ctx.lineWidth = 22; ctx.stroke(); ctx.restore();
  ctx.restore();
}
/** the stomach's top opening in local units (where the esophagus joins), for a stomach drawn at (x, y, s) */
export const stomachTop = (x, y, s) => [x - 30 * s, y - 110 * s];

/** flat heart icon. beat 0..1 scales it up */
export function heart(x, y, s, beat = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (1 + beat * 0.12), s * (1 + beat * 0.12));
  const p = () => { ctx.beginPath(); ctx.moveTo(0, 70); ctx.bezierCurveTo(-150, -20, -90, -130, 0, -60); ctx.bezierCurveTo(90, -130, 150, -20, 0, 70); };
  p(); ctx.fillStyle = C.pinkDark; ctx.fill(); ctx.save(); ctx.translate(-6, -6); ctx.scale(0.92, 0.92); p(); ctx.fillStyle = C.red; ctx.fill(); ctx.restore();
  ell(-48, -52, 22, 12, C.pinkLight, -0.6);
  ctx.restore();
}

/** stopwatch. ang = hand angle in radians */
export function stopwatch(x, y, s, ang) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-40, -330, 80, 60, 14); ctx.fillStyle = C.watch; ctx.fill();
  ctx.save(); ctx.rotate(0.75); rr(-22, -300, 44, 46, 10); ctx.fill(); ctx.restore();
  circle(0, 0, 280, C.watch); circle(0, 0, 240, C.white);
  for (let i = 0; i < 12; i++) { ctx.save(); ctx.rotate(i * Math.PI / 6); rr(-6, -226, 12, i % 3 === 0 ? 44 : 26, 6); ctx.fillStyle = C.watch; ctx.fill(); ctx.restore(); }
  ctx.save(); ctx.rotate(ang); rr(-9, -200, 18, 220, 9); ctx.fillStyle = C.red; ctx.fill(); ctx.restore();
  circle(0, 0, 24, C.watch);
  ctx.restore();
}

/** tear-off calendar card: big number + word under it. Card is 600x680 at s = 1 */
export function calendar(x, y, s, big, small, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rr(-300, -340, 600, 680, 46); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
  rr(-300, -340, 600, 170, [46, 46, 0, 0]); ctx.fillStyle = C.red; ctx.fill(); ctx.lineWidth = 10; ctx.stroke();
  for (const bx of [-150, 150]) { rr(bx - 18, -390, 36, 100, 18); ctx.fillStyle = C.ink; ctx.fill(); }
  ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.font = '900 330px Inter'; ctx.fillText(big, 0, 170);
  ctx.font = '900 92px Inter'; ctx.letterSpacing = '4px'; ctx.fillText(small, 0, 285); ctx.letterSpacing = '0px';
  ctx.restore();
}

// ═════════════════════════ GRAPHICS ═════════════════════════
/** dark rounded label ("GUM BASE"). sc animates the pop */
export function pill(text, x, y, size, bg = C.ink, fg = C.white, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  ctx.font = `900 ${size}px ThmanyahSans, Inter`; ctx.letterSpacing = '0px';
  const w = ctx.measureText(text).width + size * 1.1, h = size * 1.6;
  rr(-w / 2, -h / 2, w, h, h / 2); ctx.fillStyle = bg; ctx.fill();
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, size * 0.05);
  ctx.letterSpacing = '0px'; ctx.restore();
}
/** label with a pointer line down to a target point */
export function tag(text, x, y, tx, ty, size = 60, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(sc); line([[x, y], [tx, ty]], C.ink, 8); ctx.restore();
  pill(text, x, y, size, C.ink, C.white, sc);
}
/** the danger X (red, ink outline). a = alpha */
export function redX(x, y, s, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = a; ctx.lineCap = 'round';
  for (const [w, c] of [[96, C.ink], [72, C.red]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(-230, -230); ctx.lineTo(230, 230); ctx.moveTo(230, -230); ctx.lineTo(-230, 230); ctx.stroke(); }
  ctx.restore();
}
/** flat red arrow pointing along ang (radians). len in px */
export function arrow(x, y, len, ang = 0, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.globalAlpha = a;
  ctx.beginPath(); ctx.moveTo(-len / 2, -28); ctx.lineTo(len / 2 - 110, -28); ctx.lineTo(len / 2 - 110, -80); ctx.lineTo(len / 2, 0);
  ctx.lineTo(len / 2 - 110, 80); ctx.lineTo(len / 2 - 110, 28); ctx.lineTo(-len / 2, 28); ctx.closePath(); ctx.fillStyle = C.red; ctx.fill();
  ctx.restore();
}
/** red warning triangle with "!" */
export function warning(x, y, s) {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(0, -130); ctx.lineTo(140, 110); ctx.lineTo(-140, 110); ctx.closePath();
  ctx.lineJoin = 'round'; ctx.lineWidth = 40; ctx.strokeStyle = C.red; ctx.stroke(); ctx.fillStyle = C.red; ctx.fill();
  rr(-14, -60, 28, 110, 14); ctx.fillStyle = C.white; ctx.fill(); circle(0, 82, 17, C.white);
  ctx.restore();
}
/** "enzyme" chomper: pink pac-man. open = mouth angle (rad), flip = face left */
export function chomper(x, y, r, open, flip) {
  ctx.save(); ctx.translate(x, y); if (flip) ctx.scale(-1, 1);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, open, TAU - open); ctx.closePath(); ctx.fillStyle = C.pink; ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = C.pinkDark; ctx.stroke(); circle(r * 0.15, -r * 0.5, r * 0.13, C.ink);
  ctx.restore();
}
/** impact burst (yellow rays) */
export function burst(x, y, s, a) {
  if (a <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha = a; ctx.strokeStyle = C.yellow; ctx.lineCap = 'round'; ctx.lineWidth = 12;
  for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4; ctx.beginPath(); ctx.moveTo(Math.cos(an) * 30 * s, Math.sin(an) * 30 * s); ctx.lineTo(Math.cos(an) * 80 * s, Math.sin(an) * 80 * s); ctx.stroke(); }
  ctx.restore();
}
/** horizontal speed lines trailing left of (x, y) */
export function speedLines(x, y, a) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; for (let i = 0; i < 5; i++) line([[x - 80 - i * 20, y - 60 + i * 30], [x - 260 - i * 40, y - 60 + i * 30]], C.ink, 10); ctx.restore();
}
/** three "shock" strokes around a point (head reaction) */
export function shockLines(x, y, r, a) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  for (const an of [-2.4, -Math.PI / 2, -0.75]) line([[x + Math.cos(an) * r, y + Math.sin(an) * r], [x + Math.cos(an) * (r + 70), y + Math.sin(an) * (r + 70)]], C.ink, 14);
  ctx.restore();
}

// ═════════════════════════ BACKGROUNDS ═════════════════════════
/** (A) real world: a simple room with a window, framed picture, plant and floor */
export function room() {
  fillAll(C.bg);
  ctx.fillStyle = C.floor; ctx.fillRect(-300, 1560, W + 600, 700);
  rr(600, 230, 360, 440, 22); ctx.fillStyle = C.white; ctx.fill();
  rr(622, 252, 316, 396, 12); ctx.fillStyle = C.sky; ctx.fill();
  ell(720, 360, 70, 30, C.white); ell(770, 345, 50, 34, C.white);
  ctx.fillStyle = C.white; ctx.fillRect(772, 252, 14, 396); ctx.fillRect(622, 442, 316, 14);
  rr(110, 330, 200, 150, 10); ctx.fillStyle = C.ink; ctx.fill(); rr(124, 344, 172, 122, 4); ctx.fillStyle = '#F7D88A'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(124, 466); ctx.lineTo(190, 390); ctx.lineTo(240, 440); ctx.lineTo(270, 410); ctx.lineTo(296, 466); ctx.fillStyle = '#E0956B'; ctx.fill();
  for (const [x, y, r] of [[130, 1170, -0.5], [170, 1140, 0], [210, 1170, 0.5], [150, 1110, -0.2], [195, 1105, 0.25]]) ell(x, y, 26, 62, C.leaf, r);
  rr(110, 1200, 120, 130, 14); ctx.fillStyle = C.pot; ctx.fill();
}
/** (B) x-ray: navy film with a cyan grid and a sweeping scan line */
export function xray(t) {
  fillAll(C.navy);
  ctx.strokeStyle = C.cyan; ctx.globalAlpha = 0.07; ctx.lineWidth = 2;
  for (let x = 0; x <= W; x += 90) { ctx.beginPath(); ctx.moveTo(x, -300); ctx.lineTo(x, H + 300); ctx.stroke(); }
  for (let y = 0; y <= H; y += 90) { ctx.beginPath(); ctx.moveTo(-300, y); ctx.lineTo(W + 300, y); ctx.stroke(); }
  const sy = ((t * 700) % (H + 400)) - 200;
  ctx.globalAlpha = 0.1; ctx.fillStyle = C.cyan; ctx.fillRect(-300, sy, W + 600, 70);
  ctx.globalAlpha = 0.25; ctx.fillRect(-300, sy + 66, W + 600, 6); ctx.globalAlpha = 1;
}
/** (C) inside the stomach: wobbling pink wall, folds, acid pool (acid = 0..1 strength), rising bubbles */
export function insideStomach(t, acid = 1) {
  fillAll(C.stomachBg);
  for (let i = 0; i < 7; i++) circle(rnd(i) * W + Math.sin(t + i) * 20, rnd(i + 9) * H + Math.cos(t * 0.8 + i) * 20, 120 + rnd(i + 3) * 140, C.stomachBgDark);
  ctx.beginPath();
  for (let a = 0; a <= TAU + 0.01; a += 0.05) {
    const r = 1 + 0.035 * Math.sin(3 * a + t * 2) + 0.02 * Math.sin(5 * a - t * 3);
    const x = 540 + 480 * r * Math.cos(a), y = 880 + 660 * r * Math.sin(a); a === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.closePath(); ctx.fillStyle = C.pink; ctx.fill();
  ctx.save(); ctx.clip();
  ctx.strokeStyle = C.stomachFold; ctx.lineWidth = 20; ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) { const y0 = 360 + i * 120; ctx.beginPath(); for (let x = 80; x <= 1000; x += 20) { const y = y0 + Math.sin(x * 0.012 + t * 1.5 + i) * 26; x === 80 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); }
  if (acid > 0) {
    ctx.beginPath(); ctx.moveTo(0, H); for (let x = 0; x <= W; x += 20) ctx.lineTo(x, 1180 + Math.sin(x * 0.015 + t * 3) * 18); ctx.lineTo(W, H); ctx.closePath();
    ctx.fillStyle = C.yellow; ctx.globalAlpha = 0.55 * acid; ctx.fill(); ctx.globalAlpha = 1;
    for (let i = 0; i < 16; i++) {
      const ph = (t * 0.6 + rnd(i)) % 1; ctx.globalAlpha = 0.85 * (1 - ph) * acid;
      ctx.beginPath(); ctx.arc(120 + rnd(i + 20) * 840 + Math.sin(t * 3 + i) * 12, 1400 - ph * 700, 10 + rnd(i + 5) * 18, 0, TAU);
      ctx.strokeStyle = C.yellow; ctx.lineWidth = 6; ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

// ═════════════════════════ INTESTINE ═════════════════════════
/** serpentine gut path (5 rows) filling the upper screen; returns { pts, at(u) -> [x, y, angle], draw() } */
export function makeGut({ L = 210, R = 870, r = 100, y0 = 320, rows = 5 } = {}) {
  const pts = [];
  for (let y = y0 - 260; y < y0; y += 8) pts.push([L, y]);
  for (let row = 0; row < rows; row++) {
    const y = y0 + row * 2 * r, ltr = row % 2 === 0;
    for (let i = 0; i <= 60; i++) pts.push([ltr ? lerp(L, R, i / 60) : lerp(R, L, i / 60), y]);
    if (row < rows - 1) { const cy = y + r; for (let i = 1; i <= 24; i++) { const k = i / 24, a = ltr ? -Math.PI / 2 + k * Math.PI : -Math.PI / 2 - k * Math.PI; pts.push([(ltr ? R : L) + r * Math.cos(a), cy + r * Math.sin(a)]); } }
  }
  const last = pts[pts.length - 1]; for (let x = last[0]; x < 1250; x += 10) pts.push([x, last[1]]);
  const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const len = cum[cum.length - 1];
  const at = (u) => { const d = clamp(u) * len; let i = 1; while (i < cum.length - 1 && cum[i] < d) i++; const a = pts[i - 1], b = pts[i], k = (d - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1); return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), Math.atan2(b[1] - a[1], b[0] - a[0])]; };
  const draw = () => {
    const path = () => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (const q of pts) ctx.lineTo(q[0], q[1]); };
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    path(); ctx.strokeStyle = C.cyan; ctx.globalAlpha = 0.25; ctx.lineWidth = 112; ctx.stroke(); ctx.globalAlpha = 1;
    path(); ctx.strokeStyle = C.pinkDark; ctx.lineWidth = 92; ctx.stroke();
    path(); ctx.strokeStyle = C.pink; ctx.lineWidth = 76; ctx.stroke();
    path(); ctx.strokeStyle = C.pinkLight; ctx.globalAlpha = 0.6; ctx.lineWidth = 22; ctx.stroke(); ctx.globalAlpha = 1;
  };
  return { pts, at, draw };
}
/** a straight gut segment across the screen at y (close-up). Returns nothing; draw blockages on top */
export function gutTube(y, t = 0, width = 300) {
  const tube = () => { ctx.beginPath(); for (let x = -150; x <= 1230; x += 20) { const yy = y + Math.sin(x * 0.006 + t * 0.5) * 20; x === -150 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy); } };
  ctx.lineCap = 'round';
  tube(); ctx.strokeStyle = C.pinkDark; ctx.lineWidth = width + 30; ctx.stroke();
  tube(); ctx.strokeStyle = C.pink; ctx.lineWidth = width; ctx.stroke();
  tube(); ctx.strokeStyle = C.pinkLight; ctx.globalAlpha = 0.5; ctx.lineWidth = width * 0.2; ctx.stroke(); ctx.globalAlpha = 1;
}

// ═════════════════════════ CHARACTER ═════════════════════════
// One hero: flat man, blue tee, navy pants. Origin = chest centre; at s = 1 he is ~950 px tall (head top -480, feet +620).
// Arm poses are elbow/hand points for the RIGHT arm (the left mirrors). Blend them with armPose(a, b, t).
export const ARM = {
  down: { e: [172, 0], h: [176, 138] },
  mouth: { e: [220, -50], h: [58, -262] },     // hand at the mouth (eating, gasp)
  point: { e: [240, -90], h: [205, -300] },    // index finger up (pass finger: angle)
  wave: { e: [250, -120], h: [300, -330] },
  hip: { e: [250, 20], h: [150, 110] },
};
export const armPose = (a, b, t) => ({ e: [lerp(a.e[0], b.e[0], t), lerp(a.e[1], b.e[1], t)], h: [lerp(a.h[0], b.h[0], t), lerp(a.h[1], b.h[1], t)] });
/** mouth position in the man's local coords (for things going in / out of the mouth) */
export const MOUTH = [0, -272];
/** points along the food path in local coords: mouth -> throat -> stomach top -> inside stomach */
export const FOOD_PATH = [[0, -262], [0, -200], [-4, -80], [-12, 58]];

function arm(side, pose, finger, xr) {
  const sx = side, sh = [140 * sx, -170], e = [pose.e[0] * sx, pose.e[1]], h = [pose.h[0] * sx, pose.h[1]];
  const ang = Math.atan2(h[1] - e[1], h[0] - e[0]);
  if (xr) {
    line([sh, e], C.cyan, 58); line([e, h], C.cyan, 52);
    ctx.save(); ctx.translate(h[0], h[1]); ctx.rotate(ang); ell(6, 0, 38, 32, C.cyan); ctx.restore();
    if (finger != null) { ctx.save(); ctx.translate(h[0], h[1]); ctx.rotate(finger); rr(-15, -90, 30, 88, 15); ctx.fillStyle = C.cyan; ctx.fill(); rr(-10, -85, 20, 78, 10); ctx.fillStyle = C.xnavy; ctx.fill(); line([[0, -76], [0, -10]], C.cyan, 6); ctx.restore(); }
    line([sh, e], C.xnavy, 48); line([e, h], C.xnavy, 42);
    ctx.save(); ctx.translate(h[0], h[1]); ctx.rotate(ang); ell(6, 0, 33, 27, C.xnavy); for (const k of [-12, 0, 12]) line([[-10, k * 0.8], [28, k]], C.cyan, 6); ctx.restore();
    line([sh, e], C.cyan, 13); circle(e[0], e[1], 11, C.cyan);
    const nx = -(h[1] - e[1]), ny = h[0] - e[0], nl = Math.hypot(nx, ny) || 1, ox = nx / nl * 7, oy = ny / nl * 7;
    line([[e[0] + ox, e[1] + oy], [h[0] + ox, h[1] + oy]], C.cyan, 7); line([[e[0] - ox, e[1] - oy], [h[0] - ox, h[1] - oy]], C.cyan, 7);
    return;
  }
  line([sh, e], C.skin, 50); line([e, h], C.skin, 44);
  line([sh, [lerp(sh[0], e[0], 0.55), lerp(sh[1], e[1], 0.55)]], C.shirt, 72);       // short sleeve
  if (finger != null) { ctx.save(); ctx.translate(h[0], h[1]); ctx.rotate(finger); rr(-11, -86, 22, 80, 11); ctx.fillStyle = C.skin; ctx.fill(); ctx.restore(); }
  ctx.save(); ctx.translate(h[0], h[1]); ctx.rotate(ang); ell(6, 0, 34, 28, C.skin); ell(-2, -sx * 22, 15, 10, C.skin, -0.5 * sx); ctx.restore();
}
function torsoPath() {
  ctx.beginPath(); ctx.moveTo(-50, -214);
  ctx.bezierCurveTo(-130, -214, -162, -196, -164, -120); ctx.lineTo(-140, 192); ctx.quadraticCurveTo(-138, 210, -120, 210);
  ctx.lineTo(120, 210); ctx.quadraticCurveTo(138, 210, 140, 192); ctx.lineTo(164, -120); ctx.bezierCurveTo(162, -196, 130, -214, 50, -214); ctx.closePath();
}
function skeletonTorso(pulse) {
  ctx.save(); torsoPath(); ctx.clip();
  ctx.fillStyle = C.xnavy; ctx.fillRect(-170, -220, 340, 440);
  for (let y = -192; y < 200; y += 32) { rr(-14, y, 28, 24, 7); ctx.fillStyle = C.cyan; ctx.globalAlpha = 0.9; ctx.fill(); }
  ctx.globalAlpha = 1; ctx.strokeStyle = C.cyan; ctx.lineCap = 'round';
  for (const sd of [-1, 1]) {
    ctx.lineWidth = 13; ctx.beginPath(); ctx.moveTo(sd * 22, -186); ctx.quadraticCurveTo(sd * 80, -202, sd * 146, -180); ctx.stroke();
    for (let i = 0; i < 6; i++) { const y = -150 + i * 37; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(sd * 18, y); ctx.quadraticCurveTo(sd * 152, y - 26, sd * 116, y + 56); ctx.stroke(); }
    ctx.lineWidth = 12; ctx.beginPath(); ctx.ellipse(sd * 72, 232, 74, 46, 0, Math.PI, TAU); ctx.stroke();
  }
  line([[0, -205], [-4, -80]], C.pink, 22);
  stomach(20, 10, 0.8, pulse);
  ctx.restore();
  ctx.save(); ctx.globalAlpha = 0.8; torsoPath(); ctx.strokeStyle = C.cyan; ctx.lineWidth = 7; ctx.stroke(); ctx.restore();
}
function head(o) {
  ctx.save(); ctx.translate(0, -350);
  ell(0, -34, 116, 94, C.hair);
  for (const sd of [-1, 1]) { ell(sd * 104, 14, 22, 28, C.skin); ell(sd * 106, 14, 10, 15, C.skinShade); }
  ell(0, 12, 102, 112, C.skin);
  // fringe with side part
  ctx.beginPath(); ctx.moveTo(-104, -6); ctx.quadraticCurveTo(-118, -112, -14, -124); ctx.quadraticCurveTo(96, -132, 112, -26);
  ctx.quadraticCurveTo(92, -70, 40, -74); ctx.quadraticCurveTo(-20, -76, -58, -50); ctx.quadraticCurveTo(-86, -34, -104, -6); ctx.closePath();
  ctx.fillStyle = C.hair; ctx.fill(); rr(-106, -40, 18, 46, 8); ctx.fill(); rr(88, -40, 18, 46, 8); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-60, -98); ctx.quadraticCurveTo(0, -118, 62, -96); ctx.strokeStyle = C.hairHi; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.stroke();
  // brows: brow 0..1 raises them; smirk tilts
  const br = (o.brow || 0) * 16, tl = o.smirk ? 1 : 0, fr = o.frown ? 1 : 0;
  ctx.strokeStyle = C.hair; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.moveTo(-66, -26 - br - fr * 6); ctx.quadraticCurveTo(-44, -40 - br - tl * 4, -20, -32 - br + tl * 6 + fr * 12); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(20, -32 - br - tl * 8 + fr * 12); ctx.quadraticCurveTo(44, -42 - br - tl * 10, 66, -28 - br - tl * 6 - fr * 6); ctx.stroke();
  // eyes: 'n' | 'wide' | 'closed'
  if (o.eyes === 'wide') {
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * 40, 6, 24, 27, 0, 0, TAU); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke(); circle(sd * 40, 8, 12, C.ink); circle(sd * 40 + 4, 3, 4, C.white); }
  } else if (o.eyes === 'closed') {
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(sd * 40, 2, 13, 0.15 * Math.PI, 0.85 * Math.PI); ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.stroke(); }
  } else {
    const look = o.look || 0;
    for (const sd of [-1, 1]) { ell(sd * 40 + look * 6, 6, 11, 14, C.ink); circle(sd * 40 + 4 + look * 6, 1, 4, C.white); }
  }
  ctx.beginPath(); ctx.moveTo(4, 26); ctx.quadraticCurveTo(16, 44, 0, 48); ctx.strokeStyle = C.skinShade; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.stroke();
  ctx.globalAlpha = 0.3; for (const sd of [-1, 1]) ell(sd * 62, 46, 20, 12, C.pink); ctx.globalAlpha = 1;
  // mouth: 'smile' | 'smirk' | 'chew' | 'o' | 'flat' | 'grin'
  const m = o.mouth || 'smile'; ctx.lineCap = 'round'; ctx.strokeStyle = C.mouth; ctx.lineWidth = 8;
  if (m === 'smile') { ctx.beginPath(); ctx.moveTo(-24, 70); ctx.quadraticCurveTo(0, 90, 24, 70); ctx.stroke(); }
  if (m === 'smirk') { ctx.beginPath(); ctx.moveTo(-22, 74); ctx.quadraticCurveTo(8, 88, 32, 64); ctx.stroke(); }
  if (m === 'flat') { ctx.beginPath(); ctx.moveTo(-20, 76); ctx.lineTo(20, 76); ctx.stroke(); }
  if (m === 'chew') ell(0, 76, 18, 4 + 8 * (o.chew || 0), C.mouth);
  if (m === 'o') { ell(0, 80, 20, 27, C.mouth); ell(0, 96, 13, 8, C.pink); }
  if (m === 'grin') { ctx.beginPath(); ctx.moveTo(-34, 66); ctx.quadraticCurveTo(0, 112, 34, 66); ctx.closePath(); ctx.fillStyle = C.mouth; ctx.fill(); rr(-26, 66, 52, 12, 4); ctx.fillStyle = C.white; ctx.fill(); }
  ctx.restore();
}
/**
 * The hero. o = { x, y, s, arm (pose), finger (rad or null), eyes, mouth, chew, brow, smirk, frown, look (-1..1),
 *   xray (bool: whole body becomes x-ray, head stays normal), pulse (stomach swell 0..1),
 *   holding: [drawFn(x, y)] drawn at the right hand, inside: [x, y, rot] a gum drawn inside the body (local coords) }
 */
export function man(o) {
  const s = o.s || 1, XR = !!o.xray;
  ctx.save(); ctx.translate(o.x, o.y); ctx.scale(s, s);
  if (XR) {
    for (const x of [-128, 6]) {
      rr(x, 180, 122, 440, 40); ctx.fillStyle = C.xnavy; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.cyan; ctx.stroke();
      const cx = x + 61; line([[cx, 200], [cx, 380]], C.cyan, 16); circle(cx, 400, 20, C.cyan); line([[cx - 9, 420], [cx - 9, 600]], C.cyan, 8); line([[cx + 9, 420], [cx + 9, 600]], C.cyan, 8);
    }
    rr(-36, -250, 72, 60, 20); ctx.fillStyle = C.xnavy; ctx.fill();
    for (let y = -246; y < -200; y += 22) { rr(-13, y, 26, 16, 6); ctx.fillStyle = C.cyan; ctx.fill(); }
  } else {
    rr(-128, 180, 122, 440, 40); ctx.fillStyle = C.pants; ctx.fill(); rr(6, 180, 122, 440, 40); ctx.fill();
    rr(6, 180, 40, 440, [0, 0, 0, 30]); ctx.fillStyle = C.pantsShade; ctx.fill();
    rr(-36, -250, 72, 60, 20); ctx.fillStyle = C.skin; ctx.fill();
  }
  arm(-1, o.armL || ARM.down, null, XR);
  if (XR) skeletonTorso(o.pulse || 0);
  else {
    torsoPath(); ctx.fillStyle = C.shirt; ctx.fill();
    ctx.save(); torsoPath(); ctx.clip(); ctx.beginPath(); ctx.moveTo(95, -220); ctx.quadraticCurveTo(70, 0, 100, 220); ctx.lineTo(200, 220); ctx.lineTo(200, -220); ctx.closePath(); ctx.fillStyle = C.shirtShade; ctx.fill(); ctx.restore();
    ctx.beginPath(); ctx.ellipse(0, -214, 46, 26, 0, 0, Math.PI); ctx.fillStyle = C.skin; ctx.fill(); ctx.strokeStyle = C.shirtShade; ctx.lineWidth = 12; ctx.stroke();
  }
  head(o);
  const ra = o.arm || ARM.down;
  arm(1, ra, o.finger ?? null, XR);
  if (o.holding) o.holding(ra.h[0] - 34, ra.h[1] - 14);
  if (o.inside) gum(o.inside[0], o.inside[1], 0.5, o.inside[2] || 0);
  ctx.restore();
}
/** follow FOOD_PATH: u 0..1 → [x, y] in the man's local coords */
export function foodAt(u) {
  const P = FOOD_PATH, n = P.length - 1, k = clamp(u) * n, i = Math.min(n - 1, Math.floor(k)), f = k - i;
  return [lerp(P[i][0], P[i + 1][0], f), lerp(P[i][1], P[i + 1][1], f)];
}

// ═════════════════════════ KNEE (g634 ACL) ═════════════════════════
// Sagittal knee, origin = joint centre. At s=1 spans roughly x -260..260, y -480..480.
// o = { xray, tear 0..1 (mid-substance split), frag 0..1 (tibial bone chip lifts off),
//       effusion 0..1 (red swelling), drawer 0..1 (tibia slides forward/left),
//       meniscusHi 0..1, collHi 0..1 (collateral band), aclGlow 0..1 }
export function knee(x, y, s, o = {}) {
  const xr = !!o.xray, tear = clamp(o.tear || 0), frag = clamp(o.frag || 0), eff = clamp(o.effusion || 0);
  const drw = clamp(o.drawer || 0), mHi = clamp(o.meniscusHi || 0), cHi = clamp(o.collHi || 0), glow = clamp(o.aclGlow || 0);
  const boneFill = xr ? C.xnavy : '#F3E9D2', boneD = xr ? C.cyan : '#BE9C66', boneHi = xr ? C.cyan : C.white;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // effusion glow behind the joint
  if (eff > 0) { ctx.save(); ctx.globalAlpha = 0.26 * eff; ell(0, 10, 310, 255, C.red); ctx.globalAlpha = 0.45 * eff; ell(0, 10, 225, 185, C.red); ctx.restore(); }
  // femur: shaft + rounded condyle (bottom edge ~y+25, leaving a visible joint gap)
  const femur = () => {
    ctx.beginPath();
    ctx.moveTo(-35, -480); ctx.lineTo(145, -480); ctx.lineTo(145, -200);
    ctx.bezierCurveTo(195, -130, 190, -30, 115, 8); ctx.bezierCurveTo(40, 32, -80, 28, -128, -8);
    ctx.bezierCurveTo(-165, -45, -155, -120, -105, -175); ctx.lineTo(-35, -300); ctx.closePath();
  };
  femur(); ctx.fillStyle = boneFill; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = boneD; ctx.stroke();
  if (xr) { ctx.save(); ctx.globalAlpha = 0.3; ell(30, -92, 58, 48, boneHi); ctx.restore(); }
  // tibia group (slides with drawer): plateau (top ~y+68) + tapering shaft
  const dx = -drw * 85;
  ctx.save(); ctx.translate(dx, 0);
  const tibia = () => {
    ctx.beginPath();
    ctx.moveTo(-176, 80); ctx.quadraticCurveTo(-186, 134, -140, 152); ctx.lineTo(-94, 172);
    ctx.lineTo(-88, 480); ctx.lineTo(104, 480); ctx.lineTo(94, 172); ctx.lineTo(140, 152);
    ctx.quadraticCurveTo(186, 134, 176, 80); ctx.quadraticCurveTo(76, 58, 0, 70); ctx.quadraticCurveTo(-86, 58, -176, 80); ctx.closePath();
  };
  tibia(); ctx.fillStyle = boneFill; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = boneD; ctx.stroke();
  // meniscus wedge sitting in the joint gap (back half)
  ctx.beginPath(); ctx.moveTo(28, 72); ctx.lineTo(162, 72); ctx.lineTo(140, 28); ctx.quadraticCurveTo(84, 48, 28, 72); ctx.closePath();
  ctx.fillStyle = mHi > 0 ? C.yellow : (xr ? C.cyan : C.pink); ctx.globalAlpha = mHi > 0 ? 0.55 + 0.45 * mHi : (xr ? 0.8 : 1); ctx.fill(); ctx.globalAlpha = 1;
  if (mHi > 0) { ctx.save(); ctx.globalAlpha = 0.5 * mHi; ell(95, 50, 95, 32, C.yellow); ctx.restore(); }
  ctx.restore(); // tibia group
  // patella (front, left): teardrop kneecap touching the femur front
  ctx.save(); ctx.translate(-166, -25); ctx.rotate(0.2);
  ctx.beginPath(); ctx.moveTo(0, -84); ctx.bezierCurveTo(56, -64, 62, 32, 14, 90); ctx.bezierCurveTo(-32, 98, -60, 22, -48, -40); ctx.bezierCurveTo(-40, -76, -20, -88, 0, -84); ctx.closePath();
  ctx.fillStyle = boneFill; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = boneD; ctx.stroke(); ctx.restore();
  // PCL (thin, faint, behind) then the ACL band crossing the gap: femur back -> tibia front
  const aclTop = [95, -95], aclBot = [-55 + dx, 60 - frag * 60];
  ctx.save(); ctx.globalAlpha = 0.22; line([[-48, -70], [55 + dx, 62]], xr ? C.cyan : C.pinkDark, 13); ctx.restore();
  const aclCol = xr ? C.yellow : C.red;
  if (glow > 0) { ctx.save(); ctx.globalAlpha = 0.4 * glow; line([aclTop, aclBot], aclCol, 56); ctx.restore(); }
  if (tear <= 0) {
    line([aclTop, aclBot], aclCol, 32);
    ctx.save(); ctx.globalAlpha = 0.65; line([[aclTop[0] - 7, aclTop[1] + 5], [aclBot[0] - 7, aclBot[1] - 5]], xr ? C.white : C.pinkLight, 10); ctx.restore();
  } else {
    const mx = lerp(aclTop[0], aclBot[0], 0.5), my = lerp(aclTop[1], aclBot[1], 0.5), g = tear * 42;
    const ux = (aclBot[0] - aclTop[0]), uy = (aclBot[1] - aclTop[1]), ul = Math.hypot(ux, uy) || 1;
    const ex = ux / ul * g, ey = uy / ul * g;
    line([aclTop, [mx - ex, my - ey]], aclCol, 32);
    line([[mx + ex, my + ey], aclBot], aclCol, 32);
    for (const sd of [-1, 1]) for (let i = -1; i <= 1; i++)
      line([[mx + sd * ex, my + sd * ey], [mx + sd * ex * 0.45 + i * 12, my + sd * ey * 0.45 - Math.abs(i) * 6]], aclCol, 8);
  }
  // tibial bone fragment at the ACL footprint — drawn last so the lift reads clearly
  ctx.save(); ctx.translate(dx, 0);
  const fx = -55, fy = 68 - frag * 60;
  if (frag > 0.05) { ctx.save(); ctx.globalAlpha = 0.65 * frag; ctx.beginPath(); ctx.moveTo(fx - 46, 82); ctx.lineTo(fx + 42, 78); ctx.lineTo(fx + 28, 54); ctx.lineTo(fx - 36, 58); ctx.closePath(); ctx.fillStyle = C.red; ctx.fill(); ctx.restore(); }
  ctx.save(); ctx.translate(fx, fy); ctx.rotate(-frag * 0.3);
  ctx.beginPath(); ctx.moveTo(-46, 16); ctx.lineTo(42, 12); ctx.lineTo(28, -24); ctx.lineTo(-8, -34); ctx.lineTo(-38, -14); ctx.closePath();
  ctx.fillStyle = boneFill; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = boneD; ctx.stroke(); ctx.restore();
  ctx.restore();
  // collateral band (back edge, touching both bones)
  if (cHi > 0) {
    ctx.save(); ctx.globalAlpha = 0.35 + 0.65 * cHi;
    rr(172, -180, 40, 340, 20); ctx.fillStyle = C.yellow; ctx.fill();
    ctx.restore();
  } else { rr(178, -170, 22, 320, 11); ctx.fillStyle = xr ? C.cyan : C.pinkDark; ctx.globalAlpha = 0.75; ctx.fill(); ctx.globalAlpha = 1; }
  ctx.restore();
}
/** clinic cross badge (white disc, red cross) */
export function clinicCross(x, y, s, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  circle(0, 0, 130, C.white); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(0, 0, 130, 0, TAU); ctx.stroke();
  rr(-32, -82, 64, 164, 14); ctx.fillStyle = C.red; ctx.fill();
  rr(-82, -32, 164, 64, 14); ctx.fill();
  ctx.restore();
}

// ═════════════════════════ HEROINE (أم سامر) ═════════════════════════
// Flat woman adapted from man(): long hair, dress, skin legs. Origin = chest centre (same scale as man).
// o adds: kneeGlow 0..1 (red pulse on her right knee), handKnee 0..1 (right hand reaches the knee).
export function woman(o) {
  const s = o.s || 1;
  ctx.save(); ctx.translate(o.x, o.y); ctx.scale(s, s);
  // legs (skin) + shoes
  for (const lx of [-72, 72]) { rr(lx - 34, 300, 68, 300, 30); ctx.fillStyle = C.skin; ctx.fill(); ell(lx + 6, 612, 52, 20, C.ink); }
  // hair mass behind (long, to shoulders)
  ctx.beginPath(); ctx.moveTo(-128, -420); ctx.bezierCurveTo(-150, -300, -138, -170, -120, -120);
  ctx.lineTo(120, -120); ctx.bezierCurveTo(138, -170, 150, -300, 128, -420); ctx.bezierCurveTo(60, -480, -60, -480, -128, -420); ctx.closePath();
  ctx.fillStyle = C.hair; ctx.fill();
  // dress: bodice + skirt
  ctx.beginPath(); ctx.moveTo(-50, -214); ctx.bezierCurveTo(-130, -214, -160, -190, -162, -110);
  ctx.lineTo(-196, 330); ctx.quadraticCurveTo(0, 372, 196, 330); ctx.lineTo(162, -110);
  ctx.bezierCurveTo(160, -190, 130, -214, 50, -214); ctx.closePath();
  ctx.fillStyle = C.pinkDark; ctx.fill();
  ctx.save(); ctx.clip(); ctx.beginPath(); ctx.moveTo(80, -220); ctx.quadraticCurveTo(60, 40, 110, 360); ctx.lineTo(220, 360); ctx.lineTo(220, -220); ctx.closePath(); ctx.fillStyle = C.pink; ctx.globalAlpha = 0.55; ctx.fill(); ctx.restore();
  ctx.beginPath(); ctx.ellipse(0, -214, 46, 26, 0, 0, Math.PI); ctx.fillStyle = C.skin; ctx.fill(); ctx.strokeStyle = C.pinkDark; ctx.lineWidth = 12; ctx.stroke();
  // left arm down
  arm(-1, o.armL || ARM.down, null, false);
  head(o);
  // hair front sweep over the fringe
  ctx.save(); ctx.translate(0, -350);
  ctx.beginPath(); ctx.moveTo(-108, -30); ctx.quadraticCurveTo(-116, -120, -10, -128); ctx.quadraticCurveTo(100, -134, 112, -34);
  ctx.quadraticCurveTo(88, -76, 34, -80); ctx.quadraticCurveTo(-30, -82, -66, -52); ctx.quadraticCurveTo(-92, -40, -108, -30); ctx.closePath();
  ctx.fillStyle = C.hair; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-58, -100); ctx.quadraticCurveTo(0, -118, 60, -98); ctx.strokeStyle = C.hairHi; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.stroke();
  ctx.restore();
  // right arm: default down; handKnee blends the hand onto the right knee (72, 330)
  const hk = clamp(o.handKnee || 0);
  const kneePose = { e: [215, 60], h: [86, 322] };
  const ra = o.arm || armPose(ARM.down, kneePose, hk);
  arm(1, ra, o.finger ?? null, false);
  // swollen knee glow (right knee)
  const kg = clamp(o.kneeGlow || 0);
  if (kg > 0) {
    ctx.save(); ctx.globalAlpha = 0.35 * kg; circle(72, 330, 74, C.red); ctx.globalAlpha = 0.55 * kg; circle(72, 330, 48, C.red); ctx.restore();
    circle(72, 330, 26, C.pinkLight);
  }
  ctx.restore();
}

// ═════════════════════════ PROD100 TOPIC COMPONENTS (g571–g575) ═════════════════════════
// Flat shapes only, palette tones. All draw immediately; o params are 0..1 unless noted.
const G1 = '#3E9B4F', G2 = '#7CC98A', G3 = '#2E7D3B', G4 = '#BFE3C8';
const CREAM = '#FFF6E8', SAND = '#E8D9B8', BONE = '#F3E9D2', BONED = '#BE9C66';
const segK = (t, a, b) => clamp((t - a) / ((b - a) || 1e-6));
const eioK = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** droplet */ export function drop(x, y, s, col = C.cyan) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(0, -26); ctx.bezierCurveTo(18, 2, 20, 12, 12, 22); ctx.bezierCurveTo(4, 30, -4, 30, -12, 22); ctx.bezierCurveTo(-20, 12, -18, 2, 0, -26); ctx.closePath();
  ctx.fillStyle = col; ctx.fill(); ell(-6, 12, 5, 8, C.white, -0.4); ctx.restore();
}
/** snowflake sparkle */ export function snowflake(x, y, s, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = a;
  ctx.strokeStyle = C.cyan; ctx.lineWidth = 7; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) { const an = i * Math.PI / 3; ctx.beginPath(); ctx.moveTo(Math.cos(an) * -26, Math.sin(an) * -26); ctx.lineTo(Math.cos(an) * 26, Math.sin(an) * 26); ctx.stroke(); }
  ctx.restore();
}
/** green check badge */ export function checkMark(x, y, s, sc = 1) {
  if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  circle(0, 0, 62, G1); ctx.lineWidth = 9; ctx.strokeStyle = C.white; ctx.beginPath(); ctx.arc(0, 0, 62, 0, TAU); ctx.stroke();
  line([[-30, 2], [-8, 26], [34, -24]], C.white, 15); ctx.restore();
}
/** mint leaf */ export function mintLeaf(x, y, s, rot = 0, dark = false) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(0, -70); ctx.bezierCurveTo(44, -40, 48, 18, 0, 70); ctx.bezierCurveTo(-48, 18, -44, -40, 0, -70); ctx.closePath();
  ctx.fillStyle = dark ? G3 : G1; ctx.fill();
  line([[0, -62], [0, 62]], G4, 6);
  for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) line([[0, -34 + i * 30], [sd * 26, -46 + i * 30]], G4, 4);
  ctx.restore();
}
/** mint sprig: stem + leaves, sway = radians */ export function mintPlant(x, y, s, sway = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(sway);
  line([[0, 190], [0, -170]], G3, 13);
  const L = [[-62, -120, -0.9, 0], [62, -120, 0.9, 1], [-72, -30, -1.05, 1], [72, -30, 1.05, 0], [-62, 60, -0.95, 0], [62, 60, 0.95, 1], [0, -185, 0, 0]];
  for (const [lx, ly, r, d] of L) mintLeaf(lx, ly, 0.95, r, !!d);
  ctx.restore();
}
/** menthol molecule dot */ export function mentholDot(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + 0.5; i ? ctx.lineTo(Math.cos(a) * 30, Math.sin(a) * 30) : ctx.moveTo(Math.cos(a) * 30, Math.sin(a) * 30); } ctx.closePath();
  ctx.fillStyle = C.cyan; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.white; ctx.stroke();
  ctx.fillStyle = C.white; ctx.font = '900 30px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('M', 0, 2);
  ctx.restore();
}
/** open mouth close-up: tongue with cold receptors. o={glow,menthol,signal,t} */
export function mouthCold(x, y, s, o = {}) {
  const glow = clamp(o.glow || 0), men = clamp(o.menthol || 0), sig = clamp(o.signal || 0), t = o.t || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ell(0, 0, 330, 250, C.pinkDark);                       // lips outer
  ell(0, 6, 292, 212, C.mouth);                          // mouth cavity
  ell(0, 108, 238, 118, C.pink);                         // tongue
  ell(0, 92, 238, 100, C.pinkLight);
  for (let i = 0; i < 7; i++) { const tx = -190 + i * 63; rr(tx - 26, -196, 52, 84, 10); ctx.fillStyle = C.white; ctx.fill(); }  // upper teeth
  // receptors: nerve-ending dots on tongue that light cyan
  const rec = [[-170, 70], [-95, 40], [-20, 62], [55, 38], [130, 66], [-130, 118], [-45, 108], [40, 112], [120, 118], [185, 92]];
  rec.forEach(([rx, ry], i) => {
    const on = clamp(glow * 1.4 - i * 0.06);
    if (on > 0) { ctx.save(); ctx.globalAlpha = 0.5 * on; circle(rx, ry, 30, C.cyan); ctx.restore(); }
    circle(rx, ry, 13, on > 0.3 ? C.cyan : C.pinkDark); circle(rx - 4, ry - 4, 4, C.white);
  });
  // menthol dots landing on receptors
  rec.forEach(([rx, ry], i) => { const u = clamp(men * 1.5 - i * 0.07); if (u > 0) mentholDot(lerp(rx, rx, u), lerp(ry - 260, ry - 34, eioK(u)), 0.75); });
  // cold signal waves rising from tongue
  if (sig > 0) for (let i = 0; i < 3; i++) {
    const ph = (t * 0.9 + i / 3) % 1; ctx.save(); ctx.globalAlpha = sig * (1 - ph) * 0.8;
    ctx.beginPath(); ctx.arc(0, 40, 90 + ph * 240, Math.PI * 1.15, Math.PI * 1.85); ctx.strokeStyle = C.cyan; ctx.lineWidth = 10; ctx.stroke(); ctx.restore();
  }
  snowflake(-250, -170, 1.1, glow); snowflake(255, -150, 0.9, glow * 0.8);
  ctx.restore();
}
/** thermometer with level 0..1 and °C number */ export function thermometer(x, y, s, level = 0.6, num = '37°') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-34, -250, 68, 430, 34); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  const top = lerp(150, -215, clamp(level)); rr(-17, top, 34, 180 - top, 17); ctx.fillStyle = C.red; ctx.fill();
  circle(0, 205, 62, C.red); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(0, 205, 62, 0, TAU); ctx.stroke();
  for (let i = 0; i < 5; i++) { rr(44, -215 + i * 85, 34, 9, 4); ctx.fillStyle = C.ink; ctx.fill(); }
  ctx.fillStyle = C.ink; ctx.font = '900 58px Inter'; ctx.textAlign = 'center'; ctx.fillText(num, 0, 318);
  ctx.restore();
}
/** stomach + lower esophageal valve. o={open,reflux,t} */ export function stomachValve(x, y, s, o = {}) {
  const open = clamp(o.open || 0), ref = clamp(o.reflux || 0), t = o.t || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-52, -470, 104, 330, 46); ctx.fillStyle = C.pink; ctx.fill();            // esophagus
  rr(-52, -470, 40, 330, 20); ctx.fillStyle = C.pinkLight; ctx.fill();
  stomach(0, 60, 1.15, 0.25 + 0.1 * Math.sin(t * 2.4));
  const gap = open * 46;                                                       // valve flaps at junction
  ctx.save(); ctx.translate(-30, -128); ctx.rotate(-open * 0.7); rr(-64, -16, 66, 32, 16); ctx.fillStyle = C.pinkDark; ctx.fill(); ctx.restore();
  ctx.save(); ctx.translate(30, -128); ctx.rotate(open * 0.7); rr(-2, -16, 66, 32, 16); ctx.fillStyle = C.pinkDark; ctx.fill(); ctx.restore();
  if (gap > 4) { rr(-gap / 2, -140, gap, 26, 12); ctx.fillStyle = C.yellow; ctx.fill(); }
  if (ref > 0) for (let i = 0; i < 5; i++) { const ph = (t * 1.4 + i * 0.21) % 1; drop(Math.sin(i * 2.4) * 22, -120 - ph * 250, 0.8, C.yellow); }
  ctx.restore();
}
/** tea cup with steam */ export function teaCup(x, y, s, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (let i = 0; i < 3; i++) { const ph = (t * 0.5 + i / 3) % 1; ctx.save(); ctx.globalAlpha = 0.5 * (1 - ph); ctx.beginPath(); ctx.arc(-46 + i * 46, -90 - ph * 90, 15 + ph * 16, 0, TAU); ctx.strokeStyle = C.cyan; ctx.lineWidth = 7; ctx.stroke(); ctx.restore(); }
  ctx.beginPath(); ctx.arc(118, 6, 46, -Math.PI / 2, Math.PI / 2); ctx.strokeStyle = C.shirt; ctx.lineWidth = 20; ctx.stroke();
  rr(-120, -52, 240, 130, 26); ctx.fillStyle = C.shirt; ctx.fill(); ell(0, -52, 120, 26, '#B9793F'); ell(0, -56, 120, 22, '#8A5A2B');
  mintLeaf(28, -66, 0.42, 0.7); ell(0, 96, 150, 18, C.shirtShade);
  ctx.restore();
}
/** salad bowl */ export function saladBowl(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-160, -20); ctx.quadraticCurveTo(0, 130, 160, -20); ctx.closePath(); ctx.fillStyle = G1; ctx.fill();
  ell(0, -20, 160, 34, G2);
  mintLeaf(-70, -44, 0.5, -0.8); mintLeaf(0, -58, 0.55, 0.1, true); mintLeaf(72, -42, 0.5, 0.85);
  circle(-36, -34, 20, C.red); circle(40, -30, 17, C.red); ell(-4, -26, 26, 12, C.white);
  ctx.restore();
}
/** yogurt bowl */ export function yogurtBowl(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-140, -14); ctx.quadraticCurveTo(0, 110, 140, -14); ctx.closePath(); ctx.fillStyle = C.shirt; ctx.fill();
  ell(0, -14, 140, 30, C.white); ell(-30, -22, 44, 13, CREAM); mintLeaf(44, -30, 0.4, 0.6);
  ctx.restore();
}
/** sun */ export function sunIcon(x, y, s, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.sin(t) * 0.06);
  ctx.strokeStyle = '#F2A93B'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + t * 0.15; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 92, Math.sin(a) * 92); ctx.lineTo(Math.cos(a) * 128, Math.sin(a) * 128); ctx.stroke(); }
  circle(0, 0, 78, '#FFC94D'); circle(-24, -12, 9, C.ink); circle(24, -12, 9, C.ink);
  ctx.beginPath(); ctx.arc(0, 8, 30, 0.15 * Math.PI, 0.85 * Math.PI); ctx.strokeStyle = C.ink; ctx.lineWidth = 8; ctx.stroke();
  ctx.restore();
}
/** mint bundle hanging in shade */ export function shadeBundle(x, y, s, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-230, -260, 460, 34, 16); ctx.fillStyle = C.ink; ctx.fill();                       // shade bar
  ctx.save(); ctx.globalAlpha = 0.14; rr(-230, -226, 460, 420, 10); ctx.fillStyle = C.ink; ctx.fill(); ctx.restore();
  line([[0, -226], [0, -120]], C.ink, 8);
  ctx.save(); ctx.rotate(Math.sin(t * 1.6) * 0.05); mintPlant(0, 40, 0.9, 0); ctx.restore();
  ctx.restore();
}
/** skin cross-section block. o={film,evap,red,water,t} */ export function skinLayers(x, y, s, o = {}) {
  const film = clamp(o.film || 0), evap = clamp(o.evap ?? 1), red = clamp(o.red || 0), wat = clamp(o.water ?? 1), t = o.t || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-390, -190, 780, 430, 26); ctx.fillStyle = C.pink; ctx.fill();                       // dermis
  for (let i = 0; i < 9; i++) { const wx = -320 + i * 80, wy = 60 + (i % 3) * 62; if (wat > i / 9) drop(wx, wy, 0.85, C.cyan); }  // water in dermis
  for (let i = 0; i < 6; i++) ell(-300 + i * 120, 205, 46, 22, C.pinkLight);               // fat-ish base
  rr(-390, -260, 780, 78, 20); ctx.fillStyle = C.skin; ctx.fill();                         // epidermis
  ctx.strokeStyle = C.skinShade; ctx.lineWidth = 6;
  for (let i = 0; i < 10; i++) { ctx.beginPath(); ctx.moveTo(-390 + i * 78, -260); ctx.lineTo(-390 + i * 78, -182); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-390, -221); ctx.lineTo(390, -221); ctx.stroke();
  if (red > 0) { ctx.save(); ctx.globalAlpha = 0.55 * red; ell(-120, -150, 190, 66, C.red); ell(150, -120, 150, 54, C.red); ctx.restore(); }
  if (film > 0) { rr(-390, -292, 780, 34 * film + 6, 16); ctx.fillStyle = CREAM; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = SAND; ctx.stroke(); }
  const ev = evap * (1 - film * 0.92);
  if (ev > 0.05) for (let i = 0; i < 4; i++) {
    const ax = -270 + i * 180, ph = (t * 0.8 + i * 0.27) % 1;
    ctx.save(); ctx.globalAlpha = ev * (1 - ph * 0.5);
    ctx.beginPath(); for (let k = 0; k <= 10; k++) { const yy = -300 - ph * 120 - k * 12, xx = ax + Math.sin(k * 0.9 + t * 4) * 12; k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
    ctx.strokeStyle = C.cyan; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.stroke();
    drop(ax, -330 - ph * 140, 0.7, C.cyan); ctx.restore();
  }
  ctx.restore();
}
/** shower head + rain */ export function shower(x, y, s, t = 0, on = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  line([[0, -190], [0, -70]], C.ink, 16); ctx.beginPath(); ctx.moveTo(-95, -20); ctx.quadraticCurveTo(0, -86, 95, -20); ctx.closePath(); ctx.fillStyle = C.watch; ctx.fill();
  rr(-95, -26, 190, 22, 10); ctx.fillStyle = C.ink; ctx.fill();
  if (on > 0) for (let i = 0; i < 9; i++) { const dx = -80 + i * 20, ph = (t * 2.2 + (i % 4) * 0.23) % 1; ctx.save(); ctx.globalAlpha = on * (1 - ph * 0.4); drop(dx, 10 + ph * 210, 0.62, C.cyan); ctx.restore(); }
  ctx.restore();
}
/** cream jar */ export function creamJar(x, y, s, shine = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-120, -60, 240, 170, 30); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
  rr(-132, -118, 264, 62, 24); ctx.fillStyle = C.pinkDark; ctx.fill(); ctx.stroke();
  ell(0, 26, 74, 52, CREAM); mintLeaf(0, 18, 0.5, 0.2);
  if (shine > 0) { ctx.save(); ctx.globalAlpha = shine; line([[-78, -30], [-52, 66]], C.white, 16); ctx.restore(); }
  ctx.restore();
}
/** lotion pump bottle */ export function lotionBottle(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-82, -40, 164, 250, 34); ctx.fillStyle = C.cyan; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
  rr(-30, -96, 60, 58, 12); ctx.fillStyle = C.white; ctx.fill(); ctx.stroke();
  rr(-30, -128, 116, 36, 16); ctx.fillStyle = C.ink; ctx.fill();
  ell(0, 80, 52, 66, C.white); drop(0, 84, 1.0, C.cyan);
  ctx.restore();
}
/** flat hand (palm + fingers), rub = circular offset phase */ export function flatHand(x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rr(-72, -40, 144, 150, 44); ctx.fillStyle = C.skin; ctx.fill();
  for (let i = 0; i < 4; i++) rr(-66 + i * 36, -128, 30, 96, 15), ctx.fill();
  ctx.save(); ctx.translate(84, 30); ctx.rotate(0.7); rr(-14, -70, 30, 84, 15); ctx.fill(); ctx.restore();
  ell(-20, 40, 30, 20, C.skinShade);
  ctx.restore();
}
/** pole-vault scene. u: 0 run → .3 plant → .55 bend → .75 launch → .9 clear → 1 land. Origin = ground centre. */
export function vaultScene(x, y, s, u = 0, o = {}) {
  const t = o.t || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // runway + ground
  ctx.fillStyle = '#D97B4A'; ctx.fillRect(-460, 0, 920, 26);
  ctx.fillStyle = C.white; ctx.fillRect(-460, 26, 920, 8);
  // landing mat (right) + bar standards
  rr(120, -86, 320, 86, 16); ctx.fillStyle = C.shirt; ctx.fill(); rr(120, -86, 320, 22, 10); ctx.fillStyle = C.shirtShade; ctx.fill();
  line([[196, 0], [196, -430]], C.ink, 13); line([[384, 0], [384, -430]], C.ink, 13);
  const barY = -408 + (o.barFall ? segK(u, 0.86, 0.98) * 190 : 0);
  line([[178, barY], [402, barY]], C.yellow, 13);
  // plant box
  ctx.beginPath(); ctx.moveTo(-66, 0); ctx.lineTo(6, 0); ctx.lineTo(-8, -34); ctx.lineTo(-54, -34); ctx.closePath(); ctx.fillStyle = C.ink; ctx.fill();
  // athlete keyframes: [x, y, lean, poleBend, armUp]
  const KF = [[-380, -120, 0.25, 0, 0.2], [-190, -128, 0.3, 0, 0.55], [-46, -150, 0.35, 0.25, 1], [30, -230, 0.1, 1, 1], [150, -330, -0.5, 0.45, 0.8], [250, -420, -1.25, 0.05, 0.3], [285, -190, -1.5, 0, 0.1]];
  const segU = [0, 0.28, 0.42, 0.58, 0.74, 0.88, 1];
  let ki = 0; while (ki < segU.length - 2 && u > segU[ki + 1]) ki++;
  const kk = eioK(segK(u, segU[ki], segU[ki + 1]));
  const A = KF[ki].map((v, j) => lerp(v, KF[ki + 1][j], kk));
  const [ax, ay, lean, bend, armUp] = A;
  // pole: from box (or carried) to hands, bending
  const handX = ax + Math.sin(lean) * -70, handY = ay - 120 - armUp * 60;
  const planted = u > 0.4;
  const tipX = planted ? -30 : ax + 300, tipY = planted ? -8 : ay + 40;
  const midX = lerp(tipX, handX, 0.5) + bend * 95, midY = lerp(tipY, handY, 0.5) - bend * 30;
  ctx.beginPath(); ctx.moveTo(tipX, tipY); ctx.quadraticCurveTo(midX, midY, handX, handY);
  ctx.strokeStyle = C.red; ctx.lineWidth = 15; ctx.lineCap = 'round'; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(tipX, tipY); ctx.quadraticCurveTo(midX, midY, handX, handY);
  ctx.strokeStyle = C.yellow; ctx.lineWidth = 6; ctx.stroke();
  // athlete (flat figure)
  ctx.save(); ctx.translate(ax, ay); ctx.rotate(lean);
  const runPh = u < 0.42 ? Math.sin(t * 16) : 0;
  line([[0, 0], [-38 + runPh * 26, 92], [-58 + runPh * 34, 168]], C.pants, 30);          // back leg
  line([[0, 0], [44 - runPh * 26, 88], [30 - runPh * 20, 166]], C.pants, 30);            // front leg
  line([[0, 0], [0, -118]], C.shirt, 52);                                                // torso
  line([[0, -104], [52, -150 - armUp * 40], [handX - ax, handY - ay + 118]], C.skin, 22); // arms to pole
  circle(6, -158, 40, C.skin); ell(2, -182, 42, 26, C.hair);
  circle(20, -156, 6, C.ink);
  ctx.restore();
  ctx.restore();
}
/** spine + trunk close-up. o={muscle,legs,arms,xray} */ export function spineClose(x, y, s, o = {}) {
  const mus = clamp(o.muscle || 0), lg = clamp(o.legs || 0), ar = clamp(o.arms || 0), xr = !!o.xray;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const bone = xr ? C.cyan : BONE, boneD = xr ? C.cyan : BONED;
  if (mus > 0) { ctx.save(); ctx.globalAlpha = 0.85 * mus; rr(-150, -230, 74, 460, 36); ctx.fillStyle = C.red; ctx.fill(); rr(76, -230, 74, 460, 36); ctx.fill(); ctx.restore(); }
  for (let i = 0; i < 8; i++) { const vy = -240 + i * 62; rr(-56, vy, 112, 48, 14); ctx.fillStyle = xr ? C.xnavy : bone; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = boneD; ctx.stroke(); rr(-16, vy + 12, 32, 24, 8); ctx.fillStyle = boneD; ctx.fill(); }
  ell(0, 292, 120, 44, xr ? C.xnavy : bone); ctx.lineWidth = 7; ctx.strokeStyle = boneD; ctx.stroke();
  if (lg > 0) { ctx.save(); ctx.globalAlpha = lg; line([[-70, 310], [-96, 440]], C.red, 44); line([[70, 310], [96, 440]], C.red, 44); ctx.restore(); }
  if (ar > 0) { ctx.save(); ctx.globalAlpha = ar; line([[-140, -200], [-238, -90]], C.red, 36); line([[140, -200], [238, -90]], C.red, 36); ctx.restore(); }
  ctx.restore();
}
/** frog with gland bumps. o={hop,blink} */ export function frog(x, y, s, o = {}) {
  const hop = clamp(o.hop || 0), blink = !!o.blink;
  ctx.save(); ctx.translate(x, y - hop * 130); ctx.scale(s, s);
  ell(-120, 96, 86, 44, G3, -0.5); ell(120, 96, 86, 44, G3, 0.5);                        // hind legs
  ell(0, 20, 175, 128, G1); ell(0, 66, 118, 74, '#D8EFC0');                              // body + belly
  const bumps = [[-120, -30], [-70, -58], [-16, -70], [42, -62], [96, -38], [-92, 8], [70, 2], [-40, -16], [24, -22]];
  for (const [bx, by] of bumps) { circle(bx, by, 15, G3); circle(bx - 4, by - 4, 5, G2); }  // glands
  for (const sd of [-1, 1]) {                                                             // eyes
    circle(sd * 88, -96, 42, G1);
    if (blink) line([[sd * 88 - 24, -96], [sd * 88 + 24, -96]], C.ink, 9);
    else { circle(sd * 88, -98, 27, C.white); circle(sd * 88, -96, 14, C.ink); circle(sd * 88 + 5, -103, 5, C.white); }
  }
  ctx.beginPath(); ctx.arc(0, -6, 74, 0.2 * Math.PI, 0.8 * Math.PI); ctx.strokeStyle = G3; ctx.lineWidth = 10; ctx.stroke();
  ell(-58, 128, 40, 18, G1); ell(58, 128, 40, 18, G1);
  ctx.restore();
}
/** palm with a wart. o={wart,glow} */ export function handWart(x, y, s, o = {}) {
  const w = clamp(o.wart ?? 1), gl = clamp(o.glow || 0);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-120, -30, 240, 250, 60); ctx.fillStyle = C.skin; ctx.fill();
  const F = [[-108, 190], [-38, 225], [32, 205], [98, 160]];
  F.forEach(([fx, fh], i) => { rr(fx - 27, -30 - fh, 54, fh + 40, 26); ctx.fillStyle = C.skin; ctx.fill(); ell(fx, -34 - fh, 20, 13, C.skinShade); });
  ctx.save(); ctx.translate(150, 120); ctx.rotate(0.75); rr(-26, -120, 54, 140, 26); ctx.fillStyle = C.skin; ctx.fill(); ctx.restore();
  if (w > 0) {
    const wx = -38, wy = -196;
    if (gl > 0) { ctx.save(); ctx.globalAlpha = 0.45 * gl; circle(wx, wy, 58, C.red); ctx.restore(); }
    ctx.save(); ctx.translate(wx, wy); ctx.scale(w, w);
    ell(0, 0, 34, 28, C.skinShade); circle(-10, -8, 7, C.ink); circle(8, -4, 6, C.ink); circle(0, 8, 5, C.ink); circle(-4, -16, 4, C.ink);
    ctx.restore();
  }
  ctx.restore();
}
/** HPV virus particle */ export function hpv(x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.strokeStyle = C.red; ctx.lineWidth = 9; ctx.lineCap = 'round';
  for (let i = 0; i < 10; i++) { const a = i * TAU / 10; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 44, Math.sin(a) * 44); ctx.lineTo(Math.cos(a) * 72, Math.sin(a) * 72); ctx.stroke(); circle(Math.cos(a) * 76, Math.sin(a) * 76, 9, C.red); }
  circle(0, 0, 50, C.pink); circle(0, 0, 50, C.pink);
  ctx.lineWidth = 6; ctx.strokeStyle = C.pinkDark; ctx.beginPath(); ctx.arc(0, 0, 50, 0, TAU); ctx.stroke();
  circle(-14, -8, 9, C.pinkDark); circle(16, 6, 8, C.pinkDark); circle(-2, 20, 7, C.pinkDark);
  ctx.restore();
}
/** skin micro-cut with virus entering. o={enter,t} */ export function skinCut(x, y, s, o = {}) {
  const en = clamp(o.enter || 0), t = o.t || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-390, -120, 780, 330, 24); ctx.fillStyle = C.pink; ctx.fill();
  for (let i = 0; i < 8; i++) ell(-330 + i * 94, 150, 40, 26, C.pinkLight);
  rr(-390, -210, 350, 100, 18); ctx.fillStyle = C.skin; ctx.fill();
  rr(40, -210, 350, 100, 18); ctx.fillStyle = C.skin; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-40, -210); ctx.lineTo(0, -96); ctx.lineTo(40, -210); ctx.closePath(); ctx.fillStyle = C.mouth; ctx.fill();  // cut V
  ctx.save(); ctx.globalAlpha = 0.5; ell(0, -110, 60, 26, C.red); ctx.restore();
  for (let i = 0; i < 3; i++) { const u = clamp(en * 1.4 - i * 0.18); if (u > 0) hpv(lerp(-60 + i * 60, -24 + i * 26, eioK(u)), lerp(-330, -70, eioK(u)), 0.62, t * 1.5 + i); }
  if (en > 0.7) { ctx.save(); ctx.globalAlpha = (en - 0.7) * 2; ell(0, 60, 120, 52, C.red); ctx.restore(); }
  ctx.restore();
}
/** hands under faucet with foam */ export function washHands(x, y, s, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-26, -300, 52, 110, 14); ctx.fillStyle = C.watch; ctx.fill(); rr(-26, -216, 130, 44, 14); ctx.fill();
  for (let i = 0; i < 5; i++) { const ph = (t * 2.4 + i * 0.19) % 1; ctx.save(); ctx.globalAlpha = 0.85; drop(78 + (i - 2) * 9, -150 + ph * 150, 0.66, C.cyan); ctx.restore(); }
  flatHand(-90, 60 + Math.sin(t * 7) * 8, 0.95, 0.5); flatHand(96, 84 + Math.cos(t * 7) * 8, 0.95, -0.5);
  for (let i = 0; i < 12; i++) { const bx = -110 + rnd(i) * 230, by = 10 + rnd(i + 7) * 110; circle(bx, by, 12 + rnd(i + 3) * 15, C.white); }
  ctx.restore();
}
/** grape-leaf roll */ export function grapeRoll(x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rr(-86, -34, 172, 68, 32); ctx.fillStyle = G1; ctx.fill();
  ell(-86, 0, 20, 34, G2); ell(86, 0, 20, 34, G3);
  line([[-60, -18], [60, -18]], G3, 6); line([[-60, 14], [60, 14]], G3, 6);
  ell(-20, -14, 26, 8, G2, -0.2);
  ctx.restore();
}
/** lemon half */ export function lemonHalf(x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.beginPath(); ctx.arc(0, 0, 58, 0, Math.PI); ctx.closePath(); ctx.fillStyle = '#F7D54D'; ctx.fill();
  ctx.beginPath(); ctx.arc(0, 0, 46, 0, Math.PI); ctx.closePath(); ctx.fillStyle = '#FBE98A'; ctx.fill();
  ctx.strokeStyle = '#F7D54D'; ctx.lineWidth = 6;
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4 + 0.4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 44, Math.sin(a) * 44); ctx.stroke(); }
  ctx.restore();
}
/** cooking pot with rolls + steam */ export function potRolls(x, y, s, t = 0, lid = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (let i = 0; i < 4; i++) { const ph = (t * 0.45 + i / 4) % 1; ctx.save(); ctx.globalAlpha = 0.55 * (1 - ph); ctx.beginPath(); ctx.arc(-110 + i * 74, -150 - ph * 110, 16 + ph * 18, 0, TAU); ctx.strokeStyle = C.cyan; ctx.lineWidth = 8; ctx.stroke(); ctx.restore(); }
  ctx.beginPath(); ctx.arc(-218, -10, 40, Math.PI / 2, Math.PI * 1.5); ctx.strokeStyle = C.ink; ctx.lineWidth = 18; ctx.stroke();
  ctx.beginPath(); ctx.arc(218, -10, 40, -Math.PI / 2, Math.PI / 2); ctx.stroke();
  rr(-210, -70, 420, 230, 30); ctx.fillStyle = C.watch; ctx.fill();
  rr(-210, -70, 420, 40, 18); ctx.fillStyle = '#2C3E63'; ctx.fill();
  grapeRoll(-110, -84, 0.85, 0.12); grapeRoll(8, -96, 0.9, -0.06); grapeRoll(118, -82, 0.85, 0.2);
  lemonHalf(-30, -70, 0.8, 0.4);
  if (lid > 0) { ctx.save(); ctx.translate(lerp(330, 0, lid), lerp(-260, -118, lid)); ctx.rotate(lerp(0.5, 0, lid)); ell(0, 0, 216, 40, C.ink); rr(-30, -52, 60, 26, 12); ctx.fill(); ctx.restore(); }
  ctx.restore();
}
/** plate of rolls, n visible */ export function plateRolls(x, y, s, n = 6, hl = -1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ell(0, 30, 330, 92, C.white); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.ellipse(0, 30, 330, 92, 0, 0, TAU); ctx.stroke();
  ell(0, 22, 268, 66, '#EFE9DC');
  const pos = [[-190, -6], [-64, -20], [62, -18], [188, -4], [-128, 34], [0, 26], [128, 36], [-64, 62], [64, 64]];
  pos.forEach(([px, py], i) => { if (i < n) { grapeRoll(px, py, 0.78, (i % 3 - 1) * 0.14); if (i === hl) { ctx.save(); ctx.globalAlpha = 0.8; ctx.beginPath(); ctx.ellipse(px, py, 84, 44, 0, 0, TAU); ctx.strokeStyle = C.yellow; ctx.lineWidth = 9; ctx.stroke(); ctx.restore(); } } });
  lemonHalf(228, 52, 0.75, 0.3);
  ctx.restore();
}
/** accumulation meter */ export function meterBar(x, y, w, frac, col = C.red) {
  ctx.save(); ctx.translate(x, y);
  rr(-w / 2, -34, w, 68, 34); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  if (frac > 0) { rr(-w / 2 + 8, -26, (w - 16) * clamp(frac), 52, 26); ctx.fillStyle = col; ctx.fill(); }
  for (let i = 1; i < 5; i++) { rr(-w / 2 + i * w / 5 - 3, -34, 6, 68, 3); ctx.fillStyle = C.ink; ctx.fill(); }
  ctx.restore();
}
/** vegetables set */ export function vegSet(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.save(); ctx.translate(-120, 10); ctx.rotate(0.5); ctx.beginPath(); ctx.moveTo(-26, -40); ctx.lineTo(26, -40); ctx.lineTo(0, 110); ctx.closePath(); ctx.fillStyle = '#F08A3C'; ctx.fill(); mintLeaf(0, -66, 0.45, 0); ctx.restore();  // carrot
  ctx.save(); ctx.translate(30, 0); ell(0, 26, 58, 66, C.red); ell(-18, 6, 20, 34, '#E85A6B'); rr(-10, -58, 20, 26, 8); ctx.fillStyle = G3; ctx.fill(); ctx.restore();  // pepper
  mintLeaf(140, -6, 0.8, 0.4); mintLeaf(168, 26, 0.7, 1.0, true);
  ctx.restore();
}
/** big grape leaf with fibre + vitamins */ export function leafFiber(x, y, s, o = {}) {
  const gl = clamp(o.glow || 0), t = o.t || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.sin(t * 1.2) * 0.03);
  ctx.beginPath(); ctx.moveTo(0, -250); ctx.bezierCurveTo(210, -190, 260, 60, 130, 190); ctx.bezierCurveTo(70, 250, -70, 250, -130, 190); ctx.bezierCurveTo(-260, 60, -210, -190, 0, -250); ctx.closePath();
  ctx.fillStyle = G1; ctx.fill();
  ctx.strokeStyle = G4; ctx.lineCap = 'round';
  ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(0, -238); ctx.lineTo(0, 236); ctx.stroke();
  ctx.lineWidth = 7;
  for (let i = 0; i < 5; i++) { const yy = -170 + i * 84; ctx.beginPath(); ctx.moveTo(0, yy); ctx.quadraticCurveTo(90, yy + 16, 168, yy + 52); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, yy); ctx.quadraticCurveTo(-90, yy + 16, -168, yy + 52); ctx.stroke(); }
  if (gl > 0) for (let i = 0; i < 8; i++) { const vx = -150 + (i % 4) * 100, vy = -120 + Math.floor(i / 4) * 150; ctx.save(); ctx.globalAlpha = gl; circle(vx, vy, 17, C.yellow); circle(vx - 5, vy - 5, 6, C.white); ctx.restore(); }
  ctx.restore();
}
/** olive-oil bottle with drip stream. drip 0..1 = stream strength */ export function oilBottle(x, y, s, drip = 0, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(0.65); ctx.scale(s, s);
  rr(-56, -60, 112, 250, 30); ctx.fillStyle = '#8FAE4C'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  rr(-22, -140, 44, 84, 12); ctx.fillStyle = '#7A9A3E'; ctx.fill(); ctx.stroke();
  rr(-26, -168, 52, 32, 10); ctx.fillStyle = C.ink; ctx.fill();
  ell(0, 60, 36, 56, CREAM); mintLeaf(0, 56, 0.42, 0.2);
  ctx.restore();
  if (drip > 0) { const sx = x + 118 * s, sy = y - 118 * s; for (let i = 0; i < 4; i++) { const ph = (t * 2 + i * 0.25) % 1; ctx.save(); ctx.globalAlpha = drip * (1 - ph * 0.3); drop(sx + Math.sin(i * 2) * 6, sy + ph * 200 * s, 0.7 * s, '#E8C95A'); ctx.restore(); } }
}
