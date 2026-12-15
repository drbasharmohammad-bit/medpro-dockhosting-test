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



// ═════════════════════════ GROUP C (g581–g585) ═════════════════════════
// Flat topic props in the Inside Out look: flat fills, one darker shade, one light highlight.

export function checkMark(x, y, s, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = a; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = C.ink; ctx.lineWidth = 34; ctx.beginPath(); ctx.moveTo(-90, 10); ctx.lineTo(-30, 70); ctx.lineTo(100, -70); ctx.stroke();
  ctx.strokeStyle = C.leaf; ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(-90, 10); ctx.lineTo(-30, 70); ctx.lineTo(100, -70); ctx.stroke();
  ctx.restore();
}
export function plate(x, y, s, rim = C.white) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ell(0, 18, 300, 78, C.ink); ell(0, 0, 300, 78, rim); ell(0, -4, 238, 56, C.floor);
  ctx.restore();
}
export function drop(x, y, s, color = C.cyan, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = a;
  ctx.beginPath(); ctx.moveTo(0, -70); ctx.bezierCurveTo(48, 0, 52, 30, 30, 55); ctx.bezierCurveTo(12, 75, -12, 75, -30, 55); ctx.bezierCurveTo(-52, 30, -48, 0, 0, -70); ctx.closePath();
  ctx.fillStyle = color; ctx.fill(); ell(-16, 28, 10, 18, C.white, -0.3);
  ctx.restore();
}
export function jarGlass(x, y, s, fill = C.yellow, level = 0.75, lid = true) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round';
  rr(-150, -190, 300, 380, 36); ctx.fillStyle = '#EAF6F8'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
  const top = 180 - 340 * clamp(level);
  ctx.save(); rr(-138, -178, 276, 356, 28); ctx.clip();
  ctx.fillStyle = fill; ctx.fillRect(-138, top, 276, 180 - top);
  ctx.fillStyle = C.white; ctx.globalAlpha = 0.35; ctx.fillRect(-110, -160, 34, 320); ctx.globalAlpha = 1;
  ctx.restore();
  if (lid) { rr(-162, -238, 324, 58, 18); ctx.fillStyle = C.red; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke(); }
  ctx.restore();
}
export function spoon(x, y, s, rot = 0, honey = false) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rr(-14, -40, 28, 240, 14); ctx.fillStyle = C.ink; ctx.fill();
  ell(0, -90, 56, 76, C.ink); ell(0, -90, 44, 62, honey ? '#E8A020' : '#D8DEE6');
  if (honey) { ell(-12, -108, 14, 22, '#F6C453', -0.3); drop(0, 24, 0.5, '#E8A020'); }
  ctx.restore();
}
export function sunIcon(x, y, s, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = a; ctx.lineCap = 'round';
  ctx.strokeStyle = '#E8A020'; ctx.lineWidth = 16;
  for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4; ctx.beginPath(); ctx.moveTo(Math.cos(an) * 78, Math.sin(an) * 78); ctx.lineTo(Math.cos(an) * 118, Math.sin(an) * 118); ctx.stroke(); }
  circle(0, 0, 62, C.yellow); circle(0, 0, 62, 'rgba(0,0,0,0)');
  ctx.restore();
}
export function snowflake(x, y, s, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = a; ctx.strokeStyle = C.cyan; ctx.lineCap = 'round'; ctx.lineWidth = 14;
  for (let i = 0; i < 3; i++) { ctx.save(); ctx.rotate(i * Math.PI / 3); ctx.beginPath(); ctx.moveTo(0, -95); ctx.lineTo(0, 95); ctx.stroke();
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, sd * 55); ctx.lineTo(-26, sd * 82); ctx.moveTo(0, sd * 55); ctx.lineTo(26, sd * 82); ctx.stroke(); } ctx.restore(); }
  ctx.restore();
}
// ── g581 sumac ──
export function sumacCluster(x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  line([[0, 190], [0, -40]], '#7A4A2B', 16);
  ell(-78, 60, 30, 78, C.leaf, -0.7); ell(82, 80, 30, 72, C.leaf, 0.7);
  const berries = [[0,-150],[42,-118],[-44,-116],[66,-76],[-68,-74],[26,-82],[-24,-80],[84,-34],[-86,-30],[48,-36],[-50,-34],[0,-38],[70,6],[-72,8],[30,4],[-30,6],[0,36],[44,42],[-46,44]];
  for (const [bx, by] of berries) { circle(bx, by, 30, '#8E1F2F'); circle(bx - 6, by - 6, 24, C.red); circle(bx - 12, by - 13, 7, C.pinkLight); }
  ctx.restore();
}
export function lemonHalf(x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.beginPath(); ctx.arc(0, 0, 105, 0, Math.PI); ctx.closePath(); ctx.fillStyle = C.yellow; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = '#D9A514'; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 86, 0, Math.PI); ctx.closePath(); ctx.fillStyle = '#FFF3B0'; ctx.fill();
  ctx.strokeStyle = C.yellow; ctx.lineWidth = 7;
  for (let i = 1; i < 5; i++) { const a = i * Math.PI / 5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 82, Math.sin(a) * 82); ctx.stroke(); }
  ctx.restore();
}
export function saltShaker(x, y, s, pour = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-62, -40, 124, 210, 26); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
  rr(-62, 60, 124, 110, [0, 0, 26, 26]); ctx.fillStyle = '#EDEFF2'; ctx.fill();
  rr(-70, -96, 140, 62, 16); ctx.fillStyle = C.ink; ctx.fill();
  for (const hx of [-34, 0, 34]) circle(hx, -66, 7, C.white);
  if (pour > 0) for (let i = 0; i < 7; i++) circle(-36 + i * 12, 196 + ((pour * 60 + i * 17) % 70), 5, C.white);
  ctx.restore();
}
export function fattoush(x, y, s, sumacAmt = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  plate(0, 60, 1.15);
  for (let i = 0; i < 9; i++) ell(-190 + i * 48, -6 + (i % 3) * 22, 42, 20, i % 2 ? C.leaf : '#7CC47F', (i % 3 - 1) * 0.4);
  for (const [tx, ty] of [[-120, 16], [30, 26], [150, 8], [-30, -16]]) { circle(tx, ty, 26, C.red); circle(tx - 8, ty - 8, 8, C.pinkLight); }
  for (let i = 0; i < Math.round(16 * clamp(sumacAmt)); i++) circle(-200 + rnd(i + 3) * 400, -24 + rnd(i + 9) * 56, 7, '#8E1F2F');
  for (const [bx, by] of [[-150, -30], [90, -34], [190, 24]]) { ctx.save(); ctx.translate(bx, by); ctx.rotate(0.4); rr(-34, -20, 68, 40, 8); ctx.fillStyle = '#E8C98A'; ctx.fill(); ctx.restore(); }
  ctx.restore();
}
// ── g582 lip balm ──
export function lipBalm(x, y, s, rot = 0, open = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.lineJoin = 'round';
  rr(-58, -30, 116, 230, 22); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
  rr(-58, 40, 116, 92, 10); ctx.fillStyle = C.cyan; ctx.fill();
  rr(-40, 62, 80, 14, 7); ctx.fillStyle = C.white; ctx.fill(); rr(-40, 88, 56, 12, 6); ctx.fill();
  if (open > 0) { rr(-42, -30 - 92 * open, 84, 96 * open + 8, 18); ctx.fillStyle = '#F6C453'; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.stroke(); }
  else { rr(-64, -150, 128, 126, 20); ctx.fillStyle = C.pinkDark; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke(); }
  ctx.restore();
}
export function lips(x, y, s, o = {}) {
  const dry = clamp(o.dry || 0), shine = clamp(o.shine || 0), xr = !!o.xray;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round';
  if (xr) {
    rr(-330, -230, 660, 460, 60); ctx.fillStyle = C.xnavy; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = C.cyan; ctx.stroke();
    for (let i = 0; i < 4; i++) { rr(-300, -180 + i * 92, 600, 54, 24); ctx.fillStyle = C.cyan; ctx.globalAlpha = 0.14 + i * 0.1; ctx.fill(); ctx.globalAlpha = 1; }
  }
  const lipCol = xr ? C.cyan : (dry > 0.5 ? '#C9566E' : '#D94F6A');
  ctx.beginPath(); ctx.moveTo(-270, 10); ctx.bezierCurveTo(-160, -120, -60, -92, 0, -38); ctx.bezierCurveTo(60, -92, 160, -120, 270, 10); ctx.bezierCurveTo(150, 150, -150, 150, -270, 10); ctx.closePath();
  ctx.fillStyle = lipCol; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = xr ? C.cyan : C.pinkDark; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-270, 10); ctx.bezierCurveTo(-120, 44, 120, 44, 270, 10); ctx.strokeStyle = xr ? C.xnavy : '#8E2F44'; ctx.lineWidth = 12; ctx.stroke();
  if (shine > 0) { ctx.globalAlpha = 0.75 * shine; ell(-90, 52, 110, 26, C.white, -0.12); ell(90, -48, 70, 16, C.white, 0.1); ctx.globalAlpha = 1; }
  if (dry > 0) { ctx.strokeStyle = '#7A2438'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    for (const [cx, cy, r] of [[-150, -20, 0.4], [-40, 30, -0.3], [80, -26, 0.2], [170, 24, -0.5], [10, -52, 0.1]]) { ctx.save(); ctx.translate(cx, cy); ctx.rotate(r); ctx.beginPath(); ctx.moveTo(0, -26 * dry); ctx.lineTo(8, 0); ctx.lineTo(-4, 26 * dry); ctx.stroke(); ctx.restore(); } }
  ctx.restore();
}
export function fragranceBottle(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-66, -60, 132, 210, 26); ctx.fillStyle = C.pinkLight; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
  rr(-30, -118, 60, 62, 12); ctx.fillStyle = C.ink; ctx.fill(); rr(-58, -150, 116, 38, 12); ctx.fill();
  for (const [fx, fy] of [[-24, 20], [26, 66], [0, 108]]) { circle(fx, fy, 15, C.white); circle(fx, fy, 6, C.yellow); }
  ctx.restore();
}
// ── g583 artistic swimming ──
export function poolWater(yTop, t, depth = 900) {
  ctx.fillStyle = '#3E9BC4'; ctx.fillRect(-300, yTop, W + 600, depth);
  ctx.fillStyle = '#5FB4D9'; ctx.fillRect(-300, yTop, W + 600, 26);
  ctx.strokeStyle = C.white; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.globalAlpha = 0.75;
  for (let r = 0; r < 4; r++) { ctx.beginPath(); for (let x = -100; x <= W + 100; x += 24) { const yy = yTop + 70 + r * 120 + Math.sin(x * 0.02 + t * 2.2 + r * 1.7) * 12; x === -100 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy); } ctx.stroke(); }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#2B7CA3'; ctx.fillRect(-300, yTop + depth - 90, W + 600, 90);
}
export function swimmer(x, y, s, o = {}) {
  // origin = waterline at hips; torso+head above, legs below (vertical artistic-swim pose)
  const kick = o.kick || 0, xr = !!o.xray, armUp = o.armUp ?? 1, smile = o.smile ?? 1;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const legCol = xr ? C.cyan : C.skin, legD = xr ? C.xnavy : C.skinShade;
  for (const sd of [-1, 1]) {
    const bend = Math.sin(kick * 6 + sd) * 16;
    line([[sd * 34, 10], [sd * 40 + bend, 190]], legCol, 44); line([[sd * 40 + bend, 190], [sd * 44 + bend * 1.4, 360]], legCol, 38);
    if (xr) { line([[sd * 34, 10], [sd * 40 + bend, 190]], legD, 30); line([[sd * 40 + bend, 190], [sd * 44 + bend * 1.4, 360]], legD, 24); circle(sd * 40 + bend, 190, 13, legCol); }
    ell(sd * 46 + bend * 1.4, 382, 16, 30, legCol, sd * 0.2);
  }
  // torso (swimsuit)
  ctx.beginPath(); ctx.moveTo(-58, 20); ctx.bezierCurveTo(-70, -110, -60, -190, -34, -230); ctx.lineTo(34, -230); ctx.bezierCurveTo(60, -190, 70, -110, 58, 20); ctx.closePath();
  ctx.fillStyle = xr ? C.xnavy : C.pinkDark; ctx.fill(); if (xr) { ctx.lineWidth = 7; ctx.strokeStyle = C.cyan; ctx.stroke(); }
  if (!xr) { ctx.save(); ctx.clip(); ctx.fillStyle = C.pink; ctx.globalAlpha = 0.6; ctx.fillRect(14, -240, 60, 270); ctx.globalAlpha = 1; ctx.restore(); }
  // arms: up (graceful) or sculling at sides
  for (const sd of [-1, 1]) {
    const sh = [sd * 52, -205];
    const up = [sd * 150, -360], side = [sd * 170, -60 + Math.sin(kick * 7 + sd * 2) * 18];
    const h = [lerp(side[0], up[0], armUp), lerp(side[1], up[1], armUp)];
    const e = [(sh[0] + h[0]) / 2 + sd * 26, (sh[1] + h[1]) / 2 + 20];
    line([sh, e], legCol, 36); line([e, h], legCol, 32); circle(h[0], h[1], 17, legCol);
    if (xr) { line([sh, e], legD, 22); line([e, h], legD, 20); }
  }
  // head
  ell(0, -300, 66, 74, C.skin);
  ctx.beginPath(); ctx.arc(0, -316, 68, Math.PI * 0.95, Math.PI * 2.05); ctx.fillStyle = C.hair; ctx.fill();
  circle(0, -384, 26, C.hair);
  for (const sd of [-1, 1]) { ell(sd * 24, -296, 7, 9, C.ink); circle(sd * 24 + 3, -300, 3, C.white); }
  ctx.strokeStyle = C.mouth; ctx.lineWidth = 7;
  if (smile > 0.5) { ctx.beginPath(); ctx.moveTo(-20, -262); ctx.quadraticCurveTo(0, -244, 20, -262); ctx.stroke(); }
  else { ctx.beginPath(); ctx.moveTo(-14, -258); ctx.lineTo(14, -258); ctx.stroke(); }
  ctx.restore();
}
export function lungs(x, y, s, air = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (0.82 + 0.18 * clamp(air)), s * (0.82 + 0.18 * clamp(air))); ctx.lineJoin = 'round';
  line([[0, -190], [0, -60]], C.cyan, 26);
  for (const sd of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(sd * 18, -70); ctx.bezierCurveTo(sd * 130, -110, sd * 190, -20, sd * 180, 90); ctx.bezierCurveTo(sd * 170, 190, sd * 60, 210, sd * 30, 130); ctx.bezierCurveTo(sd * 8, 60, sd * 10, -10, sd * 18, -70); ctx.closePath();
    ctx.fillStyle = C.pink; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = C.pinkDark; ctx.stroke();
    ell(sd * 105, 20, 42, 70, C.pinkLight, sd * 0.2);
  }
  ctx.restore();
}
// ── g584 honey ──
export function honeyJar(x, y, s, o = {}) {
  const level = o.level ?? 0.8, glow = clamp(o.glow || 0), xr = !!o.xray;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round';
  if (glow > 0) { ctx.globalAlpha = 0.3 * glow; circle(0, 0, 280, C.yellow); ctx.globalAlpha = 1; }
  rr(-170, -200, 340, 400, 42); ctx.fillStyle = xr ? C.xnavy : '#FFF6E0'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = xr ? C.cyan : C.ink; ctx.stroke();
  const top = 190 - 360 * clamp(level);
  ctx.save(); rr(-158, -188, 316, 376, 34); ctx.clip();
  ctx.fillStyle = xr ? '#B8860B' : '#E8A020'; ctx.fillRect(-158, top, 316, 190 - top);
  ctx.fillStyle = '#F6C453'; ctx.fillRect(-158, top, 316, 26);
  ctx.fillStyle = C.white; ctx.globalAlpha = 0.3; ctx.fillRect(-126, -170, 36, 340); ctx.globalAlpha = 1;
  ctx.restore();
  rr(-184, -252, 368, 62, 18); ctx.fillStyle = C.red; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  circle(0, 40, 62, C.white); circle(0, 40, 62, 'rgba(0,0,0,0)');
  ctx.fillStyle = '#B8860B'; ctx.font = '900 54px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('HONEY', 0, 42);
  ctx.restore();
}
export function microbe(x, y, s, color = C.leaf, mood = 'sad') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round';
  ctx.strokeStyle = color; ctx.lineWidth = 10;
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 44, Math.sin(a) * 44); ctx.lineTo(Math.cos(a) * 66, Math.sin(a) * 66); ctx.stroke(); }
  circle(0, 0, 48, color);
  for (const sd of [-1, 1]) { circle(sd * 16, -8, 8, C.white); circle(sd * 16, -8, 4, C.ink); }
  ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.beginPath();
  if (mood === 'happy') ctx.arc(0, 8, 16, 0.15 * Math.PI, 0.85 * Math.PI); else ctx.arc(0, 26, 14, 1.15 * Math.PI, 1.85 * Math.PI);
  ctx.stroke();
  ctx.restore();
}
export function babyFace(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  circle(0, 0, 95, C.skin);
  ctx.strokeStyle = C.hair; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(8, -88, 26, Math.PI * 0.9, Math.PI * 2.1); ctx.stroke();
  for (const sd of [-1, 1]) { ell(sd * 34, -6, 9, 12, C.ink); circle(sd * 34 + 3, -11, 3, C.white); ctx.globalAlpha = 0.35; ell(sd * 56, 26, 18, 11, C.pink); ctx.globalAlpha = 1; }
  ctx.strokeStyle = C.mouth; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-16, 38); ctx.quadraticCurveTo(0, 52, 16, 38); ctx.stroke();
  ctx.restore();
}
// ── g585 maqluba ──
export function eggplant(x, y, s, mode = 'fried', rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(0, -120); ctx.bezierCurveTo(90, -60, 105, 60, 55, 140); ctx.bezierCurveTo(20, 190, -20, 190, -55, 140); ctx.bezierCurveTo(-105, 60, -90, -60, 0, -120); ctx.closePath();
  ctx.fillStyle = mode === 'grilled' ? '#5B2A72' : '#6A3D7A'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = '#3E1C50'; ctx.stroke();
  ell(-34, 10, 20, 66, '#8A5AA8', 0.15);
  ctx.beginPath(); ctx.moveTo(-52, -104); ctx.quadraticCurveTo(0, -150, 52, -104); ctx.quadraticCurveTo(20, -76, 0, -92); ctx.quadraticCurveTo(-20, -76, -52, -104); ctx.closePath(); ctx.fillStyle = C.leaf; ctx.fill();
  line([[0, -118], [6, -158]], '#3E7A46', 14);
  if (mode === 'grilled') { ctx.strokeStyle = '#2E1238'; ctx.lineWidth = 13; ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-52, -20 + i * 52); ctx.lineTo(52, -34 + i * 52); ctx.stroke(); } }
  if (mode === 'fried') for (const [ox, oy] of [[-30, 40], [26, 84], [8, -30]]) circle(ox, oy, 9, C.yellow);
  ctx.restore();
}
export function maqlubaTower(x, y, s, o = {}) {
  // layered disc: rice base, eggplant ring, tomato top; vegAmt grows the veg layer
  const veg = clamp(o.veg ?? 0.5), oil = clamp(o.oil ?? 0.5);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  plate(0, 150, 1.25);
  ell(0, 92, 300, 66, '#F3E9D2'); ell(0, 74, 300, 60, C.white);
  for (let i = 0; i < 26; i++) ell(-260 + rnd(i + 2) * 520, 62 + rnd(i + 7) * 30, 16, 6, '#E8D9B0', rnd(i) * 2);
  const vh = 26 + veg * 54;
  ell(0, 74 - vh * 0.5, 268, 52, '#6A3D7A');
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI; ell(-240 + i * 68, 66 - vh * 0.5 + Math.sin(a) * 8, 34, 15, i % 2 ? '#5B2A72' : '#7A4A94', 0.1); }
  for (let i = 0; i < Math.round(4 + veg * 8); i++) ell(-230 + rnd(i + 21) * 460, 46 - vh * 0.5 + rnd(i + 4) * 18, 22, 11, i % 3 ? C.leaf : '#E8833A', rnd(i + 1) * 2);
  ell(0, 40 - vh * 0.5, 196, 38, '#F3E9D2');
  for (const [tx, ty] of [[-110, 26], [0, 16], [110, 26], [-55, 40], [60, 42]]) { circle(tx, ty - vh * 0.5, 27, C.red); circle(tx - 8, ty - 8 - vh * 0.5, 8, C.pinkLight); }
  if (oil > 0) for (let i = 0; i < Math.round(10 * oil); i++) circle(-240 + rnd(i + 31) * 480, 30 + rnd(i + 13) * 70, 8, C.yellow);
  ctx.restore();
}
export function potFlip(x, y, s, flip) {
  // pot rotating over a tray; flip 0..1
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  plate(0, 210, 1.2);
  ctx.save(); ctx.translate(0, 150 - Math.sin(flip * Math.PI) * 60); ctx.rotate(flip * Math.PI);
  rr(-190, -120, 380, 240, 30); ctx.fillStyle = '#8A93A3'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
  rr(-190, -120, 380, 54, [30, 30, 0, 0]); ctx.fillStyle = '#6E7686'; ctx.fill();
  rr(-230, -36, 44, 90, 16); ctx.fillStyle = C.ink; ctx.fill(); rr(186, -36, 44, 90, 16); ctx.fill();
  ell(0, -122, 190, 26, '#A7AFBE'); ell(0, -122, 150, 18, '#6E7686'); circle(0, -148, 20, C.ink); rr(-190, 96, 380, 24, 10); ctx.fillStyle = '#6E7686'; ctx.fill();
  if (flip > 0.45) { ell(0, 128, 178, 30, '#F3E9D2'); ell(0, 140, 160, 24, '#6A3D7A'); }
  ctx.restore();
  ctx.restore();
}
export function bowlSide(x, y, s, kind = 'yogurt') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.arc(0, 0, 120, 0.05 * Math.PI, 0.95 * Math.PI); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
  ell(0, 2, 120, 26, kind === 'yogurt' ? '#FFFDF4' : '#DFF2D8');
  if (kind === 'yogurt') { ell(-30, -2, 34, 9, '#EFE8D2'); }
  else for (let i = 0; i < 7; i++) ell(-78 + i * 26, -6 + (i % 2) * 8, 20, 9, i % 2 ? C.leaf : C.red, i * 0.3);
  ctx.restore();
}
export function oilBottle(x, y, s, pour = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(pour * 0.7); ctx.scale(s, s);
  rr(-52, -60, 104, 230, 24); ctx.fillStyle = '#F6C453'; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
  rr(-52, 30, 104, 140, [0, 0, 24, 24]); ctx.fillStyle = '#E8A020'; ctx.fill();
  rr(-24, -118, 48, 62, 10); ctx.fillStyle = C.ink; ctx.fill();
  if (pour > 0) { ctx.strokeStyle = '#E8A020'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(30, -110); ctx.quadraticCurveTo(120, -60, 130, 60 + pour * 60); ctx.stroke(); }
  ctx.restore();
}
export function stethoscope(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round';
  ctx.strokeStyle = C.ink; ctx.lineWidth = 13; ctx.beginPath(); ctx.arc(0, -30, 62, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(52, 24); ctx.quadraticCurveTo(70, 90, 34, 118); ctx.stroke();
  circle(28, 126, 24, C.ink); circle(28, 126, 14, C.cyan);
  ctx.restore();
}
