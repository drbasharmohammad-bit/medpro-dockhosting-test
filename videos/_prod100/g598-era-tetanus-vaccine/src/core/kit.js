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

// ═════════════════════════ PROD BATCH 2B ADDITIONS (g596-g600) ═════════════════════════
// Flat Inside Out look: flat fills, one darker shade, one light highlight, ink outlines on graphics only.

/** falling teardrops around (x,y). a = alpha, t = time for fall loop */
export function tears(x, y, s, a, t) {
  if (a <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = a;
  for (const [dx, ph] of [[-95, 0], [95, 0.35], [-60, 0.6], [60, 0.15]]) {
    const f = (t * 0.9 + ph) % 1, ty = f * 260;
    ctx.save(); ctx.translate(dx, ty); ctx.globalAlpha = a * (1 - f * 0.7);
    ctx.beginPath(); ctx.moveTo(0, -26); ctx.bezierCurveTo(20, 4, 22, 22, 0, 30); ctx.bezierCurveTo(-22, 22, -20, 4, 0, -26); ctx.closePath();
    ctx.fillStyle = C.cyan; ctx.fill(); ell(-6, 8, 5, 9, C.white); ctx.restore();
  }
  ctx.restore();
}

/** larynx close-up: trachea tube + two vocal folds. o = { vib 0..1 (irregular shake), tension 0..1 (folds pulled taut), glow 0..1, air 0..1 (airflow dots rising) } */
export function larynx(x, y, s, o = {}, t = 0) {
  const vib = clamp(o.vib || 0), ten = clamp(o.tension || 0), glow = clamp(o.glow || 0), air = clamp(o.air || 0);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // trachea walls
  rr(-150, -330, 300, 660, 60); ctx.fillStyle = C.pink; ctx.fill();
  rr(-150, -330, 90, 660, 45); ctx.fillStyle = C.pinkDark; ctx.globalAlpha = 0.55; ctx.fill(); ctx.globalAlpha = 1;
  // cartilage rings
  ctx.strokeStyle = C.pinkLight; ctx.lineWidth = 16;
  for (const ry of [-260, -170, 150, 240]) { ctx.beginPath(); ctx.moveTo(-130, ry); ctx.quadraticCurveTo(0, ry + 34, 130, ry); ctx.stroke(); }
  // airway opening (dark centre)
  rr(-58, -330, 116, 660, 50); ctx.fillStyle = C.navy; ctx.globalAlpha = 0.88; ctx.fill(); ctx.globalAlpha = 1;
  // vocal folds: two bands meeting at centre, gap narrows with tension, edges wobble with vib
  const gap = lerp(46, 10, ten);
  const wob = vib * (Math.sin(t * 31) * 7 + Math.sin(t * 47 + 1.3) * 5);
  const wob2 = vib * (Math.sin(t * 37 + 2) * 6 + Math.sin(t * 53) * 4);
  for (const sd of [-1, 1]) {
    const w = sd < 0 ? wob : wob2;
    ctx.beginPath();
    ctx.moveTo(sd * 150, -90); ctx.quadraticCurveTo(sd * (gap + 30), -30 + w, sd * gap, 6 + w * 0.6);
    ctx.quadraticCurveTo(sd * (gap + 34), 46 + w, sd * 150, 96); ctx.lineTo(sd * 150, -90); ctx.closePath();
    ctx.fillStyle = C.pinkLight; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.pinkDark; ctx.stroke();
    // muscle band behind fold (thickens with tension)
    ctx.beginPath(); ctx.moveTo(sd * 150, -120); ctx.quadraticCurveTo(sd * (gap + 70), -10 + w, sd * 150, 126); ctx.lineTo(sd * 150, -120); ctx.closePath();
    ctx.fillStyle = C.red; ctx.globalAlpha = 0.35 + 0.5 * ten; ctx.fill(); ctx.globalAlpha = 1;
  }
  if (glow > 0) { ctx.save(); ctx.globalAlpha = 0.4 * glow; ell(0, 0, 190, 130, C.yellow); ctx.restore(); }
  // airflow dots rising through the gap (stutter when vib high)
  if (air > 0) {
    for (let i = 0; i < 7; i++) {
      const ph = (t * (0.55 + vib * 0.5) + i / 7) % 1;
      const yy = 300 - ph * 620, xx = Math.sin(ph * 9 + i) * (10 + vib * 26);
      ctx.globalAlpha = air * (0.35 + 0.6 * (1 - ph)); circle(xx, yy, 13 - ph * 5, C.cyan);
    }
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

/** pair of lungs breathing. o = { amp 0..1 breath depth, irregular 0..1 (stutter), calm 0..1 (slow smooth) } */
export function lungs(x, y, s, o = {}, t = 0) {
  const amp = clamp(o.amp ?? 0.6), irr = clamp(o.irregular || 0), calm = clamp(o.calm || 0);
  const base = calm > 0.5 ? Math.sin(t * 1.1) : Math.sin(t * 2.6) + irr * Math.sin(t * 9.3) * 0.5;
  const br = 1 + amp * 0.13 * base;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // trachea + bronchi
  line([[0, -300], [0, -120]], C.cyan, 34);
  line([[0, -120], [-120, -40]], C.cyan, 24); line([[0, -120], [120, -40]], C.cyan, 24);
  for (const sd of [-1, 1]) {
    ctx.save(); ctx.translate(sd * 150, 60); ctx.scale(br, br);
    ctx.beginPath(); ctx.moveTo(0, -130);
    ctx.bezierCurveTo(sd * 130, -110, sd * 165, 40, sd * 120, 180); ctx.bezierCurveTo(sd * 90, 250, -sd * 30, 250, -sd * 40, 160);
    ctx.bezierCurveTo(-sd * 50, 60, -sd * 40, -60, 0, -130); ctx.closePath();
    ctx.fillStyle = C.pink; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = C.pinkDark; ctx.stroke();
    ctx.save(); ctx.clip(); ell(sd * 60, -30, 55, 80, C.pinkLight); ctx.restore();
    ctx.restore();
  }
  ctx.restore();
}

/** glass of water */
export function waterGlass(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-70, -110); ctx.lineTo(70, -110); ctx.lineTo(56, 120); ctx.lineTo(-56, 120); ctx.closePath();
  ctx.fillStyle = C.white; ctx.globalAlpha = 0.85; ctx.fill(); ctx.globalAlpha = 1; ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-64, -40); ctx.lineTo(64, -40); ctx.lineTo(56, 112); ctx.lineTo(-56, 112); ctx.closePath(); ctx.fillStyle = C.cyan; ctx.fill();
  ell(0, -40, 64, 10, C.white);
  ctx.restore();
}

/** lipstick: gold tube + red tip. o = { germs 0..1 (germ dots on tip), wiped 0..1 } */
export function lipstick(x, y, s, rot = 0, o = {}, t = 0) {
  const germs = clamp(o.germs || 0);
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  // tip
  ctx.beginPath(); ctx.moveTo(-34, -40); ctx.lineTo(-34, -150); ctx.quadraticCurveTo(0, -185, 34, -158); ctx.lineTo(34, -40); ctx.closePath();
  ctx.fillStyle = C.red; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = '#8E1626'; ctx.stroke();
  ell(-10, -140, 9, 22, '#F29AA7', 0.3);
  // gold collar + black base
  rr(-46, -44, 92, 40, 8); ctx.fillStyle = '#E2C27A'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
  rr(-52, -6, 104, 170, 14); ctx.fillStyle = C.ink; ctx.fill();
  rr(-52, -6, 30, 170, 14); ctx.fillStyle = '#3A3A42'; ctx.fill();
  if (germs > 0) {
    ctx.save(); ctx.globalAlpha = germs;
    for (let i = 0; i < 9; i++) { const gx = -24 + rnd(i * 3 + 1) * 48, gy = -168 + rnd(i * 7 + 2) * 110; circle(gx, gy, 6 + rnd(i) * 5, C.yellow); circle(gx, gy, 2.5, C.ink); }
    ctx.restore();
  }
  ctx.restore();
}

/** big lips. o = { sore 0..1 (cold sore blister), open 0..1 } */
export function lips(x, y, s, o = {}) {
  const sore = clamp(o.sore || 0), open = clamp(o.open || 0);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(-210, 0); ctx.bezierCurveTo(-140, -95, -50, -70, 0, -38); ctx.bezierCurveTo(50, -70, 140, -95, 210, 0);
  ctx.bezierCurveTo(140, 105, 50, 125, 0, 118); ctx.bezierCurveTo(-50, 125, -140, 105, -210, 0); ctx.closePath();
  ctx.fillStyle = C.pinkDark; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-210, 0); ctx.bezierCurveTo(-140, -95, -50, -70, 0, -38); ctx.bezierCurveTo(50, -70, 140, -95, 210, 0);
  ctx.bezierCurveTo(120, 26 + open * 30, -120, 26 + open * 30, -210, 0); ctx.closePath(); ctx.fillStyle = C.red; ctx.fill();
  ell(-70, 62, 52, 14, C.pinkLight, -0.15);
  if (sore > 0) {
    ctx.save(); ctx.globalAlpha = sore;
    for (const [sx, sy, r] of [[150, -52, 26], [178, -34, 19], [128, -36, 15]]) { circle(sx, sy, r, C.yellow); circle(sx, sy, r * 0.55, '#F7D88A'); }
    ctx.restore();
  }
  ctx.restore();
}

/** spiky virus balls floating around (x,y). n = count, a = alpha */
export function virusDots(x, y, s, n, a, t) {
  if (a <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = a;
  for (let i = 0; i < n; i++) {
    const ang = i * 2.4 + t * 0.4, rad = 60 + rnd(i * 5) * 150;
    const vx = Math.cos(ang) * rad, vy = Math.sin(ang * 1.3) * rad * 0.7 + Math.sin(t * 2 + i) * 12, r = 20 + rnd(i * 3) * 14;
    ctx.save(); ctx.translate(vx, vy);
    ctx.strokeStyle = C.red; ctx.lineWidth = 7; ctx.lineCap = 'round';
    for (let k = 0; k < 8; k++) { const ka = k * Math.PI / 4 + t * 0.5; ctx.beginPath(); ctx.moveTo(Math.cos(ka) * r * 0.7, Math.sin(ka) * r * 0.7); ctx.lineTo(Math.cos(ka) * r * 1.25, Math.sin(ka) * r * 1.25); ctx.stroke(); circle(Math.cos(ka) * r * 1.3, Math.sin(ka) * r * 1.3, 5, C.red); }
    circle(0, 0, r, C.red); circle(-r * 0.25, -r * 0.25, r * 0.3, C.pinkLight);
    ctx.restore();
  }
  ctx.restore();
}

/** tissue sheet */
export function tissue(x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-110, -60); ctx.quadraticCurveTo(-40, -95, 30, -70); ctx.quadraticCurveTo(105, -88, 115, -20);
  ctx.quadraticCurveTo(95, 60, 20, 78); ctx.quadraticCurveTo(-70, 92, -108, 30); ctx.quadraticCurveTo(-125, -10, -110, -60); ctx.closePath();
  ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = '#C9C2B5'; ctx.stroke();
  ctx.strokeStyle = '#E2DCD0'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(-70, -20); ctx.quadraticCurveTo(0, -40, 70, -18); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-60, 30); ctx.quadraticCurveTo(0, 12, 62, 32); ctx.stroke();
  ctx.restore();
}

/** single-use applicator brush */
export function brush(x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rr(-13, -30, 26, 190, 12); ctx.fillStyle = '#E2C27A'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-26, -30); ctx.quadraticCurveTo(-30, -110, 0, -140); ctx.quadraticCurveTo(30, -110, 26, -30); ctx.closePath();
  ctx.fillStyle = C.red; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#8E1626'; ctx.stroke();
  ctx.restore();
}

/** mascara wand + tube */
export function mascara(x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rr(-70, -20, 60, 180, 16); ctx.fillStyle = C.ink; ctx.fill(); rr(-70, -20, 20, 180, 16); ctx.fillStyle = '#3A3A42'; ctx.fill();
  rr(28, -170, 34, 90, 12); ctx.fillStyle = C.ink; ctx.fill();
  line([[45, -80], [45, 40]], C.ink, 12);
  ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) { const yy = -70 + i * 17; ctx.beginPath(); ctx.moveTo(45, yy); ctx.lineTo(45 - 30, yy - 8); ctx.moveTo(45, yy); ctx.lineTo(45 + 30, yy - 8); ctx.stroke(); }
  ctx.restore();
}

/** eye. o = { red 0..1 (inflamed), look -1..1 } */
export function eye(x, y, s, o = {}) {
  const red = clamp(o.red || 0), look = clamp(o.look || 0, -1, 1);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-200, 0); ctx.quadraticCurveTo(0, -150, 200, 0); ctx.quadraticCurveTo(0, 150, -200, 0); ctx.closePath();
  ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
  if (red > 0) {
    ctx.save(); ctx.clip(); ctx.globalAlpha = 0.45 * red; ell(0, 0, 210, 130, C.red);
    ctx.globalAlpha = 0.8 * red; ctx.strokeStyle = C.red; ctx.lineWidth = 5;
    for (const [x0, y0, x1, y1] of [[-180, -40, -90, -10], [-170, 50, -95, 25], [180, -45, 95, -12], [175, 55, 100, 28]]) { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); }
    ctx.restore();
  }
  circle(look * 55, 0, 62, '#3A7BD5'); circle(look * 55, 0, 30, C.ink); circle(look * 55 + 18, -20, 12, C.white);
  ctx.strokeStyle = C.ink; ctx.lineWidth = 8; ctx.lineCap = 'round';
  for (const lx of [-130, -65, 0, 65, 130]) { ctx.beginPath(); ctx.moveTo(lx, -88 + Math.abs(lx) * 0.18); ctx.lineTo(lx * 1.12, -128 + Math.abs(lx) * 0.15); ctx.stroke(); }
  ctx.restore();
}

/** judge gavel. rot = strike angle */
export function gavel(x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rr(-16, 10, 32, 210, 14); ctx.fillStyle = '#8A5A30'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
  rr(-95, -62, 190, 84, 20); ctx.fillStyle = '#A9713F'; ctx.fill(); ctx.stroke();
  rr(-95, -62, 190, 26, 12); ctx.fillStyle = '#C98F52'; ctx.fill();
  rr(-95, -8, 190, 16, 8); ctx.fillStyle = '#E2C27A'; ctx.fill();
  ctx.restore();
  // sound block
  ctx.save(); ctx.translate(x, y + 250 * s); ctx.scale(s, s); ell(0, 0, 120, 26, '#8A5A30'); ell(0, -10, 120, 24, '#A9713F'); ctx.restore();
}

/** soil mound with a rusty nail sticking up. o = { germs 0..1 } */
export function nailSoil(x, y, s, o = {}, t = 0) {
  const germs = clamp(o.germs || 0);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-280, 120); ctx.quadraticCurveTo(-180, -30, -60, -10); ctx.quadraticCurveTo(60, -50, 170, -8); ctx.quadraticCurveTo(260, 30, 280, 120); ctx.closePath();
  ctx.fillStyle = '#8A5A30'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-280, 120); ctx.quadraticCurveTo(-180, -30, -60, -10); ctx.quadraticCurveTo(60, -50, 170, -8); ctx.quadraticCurveTo(260, 30, 280, 120); ctx.closePath();
  ctx.fillStyle = '#6B4226'; ctx.globalAlpha = 0.5; ctx.fill(); ctx.globalAlpha = 1;
  for (let i = 0; i < 14; i++) circle(-230 + rnd(i * 3) * 460, 10 + rnd(i * 7) * 90, 7 + rnd(i) * 9, '#5A3820');
  // nail
  ctx.save(); ctx.translate(20, -20); ctx.rotate(0.12);
  rr(-11, -230, 22, 250, 8); ctx.fillStyle = '#9AA3AD'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-11, -230); ctx.lineTo(0, -272); ctx.lineTo(11, -230); ctx.closePath(); ctx.fillStyle = '#9AA3AD'; ctx.fill(); ctx.stroke();
  for (const [rx, ry, r] of [[-4, -210, 13], [6, -160, 10], [-6, -105, 12], [4, -60, 9]]) circle(rx, ry, r, '#C46A2A');
  ctx.restore();
  if (germs > 0) {
    ctx.save(); ctx.globalAlpha = germs;
    for (let i = 0; i < 8; i++) { const gx = -160 + rnd(i * 11) * 320, gy = -60 + rnd(i * 5) * 60 + Math.sin(t * 2 + i) * 8; circle(gx, gy, 9 + rnd(i) * 6, C.yellow); circle(gx, gy, 3.5, C.ink); }
    ctx.restore();
  }
  ctx.restore();
}

/** bare foot (side view). o = { wound 0..1 (puncture glow), spasm 0..1 } */
export function foot(x, y, s, o = {}, t = 0) {
  const wound = clamp(o.wound || 0), spasm = clamp(o.spasm || 0);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(spasm * Math.sin(t * 14) * 0.05);
  // leg + foot silhouette
  ctx.beginPath();
  ctx.moveTo(-40, -320); ctx.lineTo(60, -320); ctx.lineTo(58, -60);
  ctx.bezierCurveTo(120, -30, 200, 10, 235, 55); ctx.bezierCurveTo(255, 82, 235, 105, 195, 105);
  ctx.lineTo(-70, 105); ctx.bezierCurveTo(-105, 105, -110, 60, -95, 20); ctx.lineTo(-60, -120); ctx.closePath();
  ctx.fillStyle = C.skin; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.skinShade; ctx.stroke();
  // toes
  for (const [tx, tr] of [[228, 26], [212, 20], [196, 16]]) { circle(tx, 78, tr, C.skin); ctx.lineWidth = 5; ctx.strokeStyle = C.skinShade; ctx.beginPath(); ctx.arc(tx, 78, tr, 0, TAU); ctx.stroke(); }
  if (wound > 0) {
    ctx.save(); ctx.globalAlpha = wound;
    circle(30, 92, 34 + Math.sin(t * 5) * 5, C.red); circle(30, 92, 15, '#8E1626');
    ctx.restore();
  }
  ctx.restore();
}

/** rod bacteria (Clostridium-like) drifting around (x,y). a = alpha */
export function bacteriaRods(x, y, s, n, a, t) {
  if (a <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = a;
  for (let i = 0; i < n; i++) {
    const ang = i * 2.1 + t * 0.3, rad = 50 + rnd(i * 7) * 170;
    const bx = Math.cos(ang) * rad, by = Math.sin(ang * 1.2) * rad * 0.65 + Math.sin(t * 1.7 + i) * 10;
    ctx.save(); ctx.translate(bx, by); ctx.rotate(i * 1.3 + Math.sin(t + i) * 0.4);
    rr(-42, -13, 84, 26, 13); ctx.fillStyle = '#5BAE6A'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#2E7D74'; ctx.stroke();
    circle(24, 0, 11, '#F7D88A'); // spore end
    ctx.strokeStyle = '#2E7D74'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (const fy of [-8, 0, 8]) { ctx.beginPath(); ctx.moveTo(-42, fy); ctx.quadraticCurveTo(-62, fy - 8, -74, fy + Math.sin(t * 6 + i) * 6); ctx.stroke(); }
    ctx.restore();
  }
  ctx.restore();
}

/** face with locking jaw. o = { lock 0..1 (jaw clamps shut), spasm 0..1 (shake), sweat 0..1 } */
export function jawFace(x, y, s, o = {}, t = 0) {
  const lock = clamp(o.lock || 0), spasm = clamp(o.spasm || 0), sweat = clamp(o.sweat || 0);
  ctx.save(); ctx.translate(x + spasm * Math.sin(t * 26) * 6, y); ctx.scale(s, s);
  // head
  ctx.beginPath(); ctx.ellipse(0, -40, 165, 195, 0, 0, TAU); ctx.fillStyle = C.skin; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.skinShade; ctx.stroke();
  // hair cap
  ctx.beginPath(); ctx.ellipse(0, -120, 165, 120, 0, Math.PI, TAU); ctx.quadraticCurveTo(0, -205, -165, -120); ctx.closePath(); ctx.fillStyle = C.hair; ctx.fill();
  // worried eyes + brows
  for (const sd of [-1, 1]) {
    circle(sd * 62, -70, 26, C.white); circle(sd * 62, -66, 12, C.ink); circle(sd * 66, -72, 4, C.white);
    line([[sd * 92, -118], [sd * 38, -102 - lock * 10]], C.ink, 11);
  }
  // nose
  line([[0, -40], [-12, 6], [8, 12]], C.skinShade, 8);
  // jaw: chin block rises + teeth grit as lock grows
  const jawY = lerp(118, 62, lock);
  ctx.save(); ctx.translate(0, jawY);
  rr(-88, -18, 176, 62, 26); ctx.fillStyle = C.skin; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.skinShade; ctx.stroke();
  // teeth grid (visible when locked)
  if (lock > 0.15) {
    ctx.save(); ctx.globalAlpha = clamp(lock * 1.4);
    rr(-72, -34, 144, 34, 10); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.strokeStyle = C.ink; ctx.lineWidth = 4;
    for (const tx of [-36, 0, 36]) { ctx.beginPath(); ctx.moveTo(tx, -34); ctx.lineTo(tx, 0); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-72, -17); ctx.lineTo(72, -17); ctx.stroke();
    ctx.restore();
  } else {
    ctx.beginPath(); ctx.ellipse(0, -8, 40, 20, 0, 0, TAU); ctx.fillStyle = C.mouth; ctx.fill();
  }
  ctx.restore();
  // neck muscles bulge with lock
  for (const sd of [-1, 1]) { ctx.save(); ctx.globalAlpha = 0.12 + 0.38 * lock; ell(sd * 118, 150, 24 + lock * 10, 58, C.red, sd * 0.25); ctx.restore(); }
  if (sweat > 0) {
    ctx.save(); ctx.globalAlpha = sweat;
    for (const [sx, sy] of [[-150, -90], [152, -70], [-128, -150]]) { ctx.beginPath(); ctx.moveTo(sx, sy - 18); ctx.bezierCurveTo(sx + 13, sy + 4, sx + 14, sy + 16, sx, sy + 22); ctx.bezierCurveTo(sx - 14, sy + 16, sx - 13, sy + 4, sx, sy - 18); ctx.closePath(); ctx.fillStyle = C.cyan; ctx.fill(); }
    ctx.restore();
  }
  ctx.restore();
}

/** vaccine syringe. o = { fill 0..1 (liquid level) } */
export function syringe(x, y, s, rot = 0, o = {}) {
  const fill = clamp(o.fill ?? 0.8);
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  // needle
  line([[0, -210], [0, -120]], '#9AA3AD', 8);
  // barrel
  rr(-42, -122, 84, 210, 14); ctx.fillStyle = C.white; ctx.globalAlpha = 0.92; ctx.fill(); ctx.globalAlpha = 1; ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  const lh = 190 * fill; rr(-34, 80 - lh, 68, lh, 8); ctx.fillStyle = C.cyan; ctx.fill();
  ctx.strokeStyle = C.ink; ctx.lineWidth = 4;
  for (const my of [-80, -40, 0, 40]) { ctx.beginPath(); ctx.moveTo(20, my); ctx.lineTo(38, my); ctx.stroke(); }
  // plunger
  line([[0, 88], [0, 150]], C.ink, 12); rr(-52, 148, 104, 22, 10); ctx.fillStyle = C.ink; ctx.fill();
  rr(-70, 76, 140, 20, 9); ctx.fillStyle = C.ink; ctx.fill();
  ctx.restore();
}

/** protection shield. a = alpha/scale pop */
export function shield(x, y, s, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * a, s * a);
  ctx.beginPath(); ctx.moveTo(0, -150); ctx.quadraticCurveTo(110, -120, 120, -110); ctx.quadraticCurveTo(120, 60, 0, 160); ctx.quadraticCurveTo(-120, 60, -120, -110); ctx.quadraticCurveTo(-110, -120, 0, -150); ctx.closePath();
  ctx.fillStyle = '#2E7D74'; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -150); ctx.quadraticCurveTo(110, -120, 120, -110); ctx.quadraticCurveTo(120, 60, 0, 160); ctx.closePath(); ctx.fillStyle = '#5BAE6A'; ctx.globalAlpha = 0.55; ctx.fill(); ctx.globalAlpha = 1;
  ctx.strokeStyle = C.white; ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-52, -6); ctx.lineTo(-14, 42); ctx.lineTo(60, -52); ctx.stroke();
  ctx.restore();
}

/** water stream + bubbles washing down from (x,y). a = alpha */
export function waterStream(x, y, s, a, t) {
  if (a <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = a;
  ctx.strokeStyle = C.cyan; ctx.lineWidth = 20; ctx.lineCap = 'round';
  for (const dx of [-60, 0, 60]) {
    ctx.beginPath(); ctx.moveTo(dx, -260);
    for (let yy = -260; yy <= 60; yy += 20) ctx.lineTo(dx + Math.sin(yy * 0.05 + t * 9 + dx) * 10, yy);
    ctx.globalAlpha = a * 0.75; ctx.stroke();
  }
  ctx.globalAlpha = a;
  for (let i = 0; i < 12; i++) {
    const bx = -110 + rnd(i * 3) * 220, by = 60 + rnd(i * 7) * 70 + Math.sin(t * 4 + i) * 8, r = 10 + rnd(i) * 16;
    ctx.beginPath(); ctx.arc(bx, by, r, 0, TAU); ctx.strokeStyle = C.white; ctx.lineWidth = 5; ctx.stroke(); circle(bx - r * 0.3, by - r * 0.3, r * 0.25, C.white);
  }
  ctx.restore();
}

/** finger (vertical, tip up). o = { marks 0..1 (teeth marks), red 0..1 (inflammation), joint 0..1 (joint glow) } */
export function finger(x, y, s, o = {}, t = 0) {
  const marks = clamp(o.marks || 0), red = clamp(o.red || 0), joint = clamp(o.joint || 0);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // finger body
  ctx.beginPath();
  ctx.moveTo(-62, 300); ctx.lineTo(-62, -140); ctx.bezierCurveTo(-62, -225, -30, -262, 0, -262); ctx.bezierCurveTo(30, -262, 62, -225, 62, -140); ctx.lineTo(62, 300); ctx.closePath();
  ctx.fillStyle = C.skin; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.skinShade; ctx.stroke();
  // nail
  ctx.beginPath(); ctx.ellipse(0, -196, 38, 52, 0, 0, TAU); ctx.fillStyle = '#F7E8E0'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.skinShade; ctx.stroke();
  ell(-10, -212, 10, 18, C.white, -0.3);
  // knuckle creases
  ctx.strokeStyle = C.skinShade; ctx.lineWidth = 6;
  for (const cy of [-40, 90]) { ctx.beginPath(); ctx.moveTo(-50, cy); ctx.quadraticCurveTo(0, cy + 16, 50, cy); ctx.stroke(); }
  if (joint > 0) { ctx.save(); ctx.globalAlpha = 0.5 * joint; ell(0, -40, 86, 60, C.red); ctx.restore(); }
  if (red > 0) { ctx.save(); ctx.globalAlpha = 0.4 * red; ell(0, -90, 80, 130, C.red); ctx.restore(); }
  // teeth marks: two arcs of small dents around the joint
  if (marks > 0) {
    ctx.save(); ctx.globalAlpha = marks;
    for (let i = 0; i < 6; i++) {
      const mx = -48 + i * 19, my = -78 + Math.abs(i - 2.5) * 7;
      ell(mx, my, 8, 13, '#8E1626'); ell(mx, my + 52, 8, 13, '#8E1626');
    }
    ctx.restore();
  }
  ctx.restore();
}

/** upper + lower teeth arcs closing on (x,y). o = { close 0..1 } */
export function teethBite(x, y, s, o = {}) {
  const close = clamp(o.close || 0);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const gapY = lerp(150, 34, close);
  for (const sd of [-1, 1]) {
    ctx.save(); ctx.translate(0, sd * gapY);
    // gum
    ctx.beginPath(); ctx.ellipse(0, sd * 40, 190, 62, 0, 0, TAU); ctx.fillStyle = C.pinkDark; ctx.fill();
    // teeth row
    for (let i = 0; i < 7; i++) {
      const tx = -150 + i * 50, th = 58 - Math.abs(i - 3) * 5;
      rr(tx - 21, sd > 0 ? -th - 6 : 6, 42, th, 10); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}

/** big red emergency button. o = { press 0..1 } */
export function redButton(x, y, s, o = {}) {
  const press = clamp(o.press || 0);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-170, 60, 340, 60, 22); ctx.fillStyle = C.ink; ctx.fill();
  ell(0, 66, 168, 42, '#3A3A42');
  const by = -press * 22;
  ctx.save(); ctx.translate(0, by);
  ctx.beginPath(); ctx.ellipse(0, 40, 150, 58, 0, 0, TAU); ctx.fillStyle = '#8E1626'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, 8, 150, 62, 0, 0, TAU); ctx.fillStyle = C.red; ctx.fill();
  ell(-48, -18, 52, 16, '#F29AA7', -0.25);
  ctx.restore();
  ctx.restore();
}

/** antibiotic capsule */
export function capsule(x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rr(-110, -42, 220, 84, 42); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.roundRect(-110, -42, 220, 84, 42); ctx.clip();
  ctx.fillStyle = '#3A7BD5'; ctx.fillRect(0, -42, 110, 84); ctx.restore();
  rr(-110, -42, 220, 84, 42); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  ell(-55, -16, 26, 9, '#E2DCD0', -0.2);
  ctx.restore();
}

/** sound-wave arcs from (x,y) — voice visual. a = alpha, broken = jagged/stuttering */
export function voiceWaves(x, y, s, a, t, broken = 0) {
  if (a <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = a; ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const ph = (t * 0.8 + i / 4) % 1, r = 40 + ph * 190;
    const jag = broken * Math.sin(ph * 40 + i * 3) * 16;
    ctx.strokeStyle = broken > 0.4 ? C.red : C.cyan; ctx.lineWidth = 13;
    ctx.globalAlpha = a * (1 - ph) * (broken > 0.4 && ph > 0.45 && ph < 0.6 ? 0.15 : 1);
    ctx.beginPath(); ctx.arc(jag, 0, r, -0.9, 0.9); ctx.stroke();
    ctx.beginPath(); ctx.arc(-jag, 0, r, Math.PI - 0.9, Math.PI + 0.9); ctx.stroke();
  }
  ctx.restore();
}
