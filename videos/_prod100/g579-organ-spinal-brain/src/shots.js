// g579 brain vs spinal cord — Deep Dive 3D. Three worlds: real body -> x-ray nervous system -> inside cord macro.
// Brain SDF-sculpted (two hemispheres + cerebellum + brainstem, noise wrinkles); cord = glowing tube in vertebrae;
// gold signal pulses travel the cord (pure function of shot time). Cast: brain = male voice, spinal cord = female voice.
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

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(32);
  const KLOOK = { aperture: 0.003, maxblur: 0.01, bloom: 0.2 };
  const XLOOK = { aperture: 0.0015, bloom: 0.3, bloomThreshold: 0.5, vignette: 0.45 };
  const ILOOK = { aperture: 0.004, maxblur: 0.011, bloom: 0.38, bloomThreshold: 0.5, vignette: 0.5, exposure: 0.92 };

  // ---------- nervous-system model ----------
  const brainGeo = mesh((p) => {
    let d = ellipsoid(p, [-0.125, 0, 0], [0.155, 0.145, 0.185]);
    d = smin(d, ellipsoid(p, [0.125, 0, 0], [0.155, 0.145, 0.185]), 0.045);
    d = smin(d, ellipsoid(p, [0, 0.03, 0.11], [0.19, 0.12, 0.11]), 0.05);
    d = smin(d, ellipsoid(p, [0, -0.125, -0.125], [0.135, 0.065, 0.075]), 0.035);
    d = smin(d, capsule(p, [0, -0.1, -0.02], [0, -0.3, -0.02], 0.042), 0.03);
    d += 0.005 * noise3(p[0] * 30, p[1] * 30, p[2] * 30);
    return d;
  }, [[-0.36, -0.38, -0.3], [0.36, 0.24, 0.3]], 0.011);
  const brainMat = () => new THREE.MeshPhysicalMaterial({ color: '#E57A8A', roughness: 0.38, clearcoat: 0.7, emissive: '#C9566E', emissiveIntensity: 0.55 });
  const cordMat = () => new THREE.MeshStandardMaterial({ color: '#FFD43B', emissive: '#FFAA00', emissiveIntensity: 1.7, roughness: 0.3 });
  const boneMatX = new THREE.MeshStandardMaterial({ color: '#CFE9F5', emissive: '#7FDDF2', emissiveIntensity: 0.22, roughness: 0.4 });
  const nerveMat = () => new THREE.MeshStandardMaterial({ color: '#8FE8F5', emissive: '#2AA9C4', emissiveIntensity: 0.8, roughness: 0.35 });
  const sigMat = new THREE.MeshBasicMaterial({ color: '#FFE98A', transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false });
  const tube = (pts, r, mat) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V3(...p))), 32, r, 10), mat);
  const cordCurve = new THREE.CatmullRomCurve3([V3(0, 1.44, -0.02), V3(0.015, 1.15, -0.03), V3(-0.015, 0.85, -0.01), V3(0.015, 0.55, -0.02), V3(0, 0.3, 0)]);

  function buildNS(boneMat, withSkull = true) {
    const g = new THREE.Group();
    const bm = brainMat(); const brain = new THREE.Mesh(brainGeo, bm); brain.position.set(0, 1.6, 0); brain.castShadow = true; g.add(brain);
    let skull = null;
    if (withSkull) {
      skull = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 20), SETS.xrayMaterial('#4FD1E8', 0.5));
      skull.scale.set(0.33, 0.3, 0.35); skull.position.set(0, 1.63, -0.01); g.add(skull);
    }
    const cm = cordMat(); const cord = new THREE.Mesh(new THREE.TubeGeometry(cordCurve, 48, 0.042, 12), cm); g.add(cord);
    const verts = [];
    for (let i = 0; i < 9; i++) {
      const y = 1.34 - i * 0.115, p = cordCurve.getPointAt(clamp((1.44 - y) / 1.14));
      const v = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.034, 10, 24), boneMat);
      v.rotation.x = Math.PI / 2; v.position.set(p.x, y, p.z - 0.01); v.castShadow = true; g.add(v); verts.push(v);
      const sp = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.04, 0.11), boneMat); sp.position.set(p.x, y, p.z - 0.15); g.add(sp);
    }
    const nerves = [], nerveCurves = [];
    const nm = nerveMat();
    for (const [y, reach, drop] of [[1.22, 0.52, 0.16], [1.0, 0.58, 0.2], [0.78, 0.5, 0.24], [0.55, 0.42, 0.3]]) {
      for (const sd of [-1, 1]) {
        const c = new THREE.CatmullRomCurve3([V3(0, y, 0), V3(sd * reach * 0.5, y - drop * 0.4, 0.04), V3(sd * reach, y - drop, 0.07)]);
        nerveCurves.push(c);
        const n = new THREE.Mesh(new THREE.TubeGeometry(c, 20, 0.016, 8), nm); g.add(n); nerves.push(n);
      }
    }
    const signals = [];
    for (let i = 0; i < 8; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.03, 14, 10), sigMat); g.add(s); signals.push(s); }
    const limbSigs = [];
    for (let i = 0; i < 8; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.024, 12, 8), sigMat); s.visible = false; g.add(s); limbSigs.push(s); }
    const alarm = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 14), new THREE.MeshBasicMaterial({ color: '#FF3B3B', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    alarm.position.set(0, 0.92, 0); g.add(alarm);
    return { g, brain, bm, skull, cord, cm, verts, nerves, nm, nerveCurves, signals, limbSigs, alarm };
  }
  function setSignals(ns, lt, mode, speed = 0.4, gain = 1) {
    ns.signals.forEach((s, i) => {
      if (mode === 'off') { s.visible = false; return; }
      s.visible = true;
      let u = (lt * speed + i / ns.signals.length) % 1;
      if (mode === 'up') u = 1 - u;
      if (mode === 'loop') u = i % 2 === 0 ? u : 1 - u;
      s.position.copy(cordCurve.getPointAt(u));
      s.scale.setScalar((0.75 + 0.45 * Math.sin(u * Math.PI)) * gain);
    });
  }
  function setLimbSigs(ns, lt, on) {
    ns.limbSigs.forEach((s, i) => {
      s.visible = !!on; if (!on) return;
      const c = ns.nerveCurves[i % ns.nerveCurves.length];
      s.position.copy(c.getPointAt((lt * 0.55 + i * 0.13) % 1));
    });
  }
  function resetNS(ns) {
    ns.bm.emissiveIntensity = 0.55; ns.cm.emissiveIntensity = 1.7; ns.nm.emissiveIntensity = 0.8;
    ns.alarm.material.opacity = 0; ns.g.rotation.set(0, 0.35, 0);
    if (ns.skull) ns.skull.material.uniforms.uS.value = 0.5;
    setLimbSigs(ns, 0, false);
  }

  // ---------- worlds ----------
  const K = SETS.kitchen(E);
  const hero = new Human({ skin: '#E3A988', shirt: '#3E7CC9', pants: '#2B3550', hair: '#241610' });
  hero.group.position.set(-0.15, 0, -0.45); hero.group.rotation.y = 0.18; K.scene.add(hero.group);
  const heroBrainM = brainMat(); const heroBrain = new THREE.Mesh(brainGeo, heroBrainM);
  heroBrain.scale.setScalar(0.27); heroBrain.position.set(0, 0.175, -0.01); hero.head.add(heroBrain);
  const heroCordM = cordMat();
  const heroCord = tube([[0, 0.56, -0.07], [0, 0.3, -0.085], [0, 0.05, -0.07], [0, -0.08, -0.05]], 0.013, heroCordM); hero.spine.add(heroCord);
  // candle + flame placed at the pre-reflex hand position
  hero.pose({ shR: [55, 0, 12], elR: 15, shL: [10, 0, 8], elL: 15, head: [6, -8, 0], spine: [3, 0, 0] });
  hero.group.updateMatrixWorld(true);
  const hand0 = hero.arm.R.el.localToWorld(V3(0, -0.36, 0.01));
  const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.16, 16), new THREE.MeshStandardMaterial({ color: '#F2EEE6', roughness: 0.5 }));
  candle.position.set(hand0.x + 0.03, hand0.y - 0.2, hand0.z + 0.04); candle.castShadow = true; K.scene.add(candle);
  const flame = new THREE.Group();
  const flOuter = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.16, 14), new THREE.MeshBasicMaterial({ color: '#FF7A1A', transparent: true, opacity: 0.9 }));
  const flInner = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.1, 12), new THREE.MeshBasicMaterial({ color: '#FFD43B' }));
  flInner.position.y = -0.02; flame.add(flOuter, flInner);
  flame.position.set(hand0.x + 0.03, hand0.y - 0.06, hand0.z + 0.04); K.scene.add(flame);
  const handWorld = () => { hero.group.updateMatrixWorld(true); return hero.arm.R.el.localToWorld(V3(0, -0.36, 0.01)); };

  const X = SETS.xrayStage(E);
  const ns = buildNS(boneMatX); X.scene.add(ns.g);
  const xh = new Human({ skin: '#E3A988', shirt: '#3E7CC9', pants: '#2B3550', hair: '#241610' });
  xh.setBodyMaterial(SETS.xrayMaterial('#4FD1E8', 0.85)); xh.group.position.set(-1.2, 0, -0.75); xh.group.scale.setScalar(0.88); X.scene.add(xh.group);
  const xRender = (look) => E.render(X.scene, cam, { ...XLOOK, focus: cam.position.distanceTo(V3(0, 1.05, 0)), ...look });
  const brainPt = () => V3(0, 1.6, 0.1), cordPt = (y = 0.95) => V3(0, y, 0.05);

  const IS = new THREE.Scene(); IS.background = new THREE.Color('#2A0508'); IS.fog = new THREE.FogExp2('#3A070C', 0.09);
  IS.add(new THREE.HemisphereLight('#FF8A7A', '#300308', 1.0));
  const il = new THREE.PointLight('#FFB0A0', 12, 9, 1.5); il.position.set(0.5, 0.6, 1.4); IS.add(il);
  const boneMatI = new THREE.MeshStandardMaterial({ color: '#D9C4A0', emissive: '#8A5A30', emissiveIntensity: 0.06, roughness: 0.5 });
  const nsi = buildNS(boneMatI, false); nsi.g.scale.setScalar(1.55); nsi.g.position.set(0, -1.15, 0); nsi.g.rotation.y = 0.5; IS.add(nsi.g);
  const macroPt = (y) => V3(0, (y - 0.85) * 1.55 + 0.05, 0.08);

  // S0 duel intro: brain boasts, cord races signals
  { const st = cut(0), boast = Wd('يتباهى', 0) - st, race = Wd('يمرر', 0) - st, bolt = Wd('البرق', 0) - st;
    add({ id: 'S00', at: st, note: 'x-ray duel: brain pulses, cord signals race', draw(lt, d, t, blit) {
      resetNS(ns); xh.pose({ spine: [2, 0, 0], head: [4, 8, 0] });
      ns.bm.emissiveIntensity = 0.55 + 0.9 * eio(seg(lt, boast, boast + 0.6)) * (0.8 + 0.2 * Math.sin(lt * 6));
      setSignals(ns, lt, 'down', lt > bolt ? 0.85 : 0.45);
      ns.g.rotation.y = lerp(0.65, 0.25, eio(lt / d));
      cam.position.copy(lerpV(V3(-0.7, 1.5, 3.2), V3(-0.25, 1.3, 2.5), eio(lt / d))); cam.lookAt(0, 1.05, 0); xRender(); blit();
      label('الدماغ · BRAIN', 730, 360, ...screen(brainPt(), cam), eob(seg(lt, boast, boast + 0.3)));
      label('الحبل الشوكي · SPINAL CORD', 640, 1150, ...screen(cordPt(0.8), cam), eob(seg(lt, race, race + 0.3)));
      pill('بسرعة البرق', 540, 270, eob(seg(lt, bolt, bolt + 0.3)), '#FFD43B');
    } });
    cue(st, 'whoosh'); cue(Wd('يتباهى', 0), 'pop'); cue(Wd('يمرر', 0), 'slide', { dur: 0.9, gain: 0.6 }); cue(Wd('البرق', 0), 'sparkle', { dur: 0.7, gain: 0.5 }); }

  // S1 brain: I think, remember, decide — the leader
  { const st = cut(1), think = Wd('أفكر', 1) - st, rem = Wd('وأتذكر', 1) - st, dec = Wd('وأقرر', 1) - st, lead = Wd('القائد', 1) - st, unr = Wd('منازع', 1) - st;
    add({ id: 'S01', at: st, note: 'brain close-up: think/remember/decide pills', draw(lt, d, t, blit) {
      resetNS(ns); xh.pose({ head: [2, 10, 0] });
      ns.bm.emissiveIntensity = 1.1 + 0.5 * Math.sin(lt * 5);
      setSignals(ns, lt, 'down', 0.35, 0.7);
      ns.g.rotation.y = lerp(0.15, -0.2, eio(lt / d));
      cam.position.copy(lerpV(V3(0.55, 1.85, 1.9), V3(0.3, 1.72, 1.35), eio(lt / d))); cam.lookAt(0, 1.55, 0); xRender(); blit();
      pill('أفكر', 280, 980, eob(seg(lt, think, think + 0.3)), '#FFFFFF', 'rgba(12,14,20,0.8)', 56);
      pill('أتذكر', 540, 980, eob(seg(lt, rem, rem + 0.3)), '#FFD43B', 'rgba(12,14,20,0.8)', 56);
      pill('أقرر', 800, 980, eob(seg(lt, dec, dec + 0.3)), '#8FE8F5', 'rgba(12,14,20,0.8)', 56);
      label('أنا القائد · LEADER', 640, 330, ...screen(brainPt(), cam), eob(seg(lt, lead, lead + 0.3)));
      pill('بلا منازع', 540, 270, eob(seg(lt, unr, unr + 0.3)), '#FFD43B');
    } });
    cue(st, 'whoosh'); cue(Wd('أفكر', 1), 'pop'); cue(Wd('وأتذكر', 1), 'pop'); cue(Wd('وأقرر', 1), 'pop'); cue(Wd('القائد', 1), 'sparkle', { dur: 0.7, gain: 0.5 }); }

  // S2 cord: without me no order reaches a muscle
  { const st = cut(2), cordW = Wd('الشوكي', 2) - st, ord = Wd('أوامرك', 2) - st, mus = Wd('عضلة', 2) - st;
    add({ id: 'S02', at: st, note: 'cord close-up: signals blocked, no orders', draw(lt, d, t, blit) {
      resetNS(ns); xh.pose({ head: [6, -6, 0] });
      const blocked = eio(seg(lt, ord, ord + 0.5));
      setSignals(ns, lt, blocked > 0.5 ? 'off' : 'down', 0.4, 1 - blocked * 0.6);
      ns.cm.emissiveIntensity = 1.9;
      ns.alarm.material.opacity = 0.35 * blocked * (0.7 + 0.3 * Math.sin(lt * 6));
      cam.position.copy(lerpV(V3(-0.6, 1.2, 2.2), V3(-0.3, 1.0, 1.6), eio(lt / d))); cam.lookAt(0, 0.9, 0); xRender(); blit();
      label('الحبل الشوكي · SPINAL CORD', 640, 340, ...screen(cordPt(1.05), cam), eob(seg(lt, cordW, cordW + 0.3)));
      pill('لا تصل الأوامر', 540, 1150, eob(seg(lt, ord, ord + 0.3)), '#FF8A8A');
      pill('أي عضلة', 540, 270, eob(seg(lt, mus, mus + 0.3)), '#FFD43B');
      if (blocked > 0.3) warning(250, 1150, eob(seg(lt, ord, ord + 0.3)) * 0.85);
    } });
    cue(st, 'whoosh'); cue(Wd('الشوكي', 2), 'pop'); cue(Wd('أوامرك', 2), 'alarm', { dur: 0.7, gain: 0.5 }); cue(Wd('عضلة', 2), 'pop', { gain: 0.6 }); }

  // S3 brain sends walk order, legs obey
  { const st = cut(3), walk = Wd('المشي', 3) - st, legs = Wd('ساقاك', 3) - st, now = Wd('فورا', 3) - st;
    add({ id: 'S03', at: st, note: 'real: walking starts on المشي', draw(lt, d, t, blit) {
      const ramp = eio(seg(lt, walk, legs));
      hero.walk(lt * 3.4, ramp);
      heroBrainM.emissiveIntensity = 0.5 + 0.8 * ramp * (0.8 + 0.2 * Math.sin(lt * 6));
      heroCordM.emissiveIntensity = 1.2 + 1.4 * ramp;
      flame.visible = false; candle.visible = false;
      cam.position.copy(lerpV(V3(0.5, 1.5, 2.6), V3(0.25, 1.25, 1.9), eio(lt / d))); cam.lookAt(-0.1, 0.95, -0.45);
      E.render(K.scene, cam, { ...KLOOK, focus: cam.position.distanceTo(V3(-0.1, 0.95, -0.45)) }); blit();
      label('أمر المشي · WALK', 700, 350, ...screen(V3(-0.15, 1.62, -0.45), cam), eob(seg(lt, walk, walk + 0.3)));
      pill('ساقاك فورا', 540, 1180, eob(seg(lt, now, now + 0.3)), '#FFD43B');
    } });
    cue(st, 'whoosh'); cue(Wd('المشي', 3), 'slide', { dur: 0.9, gain: 0.5 }); cue(Wd('ساقاك', 3), 'pop'); cue(Wd('فورا', 3), 'pop'); }

  // S4 cord: fast reflexes before you think
  { const st = cut(4), ref = Wd('منعكسات', 4) - st, fast = Wd('سريعة', 4) - st, think = Wd('تفكر', 4) - st;
    add({ id: 'S04', at: st, note: 'inside cord macro: reflex loop signals', draw(lt, d, t, blit) {
      resetNS(nsi);
      setSignals(nsi, lt, 'loop', lt > fast ? 1.15 : 0.7, 1.25);
      setLimbSigs(nsi, lt, lt > ref);
      nsi.nm.emissiveIntensity = 0.8 + 1.2 * eio(seg(lt, ref, fast));
      cam.position.copy(lerpV(V3(0.85, 0.5, 1.9), V3(0.55, 0.3, 1.35), eio(lt / d))); cam.lookAt(0, 0.1, 0);
      E.render(IS, cam, { ...ILOOK, focus: cam.position.distanceTo(V3(0, 0.1, 0)) }); blit();
      label('منعكس · REFLEX', 680, 350, ...screen(macroPt(0.95), cam), eob(seg(lt, ref, ref + 0.3)));
      pill('قبل أن تفكر', 540, 1180, eob(seg(lt, think, think + 0.3)), '#FFD43B');
      pill('سريع جدا', 540, 270, eob(seg(lt, fast, fast + 0.3)), '#8FE8F5');
    } });
    cue(st, 'whoosh'); cue(Wd('منعكسات', 4), 'slide', { dur: 0.9, gain: 0.6 }); cue(Wd('سريعة', 4), 'zip', { gain: 0.5 }); cue(Wd('تفكر', 4), 'pop'); }

  // S5 brain claims: hand leaves the fire in fractions of a second
  { const st = cut(5), away = Wd('تبتعد', 5) - st, fire = Wd('النار', 5) - st, frac = Wd('ثانية', 5) - st;
    add({ id: 'S05', at: st, note: 'real reflex: hand withdraws from flame on تبتعد', draw(lt, d, t, blit) {
      flame.visible = true; candle.visible = true;
      const wd = eio(seg(lt, away, away + 0.28));
      hero.pose({ shR: [lerp(55, 22, wd), 0, 12], elR: lerp(15, 108, wd), shL: [10, 0, 8], elL: 15, head: [8, -10, 0], spine: [4, 0, 0], lid: lt > fire ? -0.25 : 0 });
      heroBrainM.emissiveIntensity = 0.6 + 0.7 * wd;
      heroCordM.emissiveIntensity = 1.4 + 1.2 * (1 - wd);
      flame.scale.set(1 + Math.sin(lt * 17) * 0.12, 1 + Math.cos(lt * 21) * 0.15, 1);
      cam.position.copy(lerpV(V3(0.55, 1.4, 1.9), V3(0.4, 1.28, 1.45), eio(lt / d))); cam.lookAt(0.05, 1.05, -0.2);
      E.render(K.scene, cam, { ...KLOOK, focus: cam.position.distanceTo(V3(0.05, 1.05, -0.2)) }); blit();
      label('منعكس · REFLEX', 700, 350, ...screen(handWorld(), cam), eob(seg(lt, away, away + 0.3)));
      pill('أجزاء ثانية', 540, 1180, eob(seg(lt, frac, frac + 0.3)), '#FFD43B');
      if (lt > fire && lt < away) warning(280, 350, eob(seg(lt, fire, fire + 0.25)) * 0.8);
    } });
    cue(st, 'whoosh'); cue(Wd('النار', 5), 'sizzle', { dur: 0.8, gain: 0.5 }); cue(Wd('تبتعد', 5), 'zip', { gain: 0.6 }); cue(Wd('ثانية', 5), 'pop'); }

  // S6 cord: touch and pain senses rise through me
  { const st = cut(6), sense = Wd('وأحاسيس', 6) - st, touch = Wd('اللمس', 6) - st, rise = Wd('تصعد', 6) - st;
    add({ id: 'S06', at: st, note: 'inside macro: sensory signals rise to brain', draw(lt, d, t, blit) {
      resetNS(nsi);
      setSignals(nsi, lt, 'up', 0.75, 1.2);
      setLimbSigs(nsi, lt, lt > touch);
      nsi.bm.emissiveIntensity = 0.55 + 0.8 * eio(seg(lt, rise, rise + 0.7));
      cam.position.copy(lerpV(V3(-0.7, -0.2, 1.8), V3(-0.4, 0.35, 1.3), eio(lt / d))); cam.lookAt(0, 0.25, 0);
      E.render(IS, cam, { ...ILOOK, focus: cam.position.distanceTo(V3(0, 0.25, 0)) }); blit();
      label('إلى الدماغ · TO BRAIN', 680, 330, ...screen(macroPt(1.35), cam), eob(seg(lt, rise, rise + 0.3)));
      pill('لمس وألم', 540, 1180, eob(seg(lt, touch, touch + 0.3)), '#8FE8F5');
      pill('تصعد عبري', 540, 270, eob(seg(lt, rise, rise + 0.3)), '#FFD43B');
    } });
    cue(st, 'whoosh'); cue(Wd('اللمس', 6), 'pop'); cue(Wd('تصعد', 6), 'slide', { dur: 1.0, gain: 0.6 }); }

  // S7 brain: injury to either disables almost everything
  { const st = cut(7), inj = Wd('إصابة', 7) - st, dis = Wd('تعطل', 7) - st, almost = Wd('تقريبا', 7) - st;
    add({ id: 'S07', at: st, note: 'x-ray alarm: injury glow, signals dim', draw(lt, d, t, blit) {
      resetNS(ns); xh.pose({ head: [8, 0, 0], lid: 0.35 });
      const hurt = eio(seg(lt, inj, dis));
      setSignals(ns, lt, 'down', 0.3, 1 - hurt * 0.75);
      ns.alarm.material.opacity = 0.5 * hurt * (0.7 + 0.3 * Math.sin(lt * 7));
      ns.bm.emissiveIntensity = 0.55 * (1 - hurt * 0.5); ns.cm.emissiveIntensity = 1.7 * (1 - hurt * 0.55);
      cam.position.copy(lerpV(V3(0.6, 1.4, 2.8), V3(0.3, 1.2, 2.2), eio(lt / d))); cam.lookAt(0, 1.0, 0); xRender(); blit();
      warning(300, 360, eob(seg(lt, inj, inj + 0.3)) * 0.95);
      pill('الجسم يتعطل', 540, 1150, eob(seg(lt, dis, dis + 0.3)), '#FF8A8A');
      pill('كله تقريبا', 540, 270, eob(seg(lt, almost, almost + 0.3)), '#FFD43B');
      label('إصابة · INJURY', 700, 360, ...screen(cordPt(0.92), cam), eob(seg(lt, inj, inj + 0.3)));
    } });
    cue(st, 'whoosh'); cue(Wd('إصابة', 7), 'alarm', { dur: 0.9, gain: 0.5 }); cue(Wd('تعطل', 7), 'thud', { gain: 0.6 }); }

  // S8 cord: skull bone and spine protect us
  { const st = cut(8), prot = Wd('يحمينا', 8) - st, skullW = Wd('الجمجمة', 8) - st, spineW = Wd('الفقري', 8) - st;
    add({ id: 'S08', at: st, note: 'skull shell + vertebrae highlight', draw(lt, d, t, blit) {
      resetNS(ns); xh.pose({ head: [3, -8, 0] });
      const sk = eio(seg(lt, skullW, skullW + 0.5)), sp = eio(seg(lt, spineW, spineW + 0.5));
      if (ns.skull) ns.skull.material.uniforms.uS.value = 0.5 + 1.1 * sk;
      boneMatX.emissiveIntensity = 0.22 + 0.85 * sp;
      setSignals(ns, lt, 'down', 0.4, 0.85);
      ns.g.rotation.y = lerp(-0.3, 0.3, eio(lt / d));
      cam.position.copy(lerpV(V3(-0.8, 1.6, 2.9), V3(-0.4, 1.35, 2.3), eio(lt / d))); cam.lookAt(0, 1.1, 0); xRender(); blit();
      label('جمجمة · SKULL', 720, 330, ...screen(brainPt(), cam), eob(seg(lt, skullW, skullW + 0.3)));
      label('فقرات · VERTEBRAE', 660, 1150, ...screen(cordPt(0.75), cam), eob(seg(lt, spineW, spineW + 0.3)));
      pill('عظم يحمينا', 540, 270, eob(seg(lt, prot, prot + 0.3)), '#8FE8F5');
    } });
    cue(st, 'whoosh'); cue(Wd('يحمينا', 8), 'pop'); cue(Wd('الجمجمة', 8), 'sparkle', { dur: 0.7, gain: 0.5 }); cue(Wd('الفقري', 8), 'pop'); }

  // S9 brain: I connect every limb to command centre in one moment
  { const st = cut(9), limb = Wd('طرف', 9) - st, centre = Wd('القيادة', 9) - st, moment = Wd('لحظة', 9) - st;
    add({ id: 'S09', at: st, note: 'nerves pulse to all limbs', draw(lt, d, t, blit) {
      resetNS(ns); xh.pose({ shL: [18, 0, 22], shR: [18, 0, 22], head: [2, 6, 0] });
      setSignals(ns, lt, 'loop', 0.8, 1.1);
      setLimbSigs(ns, lt, lt > limb);
      ns.nm.emissiveIntensity = 0.8 + 1.5 * eio(seg(lt, limb, centre));
      ns.bm.emissiveIntensity = 0.8 + 0.6 * eio(seg(lt, centre, moment));
      cam.position.copy(lerpV(V3(0.9, 1.45, 3.4), V3(0.45, 1.25, 2.6), eio(lt / d))); cam.lookAt(0, 1.0, 0); xRender(); blit();
      label('مركز القيادة · COMMAND', 660, 330, ...screen(brainPt(), cam), eob(seg(lt, centre, centre + 0.3)));
      pill('كل طرف متصل', 540, 1150, eob(seg(lt, limb, limb + 0.3)), '#FFD43B');
      pill('لحظة واحدة', 540, 270, eob(seg(lt, moment, moment + 0.3)), '#8FE8F5');
    } });
    cue(st, 'whoosh'); cue(Wd('طرف', 9), 'slide', { dur: 0.9, gain: 0.5 }); cue(Wd('القيادة', 9), 'pop'); cue(Wd('لحظة', 9), 'sparkle', { dur: 0.7, gain: 0.5 }); }

  // S10 cord: leader + fast messenger, one inseparable team
  { const st = cut(10), leader = Wd('قائد', 10) - st, team = Wd('فريق', 10) - st, never = Wd('ينفصل', 10) - st;
    add({ id: 'S10', at: st, note: 'real body calm, brain+cord pulse in sync', draw(lt, d, t, blit) {
      flame.visible = false; candle.visible = false;
      hero.pose({ spine: [2, 0, 0], head: [2, 0, 0], shL: [8, 0, 8], shR: [8, 0, 8], elL: 14, elR: 14 });
      const sync = 0.75 + 0.25 * Math.sin(lt * 4);
      heroBrainM.emissiveIntensity = 1.0 * sync; heroCordM.emissiveIntensity = 2.0 * sync;
      cam.position.copy(lerpV(V3(-0.4, 1.5, 2.7), V3(-0.15, 1.35, 2.05), eio(lt / d))); cam.lookAt(-0.12, 1.05, -0.45);
      E.render(K.scene, cam, { ...KLOOK, focus: cam.position.distanceTo(V3(-0.12, 1.05, -0.45)) }); blit();
      pill('قائد', 300, 980, eob(seg(lt, leader, leader + 0.3)), '#FFD43B', 'rgba(12,14,20,0.8)', 58);
      pill('رسول سريع', 780, 980, eob(seg(lt, leader + 0.5, leader + 0.8)), '#8FE8F5', 'rgba(12,14,20,0.8)', 54);
      pill('فريق واحد لا ينفصل', 540, 1140, eob(seg(lt, team, team + 0.3)), '#FFFFFF', 'rgba(12,14,20,0.85)', 54);
      label('دماغ + حبل شوكي', 660, 330, ...screen(V3(-0.15, 1.55, -0.45), cam), eob(seg(lt, never, never + 0.3)));
    } });
    cue(st, 'whoosh'); cue(Wd('قائد', 10), 'pop'); cue(Wd('فريق', 10), 'pop'); cue(Wd('ينفصل', 10), 'sparkle', { dur: 0.7, gain: 0.5 }); }

  // S11 brain: organ duel ends in a tie — recap
  { const st = cut(11), duel = Wd('الأعضاء', 11) - st, tie = Wd('بتعادل', 11) - st, ros = Wd('والرسول', 11) - st;
    add({ id: 'S11', at: st, note: 'x-ray recap: four fact pills, tie', draw(lt, d, t, blit) {
      resetNS(ns); xh.pose({ head: [3, 8, 0] });
      setSignals(ns, lt, 'loop', 0.6, 1.0);
      ns.bm.emissiveIntensity = 0.9; ns.cm.emissiveIntensity = 1.9;
      cam.position.copy(lerpV(V3(-0.5, 1.5, 3.3), V3(-0.2, 1.3, 2.6), eio(lt / d))); cam.lookAt(0, 1.05, 0); xRender(); blit();
      pill('دماغ يقرر', 280, 980, eob(seg(lt, duel, duel + 0.3)), '#FFFFFF', 'rgba(12,14,20,0.8)', 52);
      pill('حبل يوصل', 800, 980, eob(seg(lt, duel + 0.5, duel + 0.8)), '#FFD43B', 'rgba(12,14,20,0.8)', 52);
      pill('منعكس سريع', 280, 1115, eob(seg(lt, tie, tie + 0.3)), '#8FE8F5', 'rgba(12,14,20,0.8)', 52);
      pill('تعادل القائد والرسول', 540, 270, eob(seg(lt, ros, ros + 0.3)), '#FFD43B', 'rgba(12,14,20,0.85)', 54);
    } });
    cue(st, 'whoosh'); cue(Wd('الأعضاء', 11), 'pop'); cue(Wd('بتعادل', 11), 'pop'); cue(Wd('بتعادل', 11) + 0.4, 'sparkle', { dur: 0.8, gain: 0.5 }); }

  // S12 brand end over soft x-ray nervous system
  { const st = cut(12), sub = Wd('اشتركوا', 12) - st, app = Wd('تطبيق', 12) - st, bio = Wd('بالبايو', 12) - st;
    add({ id: 'S12', at: st, note: 'brand end: subscribe pills over nervous system', draw(lt, d, t, blit) {
      resetNS(ns); setSignals(ns, lt, 'loop', 0.5, 0.9);
      ns.g.rotation.y = lerp(-0.2, 0.25, eio(lt / d));
      cam.position.copy(lerpV(V3(0.2, 1.5, 3.6), V3(0.05, 1.35, 2.9), eio(lt / d))); cam.lookAt(0, 1.05, 0);
      xRender({ bloom: 0.38 }); blit();
      pill('اشتركوا بالقناة', 540, 420, eob(seg(lt, sub, sub + 0.3)), '#FFD43B', 'rgba(12,14,20,0.85)', 72);
      pill('تطبيق ميد برو', 540, 580, eob(seg(lt, app, app + 0.3)), '#FFFFFF', 'rgba(12,14,20,0.85)', 72);
      pill('الرابط بالبايو', 540, 730, eob(seg(lt, bio, bio + 0.3)), '#8FE8F5', 'rgba(12,14,20,0.85)', 60);
      pill('Med Pro', 540, 270, eob(seg(lt, app + 1.4, app + 1.7)) * (lt > bio ? 1 + 0.05 * Math.sin(lt * 5) : 1), '#FFD43B', 'rgba(12,14,20,0.85)', 60);
    } });
    cue(st, 'whoosh'); cue(Wd('اشتركوا', 12), 'pop'); cue(Wd('تطبيق', 12), 'pop'); cue(Wd('تطبيق', 12) + 0.3, 'sparkle', { dur: 0.9, gain: 0.6 }); }

  return { shots: S, cues: CUES };
}
