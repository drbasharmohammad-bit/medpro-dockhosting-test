// g634 ACL — Deep Dive 3D sample. Three worlds: real clinic -> x-ray knee -> inside joint macro.
// Knee built with SDF-sculpted bones (femur/tibia) + patella + glowing ACL band + meniscus arcs + bone fragment.
import * as THREE from 'three';
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import { Human } from './core/human.js';
import * as SETS from './core/sets.js';
import { mesh, ellipsoid, capsule, smin } from './core/sdf.js';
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

  // ---------- knee model ----------
  const boneX = new THREE.MeshStandardMaterial({ color: '#CFE9F5', emissive: '#7FDDF2', emissiveIntensity: 0.1, roughness: 0.4 });
  const boneI = new THREE.MeshStandardMaterial({ color: '#D9C4A0', emissive: '#8A5A30', emissiveIntensity: 0.05, roughness: 0.5 });
  const goldMat = () => new THREE.MeshStandardMaterial({ color: '#FFD43B', emissive: '#FFAA00', emissiveIntensity: 2.2, roughness: 0.3 });
  const menMat = () => new THREE.MeshStandardMaterial({ color: '#8FE8F5', emissive: '#2AA9C4', emissiveIntensity: 0.85, roughness: 0.35 });
  const femurGeo = mesh((p) => {
    let d = capsule(p, [0, 0.22, 0], [0, 1.15, -0.02], 0.155, 0.125);
    d = smin(d, ellipsoid(p, [-0.17, 0.07, -0.02], [0.155, 0.175, 0.19]), 0.06);
    d = smin(d, ellipsoid(p, [0.17, 0.07, -0.02], [0.155, 0.175, 0.19]), 0.06);
    return d;
  }, [[-0.45, -0.14, -0.32], [0.45, 1.3, 0.32]], 0.021);
  const tibiaGeo = mesh((p) => {
    let d = ellipsoid(p, [0, -0.13, 0], [0.34, 0.125, 0.24]);
    d = smin(d, capsule(p, [0, -0.16, 0], [0, -1.15, -0.02], 0.145, 0.105), 0.06);
    d = smin(d, ellipsoid(p, [0, -0.3, 0.13], [0.09, 0.1, 0.07]), 0.04);
    return d;
  }, [[-0.45, -1.3, -0.32], [0.45, 0.05, 0.32]], 0.021);
  const tube = (pts, r, mat) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V3(...p))), 20, r, 10), mat);

  function buildKnee(boneMat) {
    const g = new THREE.Group();
    const femur = new THREE.Mesh(femurGeo, boneMat); femur.castShadow = true; g.add(femur);
    const tibiaG = new THREE.Group(); g.add(tibiaG);
    const tibia = new THREE.Mesh(tibiaGeo, boneMat); tibia.castShadow = true; tibiaG.add(tibia);
    const patella = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 18), boneMat);
    patella.scale.set(0.13, 0.165, 0.065); patella.position.set(0, 0.03, 0.295); patella.castShadow = true; g.add(patella);
    const aclMat = goldMat();
    const acl = tube([[0, 0.17, -0.07], [0, 0.06, 0.0], [0, -0.05, 0.09]], 0.07, aclMat); g.add(acl);
    const pcl = tube([[0, 0.15, 0.02], [0, 0.02, -0.05], [0, -0.1, -0.13]], 0.04,
      new THREE.MeshStandardMaterial({ color: '#BFE9F2', emissive: '#4FD1E8', emissiveIntensity: 0.35, roughness: 0.4 })); g.add(pcl);
    const torn = new THREE.Group(); torn.visible = false; g.add(torn);
    torn.add(tube([[0, 0.17, -0.07], [0, 0.09, -0.02]], 0.07, aclMat));
    torn.add(tube([[0, -0.015, 0.05], [0, -0.05, 0.09]], 0.07, aclMat));
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      torn.add(tube([[0, 0.09, -0.02], [Math.cos(a) * 0.05, 0.045, -0.02 + Math.sin(a) * 0.04]], 0.011, aclMat));
      torn.add(tube([[0, -0.015, 0.05], [Math.cos(a) * 0.045, 0.02, 0.05 + Math.sin(a) * 0.035]], 0.011, aclMat));
    }
    const menisci = [];
    for (const s of [-1, 1]) {
      const m = new THREE.Mesh(new THREE.TorusGeometry(0.185, 0.042, 10, 28, 2.3), menMat());
      m.rotation.set(Math.PI / 2, 0, s > 0 ? -0.4 : Math.PI + 0.4); m.position.set(s * 0.1, -0.035, 0.0); m.scale.set(1, 1, 0.6);
      g.add(m); menisci.push(m);
    }
    const collat = [];
    for (const s of [-1, 1]) {
      const c = tube([[s * 0.33, 0.18, 0], [s * 0.36, 0.0, 0.01], [s * 0.3, -0.22, 0.02]], 0.026, menMat());
      g.add(c); collat.push(c);
    }
    const frag = new THREE.Mesh(new THREE.DodecahedronGeometry(0.075), boneMat);
    frag.scale.set(1, 0.65, 0.8); frag.position.set(0.05, -0.045, 0.13); frag.castShadow = true; g.add(frag);
    const eff = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 18),
      new THREE.MeshBasicMaterial({ color: '#FF3B3B', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    eff.scale.set(0.8, 0.6, 0.8); eff.position.set(0, 0.0, 0.06); g.add(eff);
    const shell = new THREE.Group();
    const shellMat = SETS.xrayMaterial('#4FD1E8', 0.4);
    const legTop = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.34, 1.5, 24, 1, true), shellMat); legTop.position.y = 0.75; shell.add(legTop);
    const legBot = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.2, 1.5, 24, 1, true), shellMat); legBot.position.y = -0.8; shell.add(legBot);
    const jointBall = new THREE.Mesh(new THREE.SphereGeometry(0.36, 24, 18), shellMat); jointBall.scale.set(1, 0.85, 1); shell.add(jointBall);
    g.add(shell);
    return { g, femur, tibiaG, patella, acl, aclMat, torn, menisci, collat, frag, eff, shell };
  }

  // ---------- worlds ----------
  const K = SETS.kitchen(E);
  const woman = new Human({ skin: '#E8B89A', shirt: '#C9566E', pants: '#3A4A6B', hair: '#241610' });
  woman.group.position.set(-0.12, 0, -0.55); woman.group.rotation.y = 0.25; K.scene.add(woman.group);
  const chair = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.08, 0.5), new THREE.MeshStandardMaterial({ color: '#7A5A3E', roughness: 0.7 }));
  chair.position.set(-0.12, 0.62, -0.62); chair.castShadow = true; chair.receiveShadow = true; K.scene.add(chair);
  const chairLeg = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.62, 0.45), new THREE.MeshStandardMaterial({ color: '#6B4E34', roughness: 0.8 }));
  chairLeg.position.set(-0.12, 0.31, -0.62); K.scene.add(chairLeg);
  const kneeGlow = new THREE.Mesh(new THREE.SphereGeometry(0.09, 20, 14),
    new THREE.MeshBasicMaterial({ color: '#FF3B3B', transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }));
  K.scene.add(kneeGlow);
  const scarf = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.58), new THREE.MeshStandardMaterial({ color: '#2E7D74', roughness: 0.65, side: THREE.DoubleSide }));
  scarf.scale.set(0.14, 0.145, 0.145); scarf.position.set(0, 0.175, -0.018); scarf.rotation.x = -0.3; scarf.castShadow = true; woman.head.add(scarf);
  const drape = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), scarf.material);
  drape.scale.set(0.125, 0.16, 0.05); drape.position.set(0, 0.02, -0.115); woman.head.add(drape);
  const doctor = new Human({ skin: '#D99E76', shirt: '#F2F2F2', pants: '#2B3550', hair: '#1E140C' });
  doctor.group.position.set(0.72, 0, -0.55); doctor.group.rotation.y = -0.35; K.scene.add(doctor.group);

  const X = SETS.xrayStage(E);
  const xk = buildKnee(boneX); xk.g.position.set(0, 1.15, 0); X.scene.add(xk.g);
  xk.patella.material = new THREE.MeshStandardMaterial({ color: '#CFE9F5', emissive: '#7FDDF2', emissiveIntensity: 0.1, roughness: 0.4, transparent: true, opacity: 0.35 });
  const xh = new Human({ skin: '#E8B89A', shirt: '#C9566E', pants: '#3A4A6B', hair: '#241610' });
  xh.setBodyMaterial(SETS.xrayMaterial('#4FD1E8', 0.9)); xh.group.position.set(-1.15, 0, -0.7); xh.group.scale.setScalar(0.85); X.scene.add(xh.group);

  const IS = new THREE.Scene(); IS.background = new THREE.Color('#2A0508'); IS.fog = new THREE.FogExp2('#3A070C', 0.1);
  IS.add(new THREE.HemisphereLight('#FF8A7A', '#300308', 1.0));
  const il = new THREE.PointLight('#FFB0A0', 10, 8, 1.5); il.position.set(0.4, 0.5, 1.2); IS.add(il);
  const ik = buildKnee(boneI); ik.shell.visible = false; ik.patella.visible = false; ik.g.rotation.y = 0.5; ik.g.position.set(0, 0, 0); IS.add(ik.g);
  const fibers = new THREE.Group(); IS.add(fibers);
  const fiberMat = goldMat(); const fiberMeshes = [];
  for (let i = 0; i < 9; i++) {
    const ox = (i % 3 - 1) * 0.035, oz = (Math.floor(i / 3) - 1) * 0.03;
    const f = tube([[ox, 0.17, -0.07 + oz], [ox * 1.4, 0.05, 0.01 + oz], [ox, -0.05, 0.09 + oz]], 0.013, fiberMat);
    fibers.add(f); fiberMeshes.push(f);
  }

  const sitWoman = (extra = {}) => {
    woman.hips.position.y = 0.66;
    woman.pose({ hipL: [88, 0, 4], hipR: [88, 0, 4], knL: 88, knR: 88, spine: [6, 0, 0], head: [8, 0, 0], shL: [38, 0, 10], shR: [38, 0, 10], elL: 55, elR: 55, lid: 0.1, ...extra });
    woman.group.updateMatrixWorld(true);
    const kp = new THREE.Vector3(); woman.leg.R.kn.getWorldPosition(kp); kneeGlow.position.copy(kp);
  };
  const resetX = () => {
    xk.acl.visible = true; xk.torn.visible = false; xk.frag.position.set(0.05, -0.045, 0.13); xk.frag.rotation.set(0, 0, 0);
    xk.tibiaG.position.set(0, 0, 0); xk.eff.material.opacity = 0; xk.aclMat.emissiveIntensity = 2.2;
    xk.menisci.forEach((m) => { m.material.emissiveIntensity = 0.85; }); xk.collat.forEach((m) => { m.material.emissiveIntensity = 0.85; });
    xk.shell.visible = true; xk.g.rotation.set(0, 0.5, 0);
  };
  const xRender = (look) => E.render(X.scene, cam, { ...XLOOK, focus: cam.position.distanceTo(V3(0, 1.15, 0)), ...look });
  const aclPt = () => V3(0, 1.15 + 0.03, 0.02);
  const fragPt = () => V3(xk.frag.position.x, 1.15 + xk.frag.position.y, xk.frag.position.z);

  // S0 real: patient sits holding knee, push-in, red pulse + pill
  { const st = cut(0);
    add({ id: 'S00', at: st, note: 'real: seated patient holds knee, red pulse, hemarthrosis pill', draw(lt, d, t, blit) {
      sitWoman({ lid: lerp(0.05, 0.3, seg(lt, 0.4, 1.2)), head: [10, -4, 0] });
      doctor.pose({}); doctor.group.visible = false;
      kneeGlow.material.opacity = 0.35 + 0.3 * Math.sin(lt * 5);
      kneeGlow.scale.setScalar(1 + 0.18 * Math.sin(lt * 5));
      cam.position.copy(lerpV(V3(-0.05, 1.25, 2.0), V3(-0.2, 1.05, 1.35), eio(lt / d))); cam.lookAt(-0.12, 0.75, -0.55);
      E.render(K.scene, cam, { ...KLOOK, focus: cam.position.distanceTo(V3(-0.12, 0.75, -0.55)) }); blit();
      pill('انصباب دموي', 540, 1160, eob(seg(lt, wAt('دمًا', 0) - st, wAt('دمًا', 0) - st + 0.3)), '#FF8A8A');
    } });
    cue(st, 'whoosh'); cue(wAt('دمًا', 0), 'pop', { gain: 0.7 }); }

  // S1 x-ray: glass leg, ACL glowing gold, label
  { const st = cut(1);
    add({ id: 'S01', at: st, note: 'x-ray knee, ACL gold, label ACL', draw(lt, d, t, blit) {
      resetX(); xk.aclMat.emissiveIntensity = 2.1 + 0.6 * Math.sin(lt * 4);
      xk.eff.material.opacity = 0.12 * seg(lt, 1, 2.2);
      xh.pose({ spine: [2, 0, 0], head: [4, 6, 0] });
      const a = lerp(-0.5, -0.18, eio(lt / d));
      cam.position.set(Math.sin(a) * 3.4, 1.35, Math.cos(a) * 2.6); cam.lookAt(0, 1.12, 0); xRender(); blit();
      label('المتصالب الأمامي · ACL', 700, 380, ...screen(aclPt(), cam), eob(seg(lt, wAt('المتصالب', 1) - st, wAt('المتصالب', 1) - st + 0.3)));
    } });
    cue(st, 'whoosh'); cue(wAt('المتصالب', 1), 'sparkle', { gain: 0.6 }); }

  // S2 x-ray: fragment lifts, ? pill
  { const st = cut(2);
    add({ id: 'S02', at: st, note: 'x-ray: bone fragment lifts, question pill', draw(lt, d, t, blit) {
      resetX(); const k = eio(seg(lt, wAt('تنقلع', 2) - st, wAt('تنقلع', 2) - st + 0.9));
      xk.frag.position.set(0.05 + 0.22 * k, -0.045 + 0.3 * k, 0.13 + 0.1 * k); xk.frag.rotation.set(k * 0.8, k * 0.5, 0);
      const a = lerp(0.35, 0.05, eio(lt / d));
      cam.position.set(Math.sin(a) * 3.3, 1.3, Math.cos(a) * 2.4); cam.lookAt(0, 1.1, 0); xRender(); blit();
      label('قطعة عظم؟', 720, 400, ...screen(fragPt(), cam), eob(seg(lt, wAt('تنقلع', 2) - st, wAt('تنقلع', 2) - st + 0.3)));
      pill('؟', 540, 300, eob(seg(lt, 0.3, 0.55)), '#FFD43B', 'rgba(12,14,20,0.8)', 90);
    } });
    cue(st, 'whoosh'); cue(wAt('تنقلع', 2), 'pop', { gain: 0.7 }); }

  // S3 inside macro: fibers tear mid-substance
  { const st = cut(3);
    add({ id: 'S03', at: st, note: 'inside joint macro: ACL fibres tear mid-substance', draw(lt, d, t, blit) {
      ik.acl.visible = false; ik.torn.visible = false; ik.shell.visible = false; ik.frag.visible = false;
      const tk = eio(seg(lt, wAt('التمزق', 3) - st, wAt('التمزق', 3) - st + 1.1));
      fibers.visible = tk < 0.35;
      ik.torn.visible = tk >= 0.35;
      fiberMat.emissiveIntensity = 1.3 + tk;
      cam.position.copy(lerpV(V3(0.7, 0.3, 1.5), V3(0.45, 0.16, 1.05), eio(lt / d))); cam.lookAt(0, 0.04, 0.01);
      E.render(IS, cam, { ...ILOOK, focus: cam.position.distanceTo(V3(0, 0.04, 0)) }); blit();
      label('تمزق في جسم الرباط', 660, 360, ...screen(V3(0, 0.05, 0.02), cam), eob(seg(lt, wAt('التمزق', 3) - st + 0.4, wAt('التمزق', 3) - st + 0.7)));
    } });
    cue(st, 'whoosh'); cue(wAt('التمزق', 3), 'slide', { gain: 0.6 }); }

  // S4 x-ray fragment replay + pill
  { const st = cut(4);
    add({ id: 'S04', at: st, note: 'x-ray fragment replay, always pill', draw(lt, d, t, blit) {
      resetX(); const k = eio(seg(lt, 0.4, 1.6));
      xk.frag.position.set(0.05 + 0.22 * k, -0.045 + 0.3 * k, 0.13 + 0.1 * k); xk.frag.rotation.set(k * 0.8, 0, 0);
      const a = lerp(-0.3, -0.05, eio(lt / d));
      cam.position.set(Math.sin(a) * 3.4, 1.32, Math.cos(a) * 2.5); cam.lookAt(0, 1.1, 0); xRender(); blit();
      pill('دائمًا؟', 540, 320, eob(seg(lt, wAt('دائمًا', 4) - st, wAt('دائمًا', 4) - st + 0.3)), '#FFD43B');
    } });
    cue(st, 'whoosh'); cue(wAt('دائمًا', 4), 'pop', { gain: 0.6 }); }

  // S5 warning + red X, morph intact->torn
  { const st = cut(5);
    add({ id: 'S05', at: st, note: 'warning, red X on always, ACL morphs intact to torn', draw(lt, d, t, blit) {
      resetX(); const k = eio(seg(lt, 1.2, 2.6));
      xk.acl.visible = k < 0.5; xk.torn.visible = k >= 0.5;
      const a = lerp(0.25, -0.05, eio(lt / d));
      cam.position.set(Math.sin(a) * 3.4, 1.3, Math.cos(a) * 2.5); cam.lookAt(0, 1.1, 0); xRender(); blit();
      warning(300, 360, eob(seg(lt, 0.15, 0.4)) * 0.9);
      pill('✕ دائمًا', 640, 350, eob(seg(lt, wAt('خاطئة', 5) - st, wAt('خاطئة', 5) - st + 0.3)), '#FF8A8A');
      label('التمزق هو الأغلب', 680, 1150, ...screen(aclPt(), cam), eob(seg(lt, 2.4, 2.7)));
    } });
    cue(st, 'whoosh'); cue(wAt('خاطئة', 5), 'thud', { gain: 0.6 }); }

  // S6 real: patient worried, clock pill
  { const st = cut(6);
    add({ id: 'S06', at: st, note: 'real: worried patient, clock pill', draw(lt, d, t, blit) {
      sitWoman({ lid: -0.25, head: [2, 8, 0], spine: [3, 0, 0], shL: [12, 0, 8], shR: [12, 0, 8], elL: 30, elR: 30 });
      doctor.group.visible = false;
      kneeGlow.material.opacity = 0.3 + 0.25 * Math.sin(lt * 5);
      cam.position.copy(lerpV(V3(0.0, 1.5, 1.9), V3(-0.15, 1.35, 1.35), eio(lt / d))); cam.lookAt(-0.12, 1.05, -0.55);
      E.render(K.scene, cam, { ...KLOOK, focus: cam.position.distanceTo(V3(-0.12, 1.05, -0.55)) }); blit();
      pill('فورًا', 540, 1240, eob(seg(lt, wAt('فورًا', 6) - st, wAt('فورًا', 6) - st + 0.3)), '#FFD43B');
    } });
    cue(st, 'whoosh'); cue(wAt('فورًا', 6), 'pop', { gain: 0.6 }); }

  // S7 real clinic: doctor gestures + x-ray inset with effusion fading
  { const st = cut(7);
    add({ id: 'S07', at: st, note: 'clinic: doctor gestures, x-ray inset effusion fades', draw(lt, d, t, blit) {
      sitWoman({ head: [4, 14, 0], lid: 0.05 });
      doctor.group.visible = true;
      const gest = Math.sin(lt * 2.2) * 8;
      doctor.pose({ spine: [2, -6, 0], head: [3, -10, 0], shR: [42 + gest, 0, 14], elR: 38, shL: [10, 0, 8], elL: 20, lid: 0 });
      kneeGlow.material.opacity = 0.4;
      cam.position.copy(lerpV(V3(0.3, 1.45, 3.0), V3(0.2, 1.35, 2.6), eio(lt / d))); cam.lookAt(0.2, 1.0, -0.55);
      E.render(K.scene, cam, { ...KLOOK, focus: cam.position.distanceTo(V3(0.05, 1.0, -0.55)) }); blit();
      resetX(); xk.eff.material.opacity = 0.4 * (1 - seg(lt, 0.5, 3.5));
      const a = lerp(-0.3, -0.1, eio(lt / d));
      cam.position.set(Math.sin(a) * 3.4, 1.3, Math.cos(a) * 2.5); cam.lookAt(0, 1.1, 0);
      E.render(X.scene, cam, { ...XLOOK, focus: 2.5 });
      ctx.save(); ctx.beginPath(); ctx.roundRect(600, 700, 430, 340, 28); ctx.clip();
      ctx.drawImage(document.getElementById('gl'), 600, 700, 430, 340); ctx.restore();
      ctx.save(); ctx.strokeStyle = '#4FD1E8'; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(600, 700, 430, 340, 28); ctx.stroke(); ctx.restore();
      pill('راجع الطبيب', 300, 1180, eob(seg(lt, wAt('راجع', 7) - st, wAt('راجع', 7) - st + 0.3)), '#FFD43B');
    } });
    cue(st, 'whoosh'); cue(wAt('راجع', 7), 'pop', { gain: 0.6 }); }

  // S8 x-ray drawer: tibia translates forward + arrow label
  { const st = cut(8);
    add({ id: 'S08', at: st, note: 'x-ray drawer test: tibia translates forward', draw(lt, d, t, blit) {
      resetX(); xk.acl.visible = false; xk.torn.visible = true;
      const k = eio(seg(lt, wAt('الجارور', 8) - st, wAt('الجارور', 8) - st + 1.0));
      xk.tibiaG.position.set(0, 0, 0.16 * k);
      const a = lerp(0.85, 0.65, eio(lt / d));
      cam.position.set(Math.sin(a) * 3.4, 1.28, Math.cos(a) * 2.5); cam.lookAt(0, 1.08, 0.05); xRender(); blit();
      const p0 = screen(V3(0.1, 0.95, 0.1), cam), p1 = screen(V3(0.1, 0.95, 0.32), cam);
      ctx.save(); ctx.strokeStyle = '#FFD43B'; ctx.lineWidth = 10; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke();
      ctx.fillStyle = '#FFD43B'; ctx.beginPath(); ctx.arc(p1[0], p1[1], 14, 0, 7); ctx.fill(); ctx.restore();
      label('انزياح أمامي', 660, 380, ...screen(V3(0, 1.02, 0.2), cam), eob(seg(lt, wAt('الجارور', 8) - st + 0.3, wAt('الجارور', 8) - st + 0.6)));
    } });
    cue(st, 'whoosh'); cue(wAt('الجارور', 8), 'slide', { gain: 0.6 }); }

  // S9 x-ray: meniscus glows then collateral glows
  { const st = cut(9);
    add({ id: 'S09', at: st, note: 'x-ray: meniscus glows, then collateral band glows', draw(lt, d, t, blit) {
      resetX(); xk.acl.visible = false; xk.torn.visible = true;
      const mk = seg(lt, wAt('هلالية', 9) - st, wAt('هلالية', 9) - st + 0.5);
      const ck = seg(lt, wAt('جانبية', 9) - st, wAt('جانبية', 9) - st + 0.5);
      xk.menisci.forEach((m) => { m.material.emissiveIntensity = 0.85 + 2.4 * mk * (1 - ck * 0.5); });
      xk.collat.forEach((m) => { m.material.emissiveIntensity = 0.85 + 2.4 * ck; });
      const a = lerp(-0.55, -0.3, eio(lt / d));
      cam.position.set(Math.sin(a) * 3.4, 1.32, Math.cos(a) * 2.5); cam.lookAt(0, 1.1, 0); xRender(); blit();
      label('أذية هلالية', 700, 380, ...screen(V3(-0.15, 1.1, 0.05), cam), eob(seg(lt, wAt('هلالية', 9) - st, wAt('هلالية', 9) - st + 0.3)));
      label('أربطة جانبية', 700, 1150, ...screen(V3(0.35, 1.15, 0.02), cam), eob(seg(lt, wAt('جانبية', 9) - st, wAt('جانبية', 9) - st + 0.3)));
    } });
    cue(st, 'whoosh'); cue(wAt('هلالية', 9), 'sparkle', { gain: 0.5 }); cue(wAt('جانبية', 9), 'sparkle', { gain: 0.5 }); }

  // S10 x-ray final: torn ACL recap
  { const st = cut(10);
    add({ id: 'S10', at: st, note: 'x-ray final: torn ACL recap label', draw(lt, d, t, blit) {
      resetX(); xk.acl.visible = false; xk.torn.visible = true; xk.aclMat.emissiveIntensity = 2.2 + 0.5 * Math.sin(lt * 4);
      const a = lerp(0.1, -0.25, eio(lt / d));
      cam.position.copy(lerpV(V3(Math.sin(a) * 3.4, 1.35, Math.cos(a) * 2.6), V3(Math.sin(a) * 2.9, 1.25, Math.cos(a) * 2.1), eio(lt / d)));
      cam.lookAt(0, 1.12, 0); xRender(); blit();
      label('الرباط نفسه يتمزق أولًا', 640, 380, ...screen(aclPt(), cam), eob(seg(lt, wAt('يتمزق', 10) - st, wAt('يتمزق', 10) - st + 0.3)));
    } });
    cue(st, 'whoosh'); cue(wAt('يتمزق', 10), 'pop', { gain: 0.6 }); }

  // S11 real: both characters + 4 fact pills
  { const st = cut(11);
    add({ id: 'S11', at: st, note: 'real: both characters, four fact pills', draw(lt, d, t, blit) {
      sitWoman({ head: [3, 12, 0], lid: 0.05 });
      doctor.group.visible = true;
      doctor.pose({ spine: [2, -5, 0], head: [2, -8, 0], shR: [30, 0, 12], elR: 30, shL: [12, 0, 8], elL: 18 });
      kneeGlow.material.opacity = 0.3;
      cam.position.copy(lerpV(V3(0.3, 1.5, 3.1), V3(0.2, 1.4, 2.7), eio(lt / d))); cam.lookAt(0.2, 1.0, -0.55);
      E.render(K.scene, cam, { ...KLOOK, focus: cam.position.distanceTo(V3(0.05, 1.0, -0.55)) }); blit();
      pill('رضح ركبة', 280, 980, eob(seg(lt, 0.2, 0.45)), '#FFFFFF', 'rgba(12,14,20,0.8)', 52);
      pill('انصباب دموي', 800, 980, eob(seg(lt, 0.9, 1.15)), '#FF8A8A', 'rgba(12,14,20,0.8)', 52);
      pill('قيّم الرباط', 280, 1115, eob(seg(lt, 1.6, 1.85)), '#FFD43B', 'rgba(12,14,20,0.8)', 52);
      pill('راجع الطبيب', 800, 1115, eob(seg(lt, 2.3, 2.55)), '#8FE8F5', 'rgba(12,14,20,0.8)', 52);
    } });
    cue(st, 'whoosh'); }

  // S12 brand end over soft x-ray knee
  { const st = cut(12);
    add({ id: 'S12', at: st, note: 'brand end: subscribe pills over soft x-ray knee', draw(lt, d, t, blit) {
      resetX(); xk.acl.visible = true; xk.aclMat.emissiveIntensity = 1.9;
      const a = lerp(-0.2, 0.15, eio(lt / d));
      cam.position.set(Math.sin(a) * 3.6, 1.4, Math.cos(a) * 3.0); cam.lookAt(0, 1.12, 0);
      xRender({ bloom: 0.35 }); blit();
      pill('اشتركوا بالقناة', 540, 420, eob(seg(lt, 0.15, 0.4)), '#FFD43B', 'rgba(12,14,20,0.85)', 72);
      pill('تطبيق ميد برو', 540, 580, eob(seg(lt, 0.6, 0.85)), '#FFFFFF', 'rgba(12,14,20,0.85)', 72);
      pill('الرابط بالبايو', 540, 730, eob(seg(lt, 1.05, 1.3)), '#8FE8F5', 'rgba(12,14,20,0.85)', 60);
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'sparkle', { gain: 0.6 }); }

  return { shots: S, cues: CUES };
}
