// g589 pulmonary vessels — Deep Dive 3D. Real kitchen -> x-ray heart/lungs model -> inside vessel macro -> back out.
// Pulmonary artery (dark, O2-poor) RV->lungs; pulmonary veins (bright, O2-rich) lungs->LA; alveolar exchange in vessel macro.
import * as THREE from 'three';
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { camera } from './core/engine.js';
import { Human } from './core/human.js';
import * as SETS from './core/sets.js';
import { mesh, ellipsoid, capsule, smin, sphere } from './core/sdf.js';
import { label, pill, warning } from './core/look2d.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, k) => a.clone().lerp(b, k);
function screen(p, cam) { const v = p.clone().project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }
const wAt = (w, i) => { try { return Wd(w, i); } catch { return L(i) + 1; } };

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(32);
  const KLOOK = { aperture: 0.003, maxblur: 0.01, bloom: 0.2 };
  const XLOOK = { aperture: 0.0015, bloom: 0.28, bloomThreshold: 0.55, vignette: 0.45 };
  const ILOOK = { aperture: 0.004, maxblur: 0.011, bloom: 0.35, bloomThreshold: 0.55, vignette: 0.5, exposure: 0.9 };

  // ---------- heart + lungs + pulmonary vessels model ----------
  const heartGeo = mesh((p) => {
    let d = smin(sphere(p, [-0.09, 0.1, 0], 0.16), sphere(p, [0.09, 0.1, 0], 0.16), 0.08);
    d = smin(d, ellipsoid(p, [0, -0.12, 0], [0.19, 0.24, 0.16]), 0.08);
    return d;
  }, [[-0.35, -0.42, -0.25], [0.35, 0.32, 0.25]], 0.012);
  const lungGeo = mesh((p) => ellipsoid(p, [0, 0, 0], [0.21, 0.4, 0.24]), [[-0.26, -0.46, -0.3], [0.26, 0.46, 0.3]], 0.014);
  const tube = (pts, r, mat) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V3(...p))), 32, r, 12), mat);
  const paMat = new THREE.MeshStandardMaterial({ color: '#3A6BD8', emissive: '#1E4FB8', emissiveIntensity: 0.7, roughness: 0.35 });
  const pvMat = new THREE.MeshStandardMaterial({ color: '#E8324A', emissive: '#B81E34', emissiveIntensity: 0.7, roughness: 0.35 });
  const heartMat = new THREE.MeshPhysicalMaterial({ color: '#D62839', roughness: 0.35, clearcoat: 0.8, emissive: '#8A1220', emissiveIntensity: 0.35 });
  const lungMat = new THREE.MeshPhysicalMaterial({ color: '#F2A3AE', roughness: 0.55, transparent: true, opacity: 0.75, emissive: '#C9566E', emissiveIntensity: 0.25 });

  function buildModel() {
    const g = new THREE.Group();
    const heart = new THREE.Mesh(heartGeo, heartMat); heart.castShadow = true; heart.rotation.z = -0.25; g.add(heart);
    const lungs = [];
    for (const s of [-1, 1]) { const l = new THREE.Mesh(lungGeo, lungMat); l.position.set(s * 0.52, 0.12, -0.04); l.castShadow = true; g.add(l); lungs.push(l); }
    // pulmonary artery: RV (front-right of heart) up and branching to both lungs (dark blue = O2-poor)
    const paCurve = new THREE.CatmullRomCurve3([V3(0.08, 0.16, 0.1), V3(0.02, 0.34, 0.05), V3(-0.1, 0.44, 0.0)]);
    const pa = new THREE.Mesh(new THREE.TubeGeometry(paCurve, 24, 0.055, 12), paMat); g.add(pa);
    const paL = tube([[-0.1, 0.44, 0], [-0.3, 0.42, -0.02], [-0.48, 0.3, -0.03]], 0.04, paMat); g.add(paL);
    const paR = tube([[-0.1, 0.44, 0], [0.18, 0.46, -0.02], [0.48, 0.32, -0.03]], 0.04, paMat); g.add(paR);
    // pulmonary veins: lungs -> left atrium (bright red = O2-rich), two per side simplified to one main each
    const pvL = tube([[-0.48, 0.02, 0.02], [-0.28, -0.02, 0.06], [-0.12, 0.06, 0.08]], 0.038, pvMat); g.add(pvL);
    const pvR = tube([[0.48, 0.04, 0.02], [0.28, 0.0, 0.06], [0.1, 0.08, 0.08]], 0.038, pvMat); g.add(pvR);
    // flow dots
    const dotGeo = new THREE.SphereGeometry(0.028, 12, 10);
    const paDots = [], pvDots = [];
    const paDotMat = new THREE.MeshBasicMaterial({ color: '#9FD0FF' });
    const pvDotMat = new THREE.MeshBasicMaterial({ color: '#FFD43B' });
    for (let i = 0; i < 8; i++) { const d = new THREE.Mesh(dotGeo, paDotMat); g.add(d); paDots.push(d); }
    for (let i = 0; i < 8; i++) { const d = new THREE.Mesh(dotGeo, pvDotMat); g.add(d); pvDots.push(d); }
    const paPath = new THREE.CatmullRomCurve3([V3(0.08, 0.16, 0.1), V3(0.0, 0.36, 0.04), V3(-0.3, 0.42, -0.02), V3(-0.48, 0.28, -0.03)]);
    const pvPath = new THREE.CatmullRomCurve3([V3(-0.48, 0.02, 0.02), V3(-0.28, -0.02, 0.06), V3(-0.12, 0.06, 0.08)]);
    return { g, heart, lungs, paDots, pvDots, paPath, pvPath };
  }
  const flowDots = (m, t, paOn, pvOn) => {
    m.paDots.forEach((d, i) => { d.visible = paOn; if (paOn) d.position.copy(m.paPath.getPointAt((t * 0.22 + i / 8) % 1)); });
    m.pvDots.forEach((d, i) => { d.visible = pvOn; if (pvOn) d.position.copy(m.pvPath.getPointAt((t * 0.22 + i / 8) % 1)); });
  };

  // ---------- worlds ----------
  const K = SETS.kitchen(E);
  const woman = new Human({ skin: '#E8B89A', shirt: '#C9566E', pants: '#3A4A6B', hair: '#241610' });
  woman.group.position.set(-0.25, 0, -0.4); woman.group.rotation.y = 0.2; K.scene.add(woman.group);
  const doctor = new Human({ skin: '#D99E76', shirt: '#F2F2F2', pants: '#2B3550', hair: '#1E140C' });
  doctor.group.position.set(0.65, 0, -0.45); doctor.group.rotation.y = -0.3; K.scene.add(doctor.group);
  const breathe = (t, amt = 1) => { const b = 0.5 + 0.5 * Math.sin(t * 1.6); woman.parts[0].scale.set(1 + 0.05 * b * amt, 1 + 0.02 * b * amt, 1 + 0.06 * b * amt); return b; };

  const X = SETS.xrayStage(E);
  const xm = buildModel(); xm.g.position.set(0, 1.25, 0); X.scene.add(xm.g);
  const xh = new Human({ skin: '#E8B89A', shirt: '#C9566E', pants: '#3A4A6B', hair: '#241610' });
  xh.setBodyMaterial(SETS.xrayMaterial('#4FD1E8', 0.7)); xh.group.position.set(-1.25, 0, -0.6); xh.group.scale.setScalar(0.85); X.scene.add(xh.group);
  const xRender = (look) => E.render(X.scene, cam, { ...XLOOK, focus: cam.position.distanceTo(V3(0, 1.25, 0)), ...look });
  const xCam = (lt, d, a0, a1, dist = 3.1) => { const a = lerp(a0, a1, eio(lt / d)); cam.position.set(Math.sin(a) * dist, 1.45, Math.cos(a) * dist * 0.82); cam.lookAt(0, 1.25, 0); };
  const resetX = () => { paMat.emissiveIntensity = 0.7; pvMat.emissiveIntensity = 0.7; xm.g.rotation.set(0, 0.3, 0); xm.heart.scale.setScalar(1); };
  const heartPt = () => V3(0, 1.25, 0.1);
  const paPt = () => V3(-0.05, 1.25 + 0.4, 0.03);
  const pvPt = () => V3(-0.3, 1.25 + 0.0, 0.05);

  const V = SETS.vessel(E);

  // S0 real: woman breathes, "artery always oxygenated?" pill
  { const st = cut(0);
    add({ id: 'S00', at: st, note: 'real: woman breathes, artery-always-oxygenated pill', draw(lt, d, t, blit) {
      breathe(t, 1.2); woman.pose({ spine: [2, 0, 0], head: [2, 6, 0], shL: [14, 0, 8], shR: [14, 0, 8], elL: 24, elR: 24, lid: 0.05 });
      doctor.group.visible = false;
      cam.position.copy(lerpV(V3(-0.05, 1.45, 2.2), V3(-0.25, 1.3, 1.55), eio(lt / d))); cam.lookAt(-0.25, 1.05, -0.4);
      E.render(K.scene, cam, { ...KLOOK, focus: cam.position.distanceTo(V3(-0.25, 1.05, -0.4)) }); blit();
      pill('الشريان = دم مؤكسج دائمًا؟', 540, 300, eob(seg(lt, wAt('مؤكسجًا', 0) - st, wAt('مؤكسجًا', 0) - st + 0.3)), '#FFD43B');
    } });
    cue(st, 'whoosh'); cue(wAt('مؤكسجًا', 0), 'pop', { gain: 0.6 }); }

  // S1 xray: PA glows, exception label
  { const st = cut(1);
    add({ id: 'S01', at: st, note: 'x-ray model: pulmonary artery glows, exception label', draw(lt, d, t, blit) {
      resetX(); paMat.emissiveIntensity = 1.6 + 0.6 * Math.sin(lt * 4); pvMat.emissiveIntensity = 0.35;
      flowDots(xm, t, true, false); xh.pose({ spine: [2, 0, 0], head: [4, 6, 0] });
      xCam(lt, d, -0.45, -0.15); xRender(); blit();
      label('الشريان الرئوي · PULMONARY ARTERY', 640, 360, ...screen(paPt(), cam), eob(seg(lt, wAt('الرئوي', 1) - st, wAt('الرئوي', 1) - st + 0.3)));
      pill('الاستثناء · THE EXCEPTION', 540, 1180, eob(seg(lt, wAt('استثناء', 1) - st, wAt('استثناء', 1) - st + 0.3)), '#FFD43B');
    } });
    cue(st, 'whoosh'); cue(wAt('الرئوي', 1), 'sparkle', { gain: 0.55 }); }

  // S2 xray: PA dark blue = O2-poor
  { const st = cut(2);
    add({ id: 'S02', at: st, note: 'x-ray: PA dark blue, O2-poor pill', draw(lt, d, t, blit) {
      resetX(); paMat.emissiveIntensity = 1.8; pvMat.emissiveIntensity = 0.25; flowDots(xm, t, true, false);
      xCam(lt, d, 0.3, 0.05); xRender(); blit();
      pill('دم فقير بالأكسجين · O₂-POOR', 540, 360, eob(seg(lt, wAt('فقيرًا', 2) - st, wAt('فقيرًا', 2) - st + 0.3)), '#9FD0FF');
      label('أزرق = فقير بالأكسجين', 680, 1150, ...screen(paPt(), cam), eob(seg(lt, wAt('بالأكسجين', 2) - st, wAt('بالأكسجين', 2) - st + 0.3)));
    } });
    cue(st, 'whoosh'); cue(wAt('فقيرًا', 2), 'pop', { gain: 0.6 }); }

  // S3 xray: flow RV -> lungs
  { const st = cut(3);
    add({ id: 'S03', at: st, note: 'x-ray: flow dots RV to lungs', draw(lt, d, t, blit) {
      resetX(); paMat.emissiveIntensity = 1.4; flowDots(xm, t, true, false);
      xm.heart.scale.setScalar(1 + 0.05 * Math.sin(t * 5));
      xCam(lt, d, -0.2, -0.5, 2.8); xRender(); blit();
      label('البطين الأيمن · RIGHT VENTRICLE', 660, 1180, ...screen(heartPt(), cam), eob(seg(lt, wAt('البطين', 3) - st, wAt('البطين', 3) - st + 0.3)));
      pill('إلى الرئتين · TO LUNGS', 540, 340, eob(seg(lt, wAt('الرئتين', 3) - st, wAt('الرئتين', 3) - st + 0.3)), '#9FD0FF');
    } });
    cue(st, 'whoosh'); cue(wAt('الرئتين', 3), 'slide', { dur: 1.0, gain: 0.55 }); }

  // S4 xray: PVs glow bright red, reverse rule
  { const st = cut(4);
    add({ id: 'S04', at: st, note: 'x-ray: pulmonary veins glow red, reverse rule', draw(lt, d, t, blit) {
      resetX(); pvMat.emissiveIntensity = 1.9 + 0.5 * Math.sin(lt * 4); paMat.emissiveIntensity = 0.3; flowDots(xm, t, false, true);
      xCam(lt, d, 0.35, 0.1); xRender(); blit();
      label('الأوردة الرئوية · PULMONARY VEINS', 640, 360, ...screen(pvPt(), cam), eob(seg(lt, wAt('الرئوية', 4) - st, wAt('الرئوية', 4) - st + 0.3)));
      pill('عكس القاعدة · REVERSED', 540, 1180, eob(seg(lt, wAt('عكس', 4) - st, wAt('عكس', 4) - st + 0.3)), '#FF8A8A');
    } });
    cue(st, 'whoosh'); cue(wAt('الرئوية', 4), 'sparkle', { gain: 0.55 }); }

  // S5 xray: flow lungs -> LA
  { const st = cut(5);
    add({ id: 'S05', at: st, note: 'x-ray: flow lungs to left atrium, O2-rich', draw(lt, d, t, blit) {
      resetX(); pvMat.emissiveIntensity = 1.5; flowDots(xm, t, false, true);
      xm.heart.scale.setScalar(1 + 0.05 * Math.sin(t * 5));
      xCam(lt, d, -0.35, -0.1, 2.8); xRender(); blit();
      pill('دم غني بالأكسجين · O₂-RICH', 540, 340, eob(seg(lt, wAt('الغني', 5) - st, wAt('الغني', 5) - st + 0.3)), '#FF8A8A');
      label('الأذين الأيسر · LEFT ATRIUM', 660, 1180, ...screen(heartPt(), cam), eob(seg(lt, wAt('الأذين', 5) - st, wAt('الأذين', 5) - st + 0.3)));
    } });
    cue(st, 'whoosh'); cue(wAt('الأذين', 5), 'slide', { dur: 1.0, gain: 0.55 }); }

  // S6 vessel macro: dark cells, where is exchange?
  { const st = cut(6);
    add({ id: 'S06', at: st, note: 'inside vessel: dark cells, where is gas exchange?', draw(lt, d, t, blit) {
      const camZ = -t * 0.4; cam.position.set(0, 0, camZ + 1.2); cam.lookAt(0, 0, camZ - 6);
      V.update(t, camZ, 0.55, 0.85);
      E.render(V.scene, cam, { ...ILOOK, focus: 3 }); blit();
      pill('وين يتبادل الغازات؟ · WHERE?', 540, 340, eob(seg(lt, wAt('يتبادل', 6) - st, wAt('يتبادل', 6) - st + 0.3)), '#FFD43B');
      pill('دم فقير بالأكسجين', 540, 1180, eob(seg(lt, 0.4, 0.7)), '#9FD0FF');
    } });
    cue(st, 'whoosh'); cue(wAt('يتبادل', 6), 'boing', { gain: 0.5 }); }

  // S7 vessel macro: exchange in alveoli, cells brighten, CO2 out
  { const st = cut(7);
    add({ id: 'S07', at: st, note: 'inside vessel: alveoli exchange, cells brighten, CO2 leaves', draw(lt, d, t, blit) {
      const k = eio(seg(lt, wAt('يدخل', 7) - st, wAt('يدخل', 7) - st + 1.6));
      const camZ = -t * 0.4; cam.position.set(0, 0, camZ + 1.2); cam.lookAt(0, 0, camZ - 6);
      V.update(t, camZ, 0.7 * (1 - k), 0.85 * (1 - k));
      E.render(V.scene, cam, { ...ILOOK, focus: 3 }); blit();
      pill('الحويصلات الهوائية · ALVEOLI', 540, 340, eob(seg(lt, wAt('الحويصلات', 7) - st, wAt('الحويصلات', 7) - st + 0.3)), '#FFFFFF');
      pill('الأكسجين يدخل · O₂ IN', 300, 1180, eob(seg(lt, wAt('يدخل', 7) - st, wAt('يدخل', 7) - st + 0.3)), '#FF8A8A', 'rgba(12,14,20,0.8)', 52);
      pill('CO₂ يخرج · OUT', 780, 1180, eob(seg(lt, wAt('ويخرج', 7) - st, wAt('ويخرج', 7) - st + 0.3)), '#9FD0FF', 'rgba(12,14,20,0.8)', 52);
    } });
    cue(st, 'whoosh'); cue(wAt('يدخل', 7), 'inhale', { dur: 1.2, gain: 0.6 }); cue(wAt('ويخرج', 7), 'slide', { dur: 0.9, gain: 0.5 }); }

  // S8 xray: full small loop both flows
  { const st = cut(8);
    add({ id: 'S08', at: st, note: 'x-ray: full pulmonary loop, both flows', draw(lt, d, t, blit) {
      resetX(); paMat.emissiveIntensity = 1.4; pvMat.emissiveIntensity = 1.4; flowDots(xm, t, true, true);
      xm.g.rotation.y = lerp(-0.2, 0.5, eio(lt / d));
      xCam(lt, d, -0.1, -0.35, 3.3); xRender(); blit();
      pill('الدورة الدموية الصغيرة · PULMONARY LOOP', 540, 330, eob(seg(lt, wAt('الصغيرة', 8) - st, wAt('الصغيرة', 8) - st + 0.3)), '#FFD43B');
    } });
    cue(st, 'whoosh'); cue(wAt('الصغيرة', 8), 'sparkle', { dur: 1.0, gain: 0.5 }); }

  // S9 xray: heart+lungs only
  { const st = cut(9);
    add({ id: 'S09', at: st, note: 'x-ray: heart and lungs only, exchange then return', draw(lt, d, t, blit) {
      resetX(); flowDots(xm, t, true, true);
      xm.heart.scale.setScalar(1 + 0.06 * Math.sin(t * 5));
      xm.lungs.forEach((l) => l.scale.setScalar(1 + 0.05 * Math.sin(t * 1.6)));
      xCam(lt, d, 0.25, -0.15, 3.0); xRender(); blit();
      pill('قلب ورئة فقط · HEART + LUNGS', 540, 340, eob(seg(lt, wAt('فقط', 9) - st, wAt('فقط', 9) - st + 0.3)), '#FFFFFF');
      pill('تبادل غازات ثم عودة للقلب', 540, 1180, eob(seg(lt, wAt('عودة', 9) - st, wAt('عودة', 9) - st + 0.3)), '#FFD43B');
    } });
    cue(st, 'whoosh'); cue(wAt('فقط', 9), 'pop', { gain: 0.6 }); }

  // S10 real: deep breath, fresh oxygen
  { const st = cut(10);
    add({ id: 'S10', at: st, note: 'real: deep breath, fresh oxygen pill', draw(lt, d, t, blit) {
      const b = breathe(t, 1.6);
      woman.pose({ spine: [-2, 0, 0], head: [-4, 4, 0], shL: [20, 0, 12], shR: [20, 0, 12], elL: 30, elR: 30, lid: 0.15 });
      doctor.group.visible = true;
      doctor.pose({ spine: [2, -5, 0], head: [2, -8, 0], shR: [34 + Math.sin(lt * 2.2) * 7, 0, 13], elR: 34, shL: [12, 0, 8], elL: 20 });
      cam.position.copy(lerpV(V3(0.25, 1.5, 3.0), V3(0.15, 1.4, 2.6), eio(lt / d))); cam.lookAt(0.15, 1.05, -0.4);
      E.render(K.scene, cam, { ...KLOOK, focus: cam.position.distanceTo(V3(0.05, 1.05, -0.4)) }); blit();
      pill('كل نفس: أكسجين جديد · FRESH O₂', 540, 340, eob(seg(lt, wAt('أكسجين', 10) - st, wAt('أكسجين', 10) - st + 0.3)), '#FFD43B');
    } });
    cue(st, 'whoosh'); cue(wAt('نفس', 10), 'inhale', { dur: 1.2, gain: 0.6 }); }

  // S11 xray summary: poor artery / rich veins
  { const st = cut(11);
    add({ id: 'S11', at: st, note: 'x-ray summary: poor artery, rich veins pills', draw(lt, d, t, blit) {
      resetX(); paMat.emissiveIntensity = 1.5; pvMat.emissiveIntensity = 1.5; flowDots(xm, t, true, true);
      xCam(lt, d, -0.3, 0.05, 3.1); xRender(); blit();
      pill('شريان رئوي فقير · POOR ARTERY', 540, 360, eob(seg(lt, wAt('فقير', 11) - st, wAt('فقير', 11) - st + 0.3)), '#9FD0FF');
      pill('أوردة رئوية غنية · RICH VEINS', 540, 1180, eob(seg(lt, wAt('غنية', 11) - st, wAt('غنية', 11) - st + 0.3)), '#FF8A8A');
    } });
    cue(st, 'whoosh'); cue(wAt('فقير', 11), 'pop'); cue(wAt('غنية', 11), 'pop'); }

  // S12 brand end over xray model
  { const st = cut(12);
    add({ id: 'S12', at: st, note: 'brand end over x-ray heart-lungs model', draw(lt, d, t, blit) {
      resetX(); flowDots(xm, t, true, true);
      xm.g.rotation.y = lerp(0.3, -0.1, eio(lt / d));
      xCam(lt, d, -0.15, 0.1, 3.5); xRender({ bloom: 0.35 }); blit();
      pill('اشتركوا بالقناة', 540, 420, eob(seg(lt, 0.15, 0.4)), '#FFD43B', 'rgba(12,14,20,0.85)', 72);
      pill('تطبيق ميد برو', 540, 580, eob(seg(lt, 0.6, 0.85)), '#FFFFFF', 'rgba(12,14,20,0.85)', 72);
      pill('الرابط بالبايو', 540, 730, eob(seg(lt, 1.05, 1.3)), '#8FE8F5', 'rgba(12,14,20,0.85)', 60);
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'sparkle', { gain: 0.6 }); }

  return { shots: S, cues: CUES };
}
