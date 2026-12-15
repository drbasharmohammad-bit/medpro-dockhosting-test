// g634 ACL as a Night File medical case: «ملف إصابة — ركبة». Dark clinic, one desk lamp, faceless
// doctor + patient silhouettes, knee x-ray film on a lightbox as the recurring evidence insert.
// The knee (the subject) glows red only at injury beats.
import * as THREE from 'three';
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rr, circle, ell } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import { Human } from './core/human.js';
import * as SETS from './core/sets3d.js';
import * as K from './core/kit.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z), lerpV = (a, b, k) => a.clone().lerp(b, k);
const NIGHT = { exposure: 1.45, bloom: 0.8, bloomThreshold: 0.5, vignette: 0.55, grain: 0.045, warm: 0.02 };
const FONT = 'ThmanyahSans';

/* ---------------- sagittal knee drawing (shared by lightbox texture + 2D film inserts) ---------------- */
// Draws in a 400x520 box centred at (0,0). o: {acl:'intact'|'torn'|'hi', chip:0..1, drawer:0..1, meniscus, collateral, effusion:0..1, tearP}
function drawKnee(g, o = {}) {
  const bone = '#D7DEE8', boneD = '#9FB0C4';
  g.save();
  if (o.effusion > 0) { const rg = g.createRadialGradient(10, 30, 10, 10, 30, 150); rg.addColorStop(0, `rgba(228,50,43,${0.5 * o.effusion})`); rg.addColorStop(1, 'rgba(228,50,43,0)'); g.fillStyle = rg; g.fillRect(-170, -140, 340, 340); }
  // femur: angled shaft widening into a round condyle
  g.fillStyle = bone; g.beginPath();
  g.moveTo(-96, -260); g.lineTo(-6, -260); g.lineTo(30, -120); g.quadraticCurveTo(78, -96, 84, -44); g.quadraticCurveTo(90, 8, 52, 34);
  g.quadraticCurveTo(6, 56, -38, 34); g.quadraticCurveTo(-74, 16, -78, -34); g.quadraticCurveTo(-82, -80, -70, -140); g.closePath(); g.fill();
  g.fillStyle = boneD; g.beginPath(); g.ellipse(4, -8, 52, 44, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = bone; g.beginPath(); g.ellipse(0, -14, 44, 38, 0, 0, Math.PI * 2); g.fill();
  // patella (kneecap) in front
  g.fillStyle = '#E8EEF6'; g.beginPath(); g.ellipse(88, 6, 17, 30, 0.15, 0, Math.PI * 2); g.fill();
  g.fillStyle = boneD; g.beginPath(); g.ellipse(88, 6, 9, 20, 0.15, 0, Math.PI * 2); g.fill();
  const dx = (o.drawer || 0) * 34;
  g.save(); g.translate(dx, 0);
  g.fillStyle = bone; g.beginPath();
  g.moveTo(-96, 92); g.quadraticCurveTo(-98, 62, -52, 58); g.lineTo(-16, 58); g.quadraticCurveTo(-4, 44, 6, 58); g.lineTo(48, 58);
  g.quadraticCurveTo(88, 62, 84, 96); g.lineTo(64, 260); g.lineTo(-62, 260); g.lineTo(-84, 140); g.closePath(); g.fill();
  g.fillStyle = boneD; g.beginPath(); g.ellipse(-4, 70, 76, 11, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = boneD; g.beginPath(); g.ellipse(-88, 116, 17, 26, 0.2, 0, Math.PI * 2); g.fill();
  if (o.meniscus) { g.fillStyle = '#E9C46A'; g.shadowColor = '#E9C46A'; g.shadowBlur = 18; g.beginPath(); g.moveTo(-58, 56); g.quadraticCurveTo(-20, 44, 8, 56); g.quadraticCurveTo(-20, 62, -58, 56); g.fill(); g.shadowBlur = 0; }
  if (o.chip != null) { const cy = 52 - (o.chip || 0) * 26; g.fillStyle = '#F2F5FA'; g.shadowColor = 'rgba(255,255,255,.7)'; g.shadowBlur = 8 * (o.chip || 0); g.beginPath(); g.moveTo(2, cy); g.lineTo(22, cy - 8); g.lineTo(26, cy + 6); g.lineTo(8, cy + 8); g.closePath(); g.fill(); g.shadowBlur = 0; }
  g.restore();
  const a = [30, -26], b = [4 + dx, 54];
  const aclCol = o.acl === 'hi' ? '#FFC94D' : '#C8A24A';
  g.lineCap = 'round';
  if (o.acl === 'torn') {
    const p = o.tearP ?? 1, mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, gap = 10 + p * 16;
    const ux = (b[0] - a[0]), uy = (b[1] - a[1]), ul = Math.hypot(ux, uy), nx = ux / ul, ny = uy / ul;
    g.strokeStyle = aclCol; g.lineWidth = 21; g.shadowColor = 'rgba(228,50,43,.85)'; g.shadowBlur = 16 * p;
    g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(mx - nx * gap, my - ny * gap); g.stroke();
    g.beginPath(); g.moveTo(mx + nx * gap, my + ny * gap); g.lineTo(b[0], b[1]); g.stroke(); g.shadowBlur = 0;
    g.fillStyle = `rgba(255,70,55,${0.85 * p})`; g.beginPath(); g.ellipse(mx, my, 12, 9, 0.6, 0, Math.PI * 2); g.fill();
  } else {
    g.strokeStyle = aclCol; g.lineWidth = 21; if (o.acl === 'hi') { g.shadowColor = '#FFC94D'; g.shadowBlur = 20; }
    g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); g.shadowBlur = 0;
  }
  if (o.collateral) { g.strokeStyle = '#7FD1E8'; g.lineWidth = 9; g.shadowColor = '#7FD1E8'; g.shadowBlur = 14; g.beginPath(); g.moveTo(-38, -16); g.lineTo(-52 + dx, 74); g.stroke(); g.shadowBlur = 0; }
  if (o.drawer > 0.05) { g.strokeStyle = '#E4322B'; g.lineWidth = 11; g.shadowColor = '#E4322B'; g.shadowBlur = 12; const ay = 118; g.beginPath(); g.moveTo(-30, ay); g.lineTo(-30 + 70 * o.drawer, ay); g.stroke(); g.beginPath(); g.moveTo(44 * o.drawer - 6, ay - 14); g.lineTo(44 * o.drawer + 16, ay); g.lineTo(44 * o.drawer - 6, ay + 14); g.stroke(); g.shadowBlur = 0; }
  g.restore();
}

/* ---------------- 2D evidence inserts ---------------- */
function film(x, y, w, h, o = {}, sc = 1, rot = -0.015) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
  ctx.shadowColor = 'rgba(190,220,255,0.35)'; ctx.shadowBlur = 60;
  rr(-w / 2 - 14, -h / 2 - 14, w + 28, h + 28, 10); ctx.fillStyle = '#26303E'; ctx.fill(); ctx.shadowBlur = 0;
  rr(-w / 2, -h / 2, w, h, 6); const gr = ctx.createLinearGradient(0, -h / 2, 0, h / 2); gr.addColorStop(0, '#16222F'); gr.addColorStop(1, '#0B1420'); ctx.fillStyle = gr; ctx.fill();
  ctx.save(); rr(-w / 2, -h / 2, w, h, 6); ctx.clip(); ctx.scale(w / 400, h / 520); drawKnee(ctx, o); ctx.restore();
  ctx.font = '700 26px FreeMono'; ctx.fillStyle = 'rgba(200,215,235,0.75)'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillText('KNEE · LAT', -w / 2 + 22, -h / 2 + 40); ctx.fillText('634', w / 2 - 70, h / 2 - 20);
  ctx.restore();
}
function tag(x, y, text, sc = 1, col = '#E9C46A', rot = -0.03) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
  ctx.font = `700 46px ${FONT}`; ctx.letterSpacing = '0px';
  const w = ctx.measureText(text).width + 64;
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 18;
  rr(-w / 2, -42, w, 84, 8); ctx.fillStyle = col; ctx.fill(); ctx.shadowBlur = 0;
  ctx.fillStyle = '#191407'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 4);
  ctx.restore();
}
function notePaper(x, y, sc, stampP) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.03); ctx.scale(sc, sc);
  ctx.shadowColor = 'rgba(0,0,0,0.7)'; ctx.shadowBlur = 40;
  rr(-380, -210, 760, 420, 8); ctx.fillStyle = K.P.paper; ctx.fill(); ctx.shadowBlur = 0;
  circle(0, -186, 16, K.P.red);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.letterSpacing = '0px';
  ctx.font = `700 52px ${FONT}`; ctx.fillStyle = K.P.redDeep; ctx.fillText('ملاحظة من الملف', 0, -120);
  ctx.font = `700 72px ${FONT}`; ctx.fillStyle = K.P.ink; ctx.fillText('العظم ينقلع دائمًا', 0, -10);
  ctx.font = `700 46px ${FONT}`; ctx.fillStyle = '#6A6458'; ctx.fillText('عند مرتكز الرباط', 0, 82);
  if (stampP > 0) {
    const s = lerp(1.9, 1, clamp(stampP)); ctx.save(); ctx.translate(120, 60); ctx.rotate(0.14); ctx.scale(s, s); ctx.globalAlpha = clamp(stampP * 2);
    ctx.strokeStyle = K.P.red; ctx.lineWidth = 14; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-90, -90); ctx.lineTo(90, 90); ctx.moveTo(90, -90); ctx.lineTo(-90, 90); ctx.stroke();
    ctx.font = `700 58px ${FONT}`; ctx.fillStyle = K.P.red; ctx.fillText('خاطئة', 0, 150); ctx.restore();
  }
  ctx.restore();
}

/* ---------------- 3D clinic set ---------------- */
function clinic() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#05070C'); scene.fog = new THREE.Fog('#05070C', 6, 16);
  const std = (c, r = 0.85, e = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...e });
  const box = (w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; scene.add(o); return o; };
  box(9, 0.1, 9, std('#232936', 0.6), 0, -0.05, -2);
  box(9, 3.4, 0.12, std('#2A3247', 0.9), 0, 1.7, -4.6);
  box(0.12, 3.4, 9, std('#222A3C', 0.9), -3.2, 1.7, -2); box(0.12, 3.4, 9, std('#222A3C', 0.9), 3.2, 1.7, -2);
  box(9, 0.1, 9, std('#141926'), 0, 3.35, -2);
  const fc = document.createElement('canvas'); fc.width = 400; fc.height = 520; const fg = fc.getContext('2d');
  const gr = fg.createLinearGradient(0, 0, 0, 520); gr.addColorStop(0, '#1B2A3C'); gr.addColorStop(1, '#0D1826'); fg.fillStyle = gr; fg.fillRect(0, 0, 400, 520);
  fg.save(); fg.translate(200, 260); drawKnee(fg, { acl: 'hi', effusion: 0.35 }); fg.restore();
  const tex = new THREE.CanvasTexture(fc); tex.colorSpace = THREE.SRGBColorSpace;
  box(1.06, 1.36, 0.07, std('#39445A', 0.5), -0.55, 1.85, -4.5);
  const lb = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 1.2), new THREE.MeshBasicMaterial({ map: tex, color: '#AFC2D8' })); lb.position.set(-0.55, 1.85, -4.45); scene.add(lb);
  const lbLight = new THREE.PointLight('#BFD8FF', 2.2, 5, 1.6); lbLight.position.set(-0.55, 1.85, -3.9); scene.add(lbLight);
  box(2.2, 0.08, 0.9, std('#3A2E22', 0.6), -0.4, 0.78, -2.9);
  box(0.08, 0.78, 0.08, std('#2A2118'), -1.4, 0.39, -2.9); box(0.08, 0.78, 0.08, std('#2A2118'), 0.6, 0.39, -2.9);
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.04, 20), std('#1C1F26', 0.4)); lampBase.position.set(-1.15, 0.84, -3.0); scene.add(lampBase);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.55, 10), std('#1C1F26', 0.4)); arm.position.set(-1.08, 1.08, -3.0); arm.rotation.z = -0.35; scene.add(arm);
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.16, 24, 1, true), std('#24304A', 0.5, { side: THREE.DoubleSide })); shade.position.set(-0.98, 1.34, -3.0); shade.rotation.z = 0.5; scene.add(shade);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 12), new THREE.MeshBasicMaterial({ color: '#FFE9BE' })); bulb.position.set(-0.95, 1.3, -3.0); scene.add(bulb);
  const spot = new THREE.SpotLight('#F6DDAE', 26, 12, 0.8, 0.65, 1.25); spot.position.set(-0.95, 1.32, -3.0); spot.target.position.set(0.2, 0.6, -2.6); spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.bias = -0.0003;
  scene.add(spot, spot.target);
  const cone = SETS.lightCone(1.5, 0.85, '#F1D9A6', 0.1); cone.position.set(-0.95, 1.32, -3.0); cone.rotation.z = -0.42; scene.add(cone);
  box(1.9, 0.16, 0.8, std('#31405E', 0.8), 1.15, 0.56, -2.75);
  box(1.9, 0.5, 0.1, std('#28334C', 0.8), 1.15, 0.25, -3.1);
  box(0.1, 0.5, 0.7, std('#28334C', 0.8), 0.3, 0.25, -2.75); box(0.1, 0.5, 0.7, std('#28334C', 0.8), 2.0, 0.25, -2.75);
  box(0.42, 0.03, 0.3, std('#B8955A', 0.9), -0.5, 0.84, -2.85);
  const clockG = new THREE.Group(); clockG.position.set(1.5, 2.45, -4.5); scene.add(clockG);
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.26, 32), std('#D8CFBA', 0.7)); clockG.add(face);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.02, 10, 40), std('#1C1F26', 0.5)); clockG.add(rim);
  const mkHand = (len, w, c) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, len, 0.005), std(c, 0.5)); m.geometry.translate(0, len / 2, 0); m.position.z = 0.01; clockG.add(m); return m; };
  const hH = mkHand(0.13, 0.02, '#14161C'), mH = mkHand(0.2, 0.012, '#14161C'), sH = mkHand(0.22, 0.005, '#E4322B');
  scene.add(new THREE.HemisphereLight('#3D4E70', '#05070C', 0.75));
  const glow = new THREE.Mesh(new THREE.SphereGeometry(0.075, 20, 14), new THREE.MeshStandardMaterial({ color: '#2A0503', emissive: '#E4322B', emissiveIntensity: 0, roughness: 0.5 }));
  const glowL = new THREE.PointLight('#E4322B', 0, 1.6, 1.8); scene.add(glow, glowL);
  return { scene, glow, glowL, hH, mH, sH, spot };
}

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.1);
  const cam = camera(40);
  const CL = clinic();
  const person = () => { const h = new Human({ face: false }); h.setAllMaterial(SETS.witnessMat()); CL.scene.add(h.group); return h; };
  const doctor = person(), patient = person();
  const sitPatient = () => { patient.group.position.set(1.15, 0.02, -2.62); patient.group.rotation.set(0, -0.25, 0); patient.hips.position.y = 0.66; patient.pose({ hipL: [88, 0, 3], hipR: [88, 0, 3], knL: 88, knR: 88, spine: [-5, 0, 0], shL: [26, 0, 6], shR: [26, 0, 6], elL: 50, elR: 50, head: [6, -14, 0] }); };
  const standDoctor = (point = 0) => { doctor.group.position.set(-1.05, 0, -2.35); doctor.group.rotation.set(0, 0.55, 0); doctor.hips.position.y = 0.93; doctor.pose({ hipL: [4, 0, 2], hipR: [-4, 0, 2], knL: 3, knR: 3, spine: [-2, 0, 0], shL: [14, 0, 8], elL: 22, shR: [lerp(14, 78, point), 0, lerp(8, -6, point)], elR: lerp(22, 8, point), head: [4, 10, 0] }); };
  const _v = new THREE.Vector3();
  const kneeGlow = (k, t) => { patient.leg.R.kn.getWorldPosition(_v); CL.glow.position.copy(_v); CL.glowL.position.copy(_v); const p = k * (0.8 + 0.2 * Math.sin(t * 5)); CL.glow.material.emissiveIntensity = p * 2.6; CL.glowL.intensity = p * 2.4; CL.glow.scale.setScalar(0.7 + p * 0.5); };
  const render = (focusP, extra = {}) => { if (cam.fov !== (extra.fov || 40)) { cam.fov = extra.fov || 40; cam.updateProjectionMatrix(); } E.render(CL.scene, cam, { ...NIGHT, focus: cam.position.distanceTo(focusP), aperture: 0.0012, ...extra }); };
  const wide = (lt, d, glowK, t, point = 0) => { sitPatient(); standDoctor(point); doctor.group.visible = patient.group.visible = true; kneeGlow(glowK, t); cam.position.copy(lerpV(V3(0.2, 1.45, 0.9), V3(0.05, 1.4, 0.1), eio(lt / d))); cam.lookAt(0.05, 1.05, -3.2); render(V3(0.3, 1, -2.7)); };
  const clockTick = (t, speed = 1) => { const s = t * speed; CL.sH.rotation.z = -s * Math.PI * 2 / 60 * 6; CL.mH.rotation.z = -((s * 0.6) % 60) * Math.PI / 30; CL.hH.rotation.z = -((11 + s * 0.01) % 12) * Math.PI / 6; };

  { const st = 0, dm = Wd('دمًا', 0) - st;
    add({ id: 'S0', at: st, note: 'case opens, knee glows', draw(lt, d, t, blit) {
      wide(lt, d, lt > dm ? seg(lt, dm, dm + 0.6) : 0.25, t); clockTick(t); blit();
      K.dateStampAr('ملف إصابة — ركبة', 'ملف رقم ٦٣٤ · الليلة الأولى', clamp(lt / 1.8), 1000, 290);
    } }); cue(0.3, 'tock', { gain: 0.4 }); cue(st + dm, 'heartbeat', { gain: 0.6 }); }

  { const st = cut(1), acl = Wd('المتصالب', 1) - st;
    add({ id: 'S1', at: st, note: 'x-ray film, ACL highlighted', draw(lt, d, t, blit) {
      sitPatient(); standDoctor(seg(lt, acl, acl + 0.5)); doctor.group.visible = patient.group.visible = false; kneeGlow(0.5, t); clockTick(t);
      cam.position.copy(lerpV(V3(0.1, 1.42, 0.6), V3(-0.3, 1.6, -1.2), eio(lt / d))); cam.lookAt(-0.55, 1.7, -4.4); render(V3(-0.55, 1.8, -4.4), { aperture: 0.004 }); blit();
      film(540, 780, 560, 728, { acl: lt > acl ? 'hi' : 'intact', effusion: lt > acl ? 0.45 : 0.15 }, eob(seg(lt, 0.15, 0.55)));
      if (lt > acl) { K.redCircle(565, 770, 130, 170, seg(lt, acl, acl + 0.5)); tag(540, 1230, 'المتصالب الأمامي · ACL', eob(seg(lt, acl + 0.2, acl + 0.55))); }
    } }); cue(st, 'whoosh', { gain: 0.5 }); cue(st + acl, 'tock', { gain: 0.45 }); }

  { const st = cut(2), ch = Wd('تنقلع', 2) - st;
    add({ id: 'S2', at: st, note: 'bone chip lifts, question', draw(lt, d, t, blit) {
      sitPatient(); standDoctor(0.4); doctor.group.visible = patient.group.visible = false; kneeGlow(0.4, t); clockTick(t);
      cam.position.set(0, 1.45, -0.4); cam.lookAt(-0.4, 1.6, -4.4); render(V3(-0.5, 1.8, -4.4), { aperture: 0.009, maxblur: 0.013, exposure: 1.05 }); blit();
      film(540, 790, 600, 780, { acl: 'intact', chip: eio(seg(lt, ch, ch + 0.7)), effusion: 0.3 }, eob(seg(lt, 0.1, 0.45)));
      if (lt > ch) tag(760, 420, 'قطعة عظم؟', eob(seg(lt, ch + 0.1, ch + 0.4)), '#F5EFE0', 0.05);
    } }); cue(st, 'whoosh', { gain: 0.5 }); cue(st + ch, 'pop', { gain: 0.5 }); }

  { const st = cut(3), tr = Wd('التمزق', 3) - st;
    add({ id: 'S3', at: st, note: 'ACL tear splits', draw(lt, d, t, blit) {
      sitPatient(); standDoctor(0.6); doctor.group.visible = patient.group.visible = false; kneeGlow(lt > tr ? 0.85 : 0.35, t); clockTick(t);
      cam.position.copy(lerpV(V3(-0.2, 1.55, -1.4), V3(-0.35, 1.6, -2.2), eio(lt / d))); cam.lookAt(-0.55, 1.8, -4.4); render(V3(-0.55, 1.8, -4.4), { aperture: 0.006 }); blit();
      film(540, 790, 640, 832, { acl: 'torn', tearP: eio(seg(lt, tr, tr + 0.6)), effusion: 0.4 }, eob(seg(lt, 0.1, 0.45)));
      tag(540, 1265, 'التمزق في جسم الرباط', eob(seg(lt, tr + 0.25, tr + 0.6)));
    } }); cue(st, 'whoosh', { gain: 0.5 }); cue(st + tr, 'thud', { gain: 0.6 }); }

  { const st = cut(4), al = Wd('دائمًا', 4) - st;
    add({ id: 'S4', at: st, note: 'myth note pinned', draw(lt, d, t, blit) {
      wide(lt, d, 0.3, t); clockTick(t); blit();
      ctx.save(); ctx.fillStyle = 'rgba(4,6,10,0.45)'; ctx.fillRect(0, 0, W, H); ctx.restore();
      notePaper(540, lerp(1050, 800, eob(seg(lt, 0.1, 0.5))), eob(seg(lt, 0.1, 0.5)), 0);
      if (lt > al) K.redCircle(640, 790, 150, 62, seg(lt, al, al + 0.5));
    } }); cue(st, 'whoosh', { gain: 0.5 }); cue(st + al, 'tock', { gain: 0.4 }); }

  { const st = cut(5), wr = Wd('خاطئة', 5) - st;
    add({ id: 'S5', at: st, note: 'X stamp, torn film', draw(lt, d, t, blit) {
      wide(lt, d, 0.35, t); clockTick(t); blit();
      ctx.save(); ctx.fillStyle = 'rgba(4,6,10,0.5)'; ctx.fillRect(0, 0, W, H); ctx.restore();
      notePaper(540, 580, 0.95, seg(lt, wr, wr + 0.22));
      film(540, 1220, 400, 520, { acl: 'torn', tearP: eio(seg(lt, wr + 0.3, wr + 1.0)) }, eob(seg(lt, wr + 0.25, wr + 0.6)));
    } }); cue(st, 'whoosh', { gain: 0.5 }); cue(st + wr, 'slam', { gain: 0.7 }); }

  { const st = cut(6), fw = Wd('فورًا', 6) - st;
    add({ id: 'S6', at: st, note: 'clock urgency', draw(lt, d, t, blit) {
      sitPatient(); standDoctor(0.2); doctor.group.visible = patient.group.visible = true; kneeGlow(0.55 + 0.3 * Math.sin(t * 3), t); clockTick(t, 6);
      cam.position.copy(lerpV(V3(0.15, 1.5, 0.6), V3(0.35, 1.7, -0.7), eio(lt / d))); cam.lookAt(0.6, 1.6, -4.4); render(V3(0.8, 1.6, -3.4), { fov: 46 }); blit();
      K.clock(540, 720, 1.45, 11, (lt * 9) % 60);
      K.dateStampAr('الوقت يمر', 'شو أعمل فورًا؟', seg(lt, fw - 0.4, fw + 0.8), 1000, 1180);
    } }); cue(st, 'whoosh', { gain: 0.5 }); for (let i = 0; i < 6; i++) cue(st + 0.4 + i * 0.55, 'tock', { gain: 0.3 }); cue(st + fw, 'heartbeat', { gain: 0.5 }); }

  { const st = cut(7), rv = Wd('راجع', 7) - st;
    add({ id: 'S7', at: st, note: 'doctor points, effusion fades', draw(lt, d, t, blit) {
      sitPatient(); standDoctor(seg(lt, rv, rv + 0.5)); doctor.group.visible = patient.group.visible = true; kneeGlow(lerp(0.6, 0.15, seg(lt, rv, d)), t); clockTick(t);
      cam.position.copy(lerpV(V3(0.3, 1.5, 0.8), V3(-0.1, 1.55, -0.6), eio(lt / d))); cam.lookAt(-0.5, 1.6, -4.2); render(V3(-0.6, 1.6, -3.4)); blit();
      film(540, 800, 520, 676, { acl: 'torn', tearP: 1, effusion: lerp(0.55, 0.05, seg(lt, rv, d - 0.4)) }, eob(seg(lt, 0.2, 0.6)));
      tag(540, 1225, 'راجع الطبيب', eob(seg(lt, rv + 0.15, rv + 0.5)));
    } }); cue(st, 'whoosh', { gain: 0.5 }); cue(st + rv, 'tock', { gain: 0.4 }); }

  { const st = cut(8), dr = Wd('الجارور', 8) - st;
    add({ id: 'S8', at: st, note: 'drawer test shift', draw(lt, d, t, blit) {
      sitPatient(); standDoctor(0.7); doctor.group.visible = patient.group.visible = false; kneeGlow(0.5, t); clockTick(t);
      cam.position.set(-0.1, 1.5, -0.8); cam.lookAt(-0.5, 1.7, -4.4); render(V3(-0.55, 1.8, -4.4), { aperture: 0.006 }); blit();
      film(540, 790, 620, 806, { acl: 'torn', tearP: 1, drawer: eio(seg(lt, dr, dr + 0.7)) }, eob(seg(lt, 0.1, 0.45)));
      tag(540, 1265, 'علامة الجارور +', eob(seg(lt, dr + 0.3, dr + 0.65)), '#F5EFE0');
    } }); cue(st, 'whoosh', { gain: 0.5 }); cue(st + dr, 'slide', { dur: 0.7, gain: 0.55 }); }

  { const st = cut(9), mn = Wd('هلالية', 9) - st, co = Wd('جانبية', 9) - st;
    add({ id: 'S9', at: st, note: 'meniscus + collateral', draw(lt, d, t, blit) {
      sitPatient(); standDoctor(0.7); doctor.group.visible = patient.group.visible = false; kneeGlow(0.45, t); clockTick(t);
      cam.position.set(-0.1, 1.5, -0.8); cam.lookAt(-0.5, 1.7, -4.4); render(V3(-0.55, 1.8, -4.4), { aperture: 0.006 }); blit();
      film(540, 790, 620, 806, { acl: 'torn', tearP: 1, meniscus: lt > mn, collateral: lt > co }, eob(seg(lt, 0.1, 0.45)));
      if (lt > mn) tag(360, 1250, 'أذية هلالية', eob(seg(lt, mn, mn + 0.35)), '#E9C46A', -0.04);
      if (lt > co) tag(730, 1250, 'أربطة جانبية', eob(seg(lt, co, co + 0.35)), '#BFE3F2', 0.04);
    } }); cue(st, 'whoosh', { gain: 0.5 }); cue(st + mn, 'tock', { gain: 0.4 }); cue(st + co, 'tock', { gain: 0.4 }); }

  { const st = cut(10), tm = Wd('يتمزق', 10) - st;
    add({ id: 'S10', at: st, note: 'summary page, torn ACL', draw(lt, d, t, blit) {
      wide(lt, d, 0.4, t, 0.5); clockTick(t); blit();
      ctx.save(); ctx.fillStyle = 'rgba(4,6,10,0.45)'; ctx.fillRect(0, 0, W, H); ctx.restore();
      K.caseFileAr(540, lerp(1150, 700, eob(seg(lt, 0.1, 0.5))), 1.15, 'ملف رقم ٦٣٤', lt > tm ? seg(lt, tm, tm + 0.25) : 0, 'يتمزق أولًا', -0.03);
      film(540, 1180, 380, 494, { acl: 'torn', tearP: 1, effusion: 0.3 }, eob(seg(lt, 0.4, 0.75)));
    } }); cue(st, 'whoosh', { gain: 0.5 }); cue(st + tm, 'slam', { gain: 0.6 }); }

  { const st = cut(11), dm = Wd('دموي', 11) - st;
    add({ id: 'S11', at: st, note: 'four evidence tags', draw(lt, d, t, blit) {
      wide(lt, d, 0.35, t, 0.4); clockTick(t); blit();
      film(540, 720, 500, 650, { acl: 'torn', tearP: 1, effusion: 0.35 }, eob(seg(lt, 0.1, 0.45)));
      const tags = ['انصباب دموي', 'تمزق الرباط', 'جارور +', 'تقييم مبكر'];
      tags.forEach((tx, i) => tag(i % 2 ? 740 : 340, 1180 + Math.floor(i / 2) * 120, tx, eob(seg(lt, dm + i * 0.35, dm + i * 0.35 + 0.35)), i % 2 ? '#F5EFE0' : '#E9C46A', (i % 2 ? 1 : -1) * 0.03));
    } }); cue(st, 'whoosh', { gain: 0.5 }); for (let i = 0; i < 4; i++) cue(st + dm + i * 0.35, 'pop', { gain: 0.4 }); }

  { const st = cut(12), sb = Wd('اشتركوا', 12) - st;
    add({ id: 'S12', at: st, note: 'file closes, subscribe', draw(lt, d, t, blit) {
      wide(lt, d, 0, t, 0.3); clockTick(t); blit();
      K.caseFileAr(540, lerp(1400, 820, eob(seg(lt, 0, 0.45))), 1.3, 'ملف رقم ٦٣٤', lt > sb ? seg(lt, sb, sb + 0.25) : 0, 'اشتركوا بالقناة', -0.04);
      K.dateStampAr('تطبيق ميد برو', 'الرابط بالبايو', seg(lt, sb + 0.3, sb + 1.4), 1000, 1330, '#E9C46A');
    } }); cue(st, 'whoosh', { gain: 0.5 }); cue(st + 0.4, 'thud', { gain: 0.5 }); cue(st + sb, 'slam', { gain: 0.65 }); }

  return { shots: S, cues: CUES };
}
