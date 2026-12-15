// g634 ACL — Tall Tale 3D sample: flat 2D cartoon doctor + patient acting in a sunny 3D small-town world.
// 13 shots, one per dialogue line. The knee is a big friendly 3D model prop on a stand in the clinic
// (plus an x-ray screen). Camera moves in every shot; faces react on the beats; cues land on words.
import * as THREE from 'three';
import { ctx, clamp, lerp, seg, eo, eio, eob } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import * as WD from './core/world.js';
import * as PR from './core/props.js';
import { Toon, PROPS } from './core/toon.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const mix = (a, b, k) => a.clone().lerp(b, k);
const talk = (t, on = 1) => (on ? 0.25 + 0.75 * Math.abs(Math.sin(t * 13)) * (0.6 + 0.4 * Math.sin(t * 5.3)) : 0);
const blink = (t, off = 0) => (((t + off) % 3.3) < 0.12 ? 1 : 0);
const SPEAK = [0, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1];   // 0 = دكتور ميدبرو · 1 = أم سامر (from timing.json)
const INK = '#1F1C33';

// ── small 3D helpers ──────────────────────────────────────────────────────────
const box = (w, h, d, m, x = 0, y = 0, z = 0, parent) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; if (parent) parent.add(b); return b; };
const cyl = (r1, r2, h, m, x, y, z, parent, segN = 14) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, segN), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; if (parent) parent.add(c); return c; };
const sph = (r, m, x, y, z, parent) => { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), m); s.position.set(x, y, z); s.castShadow = true; if (parent) parent.add(s); return s; };
function tube(a, b, r, m, parent) {
  const d = b.clone().sub(a), len = d.length();
  const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 10), m);
  c.position.copy(a).addScaledVector(d, 0.5);
  c.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize());
  c.castShadow = true; if (parent) parent.add(c); return c;
}

// ── the friendly 3D knee model ────────────────────────────────────────────────
function makeKnee() {
  const g = new THREE.Group();
  const bone = WD.mat({ color: '#F8F0DC', roughness: 0.55 });
  const boneShade = WD.mat({ color: '#E4D2AC', roughness: 0.6 });
  const metal = WD.mat({ color: '#3A4A52', roughness: 0.35, metalness: 0.55 });
  const aclMat = WD.mat({ color: '#E2B33C', emissive: '#E2B33C', emissiveIntensity: 0.4, roughness: 0.4 });
  const menMat = WD.mat({ color: '#2FB3A8', emissive: '#2FB3A8', emissiveIntensity: 0.05, roughness: 0.5 });
  const collMat = WD.mat({ color: '#E57A8A', emissive: '#E57A8A', emissiveIntensity: 0.05, roughness: 0.5 });
  // stand
  cyl(0.36, 0.42, 0.07, metal, 0, 0.035, 0, g, 20);
  cyl(0.035, 0.035, 1.12, metal, 0, 0.62, -0.16, g, 10);
  tube(V3(0, 1.14, -0.16), V3(0, 1.3, -0.02), 0.03, metal, g);
  const joint = new THREE.Group(); joint.position.set(0, 1.34, 0); g.add(joint);
  // femur (top bone) with two rounded condyles
  const femur = new THREE.Group(); joint.add(femur);
  const fShaft = cyl(0.115, 0.14, 0.76, bone, 0.05, 0.44, -0.03, femur); fShaft.rotation.z = 0.1;
  sph(0.165, bone, -0.12, 0.02, 0, femur).scale.set(1, 1.18, 1.05);
  sph(0.165, bone, 0.13, 0.02, 0, femur).scale.set(1, 1.18, 1.05);
  sph(0.1, boneShade, 0, 0.1, -0.05, femur);
  // tibia (bottom bone) — slides forward for the drawer test
  const tibia = new THREE.Group(); joint.add(tibia);
  cyl(0.25, 0.2, 0.11, bone, 0, -0.17, 0.01, tibia, 20);
  const tShaft = cyl(0.12, 0.095, 0.85, bone, -0.02, -0.62, -0.02, tibia); tShaft.rotation.z = -0.04;
  const spine = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.09, 10), boneShade); spine.position.set(0, -0.08, 0.05); spine.castShadow = true; tibia.add(spine);
  // menisci: two teal crescents on the plateau
  [-1, 1].forEach((s) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.042, 10, 20, Math.PI * 1.25), menMat);
    m.rotation.x = Math.PI / 2; m.rotation.z = s > 0 ? 0.4 : Math.PI - 0.4;
    m.position.set(s * 0.1, -0.1, 0.01); m.castShadow = true; tibia.add(m);
  });
  // ACL: two gold segments that split apart when torn
  const A = V3(0, 0.07, -0.04), M = V3(0.01, -0.03, 0.02), B = V3(0, -0.12, 0.07);
  const aclUp = new THREE.Group(); aclUp.position.copy(A); femur.add(aclUp);
  tube(V3(0, 0, 0), M.clone().sub(A), 0.032, aclMat, aclUp);
  const aclLo = new THREE.Group(); aclLo.position.copy(B); tibia.add(aclLo);
  tube(V3(0, 0, 0), M.clone().sub(B), 0.032, aclMat, aclLo);
  const frayA = sph(0.045, aclMat, M.x - A.x, M.y - A.y, M.z - A.z, aclUp); frayA.scale.setScalar(0.01);
  const frayB = sph(0.045, aclMat, M.x - B.x, M.y - B.y, M.z - B.z, aclLo); frayB.scale.setScalar(0.01);
  // collateral ligaments (sides)
  [-1, 1].forEach((s) => tube(V3(s * 0.21, 0.14, -0.01), V3(s * 0.23, -0.38, 0.0), 0.026, collMat, joint));
  // bone fragment at the ACL tibial attachment (pops only in the thought bubble)
  const fragBase = V3(0.05, -0.11, 0.09);
  const frag = new THREE.Mesh(new THREE.DodecahedronGeometry(0.055), boneShade);
  frag.position.copy(fragBase); frag.castShadow = true; tibia.add(frag);
  const fragRing = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.012, 8, 24), WD.mat({ color: '#3FA34D', emissive: '#3FA34D', emissiveIntensity: 0.6 }));
  fragRing.position.copy(fragBase); fragRing.visible = false; tibia.add(fragRing);
  // swelling glow + tear glow
  const glow = new THREE.Mesh(new THREE.SphereGeometry(0.37, 20, 14), new THREE.MeshBasicMaterial({ color: '#E83A3A', transparent: true, opacity: 0, depthWrite: false }));
  glow.position.set(0, -0.03, 0.03); joint.add(glow);
  // drawer arrow (points forward, +z)
  const arrow = new THREE.Group(); arrow.position.set(0, -0.34, 0.42); joint.add(arrow);
  const aMat = WD.mat({ color: '#D8343F', emissive: '#D8343F', emissiveIntensity: 0.5 });
  const aShaft = cyl(0.03, 0.03, 0.3, aMat, 0, 0, 0, arrow, 8); aShaft.rotation.x = Math.PI / 2;
  const aHead = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.18, 12), aMat); aHead.rotation.x = Math.PI / 2; aHead.position.z = 0.22; arrow.add(aHead);
  arrow.visible = false;
  function setState(o = {}, t = 0) {
    const tear = o.tear ?? 0;
    aclUp.rotation.x = -0.85 * tear; aclUp.position.y = A.y + 0.035 * tear;
    aclLo.rotation.x = 0.65 * tear + 0.5 * (o.fragPop ?? 0); aclLo.position.y = B.y - 0.03 * tear;
    frayA.scale.setScalar(Math.max(0.01, tear)); frayB.scale.setScalar(Math.max(0.01, tear));
    tibia.position.z = o.tibiaZ ?? 0;
    aclMat.emissiveIntensity = 0.35 + (o.aclGlow ?? 0) * 1.7;
    menMat.emissiveIntensity = 0.05 + (o.menGlow ?? 0) * 1.9;
    collMat.emissiveIntensity = 0.05 + (o.collGlow ?? 0) * 1.9;
    const gl = o.glow ?? 0;
    glow.material.opacity = gl * 0.34 * (0.85 + 0.15 * Math.sin(t * 6));
    glow.scale.setScalar((o.glowScale ?? 1) * (1 + 0.06 * Math.sin(t * 5)));
    const fp = o.fragPop ?? 0;
    frag.position.set(fragBase.x + 0.06 * fp, fragBase.y + 0.22 * fp - 0.08 * fp * fp, fragBase.z + 0.34 * fp);
    frag.rotation.set(fp * 2.2, fp * 1.4, 0);
    fragRing.visible = !!o.fragRing; if (o.fragRing) fragRing.rotation.z = t * 1.5;
    const ak = o.arrowK ?? 0;
    arrow.visible = ak > 0.02;
    if (arrow.visible) { arrow.scale.setScalar(Math.max(0.01, ak)); arrow.position.z = 0.42 + 0.05 * Math.sin(t * 7); }
  }
  setState({}, 0);
  return { group: g, joint, setState };
}

// ── canvas-texture props: clinic board, wall clock, x-ray screen ─────────────
function dynTex(w, h) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  return { cv, c: cv.getContext('2d'), tex, key: '' };
}
function makeBoard() {
  const d = dynTex(1024, 768), { c } = d;
  const g = new THREE.Group();
  box(2.14, 1.64, 0.06, WD.mat({ color: '#2E4E4A', roughness: 0.5 }), 0, 0, -0.02, g);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.5), new THREE.MeshStandardMaterial({ map: d.tex, roughness: 0.6 }));
  face.position.z = 0.015; g.add(face);
  const frame = (title) => {
    c.fillStyle = '#FDFBF4'; c.fillRect(0, 0, 1024, 768);
    c.strokeStyle = '#2E4E4A'; c.lineWidth = 10; c.strokeRect(14, 14, 996, 740);
    c.fillStyle = '#1F7A6D'; c.fillRect(14, 14, 996, 92);
    c.fillStyle = '#FFFFFF'; c.font = '900 54px ThmanyahSans'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = 'rtl';
    c.fillText(title, 512, 62);
  };
  const pill = (x, y, w, h, txt, fs, bg, fg) => {
    c.fillStyle = bg; c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, h / 2); c.fill();
    c.strokeStyle = INK; c.lineWidth = 6; c.stroke();
    c.fillStyle = fg; c.font = `900 ${fs}px ThmanyahSans`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = 'rtl';
    c.fillText(txt, x, y + 4);
  };
  function draw(mode, k = 1) {
    const key = mode + ':' + Math.round(k * 20) / 20;
    if (d.key === key) return; d.key = key;
    if (mode === 'blank') {
      frame('لوحة العيادة');
      c.strokeStyle = '#C9D8D2'; c.lineWidth = 7; c.lineCap = 'round';
      c.beginPath(); c.moveTo(430, 230); c.lineTo(455, 360); c.stroke();
      c.beginPath(); c.moveTo(470, 440); c.lineTo(450, 570); c.stroke();
      c.strokeStyle = '#E2B33C'; c.lineWidth = 10; c.beginPath(); c.moveTo(452, 362); c.lineTo(468, 438); c.stroke();
      c.fillStyle = '#7A9A92'; c.font = '700 40px ThmanyahSans'; c.textAlign = 'center'; c.direction = 'rtl';
      c.fillText('الرباط المتصالب الأمامي', 512, 650);
    } else if (mode === 'myth' || mode === 'x') {
      frame('خرافة منتشرة');
      c.fillStyle = '#33413D'; c.font = '900 62px ThmanyahSans'; c.textAlign = 'center'; c.direction = 'rtl';
      c.fillText('العظم ينقلع عند مرتكز الرباط', 512, 240);
      pill(512, 420, 430, 150, 'دائمًا؟', 96, '#FFD43B', INK);
      c.fillStyle = '#7A9A92'; c.font = '700 42px ThmanyahSans';
      c.fillText('هل هذا صحيح؟', 512, 580);
      if (mode === 'x') {
        const kk = clamp(k);
        c.strokeStyle = '#D8343F'; c.lineWidth = 34; c.lineCap = 'round';
        c.beginPath(); c.moveTo(250, 180); c.lineTo(250 + 524 * kk, 180 + 380 * kk); c.stroke();
        if (kk > 0.5) { const k2 = (kk - 0.5) * 2; c.beginPath(); c.moveTo(774, 180); c.lineTo(774 - 524 * k2, 180 + 380 * k2); c.stroke(); }
        if (kk >= 1) pill(512, 660, 360, 96, 'خاطئة', 62, '#D8343F', '#FFFFFF');
      }
    } else if (mode === 'facts') {
      frame('الزبدة');
      const facts = ['انصباب دموي بعد رضح = علامة خطرة', 'التمزق غالبًا في جسم الرباط نفسه', 'الانقلاع العظمي غير شائع عند البالغين', 'علامة الجارور = عدم ثبات حقيقي'];
      const n = Math.max(0, Math.min(4, Math.round(k * 4)));
      facts.slice(0, n).forEach((f, i) => {
        const y = 205 + i * 135;
        c.fillStyle = '#FFD43B'; c.beginPath(); c.arc(935, y, 36, 0, 7); c.fill();
        c.strokeStyle = INK; c.lineWidth = 5; c.stroke();
        c.fillStyle = INK; c.font = '900 44px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = 'ltr';
        c.fillText(String(i + 1), 935, y + 2);
        c.fillStyle = '#22302B'; c.font = '900 50px ThmanyahSans'; c.textAlign = 'right'; c.direction = 'rtl';
        c.fillText(f, 875, y + 2);
      });
    }
    d.tex.needsUpdate = true;
  }
  draw('blank');
  return { group: g, draw };
}
function makeClock() {
  const d = dynTex(384, 384), { c } = d;
  const g = new THREE.Group();
  const rim = cyl(0.34, 0.34, 0.06, WD.mat({ color: '#2E4E4A', roughness: 0.4 }), 0, 0, 0, g, 28); rim.rotation.x = Math.PI / 2;
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.3, 28), new THREE.MeshStandardMaterial({ map: d.tex, roughness: 0.5 }));
  face.position.z = 0.035; g.add(face);
  function draw(minA, hourA) {
    const key = Math.round(minA * 20) + ':' + Math.round(hourA * 20);
    if (d.key === key) return; d.key = key;
    c.fillStyle = '#FDFBF4'; c.fillRect(0, 0, 384, 384);
    c.strokeStyle = INK; c.lineWidth = 6;
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; c.beginPath(); c.moveTo(192 + Math.sin(a) * 150, 192 - Math.cos(a) * 150); c.lineTo(192 + Math.sin(a) * 168, 192 - Math.cos(a) * 168); c.stroke(); }
    const hand = (a, len, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(192, 192); c.lineTo(192 + Math.sin(a) * len, 192 - Math.cos(a) * len); c.stroke(); };
    hand(hourA, 92, 14, INK); hand(minA, 140, 9, '#D8343F');
    c.fillStyle = INK; c.beginPath(); c.arc(192, 192, 12, 0, 7); c.fill();
    d.tex.needsUpdate = true;
  }
  draw(0.6, 2.2);
  return { group: g, draw };
}
function makeXray() {
  const d = dynTex(512, 640), { c } = d;
  const g = new THREE.Group();
  box(1.42, 1.72, 0.07, WD.mat({ color: '#22303A', roughness: 0.4 }), 0, 0, -0.02, g);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.28, 1.58), new THREE.MeshBasicMaterial({ map: d.tex, toneMapped: false }));
  scr.position.z = 0.02; g.add(scr);
  function draw(state) {
    if (d.key === state) return; d.key = state;
    c.fillStyle = '#0B2238'; c.fillRect(0, 0, 512, 640);
    c.strokeStyle = 'rgba(79,209,232,0.25)'; c.lineWidth = 3;
    for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(i * 85, 0); c.lineTo(i * 85, 640); c.stroke(); c.beginPath(); c.moveTo(0, i * 107); c.lineTo(512, i * 107); c.stroke(); }
    const shift = state === 'drawer' ? 26 : 0;
    c.fillStyle = 'rgba(190,230,245,0.9)'; c.strokeStyle = '#BEE6F5'; c.lineWidth = 5;
    // femur
    c.beginPath(); c.roundRect(216, 40, 80, 190, 30); c.fill();
    c.beginPath(); c.arc(215, 262, 42, 0, 7); c.arc(300, 262, 42, 0, 7); c.fill();
    // tibia
    c.beginPath(); c.roundRect(200 + shift, 330, 115, 40, 16); c.fill();
    c.beginPath(); c.roundRect(222 + shift, 368, 72, 200, 26); c.fill();
    // menisci
    c.strokeStyle = state === 'meniscus' ? '#2FE8D8' : 'rgba(47,179,168,0.75)'; c.lineWidth = state === 'meniscus' ? 16 : 10; c.lineCap = 'round';
    c.beginPath(); c.arc(222 + shift, 322, 26, 0.2, 2.6); c.stroke();
    c.beginPath(); c.arc(296 + shift, 322, 26, 0.5, 2.9); c.stroke();
    // collaterals
    c.strokeStyle = state === 'collateral' ? '#FF8FA0' : 'rgba(229,122,138,0.7)'; c.lineWidth = state === 'collateral' ? 13 : 8;
    c.beginPath(); c.moveTo(178, 250); c.lineTo(192 + shift, 420); c.stroke();
    c.beginPath(); c.moveTo(338, 250); c.lineTo(326 + shift, 420); c.stroke();
    // ACL
    c.strokeStyle = '#FFD43B'; c.lineWidth = 13;
    if (state === 'torn') {
      c.beginPath(); c.moveTo(252, 272); c.lineTo(246, 300); c.stroke();
      c.beginPath(); c.moveTo(266 + shift, 332); c.lineTo(258 + shift, 310); c.stroke();
      c.fillStyle = '#E83A3A'; c.beginPath(); c.arc(256, 306, 10, 0, 7); c.fill();
    } else { c.beginPath(); c.moveTo(252, 272); c.lineTo(262 + shift, 334); c.stroke(); }
    if (state === 'drawer') {
      c.strokeStyle = '#E83A3A'; c.lineWidth = 10;
      c.beginPath(); c.moveTo(120, 470); c.lineTo(210, 470); c.stroke();
      c.beginPath(); c.moveTo(210, 470); c.lineTo(182, 452); c.moveTo(210, 470); c.lineTo(182, 488); c.stroke();
    }
    c.fillStyle = '#BEE6F5'; c.font = '900 34px ThmanyahSans'; c.textAlign = 'center'; c.direction = 'rtl';
    c.fillText('أشعة الركبة', 256, 612);
    d.tex.needsUpdate = true;
  }
  draw('intact');
  return { group: g, draw };
}

// ── 2D overlays ───────────────────────────────────────────────────────────────
function pillLabel(txt, x, y, sc = 1, gold = false) {
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  ctx.font = '900 54px ThmanyahSans'; ctx.letterSpacing = '0px'; ctx.direction = 'rtl';
  const w = ctx.measureText(txt).width + 64, h = 92;
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 4, -h / 2 + 8, w, h, h / 2); ctx.fill();
  ctx.fillStyle = gold ? '#FFD43B' : '#14524A'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h / 2); ctx.fill();
  ctx.strokeStyle = '#FFD43B'; ctx.lineWidth = 5; ctx.stroke();
  ctx.fillStyle = gold ? INK : '#FFFFFF'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(txt, 0, 4);
  ctx.restore();
}
function endCard(sc) {
  ctx.save(); ctx.translate(540, 470); ctx.scale(sc, sc);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.roundRect(-392, -142, 800, 300, 36); ctx.fill();
  ctx.fillStyle = '#14524A'; ctx.beginPath(); ctx.roundRect(-400, -150, 800, 300, 36); ctx.fill();
  ctx.strokeStyle = '#FFD43B'; ctx.lineWidth = 6; ctx.stroke();
  ctx.direction = 'rtl'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.letterSpacing = '0px';
  ctx.font = '900 84px ThmanyahSans'; ctx.fillStyle = '#FFD43B'; ctx.fillText('اشتركوا بالقناة', 0, -62);
  ctx.font = '900 72px ThmanyahSans'; ctx.fillStyle = '#FFFFFF'; ctx.fillText('تطبيق ميد برو', 0, 34);
  ctx.font = '700 44px ThmanyahSans'; ctx.fillStyle = '#BFE3DA'; ctx.fillText('الرابط بالبايو', 0, 108);
  ctx.restore();
}

// ── cast ──────────────────────────────────────────────────────────────────────
const LOOK = {
  doc: { body: '#2E7D8C', pattern: 'apron', patCol: '#FFFFFF', hat: 'none', hairCol: '#2A2018', neck: 'collar', neckCol: '#FFFFFF', extra: ['glasses'] },
  pat: { body: '#B98ACF', pattern: 'plain', hat: 'bun', hatCol: '#3A2A22', hairCol: '#3A2A22', neck: 'scarf', neckCol: '#F2C230', extra: ['blush'] },
};
const clipboard = (g, x, y) => {
  g.save(); g.translate(x, y - 58); g.rotate(-0.06);
  g.fillStyle = '#8A5A34'; g.strokeStyle = INK; g.lineWidth = 6;
  g.beginPath(); g.roundRect(-62, -86, 124, 172, 8); g.fill(); g.stroke();
  g.fillStyle = '#FFFDF4'; g.fillRect(-50, -70, 100, 144);
  g.strokeStyle = '#9B958A'; g.lineWidth = 5; g.beginPath(); g.moveTo(-18, -52); g.lineTo(-10, 2); g.stroke();
  g.beginPath(); g.moveTo(16, 22); g.lineTo(6, 66); g.stroke();
  g.strokeStyle = '#E2B33C'; g.lineWidth = 7; g.beginPath(); g.moveTo(-8, 4); g.lineTo(10, 20); g.stroke();
  g.fillStyle = '#E6B850'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.roundRect(-22, -96, 44, 20, 5); g.fill(); g.stroke();
  g.fillStyle = INK; g.font = '900 20px Inter'; g.textAlign = 'center'; g.fillText('ACL', 0, -34);
  g.restore();
};
function redGlowSprite() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 128;
  const g = cv.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 2, 64, 64, 62);
  gr.addColorStop(0, 'rgba(255,70,60,0.95)'); gr.addColorStop(0.45, 'rgba(232,58,58,0.55)'); gr.addColorStop(1, 'rgba(232,58,58,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0 }));
  sp.scale.set(0.55, 0.55, 1);
  return sp;
}

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const cam = camera(40);
  const LOOKS = { street: { bloom: 0.15, aperture: 0.0012, maxblur: 0.008 }, room: { bloom: 0.3, aperture: 0.001, maxblur: 0.008 } };
  const shoot = (scene, people, from, to, at, at2, k, look, focus) => {
    if (cam.fov !== (look.fov || 40)) { cam.fov = look.fov || 40; cam.updateProjectionMatrix(); }
    cam.position.copy(mix(from, to, k)); cam.lookAt(at2 ? mix(at, at2, k) : at);
    people.forEach((p) => p.face(cam));
    E.render(scene, cam, { ...look, focus: focus ?? cam.position.distanceTo(at2 ? mix(at, at2, k) : at) });
  };
  const spk = (line, t) => talk(t, SPEAK[line] === 0 ? 1 : 0);
  const spkP = (line, t) => talk(t, SPEAK[line] === 1 ? 1 : 0);

  // ── street set with the clinic ──
  const SHOPS = [['مخبز', '#C9603F', 'brick', '#D8343F'], ['بقالة', '#6FA3B8', 'wood', null], ['حلاق', '#E3C16F', 'wood', '#3C6FB6'], ['فندق', '#9E4A3A', 'brick', null],
    ['خياط', '#B98ACF', 'wood', '#2E4E3F'], ['عيادة ميد برو', '#F4EFE4', 'brick', '#1F7A6D'], ['صيدلية', '#5FA39A', 'wood', '#D8343F'], ['مقهى', '#E58A6A', 'wood', '#2E4E3F'],
    ['مصرف', '#C7B79A', 'brick', null], ['أحذية', '#D9A34A', 'wood', null], ['مسرح', '#A3485A', 'brick', '#F2C230'], ['مكتبة', '#7FA36A', 'wood', null]];
  const ST = WD.mainStreet(E, { shops: SHOPS });
  const CL = ST.buildings.find((b) => b.name === 'عيادة ميد برو');
  ST.sun.key.target.position.set(-4.5, 0, CL.z); ST.sun.key.position.set(5, 13, CL.z + 6);
  const stDoc = new Toon({ ...LOOK.doc }), stPat = new Toon({ ...LOOK.pat });
  [stDoc, stPat].forEach((p) => ST.scene.add(p.group));
  const stGlow = redGlowSprite(); stGlow.position.set(0.15, 0.5, 0.08); stPat.group.add(stGlow);
  const streetPeople = () => [...ST.people, stDoc, stPat];

  // ── clinic interior ──
  const viewC = new THREE.PerspectiveCamera(42, 4 / 3, 0.1, 800);
  viewC.position.set(0, 1.8, CL.z + 11); viewC.lookAt(-4, 2.2, CL.z);
  ST.people.forEach((p) => p.face(viewC));
  const streetView = WD.snapshot(E, ST.scene, viewC);
  const IN = WD.interior(E, { wall: '#7FB8A8', motif: '#93C6B8', floor: '#C9A876', ceiling: '#F4EFE4', signText: null, counterOn: false, litter: false, view: streetView });
  const inDoc = new Toon({ ...LOOK.doc }), inPat = new Toon({ ...LOOK.pat });
  [inDoc, inPat].forEach((p) => IN.scene.add(p.group));
  const inGlow = redGlowSprite(); inGlow.position.set(0.15, 0.5, 0.08); inPat.group.add(inGlow);
  const inPeople = [inDoc, inPat];
  // clinic sign + red cross above the window
  const sign = WD.signBoard('عيادة ميد برو', { w: 2.7, h: 0.56, bg: '#14524A', fg: '#FFFFFF', font: 'ThmanyahSans' });
  sign.position.set(0, 3.58, -6.84); IN.scene.add(sign);
  const crossM = WD.mat({ color: '#D8343F', emissive: '#D8343F', emissiveIntensity: 0.25 });
  box(0.16, 0.5, 0.06, crossM, -1.85, 3.58, -6.82, IN.scene); box(0.5, 0.16, 0.06, crossM, -1.85, 3.58, -6.82, IN.scene);
  // knee model on its stand (centre-left), board (back-right), x-ray + clock (back-left)
  const knee = makeKnee(); knee.group.position.set(-0.55, 0, -3.6); IN.scene.add(knee.group);
  const board = makeBoard(); board.group.position.set(2.45, 2.05, -6.8); IN.scene.add(board.group);
  const xray = makeXray(); xray.group.position.set(-2.75, 1.95, -6.8); IN.scene.add(xray.group);
  const clock = makeClock(); clock.group.position.set(-2.75, 3.25, -6.8); IN.scene.add(clock.group);
  // exam bed + poster + desk corner
  const bed = new THREE.Group(); bed.position.set(2.5, 0, -3.1); bed.rotation.y = -0.12; IN.scene.add(bed);
  box(0.95, 0.5, 2.1, WD.mat({ color: '#5A7A72', roughness: 0.6 }), 0, 0.42, 0, bed);
  box(1.0, 0.14, 2.15, WD.mat({ color: '#F4EFE4', roughness: 0.8 }), 0, 0.74, 0, bed);
  box(0.7, 0.1, 0.45, WD.mat({ color: '#FFFFFF', roughness: 0.9 }), 0, 0.84, -0.75, bed);
  const poster = PR.poster(['!ركبتك أمانة', 'راجع الطبيب', 'عند التورم'], { w: 1.05, h: 1.35 });
  poster.position.set(-3.88, 2.2, -3.2); poster.rotation.y = Math.PI / 2; IN.scene.add(poster);
  // thought bubble with a mini knee (S2)
  const bubble = new THREE.Group(); bubble.visible = false; IN.scene.add(bubble);
  const bubM = WD.mat({ color: '#FFFFFF', roughness: 0.35 });
  sph(0.62, bubM, 0, 0, -0.14, bubble).scale.set(1.3, 1.0, 0.18);
  sph(0.16, bubM, -0.55, -0.55, 0, bubble); sph(0.1, bubM, -0.78, -0.8, 0, bubble); sph(0.06, bubM, -0.95, -0.98, 0, bubble);
  const mini = makeKnee(); mini.group.scale.setScalar(0.5); mini.group.position.set(0, -0.66, 0.2); bubble.add(mini.group);

  const placeIn = (docAt, patAt) => { inDoc.at(...docAt); inPat.at(...patAt); inDoc.group.visible = inPat.group.visible = true; };

  // ── S0 · street: أم سامر limps, her knee swells red, دكتور ميدبرو arrives ──
  { const st = cut(0), wBlood = Wd('دمًا', 0), wOk = Wd('سليم', 0);
    add({ id: 'S00', at: st, note: 'street: patient limps to the clinic, knee swells red, doctor arrives', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)), z = CL.z;
      const limp = clamp(lt / 3.2);
      stPat.at(-4.9, 0.18, z + 3.4 - limp * 2.6);
      stPat.set({ legs: limp < 1 ? 'walk' : 'stand', phase: t * 4.2, mood: t > wOk ? 'worried' : 'sad', lean: 5 + Math.sin(t * 4.2) * 3, armL: [35, -80], holdL: PROPS.purse, v: 'purse', talk: spkP(0, t), blink: blink(t, 1), look: [0.3, 0.5] });
      const sw = eob(seg(t, wBlood - 0.2, wBlood + 0.5));
      stGlow.material.opacity = sw * 0.95; stGlow.scale.setScalar(0.4 + sw * 0.45 + Math.sin(t * 6) * 0.04);
      const arr = eo(seg(lt, 3.2, 5.4));
      stDoc.at(lerp(-4.85, -3.95, arr), 0.18, lerp(z + 6.8, z + 0.3, arr));
      stDoc.set({ legs: arr < 1 ? 'walk' : 'stand', phase: t * 7, mood: 'happy', talk: spk(0, t), armR: arr >= 1 ? [95, -15] : [25, 10], armL: [30, -70], holdL: clipboard, v: 'clip', blink: blink(t) });
      shoot(ST.scene, streetPeople(), V3(-0.4, 3.6, z + 11), V3(-2.0, 1.7, z + 4.6), V3(-4.6, 2.6, z), V3(-4.5, 1.2, z + 0.6), k, { ...LOOKS.street, fov: 44 });
      blit();
    } });
    cue(st + 0.05, 'whoosh', { gain: 0.6 }); cue(wBlood, 'pop', { gain: 0.7 }); cue(wOk, 'ding', { gain: 0.5 }); }

  // ── S1 · clinic: the knee model, ACL glowing gold ──
  { const st = cut(1), wAcl = Wd('المتصالب', 1), wBlood = Wd('دمويًا', 1);
    add({ id: 'S01', at: st, note: 'clinic: doctor presents the knee model, ACL gold, label appears', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d));
      placeIn([0.75, 0, -3.45], [-1.45, 0, -3.25]);
      board.draw('blank'); xray.draw('intact');
      const pulse = seg(t, wAcl, wAcl + 0.4) * (0.75 + 0.25 * Math.sin(t * 7));
      knee.setState({ tear: 0, aclGlow: pulse, glow: seg(t, wBlood - 0.3, wBlood + 0.6) * 0.7, glowScale: 0.85 }, t);
      inGlow.material.opacity = 0.55;
      inDoc.set({ mood: 'proud', talk: spk(1, t), armR: [100, -10], armL: [30, -70], holdL: clipboard, v: 'clip', look: [-0.5, 0.2], blink: blink(t) });
      inPat.set({ mood: t > wBlood ? 'worried' : 'neutral', armL: [35, -80], holdL: PROPS.purse, v: 'purse', look: [0.5, 0.3], blink: blink(t, 2) });
      shoot(IN.scene, inPeople, V3(0.3, 2.0, 2.2), V3(-0.05, 1.8, 0.9), V3(-0.4, 1.5, -3.6), null, k, { ...LOOKS.room, fov: 52 });
      blit();
      const lp = eob(seg(t, wAcl + 0.15, wAcl + 0.55));
      if (lp > 0) pillLabel('المتصالب الأمامي · ACL', 540, 270, lp);
    } });
    cue(st, 'whoosh'); cue(wAcl, 'ding', { gain: 0.7 }); cue(wBlood, 'pop', { gain: 0.5 }); }

  // ── S2 · patient imagines a bone fragment popping off (thought bubble) ──
  { const st = cut(2), wPop = Wd('تنقلع', 2);
    add({ id: 'S02', at: st, note: 'patient asks: thought bubble, mini knee fragment pops off', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d));
      placeIn([0.4, 0, -3.5], [-1.55, 0, -3.15]);
      xray.draw('intact');
      knee.setState({ tear: 0, aclGlow: 0.3, glow: 0.5 }, t);
      const bp = eob(seg(lt, 0.15, 0.7));
      bubble.visible = bp > 0;
      bubble.position.set(-1.15, 2.8, -3.05); bubble.scale.setScalar(Math.max(0.01, bp));
      const fp = eo(seg(t, wPop, wPop + 0.45));
      mini.setState({ tear: 0, fragPop: fp, aclGlow: 0.6, glow: fp * 0.4 }, t);
      inPat.set({ mood: t > wPop ? 'shock' : 'worried', talk: spkP(2, t), armR: [110, -20], armL: [35, -80], holdL: PROPS.purse, v: 'purse', look: [0.4, -0.6], sweat: t > wPop ? 1 : 0, blink: blink(t, 1) });
      inDoc.set({ mood: 'neutral', armR: [30, -60], armL: [30, -70], holdL: clipboard, v: 'clip', look: [-0.7, -0.4], blink: blink(t) });
      shoot(IN.scene, inPeople, V3(-0.15, 2.0, 1.9), V3(-0.3, 1.95, 1.0), V3(-0.7, 1.85, -3.3), null, k, { ...LOOKS.room, fov: 52 });
      blit();
    } });
    cue(st, 'whoosh'); cue(wPop, 'pop', { gain: 0.9 }); cue(wPop + 0.1, 'boing', { gain: 0.5 }); }

  // ── S3 · the ACL tears in its own body ──
  { const st = cut(3), wTear = Wd('التمزق', 3);
    add({ id: 'S03', at: st, note: 'close on model: ACL splits mid-substance, bone stays whole', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d));
      placeIn([0.3, 0, -3.4], [-1.35, 0, -3.3]);
      bubble.visible = false;
      const tear = eo(seg(t, wTear, wTear + 0.55));
      knee.setState({ tear, aclGlow: 0.5 + tear * 0.4, glow: 0.35 + tear * 0.45, fragRing: tear > 0.7 }, t);
      xray.draw(tear > 0.4 ? 'torn' : 'intact');
      const shake = Math.sin(clamp(lt / 0.9) * Math.PI * 3) * (lt < 0.9 ? 4 : 0);
      inDoc.set({ mood: 'smug', talk: spk(3, t), armR: [100, -10], armL: [30, -70], holdL: clipboard, v: 'clip', lean: shake, look: [-0.5, 0.3], blink: blink(t) });
      inPat.set({ mood: t > wTear ? 'shock' : 'neutral', armL: [35, -80], holdL: PROPS.purse, v: 'purse', armR: t > wTear ? [70, -40] : [15, 8], look: [0.5, 0.4], blink: blink(t, 2) });
      shoot(IN.scene, inPeople, V3(0.2, 1.72, -0.2), V3(0.02, 1.62, -0.55), V3(-0.4, 1.38, -3.6), null, k, { ...LOOKS.room, fov: 52 }, 3.0);
      blit();
    } });
    cue(st, 'whoosh'); cue(wTear, 'zip', { gain: 0.7 }); cue(wTear + 0.3, 'thud', { gain: 0.5 }); }

  // ── S4 · the myth pill on the clinic board ──
  { const st = cut(4), wAlways = Wd('دائمًا', 4);
    add({ id: 'S04', at: st, note: 'patient points at the myth board: «دائمًا» pill', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d));
      placeIn([1.75, 0, -4.45], [0.5, 0, -3.25]);
      board.draw('myth'); xray.draw('torn');
      knee.setState({ tear: 1, aclGlow: 0.35, glow: 0.4 }, t);
      inPat.set({ mood: 'sly', talk: spkP(4, t), armR: [115, -5], armL: [35, -80], holdL: PROPS.purse, v: 'purse', look: [0.7, -0.3], blink: blink(t, 1) });
      inDoc.set({ mood: 'neutral', armR: [45, -85], armL: [45, -85], holdL: clipboard, v: 'clip', look: [-0.6, 0], blink: blink(t) });
      shoot(IN.scene, inPeople, V3(0.5, 1.95, 1.2), V3(0.85, 1.9, 0.1), V3(1.7, 1.95, -5.2), null, k, { ...LOOKS.room, fov: 52 });
      blit();
      const lp = eob(seg(t, wAlways, wAlways + 0.4));
      if (lp > 0) pillLabel('دائمًا؟', 540, 270, lp, true);
    } });
    cue(st, 'whoosh'); cue(wAlways, 'boing', { gain: 0.6 }); }

  // ── S5 · red X stamps the myth; the model stays torn, fragment attached ──
  { const st = cut(5), wWrong = Wd('خاطئة', 5);
    add({ id: 'S05', at: st, note: 'red X slams on the board; model torn, fragment stays attached', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d));
      placeIn([1.6, 0, -4.4], [0.35, 0, -3.25]);
      const xk = eo(seg(t, wWrong, wWrong + 0.4));
      board.draw(xk > 0 ? 'x' : 'myth', xk); xray.draw('torn');
      knee.setState({ tear: 1, aclGlow: 0.4, glow: 0.45, fragRing: t > wWrong + 0.5 }, t);
      inDoc.set({ mood: 'proud', talk: spk(5, t), armR: [130, -20], armL: [30, -70], holdL: clipboard, v: 'clip', look: [-0.4, 0], blink: blink(t) });
      inPat.set({ mood: t > wWrong ? 'shock' : 'sly', armL: [35, -80], holdL: PROPS.purse, v: 'purse', armR: t > wWrong ? [60, -50] : [20, 8], look: [0.6, -0.2], blink: blink(t, 2) });
      shoot(IN.scene, inPeople, V3(0.1, 1.9, 0.4), V3(0.25, 1.85, -0.3), V3(0.7, 1.8, -4.8), null, k, { ...LOOKS.room, fov: 52 });
      blit();
    } });
    cue(st, 'whoosh'); cue(wWrong, 'stamp', { gain: 1 }); cue(wWrong + 0.05, 'slam', { gain: 0.5 }); }

  // ── S6 · the wall clock spins, patient worried ──
  { const st = cut(6), wNow = Wd('فورًا', 6);
    add({ id: 'S06', at: st, note: 'clock hands spin fast; patient worried, asks what to do now', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d));
      placeIn([-0.05, 0, -3.65], [-1.6, 0, -3.15]);
      board.draw('x', 1); xray.draw('torn');
      clock.draw(0.6 + lt * 9, 2.2 + lt * 0.75);
      knee.setState({ tear: 1, aclGlow: 0.3, glow: 0.65 }, t);
      inGlow.material.opacity = 0.8;
      inPat.set({ mood: 'worried', talk: spkP(6, t), armL: [90, -40], armR: [90, -40], sweat: 1, look: [0.2, -0.7], blink: blink(t, 1), bob: Math.sin(t * 9) * 3 });
      inDoc.set({ mood: 'happy', armR: [60, -40], armL: [30, -70], holdL: clipboard, v: 'clip', look: [-0.6, -0.2], blink: blink(t) });
      shoot(IN.scene, inPeople, V3(-0.1, 2.0, 1.7), V3(-0.6, 2.05, 0.6), V3(-1.5, 2.1, -4.2), null, k, { ...LOOKS.room, fov: 52 });
      blit();
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'slide', { dur: 2.2, gain: 0.5 }); cue(wNow, 'zip', { gain: 0.6 }); }

  // ── S7 · doctor points to the clinic sign; swelling fades ──
  { const st = cut(7), wSee = Wd('راجع', 7);
    add({ id: 'S07', at: st, note: 'doctor points up to the clinic sign; swelling glow fades', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d));
      placeIn([0.75, 0, -3.45], [-1.05, 0, -3.25]);
      board.draw('x', 1); xray.draw('torn'); clock.draw(0.6 + 4.4 * 9, 2.2 + 4.4 * 0.75);
      const fade = eo(seg(lt, 0.6, d - 0.4));
      knee.setState({ tear: 1, aclGlow: 0.35, glow: lerp(0.65, 0.06, fade), glowScale: lerp(1, 0.55, fade) }, t);
      inGlow.material.opacity = lerp(0.8, 0.05, fade);
      inDoc.set({ mood: 'proud', talk: spk(7, t), armR: [152, 8], armL: [30, -70], holdL: clipboard, v: 'clip', look: [0.1, -0.7], blink: blink(t) });
      inPat.set({ mood: fade > 0.5 ? 'happy' : 'neutral', armL: [35, -80], holdL: PROPS.purse, v: 'purse', look: [0.4, -0.6], blink: blink(t, 2) });
      shoot(IN.scene, inPeople, V3(0, 1.6, 1.8), V3(0.05, 2.0, 0.7), V3(-0.2, 2.0, -4.5), V3(0, 2.3, -6.2), k, { ...LOOKS.room, fov: 54 });
      blit();
    } });
    cue(st, 'whoosh'); cue(wSee, 'ding', { gain: 0.6 }); cue(Wd('الرباط', 7) + 0.4, 'sparkle', { gain: 0.4 }); }

  // ── S8 · drawer test: tibia slides forward ──
  { const st = cut(8), wDrawer = Wd('الجارور', 8);
    add({ id: 'S08', at: st, note: 'drawer test on the model: tibia slides, red arrow', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d));
      placeIn([0.3, 0, -3.4], [-1.35, 0, -3.3]);
      board.draw('x', 1);
      const slideK = Math.sin(clamp((t - wDrawer) / 1.6) * Math.PI * 2) * seg(t, wDrawer, wDrawer + 0.3) * (1 - seg(t, wDrawer + 2.6, wDrawer + 3.2));
      const tz = Math.max(0, slideK) * 0.17;
      knee.setState({ tear: 1, aclGlow: 0.4, glow: 0.12, tibiaZ: tz, arrowK: seg(t, wDrawer, wDrawer + 0.3) * (1 - seg(t, wDrawer + 2.8, wDrawer + 3.4)) }, t);
      xray.draw(tz > 0.05 ? 'drawer' : 'torn');
      inPat.set({ mood: 'worried', talk: spkP(8, t), armR: [100, -15], armL: [35, -80], holdL: PROPS.purse, v: 'purse', look: [0.5, 0.4], blink: blink(t, 1) });
      inDoc.set({ mood: 'neutral', armR: [85, -30], armL: [30, -70], holdL: clipboard, v: 'clip', look: [-0.5, 0.5], blink: blink(t) });
      shoot(IN.scene, inPeople, V3(0.2, 1.7, -0.2), V3(0.02, 1.6, -0.55), V3(-0.4, 1.36, -3.6), null, k, { ...LOOKS.room, fov: 52 }, 3.0);
      blit();
      const lp = eob(seg(t, wDrawer + 0.2, wDrawer + 0.6));
      if (lp > 0) pillLabel('علامة الجارور', 540, 290, lp);
    } });
    cue(st, 'whoosh'); cue(wDrawer, 'slide', { dur: 1.2, gain: 0.7 }); cue(wDrawer + 0.8, 'slide', { dur: 1.0, gain: 0.5 }); }

  // ── S9 · meniscus glows, then the collaterals ──
  { const st = cut(9), wMen = Wd('هلالية', 9), wColl = Wd('جانبية', 9);
    add({ id: 'S09', at: st, note: 'meniscus glows teal, then collateral ligaments glow pink', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d));
      placeIn([0.3, 0, -3.4], [-1.35, 0, -3.3]);
      board.draw('x', 1);
      const menK = seg(t, wMen - 0.2, wMen + 0.3) * (1 - seg(t, wColl - 0.3, wColl + 0.2) * 0.75);
      const collK = seg(t, wColl - 0.2, wColl + 0.3);
      knee.setState({ tear: 1, aclGlow: 0.3, glow: 0.08, menGlow: menK * (0.8 + 0.2 * Math.sin(t * 7)), collGlow: collK * (0.8 + 0.2 * Math.sin(t * 7)) }, t);
      xray.draw(collK > 0.4 ? 'collateral' : menK > 0.4 ? 'meniscus' : 'torn');
      const pointColl = t > wColl - 0.2;
      inDoc.set({ mood: 'proud', talk: spk(9, t), armR: pointColl ? [80, -35] : [100, -10], armL: [30, -70], holdL: clipboard, v: 'clip', look: [-0.5, 0.4], blink: blink(t) });
      inPat.set({ mood: 'neutral', armL: [35, -80], holdL: PROPS.purse, v: 'purse', look: [0.5, 0.4], blink: blink(t, 2) });
      shoot(IN.scene, inPeople, V3(0.2, 1.7, -0.25), V3(0.02, 1.62, -0.6), V3(-0.4, 1.36, -3.6), null, k, { ...LOOKS.room, fov: 52 }, 3.0);
      blit();
      const l1 = eob(seg(t, wMen, wMen + 0.4)) * (1 - seg(t, wColl - 0.2, wColl + 0.2));
      if (l1 > 0) pillLabel('الغضروف الهلالي', 540, 290, l1);
      const l2 = eob(seg(t, wColl, wColl + 0.4));
      if (l2 > 0) pillLabel('الأربطة الجانبية', 540, 290, l2);
    } });
    cue(st, 'whoosh'); cue(wMen, 'ding', { gain: 0.6 }); cue(wColl, 'ding', { gain: 0.6 }); }

  // ── S10 · street again: she walks better, thumbs up ──
  { const st = cut(10), wTear2 = Wd('يتمزق', 10);
    add({ id: 'S10', at: st, note: 'street: patient walks briskly, thumbs up, doctor applauds', draw(lt, d, t, blit) {
      const k = clamp(lt / d), z = CL.z;
      stGlow.material.opacity = 0;
      const walkZ = z + 3.2 - k * 5.2;
      stPat.at(-4.85, 0.18, walkZ);
      const up = seg(lt, d * 0.45, d * 0.6);
      stPat.set({ legs: 'walk', phase: t * 8, mood: 'laugh', talk: spkP(10, t), armR: [lerp(30, 138, up), lerp(10, -45, up)], armL: [35, -80], holdL: PROPS.purse, v: 'purse', bob: Math.abs(Math.sin(t * 8)) * 4, blink: blink(t, 1) });
      stDoc.at(-3.95, 0.18, walkZ - 1.15);
      const clap = Math.sin(t * 10) * 14;
      stDoc.set({ legs: 'walk', phase: t * 7.4, mood: 'happy', armR: [70 + clap, -70], armL: [70 - clap, -70], holdL: clipboard, v: 'clip', blink: blink(t) });
      shoot(ST.scene, streetPeople(), V3(-1.6, 1.8, walkZ + 4.4), V3(-2.1, 1.65, walkZ + 3.4), V3(-4.35, 1.25, walkZ - 0.3), null, eio(k), { ...LOOKS.street, fov: 44 });
      blit();
    } });
    cue(st, 'whoosh'); cue(wTear2, 'pop', { gain: 0.6 }); cue(wTear2 + 0.8, 'sparkle', { gain: 0.5 }); }

  // ── S11 · four fact signs on the clinic wall ──
  { const st = cut(11);
    add({ id: 'S11', at: st, note: 'board fills with the four facts, doctor sums up', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d));
      placeIn([1.6, 0, -4.5], [0.75, 0, -3.2]);
      board.draw('facts', seg(lt, 0.3, d - 0.6)); xray.draw('torn');
      knee.setState({ tear: 1, aclGlow: 0.35, glow: 0.06 }, t);
      inDoc.set({ mood: 'proud', talk: spk(11, t), armR: [115, -5], armL: [30, -70], holdL: clipboard, v: 'clip', look: [0.5, -0.2], blink: blink(t) });
      inPat.set({ mood: 'happy', armL: [35, -80], holdL: PROPS.purse, v: 'purse', bob: Math.sin(t * 5) * 3, look: [0.6, -0.2], blink: blink(t, 2) });
      shoot(IN.scene, inPeople, V3(0.9, 2.0, 1.6), V3(1.2, 1.95, 0.6), V3(1.9, 1.8, -5.2), null, k, { ...LOOKS.room, fov: 52 });
      blit();
    } });
    cue(st, 'whoosh'); [0.7, 1.7, 2.7, 3.7].forEach((o) => cue(st + o, 'pop', { gain: 0.5 })); }

  // ── S12 · end card in the sunny street ──
  { const st = cut(12), wSub = Wd('اشتركوا', 12);
    add({ id: 'S12', at: st, note: 'end card: both wave outside the clinic, subscribe card', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)), z = CL.z;
      stGlow.material.opacity = 0;
      stPat.at(-4.75, 0.18, z + 0.6);
      stPat.set({ mood: 'laugh', talk: spkP(12, t), armR: [148 + Math.sin(t * 9) * 16, 10], armL: [35, -80], holdL: PROPS.purse, v: 'purse', legs: Math.sin(t * 6) > 0.4 ? 'jump' : 'stand', blink: blink(t, 1) });
      stDoc.at(-3.85, 0.18, z - 0.7);
      stDoc.set({ mood: 'happy', armR: [148 + Math.sin(t * 9 + 1.5) * 16, 10], armL: [30, -70], holdL: clipboard, v: 'clip', blink: blink(t) });
      shoot(ST.scene, streetPeople(), V3(-2.0, 1.7, z + 4.2), V3(-0.7, 3.6, z + 8.5), V3(-4.5, 1.3, z), V3(-4.8, 2.2, z), k, { ...LOOKS.street, fov: 46 });
      blit();
      const cp = eob(seg(t, wSub + 0.15, wSub + 0.6));
      if (cp > 0) endCard(cp);
    } });
    cue(st, 'whoosh'); cue(wSub, 'sparkle', { gain: 0.7 }); cue(wSub + 0.6, 'ding', { gain: 0.6 }); }

  return { shots: S, cues: CUES };
}
