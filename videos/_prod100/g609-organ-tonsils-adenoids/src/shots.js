// g609 tonsils & adenoids — Deep Dive 3D. Three worlds: real clinic -> x-ray throat gate -> inside macro.
// Throat gate model: two SDF tonsils flanking the pharynx + adenoid behind the nasal passage + tongue + germs + airflow.
import * as THREE from 'three';
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import { Human } from './core/human.js';
import * as SETS from './core/sets.js';
import { mesh, ellipsoid, capsule, smin, noise3 } from './core/sdf.js';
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

  // ---------- throat gate model ----------
  const tonsilMat = () => new THREE.MeshPhysicalMaterial({ color: '#E57A8A', roughness: 0.4, clearcoat: 0.7, emissive: '#C9566E', emissiveIntensity: 0.35 });
  const adenoidMat = () => new THREE.MeshPhysicalMaterial({ color: '#B388EB', roughness: 0.4, clearcoat: 0.7, emissive: '#7E57C2', emissiveIntensity: 0.35 });
  const tonsilGeo = mesh((p) => ellipsoid(p, [0, 0, 0], [0.085, 0.125, 0.085]) + noise3(p[0] * 60, p[1] * 60, p[2] * 60) * 0.012,
    [[-0.14, -0.18, -0.14], [0.14, 0.18, 0.14]], 0.008);
  const adenoidGeo = mesh((p) => {
    let d = ellipsoid(p, [0, 0, 0], [0.13, 0.085, 0.07]);
    d = smin(d, ellipsoid(p, [-0.07, -0.03, 0.01], [0.07, 0.06, 0.06]), 0.03);
    d = smin(d, ellipsoid(p, [0.07, -0.03, 0.01], [0.07, 0.06, 0.06]), 0.03);
    return d + noise3(p[0] * 55, p[1] * 55, p[2] * 55) * 0.008;
  }, [[-0.2, -0.14, -0.13], [0.2, 0.14, 0.13]], 0.008);

  function buildThroat() {
    const g = new THREE.Group();
    // pharynx airway (open tube, seen from inside-front)
    const airMat = new THREE.MeshPhysicalMaterial({ color: '#8E2F44', roughness: 0.5, side: THREE.BackSide, emissive: '#5A1220', emissiveIntensity: 0.4 });
    const pharynx = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.15, 1.05, 28, 1, true), airMat);
    pharynx.position.y = 0.02; g.add(pharynx);
    // nasal passage (horizontal, front +z at top)
    const nose = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.55, 24, 1, true), airMat);
    nose.rotation.x = Math.PI / 2; nose.position.set(0, 0.44, 0.12); g.add(nose);
    // soft palate arc
    const palate = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.035, 10, 24, Math.PI), new THREE.MeshPhysicalMaterial({ color: '#D4637C', roughness: 0.45 }));
    palate.position.set(0, 0.3, 0.03); palate.rotation.z = 0; g.add(palate);
    // tonsils
    const tMatL = tonsilMat(), tMatR = tonsilMat();
    const tL = new THREE.Mesh(tonsilGeo, tMatL); tL.position.set(-0.165, -0.02, 0.03); tL.castShadow = true; g.add(tL);
    const tR = new THREE.Mesh(tonsilGeo, tMatR); tR.position.set(0.165, -0.02, 0.03); tR.castShadow = true; g.add(tR);
    // white spots (inflammation) on tonsils
    const spots = [];
    const spotMat = new THREE.MeshBasicMaterial({ color: '#FFF6E8', transparent: true, opacity: 0 });
    for (const sx of [-1, 1]) for (let i = 0; i < 5; i++) {
      const sp = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 8), spotMat);
      sp.position.set(sx * 0.165 + Math.sin(i * 2.4) * 0.05, -0.02 + Math.cos(i * 1.9) * 0.08, 0.1);
      g.add(sp); spots.push(sp);
    }
    // adenoid behind nasal passage
    const aMat = adenoidMat();
    const adenoid = new THREE.Mesh(adenoidGeo, aMat); adenoid.position.set(0, 0.46, -0.13); adenoid.castShadow = true; g.add(adenoid);
    // tongue
    const tongue = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 18), new THREE.MeshPhysicalMaterial({ color: '#C9566E', roughness: 0.4, clearcoat: 0.6 }));
    tongue.scale.set(0.14, 0.055, 0.17); tongue.position.set(0, -0.36, 0.08); g.add(tongue);
    // germs
    const germs = [];
    const germGeo = new THREE.SphereGeometry(0.021, 12, 10);
    for (let i = 0; i < 14; i++) {
      const m = new THREE.MeshStandardMaterial({ color: i % 3 ? '#9BC53D' : '#FFD43B', emissive: '#5A7A1E', emissiveIntensity: 0.5, roughness: 0.4 });
      const gm = new THREE.Mesh(germGeo, m); g.add(gm);
      germs.push({ m: gm, mat: m, seed: i * 0.37, side: i % 2 ? 1 : -1, cap: i % 3 !== 2 });
    }
    // airflow particles (cyan)
    const airs = [];
    const airGeo = new THREE.SphereGeometry(0.013, 8, 8);
    const airMatP = new THREE.MeshBasicMaterial({ color: '#7FDDF2', transparent: true, opacity: 0.85 });
    for (let i = 0; i < 10; i++) { const am = new THREE.Mesh(airGeo, airMatP); g.add(am); airs.push({ m: am, seed: i / 10 }); }
    // shield shell
    const shield = new THREE.Mesh(new THREE.SphereGeometry(0.34, 28, 20),
      new THREE.MeshBasicMaterial({ color: '#FFD43B', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    shield.scale.set(1, 1.25, 1); shield.position.y = 0.08; g.add(shield);
    // xray head shell
    const shellMat = SETS.xrayMaterial('#4FD1E8', 0.35);
    const headShell = new THREE.Mesh(new THREE.SphereGeometry(0.42, 28, 20), shellMat);
    headShell.scale.set(0.85, 1.05, 0.95); headShell.position.set(0, 0.32, -0.02); g.add(headShell);
    return { g, tL, tR, tMatL, tMatR, adenoid, aMat, spots, spotMat, germs, airs, shield, headShell, pharynx, nose };
  }

  // germ/airflow animation, pure function of lt. capK: capture strength, tagK: gold-tag strength, flowK: airflow 0..1
  function animateThroat(T, lt, { capK = 1, tagK = 0, flowK = 1, germOn = 1 } = {}) {
    for (const gm of T.germs) {
      const ph = (lt * 0.22 + gm.seed) % 1;
      let x = Math.sin(gm.seed * 20) * 0.07, y = lerp(0.52, -0.48, ph), z = 0.05 + Math.cos(gm.seed * 14) * 0.04;
      if (gm.cap && ph > 0.42) {
        const k = clamp((ph - 0.42) / 0.12) * capK;
        const tx = gm.side * 0.14, ty = -0.02 + Math.sin(gm.seed * 30) * 0.07, tz = 0.09;
        x = lerp(x, tx, k); y = lerp(y, ty, k); z = lerp(z, tz, k);
        if (tagK > 0) gm.mat.emissive.set('#FFAA00'), gm.mat.emissiveIntensity = 0.5 + tagK * 1.6 * k;
      }
      gm.m.position.set(x, y, z);
      gm.m.visible = germOn > 0 && ph < 0.98;
      gm.m.scale.setScalar(0.8 + 0.3 * Math.sin(lt * 3 + gm.seed * 9));
    }
    for (const a of T.airs) {
      const ph = (lt * 0.3 + a.seed) % 1;
      let x = Math.sin(a.seed * 40) * 0.04, y, z;
      if (ph < 0.45) { const u = ph / 0.45; y = 0.44; z = lerp(0.36, -0.05, u); }
      else { const u = (ph - 0.45) / 0.55; y = lerp(0.44, -0.42, u); z = lerp(-0.05, 0.03, u); }
      a.m.position.set(x, y, z);
      a.m.visible = flowK > 0.05 && ph < flowK;
      a.m.scale.setScalar(0.7 + flowK * 0.5);
    }
  }
  function resetThroat(T) {
    T.tL.scale.setScalar(1); T.tR.scale.setScalar(1);
    T.tMatL.emissive.set('#C9566E'); T.tMatR.emissive.set('#C9566E');
    T.tMatL.emissiveIntensity = 0.35; T.tMatR.emissiveIntensity = 0.35;
    T.adenoid.scale.setScalar(1); T.aMat.emissiveIntensity = 0.35;
    T.spotMat.opacity = 0; T.shield.material.opacity = 0;
    T.g.scale.setScalar(1); T.g.rotation.set(0, 0, 0);
    for (const gm of T.germs) { gm.mat.emissive.set('#5A7A1E'); gm.mat.emissiveIntensity = 0.5; }
  }

  // ---------- worlds ----------
  const K = SETS.kitchen(E);
  const woman = new Human({ skin: '#E8B89A', shirt: '#C9566E', pants: '#3A4A6B', hair: '#241610' });
  woman.group.position.set(-0.12, 0, -0.55); woman.group.rotation.y = 0.25; K.scene.add(woman.group);
  const chair = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.08, 0.5), new THREE.MeshStandardMaterial({ color: '#7A5A3E', roughness: 0.7 }));
  chair.position.set(-0.12, 0.62, -0.62); chair.castShadow = true; chair.receiveShadow = true; K.scene.add(chair);
  const chairLeg = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.62, 0.45), new THREE.MeshStandardMaterial({ color: '#6B4E34', roughness: 0.8 }));
  chairLeg.position.set(-0.12, 0.31, -0.62); K.scene.add(chairLeg);
  const throatGlow = new THREE.Mesh(new THREE.SphereGeometry(0.07, 20, 14),
    new THREE.MeshBasicMaterial({ color: '#E57A8A', transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }));
  K.scene.add(throatGlow);
  const scarf = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.58), new THREE.MeshStandardMaterial({ color: '#2E7D74', roughness: 0.65, side: THREE.DoubleSide }));
  scarf.scale.set(0.14, 0.145, 0.145); scarf.position.set(0, 0.175, -0.018); scarf.rotation.x = -0.3; scarf.castShadow = true; woman.head.add(scarf);
  const drape = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), scarf.material);
  drape.scale.set(0.125, 0.16, 0.05); drape.position.set(0, 0.02, -0.115); woman.head.add(drape);
  const doctor = new Human({ skin: '#D99E76', shirt: '#F2F2F2', pants: '#2B3550', hair: '#1E140C' });
  doctor.group.position.set(0.72, 0, -0.55); doctor.group.rotation.y = -0.35; K.scene.add(doctor.group);

  const X = SETS.xrayStage(E);
  const xt = buildThroat(); xt.g.position.set(0, 1.15, 0); X.scene.add(xt.g);
  const xh = new Human({ skin: '#E8B89A', shirt: '#C9566E', pants: '#3A4A6B', hair: '#241610' });
  xh.setBodyMaterial(SETS.xrayMaterial('#4FD1E8', 0.9)); xh.group.position.set(-1.15, 0, -0.7); xh.group.scale.setScalar(0.85); X.scene.add(xh.group);

  const IS = new THREE.Scene(); IS.background = new THREE.Color('#2A0508'); IS.fog = new THREE.FogExp2('#3A070C', 0.1);
  IS.add(new THREE.HemisphereLight('#FF8A7A', '#300308', 1.0));
  const il = new THREE.PointLight('#FFB0A0', 10, 8, 1.5); il.position.set(0.4, 0.5, 1.2); IS.add(il);
  const it = buildThroat(); it.headShell.visible = false; it.g.rotation.y = 0.35; IS.add(it.g);
  // lymphocytes patrolling inside
  const lymphs = [];
  for (let i = 0; i < 8; i++) {
    const lm = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 10),
      new THREE.MeshStandardMaterial({ color: '#FFF6E8', emissive: '#FFD43B', emissiveIntensity: 0.9, roughness: 0.35 }));
    IS.add(lm); lymphs.push({ m: lm, seed: i * 0.8 });
  }

  const sitWoman = (extra = {}) => {
    woman.hips.position.y = 0.66;
    woman.pose({ hipL: [88, 0, 4], hipR: [88, 0, 4], knL: 88, knR: 88, spine: [6, 0, 0], head: [8, 0, 0], shL: [38, 0, 10], shR: [46, 0, 8], elL: 55, elR: 128, lid: 0.1, ...extra });
    woman.group.updateMatrixWorld(true);
    const hp = new THREE.Vector3(); woman.head.getWorldPosition(hp);
    throatGlow.position.set(hp.x, hp.y - 0.1, hp.z + 0.09);
  };
  const xRender = (look) => E.render(X.scene, cam, { ...XLOOK, focus: cam.position.distanceTo(V3(0, 1.15, 0)), ...look });
  const tonsilPt = (side = 1) => V3(side * 0.165, 1.13, 0.05);
  const adenoidPt = () => V3(0, 1.61, -0.1);
  const orbitCam = (lt, d, a0, a1, r = 3.1, y = 1.3) => {
    const a = lerp(a0, a1, eio(lt / d));
    cam.position.set(Math.sin(a) * r, y, Math.cos(a) * r * 0.78); cam.lookAt(0, 1.18, 0);
  };

  // S0 real: patient holds her throat, two pink glows debate
  { const st = cut(0);
    add({ id: 'S00', at: st, note: 'real: seated patient holds throat, guard pill', draw(lt, d, t, blit) {
      sitWoman({ lid: lerp(0.05, 0.3, seg(lt, 0.4, 1.2)), head: [10, -4, 0] });
      doctor.pose({}); doctor.group.visible = false;
      throatGlow.material.opacity = 0.35 + 0.3 * Math.sin(lt * 5);
      throatGlow.scale.setScalar(1 + 0.18 * Math.sin(lt * 5));
      cam.position.copy(lerpV(V3(-0.05, 1.3, 2.0), V3(-0.2, 1.12, 1.35), eio(lt / d))); cam.lookAt(-0.12, 0.85, -0.55);
      E.render(K.scene, cam, { ...KLOOK, focus: cam.position.distanceTo(V3(-0.12, 0.85, -0.55)) }); blit();
      pill('لوزتان ورديتان', 540, 1160, eob(seg(lt, wAt('ورديتان', 0) - st, wAt('ورديتان', 0) - st + 0.3)), '#F29AA7');
      pill('حراسة الحلق', 540, 1290, eob(seg(lt, wAt('حراسة', 0) - st, wAt('حراسة', 0) - st + 0.3)), '#FFD43B', 'rgba(12,14,20,0.8)', 52);
    } });
    cue(st, 'whoosh'); cue(wAt('ورديتان', 0), 'pop', { gain: 0.7 }); cue(wAt('حراسة', 0), 'pop', { gain: 0.6 }); }

  // S1 x-ray: tonsils glow, germs captured at the gate
  { const st = cut(1);
    add({ id: 'S01', at: st, note: 'x-ray throat: tonsils glow gold, germs captured', draw(lt, d, t, blit) {
      resetThroat(xt);
      const gk = eio(seg(lt, wAt('واللوزتان', 1) - st, wAt('واللوزتان', 1) - st + 0.6));
      xt.tMatL.emissive.set('#FFAA00'); xt.tMatR.emissive.set('#FFAA00');
      xt.tMatL.emissiveIntensity = 0.4 + gk * (1.6 + 0.4 * Math.sin(lt * 4));
      xt.tMatR.emissiveIntensity = xt.tMatL.emissiveIntensity;
      animateThroat(xt, lt, { capK: eio(seg(lt, wAt('الجراثيم', 1) - st, wAt('الجراثيم', 1) - st + 0.8)), flowK: 1 });
      xh.pose({ spine: [2, 0, 0], head: [4, 6, 0] });
      orbitCam(lt, d, -0.45, -0.15); xRender(); blit();
      label('اللوزتان · Tonsils', 700, 380, ...screen(tonsilPt(1), cam), eob(seg(lt, wAt('واللوزتان', 1) - st, wAt('واللوزتان', 1) - st + 0.3)));
      pill('تصيدان الجراثيم', 540, 1240, eob(seg(lt, wAt('الجراثيم', 1) - st, wAt('الجراثيم', 1) - st + 0.3)), '#FFD43B');
    } });
    cue(st, 'whoosh'); cue(wAt('واللوزتان', 1), 'sparkle', { gain: 0.6 }); cue(wAt('الجراثيم', 1), 'pop', { gain: 0.6 }); }

  // S2 x-ray: adenoid guards the nose, airflow streams
  { const st = cut(2);
    add({ id: 'S02', at: st, note: 'x-ray: adenoid glows, airflow through nose', draw(lt, d, t, blit) {
      resetThroat(xt);
      const gk = eio(seg(lt, wAt('اللحمية', 2) - st, wAt('اللحمية', 2) - st + 0.6));
      xt.aMat.emissiveIntensity = 0.35 + gk * (1.7 + 0.4 * Math.sin(lt * 4));
      animateThroat(xt, lt, { capK: 0.6, flowK: eio(seg(lt, wAt('التنفس', 2) - st, wAt('التنفس', 2) - st + 0.7)) });
      xh.pose({ spine: [2, 0, 0], head: [4, 6, 0] });
      orbitCam(lt, d, 0.5, 0.2); xRender(); blit();
      label('اللحمية · Adenoids', 660, 340, ...screen(adenoidPt(), cam), eob(seg(lt, wAt('اللحمية', 2) - st, wAt('اللحمية', 2) - st + 0.3)));
      pill('هواء التنفس', 540, 1240, eob(seg(lt, wAt('التنفس', 2) - st, wAt('التنفس', 2) - st + 0.3)), '#8FE8F5');
    } });
    cue(st, 'whoosh'); cue(wAt('اللحمية', 2), 'sparkle', { gain: 0.6 }); cue(wAt('التنفس', 2), 'slide', { dur: 0.9, gain: 0.5 }); }

  // S3 inside macro: lymphoid tissue learns microbes
  { const st = cut(3);
    add({ id: 'S03', at: st, note: 'inside macro: germs tagged gold on الميكروبات', draw(lt, d, t, blit) {
      resetThroat(it);
      it.g.rotation.y = 0.35;
      const tk = eio(seg(lt, wAt('الميكروبات', 3) - st, wAt('الميكروبات', 3) - st + 0.9));
      animateThroat(it, lt, { capK: 1, tagK: tk, flowK: 0.7 });
      it.tMatL.emissiveIntensity = 0.5 + tk * 0.8; it.tMatR.emissiveIntensity = 0.5 + tk * 0.8;
      cam.position.copy(lerpV(V3(0.75, 0.35, 1.45), V3(0.5, 0.18, 1.05), eio(lt / d))); cam.lookAt(0.05, 0.05, 0.02);
      E.render(IS, cam, { ...ILOOK, focus: cam.position.distanceTo(V3(0.05, 0.05, 0)) }); blit();
      label('نسيج لمفاوي · Lymphoid Tissue', 640, 360, ...screen(V3(0.16, -0.02, 0.08), cam), eob(seg(lt, wAt('لمفاوي', 3) - st, wAt('لمفاوي', 3) - st + 0.3)));
      pill('يتعرف على الميكروبات', 540, 1240, eob(seg(lt, wAt('الميكروبات', 3) - st, wAt('الميكروبات', 3) - st + 0.3)), '#FFD43B');
    } });
    cue(st, 'whoosh'); cue(wAt('لمفاوي', 3), 'pop'); cue(wAt('الميكروبات', 3), 'sparkle', { dur: 0.9, gain: 0.6 }); }

  // S4 x-ray child scale: guards relatively bigger, more active
  { const st = cut(4);
    add({ id: 'S04', at: st, note: 'x-ray child scale: tonsils+adenoid relatively larger', draw(lt, d, t, blit) {
      resetThroat(xt);
      xt.g.scale.setScalar(0.8);
      const ak = eio(seg(lt, wAt('الأطفال', 4) - st, wAt('الأطفال', 4) - st + 0.7));
      const gs = 1 + ak * 0.32;
      xt.tL.scale.setScalar(gs); xt.tR.scale.setScalar(gs); xt.adenoid.scale.setScalar(gs);
      const pulse = 0.6 + 0.4 * Math.sin(lt * 5);
      xt.tMatL.emissiveIntensity = 0.4 + ak * pulse; xt.tMatR.emissiveIntensity = 0.4 + ak * pulse;
      xt.aMat.emissiveIntensity = 0.4 + ak * pulse;
      animateThroat(xt, lt, { capK: 1, flowK: 1 });
      xh.pose({ spine: [2, 0, 0], head: [4, 6, 0] }); xh.group.scale.setScalar(0.62);
      orbitCam(lt, d, -0.3, 0.05, 2.7, 1.25); xRender(); blit();
      pill('عند الأطفال أكبر وأنشط', 540, 1240, eob(seg(lt, wAt('وننشط', 4) - st, wAt('وننشط', 4) - st + 0.3)), '#FFD43B');
      label('اللوزتان · Tonsils', 700, 380, ...screen(V3(0.13, 1.13, 0.04), cam), eob(seg(lt, wAt('الأطفال', 4) - st, wAt('الأطفال', 4) - st + 0.3)));
    } });
    cue(st, 'whoosh'); cue(wAt('الأطفال', 4), 'pop'); cue(wAt('وننشط', 4), 'sparkle', { dur: 0.8, gain: 0.5 }); }

  // S5 x-ray: tonsils inflame repeatedly, painful burden
  { const st = cut(5);
    add({ id: 'S05', at: st, note: 'x-ray: tonsils swell red with white spots', draw(lt, d, t, blit) {
      resetThroat(xt); xh.group.scale.setScalar(0.85);
      const ik = eio(seg(lt, wAt('التهبت', 5) - st, wAt('التهبت', 5) - st + 0.9));
      const gs = 1 + ik * 0.45;
      xt.tL.scale.setScalar(gs); xt.tR.scale.setScalar(gs);
      xt.tMatL.emissive.set('#D62839'); xt.tMatR.emissive.set('#D62839');
      xt.tMatL.emissiveIntensity = 0.4 + ik * (1.5 + 0.4 * Math.sin(lt * 6));
      xt.tMatR.emissiveIntensity = xt.tMatL.emissiveIntensity;
      xt.spotMat.opacity = ik * 0.95;
      animateThroat(xt, lt, { capK: 0.4, flowK: 0.85 });
      xh.pose({ spine: [3, 0, 0], head: [8, 4, 0] });
      orbitCam(lt, d, 0.25, -0.05); xRender(); blit();
      warning(300, 360, eob(seg(lt, wAt('التهبت', 5) - st, wAt('التهبت', 5) - st + 0.3)) * 0.9);
      label('التهاب اللوزتين · Tonsillitis', 680, 380, ...screen(tonsilPt(1), cam), eob(seg(lt, wAt('التهبت', 5) - st, wAt('التهبت', 5) - st + 0.3)));
      pill('عبء مؤلم', 540, 1240, eob(seg(lt, wAt('مؤلما', 5) - st, wAt('مؤلما', 5) - st + 0.3)), '#FF8A8A');
    } });
    cue(st, 'whoosh'); cue(wAt('التهبت', 5), 'thud', { gain: 0.6 }); cue(wAt('مؤلما', 5), 'pop', { gain: 0.6 }); }

  // S6 x-ray: adenoid enlarges, blocks nose, snoring
  { const st = cut(6);
    add({ id: 'S06', at: st, note: 'x-ray: adenoid blocks nasal passage, snore pill', draw(lt, d, t, blit) {
      resetThroat(xt);
      const bk = eio(seg(lt, wAt('ضخمت', 6) - st, wAt('ضخمت', 6) - st + 1.0));
      xt.adenoid.scale.setScalar(1 + bk * 0.85);
      xt.adenoid.position.z = -0.13 + bk * 0.07;
      xt.aMat.emissive.set('#D62839'); xt.aMat.emissiveIntensity = 0.4 + bk * 1.3;
      animateThroat(xt, lt, { capK: 0.7, flowK: 1 - bk * 0.92 });
      xh.pose({ spine: [3, 0, 0], head: [10, 4, 0] });
      orbitCam(lt, d, 0.55, 0.3); xRender(); blit();
      label('انسداد الأنف · Blocked Nose', 660, 340, ...screen(adenoidPt(), cam), eob(seg(lt, wAt('ضخمت', 6) - st, wAt('ضخمت', 6) - st + 0.3)));
      pill('شخر ليلاً', 540, 1240, eob(seg(lt, wAt('وشخر', 6) - st, wAt('وشخر', 6) - st + 0.3)), '#8FE8F5');
      pill('Z z z', 820, 560, eob(seg(lt, wAt('وشخر', 6) - st + 0.3, wAt('وشخر', 6) - st + 0.6)), '#FFFFFF', 'rgba(12,14,20,0.8)', 54);
    } });
    cue(st, 'whoosh'); cue(wAt('ضخمت', 6), 'slide', { dur: 0.9, gain: 0.5 }); cue(wAt('وشخر', 6), 'pop', { gain: 0.6 }); }

  // S7 clinic: doctor decides after careful evaluation (+ xray inset)
  { const st = cut(7);
    add({ id: 'S07', at: st, note: 'clinic: doctor gestures, x-ray inset outlined guards', draw(lt, d, t, blit) {
      sitWoman({ head: [4, 14, 0], lid: 0.05 });
      doctor.group.visible = true;
      const gest = Math.sin(lt * 2.2) * 8;
      doctor.pose({ spine: [2, -6, 0], head: [3, -10, 0], shR: [42 + gest, 0, 14], elR: 38, shL: [10, 0, 8], elL: 20, lid: 0 });
      throatGlow.material.opacity = 0.4;
      cam.position.copy(lerpV(V3(0.35, 1.5, 3.6), V3(0.3, 1.42, 3.2), eio(lt / d))); cam.lookAt(0.35, 1.02, -0.55);
      E.render(K.scene, cam, { ...KLOOK, focus: cam.position.distanceTo(V3(0.3, 1.0, -0.55)) }); blit();
      resetThroat(xt);
      const ok = eio(seg(lt, wAt('استئصالهما', 7) - st, wAt('استئصالهما', 7) - st + 0.8));
      xt.shield.material.opacity = ok * (0.22 + 0.08 * Math.sin(lt * 4));
      xt.tMatL.emissiveIntensity = 0.4 + ok * 0.8; xt.tMatR.emissiveIntensity = 0.4 + ok * 0.8;
      animateThroat(xt, lt, { capK: 0.8, flowK: 1 });
      orbitCam(lt, d, -0.3, -0.1);
      E.render(X.scene, cam, { ...XLOOK, focus: 2.5 });
      ctx.save(); ctx.beginPath(); ctx.roundRect(600, 700, 430, 340, 28); ctx.clip();
      ctx.drawImage(document.getElementById('gl'), 600, 700, 430, 340); ctx.restore();
      ctx.save(); ctx.strokeStyle = '#4FD1E8'; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(600, 700, 430, 340, 28); ctx.stroke(); ctx.restore();
      pill('قرار طبيب · Doctor’s Decision', 330, 1180, eob(seg(lt, wAt('استئصالهما', 7) - st, wAt('استئصالهما', 7) - st + 0.3)), '#FFD43B', 'rgba(12,14,20,0.85)', 50);
      pill('تقييم دقيق', 330, 1290, eob(seg(lt, wAt('دقيق', 7) - st, wAt('دقيق', 7) - st + 0.3)), '#FFFFFF', 'rgba(12,14,20,0.85)', 50);
    } });
    cue(st, 'whoosh'); cue(wAt('استئصالهما', 7), 'pop'); cue(wAt('دقيق', 7), 'pop', { gain: 0.6 }); }

  // S8 x-ray: guards are useful — not removed without reason
  { const st = cut(8);
    add({ id: 'S08', at: st, note: 'x-ray: healthy gold guards + shield, germs captured', draw(lt, d, t, blit) {
      resetThroat(xt);
      const gk = eio(seg(lt, wAt('مفيدة', 8) - st, wAt('مفيدة', 8) - st + 0.8));
      xt.tMatL.emissive.set('#FFAA00'); xt.tMatR.emissive.set('#FFAA00');
      xt.tMatL.emissiveIntensity = 0.4 + gk * (1.4 + 0.3 * Math.sin(lt * 4));
      xt.tMatR.emissiveIntensity = xt.tMatL.emissiveIntensity;
      xt.aMat.emissiveIntensity = 0.4 + gk * 1.2;
      xt.shield.material.opacity = gk * (0.2 + 0.07 * Math.sin(lt * 3.4));
      animateThroat(xt, lt, { capK: 1, tagK: gk * 0.6, flowK: 1 });
      xh.pose({ spine: [2, 0, 0], head: [4, 6, 0] });
      orbitCam(lt, d, -0.2, 0.2); xRender(); blit();
      pill('لا نزال بلا سبب', 540, 350, eob(seg(lt, wAt('سبب', 8) - st, wAt('سبب', 8) - st + 0.3)), '#FF8A8A');
      pill('حراستنا مفيدة غالباً', 540, 1240, eob(seg(lt, wAt('مفيدة', 8) - st, wAt('مفيدة', 8) - st + 0.3)), '#FFD43B');
    } });
    cue(st, 'whoosh'); cue(wAt('سبب', 8), 'pop'); cue(wAt('مفيدة', 8), 'sparkle', { dur: 0.9, gain: 0.5 }); }

  // S9 x-ray orbit: guarding the throat gate night and day
  { const st = cut(9);
    add({ id: 'S09', at: st, note: 'x-ray orbit: throat gate label, night/day pills', draw(lt, d, t, blit) {
      resetThroat(xt);
      xt.tMatL.emissive.set('#FFAA00'); xt.tMatR.emissive.set('#FFAA00');
      xt.tMatL.emissiveIntensity = 1.5 + 0.4 * Math.sin(lt * 4); xt.tMatR.emissiveIntensity = xt.tMatL.emissiveIntensity;
      xt.shield.material.opacity = 0.16 + 0.06 * Math.sin(lt * 3);
      animateThroat(xt, lt, { capK: 1, flowK: 1 });
      xh.pose({ spine: [2, 0, 0], head: [4, 6, 0] });
      orbitCam(lt, d, -0.7, 0.7, 3.0, 1.32); xRender(); blit();
      label('بوابة الحلق · Throat Gate', 660, 380, ...screen(tonsilPt(1), cam), eob(seg(lt, wAt('بوابة', 9) - st, wAt('بوابة', 9) - st + 0.3)));
      pill('ليلاً', 320, 1240, eob(seg(lt, wAt('تحرسان', 9) - st, wAt('تحرسان', 9) - st + 0.3)), '#8FE8F5', 'rgba(12,14,20,0.85)', 54);
      pill('نهاراً', 760, 1240, eob(seg(lt, wAt('بوابة', 9) - st + 0.4, wAt('بوابة', 9) - st + 0.7)), '#FFD43B', 'rgba(12,14,20,0.85)', 54);
    } });
    cue(st, 'whoosh'); cue(wAt('تحرسان', 9), 'pop'); cue(wAt('بوابة', 9), 'sparkle', { dur: 0.8, gain: 0.5 }); }

  // S10 inside macro: one immune team, lymphocytes patrol
  { const st = cut(10);
    add({ id: 'S10', at: st, note: 'inside macro: guards + patrolling lymphocytes', draw(lt, d, t, blit) {
      resetThroat(it);
      it.g.rotation.y = 0.2;
      const mk = eio(seg(lt, wAt('مناعة', 10) - st, wAt('مناعة', 10) - st + 0.8));
      it.tMatL.emissive.set('#FFAA00'); it.tMatR.emissive.set('#FFAA00');
      it.tMatL.emissiveIntensity = 0.5 + mk * 1.2; it.tMatR.emissiveIntensity = 0.5 + mk * 1.2;
      it.aMat.emissiveIntensity = 0.5 + mk * 1.0;
      it.shield.material.opacity = mk * 0.18;
      animateThroat(it, lt, { capK: 1, tagK: mk, flowK: 0.8 });
      for (const ly of lymphs) {
        const a = lt * 0.5 + ly.seed * 2.2;
        ly.m.position.set(Math.cos(a) * 0.24, Math.sin(lt * 0.7 + ly.seed) * 0.22 + 0.05, 0.16 + Math.sin(a) * 0.1);
        ly.m.visible = mk > 0.05;
        ly.m.scale.setScalar(0.7 + mk * 0.5);
      }
      cam.position.copy(lerpV(V3(-0.7, 0.4, 1.5), V3(-0.45, 0.22, 1.1), eio(lt / d))); cam.lookAt(0, 0.08, 0);
      E.render(IS, cam, { ...ILOOK, focus: cam.position.distanceTo(V3(0, 0.08, 0)) }); blit();
      pill('فريق مناعة واحد', 540, 1240, eob(seg(lt, wAt('مناعة', 10) - st, wAt('مناعة', 10) - st + 0.3)), '#FFD43B');
      label('اللحمية · Adenoids', 360, 340, ...screen(V3(0, 0.46, -0.1), cam), eob(seg(lt, wAt('واحد', 10) - st, wAt('واحد', 10) - st + 0.3)));
    } });
    cue(st, 'whoosh'); cue(wAt('مناعة', 10), 'sparkle', { dur: 1, gain: 0.6 }); cue(wAt('واحد', 10), 'pop', { gain: 0.6 }); }

  // S11 real: both characters + four fact pills
  { const st = cut(11);
    add({ id: 'S11', at: st, note: 'real: both characters, four fact pills', draw(lt, d, t, blit) {
      sitWoman({ head: [3, 12, 0], lid: 0.05 });
      doctor.group.visible = true;
      doctor.pose({ spine: [2, -5, 0], head: [2, -8, 0], shR: [30, 0, 12], elR: 30, shL: [12, 0, 8], elL: 18 });
      throatGlow.material.opacity = 0.3;
      cam.position.copy(lerpV(V3(0.3, 1.5, 3.1), V3(0.2, 1.4, 2.7), eio(lt / d))); cam.lookAt(0.2, 1.0, -0.55);
      E.render(K.scene, cam, { ...KLOOK, focus: cam.position.distanceTo(V3(0.05, 1.0, -0.55)) }); blit();
      pill('لوزتان', 280, 980, eob(seg(lt, 0.2, 0.45)), '#F29AA7', 'rgba(12,14,20,0.8)', 52);
      pill('لحمية', 800, 980, eob(seg(lt, 0.9, 1.15)), '#D1B8F5', 'rgba(12,14,20,0.8)', 52);
      pill('حراس مناعة', 280, 1115, eob(seg(lt, wAt('الأعضاء', 11) - st, wAt('الأعضاء', 11) - st + 0.25)), '#FFD43B', 'rgba(12,14,20,0.8)', 52);
      pill('احترام الحراس', 800, 1115, eob(seg(lt, wAt('الحراس', 11) - st, wAt('الحراس', 11) - st + 0.25)), '#8FE8F5', 'rgba(12,14,20,0.8)', 52);
    } });
    cue(st, 'whoosh'); cue(wAt('الأعضاء', 11), 'pop', { gain: 0.6 }); cue(wAt('الحراس', 11), 'pop', { gain: 0.6 }); }

  // S12 brand end over soft x-ray throat gate
  { const st = cut(12);
    add({ id: 'S12', at: st, note: 'brand end: subscribe pills over soft x-ray throat', draw(lt, d, t, blit) {
      resetThroat(xt); xh.group.scale.setScalar(0.85);
      xt.tMatL.emissive.set('#FFAA00'); xt.tMatR.emissive.set('#FFAA00');
      xt.tMatL.emissiveIntensity = 1.8; xt.tMatR.emissiveIntensity = 1.8;
      xt.aMat.emissiveIntensity = 1.4;
      xt.shield.material.opacity = 0.14;
      animateThroat(xt, lt, { capK: 1, flowK: 1 });
      orbitCam(lt, d, -0.2, 0.15, 3.3, 1.35);
      xRender({ bloom: 0.35 }); blit();
      pill('اشتركوا بالقناة', 540, 420, eob(seg(lt, 0.15, 0.4)), '#FFD43B', 'rgba(12,14,20,0.85)', 72);
      pill('تطبيق ميد برو', 540, 580, eob(seg(lt, 0.6, 0.85)), '#FFFFFF', 'rgba(12,14,20,0.85)', 72);
      pill('الرابط بالبايو', 540, 730, eob(seg(lt, 1.05, 1.3)), '#8FE8F5', 'rgba(12,14,20,0.85)', 60);
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'sparkle', { dur: 0.6 }); }

  return { shots: S, cues: CUES };
}
