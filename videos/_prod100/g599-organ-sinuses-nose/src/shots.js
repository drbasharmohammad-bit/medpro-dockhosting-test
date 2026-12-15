// g599 nose vs sinuses — Deep Dive 3D. Three worlds: real breathing -> x-ray skull -> nasal macro.
// Skull: translucent cranium + gold sinus cavities (frontal/ethmoid/maxillary/sphenoid) + nasal passage with airflow particles.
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

  // ---------- skull model ----------
  const boneMat = new THREE.MeshStandardMaterial({ color: '#CFE9F5', emissive: '#7FDDF2', emissiveIntensity: 0.12, roughness: 0.4, transparent: true, opacity: 0.38 });
  const sinusMat = () => new THREE.MeshStandardMaterial({ color: '#FFD43B', emissive: '#FFAA00', emissiveIntensity: 1.6, roughness: 0.3, transparent: true, opacity: 0.92 });
  const pinkMat = new THREE.MeshPhysicalMaterial({ color: '#E57A8A', roughness: 0.4, clearcoat: 0.7, emissive: '#7A2436', emissiveIntensity: 0.35 });
  const cyanMat = new THREE.MeshStandardMaterial({ color: '#4FD1E8', emissive: '#2AA9C4', emissiveIntensity: 1.4, roughness: 0.3 });

  function buildSkull() {
    const g = new THREE.Group();
    const cranium = new THREE.Mesh(mesh((p) => {
      let d = ellipsoid(p, [0, 0.16, -0.03], [0.3, 0.34, 0.32]);
      d = smin(d, ellipsoid(p, [0, -0.16, 0.1], [0.24, 0.2, 0.2]), 0.08);
      d = smin(d, ellipsoid(p, [0, -0.34, 0.13], [0.15, 0.1, 0.13]), 0.05);
      return d;
    }, [[-0.42, -0.5, -0.42], [0.42, 0.56, 0.36]], 0.02), boneMat);
    cranium.castShadow = true; g.add(cranium);
    // eye sockets (dark discs) + nose bridge hint
    const darkMat = new THREE.MeshStandardMaterial({ color: '#0B2238', roughness: 0.6 });
    for (const s of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.062, 20, 14), darkMat);
      eye.position.set(s * 0.11, -0.02, 0.27); eye.scale.set(1, 1.1, 0.5); g.add(eye);
    }
    // nasal cavity passage (glowing cyan channel, front-bottom -> back -> down)
    const nosePts = [[0, -0.3, 0.3], [0, -0.14, 0.24], [0, -0.02, 0.16], [0, -0.06, 0.0], [0, -0.16, -0.14], [0, -0.34, -0.16]];
    const noseTube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(nosePts.map((p) => V3(...p))), 32, 0.045, 10), cyanMat.clone());
    g.add(noseTube);
    // turbinate ridges inside nose (pink arcs)
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
      const tb = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.014, 8, 20, 2.4), pinkMat);
      tb.position.set(s * 0.045, -0.16 + i * 0.07, 0.17 - i * 0.03); tb.rotation.set(0.4, s * 0.5, s * 1.2); g.add(tb);
    }
    // sinuses
    const sinuses = [];
    const addSinus = (pos, scale, name) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 18), sinusMat());
      m.position.set(...pos); m.scale.set(...scale); m.userData.name = name; g.add(m); sinuses.push(m); return m;
    };
    for (const s of [-1, 1]) {
      addSinus([s * 0.1, 0.14, 0.22], [0.075, 0.09, 0.06], 'frontal');
      addSinus([s * 0.045, 0.0, 0.16], [0.04, 0.055, 0.05], 'ethmoid');
      addSinus([s * 0.17, -0.16, 0.16], [0.09, 0.1, 0.08], 'maxillary');
    }
    addSinus([0, -0.02, -0.06], [0.06, 0.06, 0.06], 'sphenoid');
    // ostia: small tubes maxillary -> nose
    const ostia = [];
    for (const s of [-1, 1]) {
      const o = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(s * 0.12, -0.1, 0.16), V3(s * 0.06, -0.08, 0.18), V3(s * 0.02, -0.1, 0.2)]), 12, 0.016, 8), cyanMat.clone());
      g.add(o); ostia.push(o);
    }
    // blockage plugs at ostia
    const plugs = [];
    for (const s of [-1, 1]) {
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.03, 16, 12), new THREE.MeshStandardMaterial({ color: '#D62839', emissive: '#8E1626', emissiveIntensity: 1.2, roughness: 0.4 }));
      p.position.set(s * 0.055, -0.085, 0.185); p.scale.setScalar(0.01); g.add(p); plugs.push(p);
    }
    // airflow particles along nose path
    const airCurve = new THREE.CatmullRomCurve3(nosePts.map((p) => V3(...p)));
    const airDots = [];
    for (let i = 0; i < 16; i++) {
      const d = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 8), new THREE.MeshBasicMaterial({ color: '#BFF3FF', transparent: true, opacity: 0.9 }));
      g.add(d); airDots.push(d);
    }
    // mucus droplets sinus -> ostium -> nose
    const mucusDots = [];
    for (let i = 0; i < 10; i++) {
      const d = new THREE.Mesh(new THREE.SphereGeometry(0.013, 10, 8), new THREE.MeshBasicMaterial({ color: '#FFE9A8', transparent: true, opacity: 0.95 }));
      g.add(d); mucusDots.push(d);
    }
    // resonance rings
    const rings = [];
    for (let i = 0; i < 3; i++) {
      const r = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.008, 8, 48), new THREE.MeshBasicMaterial({ color: '#FFD43B', transparent: true, opacity: 0 }));
      r.position.set(0, -0.05, 0.1); g.add(r); rings.push(r);
    }
    // pressure glow spheres (cheek/forehead pain)
    const painGlow = new THREE.Mesh(new THREE.SphereGeometry(0.4, 24, 18), new THREE.MeshBasicMaterial({ color: '#FF3B3B', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    painGlow.scale.set(1, 0.85, 0.8); painGlow.position.set(0, -0.05, 0.12); g.add(painGlow);
    return { g, sinuses, ostia, plugs, airCurve, airDots, mucusDots, rings, painGlow, noseTube };
  }

  const GOLD = new THREE.Color('#FFD43B'), GOLD_E = new THREE.Color('#FFAA00');
  const RED = new THREE.Color('#FF5A5A'), RED_E = new THREE.Color('#C81E2B');
  function setSinusState(sk, inflamed, glow) {
    sk.sinuses.forEach((m) => {
      m.material.color.copy(GOLD).lerp(RED, inflamed);
      m.material.emissive.copy(GOLD_E).lerp(RED_E, inflamed);
      m.material.emissiveIntensity = glow;
    });
  }
  function runAir(sk, t, speed = 1, visible = true) {
    sk.airDots.forEach((d, i) => {
      d.visible = visible;
      if (!visible) return;
      const u = (t * 0.22 * speed + i / sk.airDots.length) % 1;
      d.position.copy(sk.airCurve.getPoint(u));
      d.material.opacity = 0.35 + 0.6 * Math.sin(u * Math.PI);
    });
  }
  function runMucus(sk, t, visible = true) {
    sk.mucusDots.forEach((d, i) => {
      d.visible = visible;
      if (!visible) return;
      const s = i % 2 === 0 ? -1 : 1;
      const u = (t * 0.16 + i / sk.mucusDots.length) % 1;
      const from = V3(s * 0.17, -0.16, 0.16), mid = V3(s * 0.055, -0.085, 0.185), to = V3(0, -0.14, 0.2);
      const p = u < 0.5 ? lerpV(from, mid, u * 2) : lerpV(mid, to, (u - 0.5) * 2);
      d.position.copy(p);
    });
  }

  // ---------- worlds ----------
  const K = SETS.kitchen(E);
  const man = new Human({ skin: '#D99E76', shirt: '#3A7BD5', pants: '#2B3550', hair: '#1E140C' });
  man.group.position.set(0, 0, -0.55); man.group.rotation.y = 0.12; K.scene.add(man.group);
  // steam bowl + saline bottle on counter in front of man
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.1, 0.09, 24), new THREE.MeshStandardMaterial({ color: '#F2EEE6', roughness: 0.35 }));
  bowl.position.set(0.05, 0.98, -1.15); bowl.castShadow = true; K.scene.add(bowl);
  const steamDots = [];
  for (let i = 0; i < 14; i++) {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 8), new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.5 }));
    d.visible = false; K.scene.add(d); steamDots.push(d);
  }
  const bottle = new THREE.Group();
  const bBody = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.16, 18), new THREE.MeshStandardMaterial({ color: '#4FD1E8', roughness: 0.35 }));
  bBody.position.y = 0.08; bottle.add(bBody);
  const bCap = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.028, 0.07, 14), new THREE.MeshStandardMaterial({ color: '#F2F2F2', roughness: 0.4 }));
  bCap.position.y = 0.19; bottle.add(bCap);
  bottle.position.set(0.42, 0.95, -1.12); bottle.visible = false; K.scene.add(bottle);

  const X = SETS.xrayStage(E);
  const sk = buildSkull(); sk.g.position.set(0, 1.2, 0); X.scene.add(sk.g);
  const xh = new Human({ skin: '#E8B89A', shirt: '#C9566E', pants: '#3A4A6B', hair: '#241610' });
  xh.setBodyMaterial(SETS.xrayMaterial('#4FD1E8', 0.9)); xh.group.position.set(-1.2, 0, -0.7); xh.group.scale.setScalar(0.85); X.scene.add(xh.group);

  // macro nasal cavity scene
  const IS = new THREE.Scene(); IS.background = new THREE.Color('#2A0508'); IS.fog = new THREE.FogExp2('#3A070C', 0.09);
  IS.add(new THREE.HemisphereLight('#FF8A7A', '#300308', 1.0));
  const il = new THREE.PointLight('#FFB0A0', 10, 8, 1.5); il.position.set(0.4, 0.5, 1.2); IS.add(il);
  const wallMat = new THREE.MeshPhysicalMaterial({ color: '#E57A8A', roughness: 0.45, clearcoat: 0.7, emissive: '#5A1420', emissiveIntensity: 0.4 });
  for (const s of [-1, 1]) {
    const wall = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 18), wallMat);
    wall.scale.set(0.5, 1.1, 1.4); wall.position.set(s * 0.85, 0, -0.3); IS.add(wall);
    for (let i = 0; i < 3; i++) {
      const tb = new THREE.Mesh(mesh((p) => capsule(p, [0, 0, -0.5], [0, 0, 0.5], 0.09, 0.07), [[-0.14, -0.14, -0.62], [0.14, 0.14, 0.62]], 0.02), wallMat);
      tb.position.set(s * 0.42, -0.25 + i * 0.25, -0.2); IS.add(tb);
    }
  }
  const cilia = [];
  const cilMat = new THREE.MeshStandardMaterial({ color: '#F29AA7', roughness: 0.5, emissive: '#7A2436', emissiveIntensity: 0.3 });
  for (let i = 0; i < 40; i++) {
    const s = i % 2 === 0 ? -1 : 1;
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.09, 6), cilMat);
    c.position.set(s * (0.38 + (i % 5) * 0.015), -0.45 + Math.floor(i / 2) % 10 * 0.1, -0.6 + (i % 7) * 0.18);
    c.rotation.z = s * Math.PI / 2.4; IS.add(c); cilia.push(c);
  }
  const mucusLayer = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 1.8), new THREE.MeshPhysicalMaterial({ color: '#FFE9A8', transparent: true, opacity: 0.35, roughness: 0.2, side: THREE.DoubleSide }));
  mucusLayer.rotation.x = -Math.PI / 2; mucusLayer.position.set(0, -0.52, -0.2); IS.add(mucusLayer);
  const dustDots = [];
  for (let i = 0; i < 18; i++) {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), new THREE.MeshStandardMaterial({ color: '#C98F52', roughness: 0.8 }));
    IS.add(d); dustDots.push(d);
  }

  const breathe = (t, amp = 1, rate = 1) => {
    const br = Math.sin(t * 1.6 * rate) * amp;
    man.pose({ spine: [2 + br * 1.5, 0, 0], head: [-4 - br * 2, 0, 0], shL: [8, 0, 7], shR: [8, 0, 7], elL: 14, elR: 14, lid: 0.05 });
    if (man.parts[0]) man.parts[0].scale.set(1 + br * 0.03, 1, 1 + br * 0.05);
    man.group.updateMatrixWorld(true);
  };
  const resetSkull = () => {
    setSinusState(sk, 0, 1.6);
    sk.plugs.forEach((p) => p.scale.setScalar(0.01));
    sk.painGlow.material.opacity = 0;
    sk.rings.forEach((r) => { r.material.opacity = 0; });
    sk.noseTube.material.emissiveIntensity = 1.4;
    sk.g.rotation.set(0, 0, 0);
  };
  const xRender = (look) => E.render(X.scene, cam, { ...XLOOK, focus: cam.position.distanceTo(V3(0, 1.2, 0)), ...look });
  const headPt = (x, y, z) => V3(x, 1.2 + y, z);
  const orbit = (a0, a1, lt, d, r = 2.6, y = 1.3) => {
    const a = lerp(a0, a1, eio(lt / d));
    cam.position.set(Math.sin(a) * r, y, Math.cos(a) * r * 0.85 + 0.4); cam.lookAt(0, 1.15, 0);
  };

  // S0 real: man breathes proudly, sinuses protest
  { const st = cut(0);
    add({ id: 'S00', at: st, note: 'real: man breathes, proud nose pill, protest mark', draw(lt, d, t, blit) {
      breathe(t, 1.2, 1.1); bottle.visible = false; steamDots.forEach((s) => s.visible = false);
      cam.position.copy(lerpV(V3(0.1, 1.5, 2.2), V3(-0.1, 1.38, 1.6), eio(lt / d))); cam.lookAt(0, 1.25, -0.55);
      E.render(K.scene, cam, { ...KLOOK, focus: cam.position.distanceTo(V3(0, 1.25, -0.55)) }); blit();
      pill('أنف يتنفس بفخر', 540, 1160, eob(seg(lt, wAt('يتنفس', 0) - st, wAt('يتنفس', 0) - st + 0.3)), '#8FE8F5');
      pill('؟', 820, 360, eob(seg(lt, wAt('باعتراض', 0) - st, wAt('باعتراض', 0) - st + 0.3)), '#FFD43B', 'rgba(12,14,20,0.8)', 90);
    } });
    cue(st, 'whoosh'); cue(wAt('يتنفس', 0), 'pop', { gain: 0.6 }); cue(wAt('باعتراض', 0), 'boing', { gain: 0.5 }); }

  // S1 x-ray: nose passage glows, air flows in; humidify/warm/filter pills
  { const st = cut(1);
    add({ id: 'S01', at: st, note: 'x-ray skull, nose channel glows, air particles stream in', draw(lt, d, t, blit) {
      resetSkull(); setSinusState(sk, 0, 0.7);
      sk.noseTube.material.emissiveIntensity = 2.2 + 0.5 * Math.sin(t * 4);
      runAir(sk, t, 1.2, true); runMucus(sk, t, false);
      xh.pose({ spine: [2, 0, 0], head: [4, 6, 0] });
      orbit(-0.35, -0.08, lt, d); xRender(); blit();
      label('الأنف · Nose', 720, 380, ...screen(headPt(0, -0.14, 0.24), cam), eob(seg(lt, wAt('الأنف', 1) - st, wAt('الأنف', 1) - st + 0.3)));
      pill('ترطيب', 270, 1130, eob(seg(lt, wAt('أرطب', 1) - st, wAt('أرطب', 1) - st + 0.3)), '#8FE8F5', 'rgba(12,14,20,0.8)', 52);
      pill('تدفئة', 540, 1130, eob(seg(lt, wAt('وأدفئه', 1) - st, wAt('وأدفئه', 1) - st + 0.3)), '#FFD43B', 'rgba(12,14,20,0.8)', 52);
      pill('تنقية', 810, 1130, eob(seg(lt, wAt('وأنقيه', 1) - st, wAt('وأنقيه', 1) - st + 0.3)), '#FFFFFF', 'rgba(12,14,20,0.8)', 52);
    } });
    cue(st, 'whoosh'); cue(wAt('الأنف', 1), 'sparkle', { dur: 0.7, gain: 0.5 }); cue(wAt('وأنقيه', 1), 'pop', { gain: 0.5 }); }

  // S2 x-ray: sinuses glow gold, lighter skull + resonance
  { const st = cut(2);
    add({ id: 'S02', at: st, note: 'sinuses glow gold, weight and resonance pills', draw(lt, d, t, blit) {
      resetSkull();
      const g = eio(seg(lt, wAt('الجيوب', 2) - st, wAt('الجيوب', 2) - st + 0.7));
      setSinusState(sk, 0, 0.7 + 1.8 * g + 0.3 * Math.sin(t * 4));
      runAir(sk, t, 0.8, true); runMucus(sk, t, false);
      orbit(0.3, 0.05, lt, d); xRender(); blit();
      label('الجيوب الأنفية · Sinuses', 700, 360, ...screen(headPt(0.17, -0.16, 0.16), cam), eob(seg(lt, wAt('الجيوب', 2) - st, wAt('الجيوب', 2) - st + 0.3)));
      pill('وزن أخف', 300, 1150, eob(seg(lt, wAt('وزن', 2) - st, wAt('وزن', 2) - st + 0.3)), '#FFD43B', 'rgba(12,14,20,0.8)', 54);
      pill('رنين الصوت', 790, 1150, eob(seg(lt, wAt('وأرنن', 2) - st, wAt('وأرنن', 2) - st + 0.3)), '#8FE8F5', 'rgba(12,14,20,0.8)', 54);
    } });
    cue(st, 'whoosh'); cue(wAt('الجيوب', 2), 'sparkle', { dur: 0.8, gain: 0.5 }); cue(wAt('وأرنن', 2), 'pop', { gain: 0.5 }); }

  // S3 macro: cilia + mucus trap dust and germs
  { const st = cut(3);
    add({ id: 'S03', at: st, note: 'nasal macro: cilia wave, dust sticks to mucus layer', draw(lt, d, t, blit) {
      cilia.forEach((c, i) => { c.rotation.x = Math.sin(t * 6 + i * 0.7) * 0.35; });
      dustDots.forEach((dd, i) => {
        const u = (t * 0.12 + i / dustDots.length) % 1;
        const stuck = u > 0.55;
        dd.position.set(Math.sin(i * 2.7) * 0.25, stuck ? -0.48 : 0.3 - u * 0.75, 0.5 - u * 1.2);
        dd.scale.setScalar(stuck ? 1.25 : 1);
      });
      cam.position.copy(lerpV(V3(0, 0.15, 1.6), V3(0.15, 0.05, 1.1), eio(lt / d))); cam.lookAt(0, -0.1, -0.3);
      E.render(IS, cam, { ...ILOOK, focus: cam.position.distanceTo(V3(0, -0.1, -0.3)) }); blit();
      label('شعيرات ومخاط · Cilia & mucus', 660, 370, 540, 700, eob(seg(lt, wAt('شعيراتي', 3) - st, wAt('شعيراتي', 3) - st + 0.3)));
      pill('يحبسان الغبار والجراثيم', 540, 1180, eob(seg(lt, wAt('الغبار', 3) - st, wAt('الغبار', 3) - st + 0.3)), '#FFD43B', 'rgba(12,14,20,0.8)', 52);
    } });
    cue(st, 'whoosh'); cue(wAt('شعيراتي', 3), 'pop', { gain: 0.5 }); cue(wAt('الغبار', 3), 'plop', { gain: 0.5 }); }

  // S4 x-ray: mucus drains through small ostia into the nose
  { const st = cut(4);
    add({ id: 'S04', at: st, note: 'mucus droplets flow sinus -> ostium -> nose', draw(lt, d, t, blit) {
      resetSkull(); setSinusState(sk, 0, 1.8);
      runAir(sk, t, 0.7, true); runMucus(sk, t, true);
      orbit(-0.2, 0.15, lt, d, 2.4); xRender(); blit();
      label('فتحات صغيرة · Ostia', 720, 380, ...screen(headPt(0.055, -0.085, 0.185), cam), eob(seg(lt, wAt('فتحات', 4) - st, wAt('فتحات', 4) - st + 0.3)));
      pill('تصريف مستمر', 540, 1170, eob(seg(lt, wAt('باستمرار', 4) - st, wAt('باستمرار', 4) - st + 0.3)), '#FFE9A8', 'rgba(12,14,20,0.8)', 54);
    } });
    cue(st, 'whoosh'); cue(wAt('يصرف', 4), 'slide', { dur: 1.2, gain: 0.5 }); cue(wAt('فتحات', 4), 'pop', { gain: 0.5 }); }

  // S5 x-ray: ostia block, sinuses inflame red
  { const st = cut(5);
    add({ id: 'S05', at: st, note: 'red plugs block ostia, sinuses turn red', draw(lt, d, t, blit) {
      resetSkull();
      const k = eio(seg(lt, wAt('انسدت', 5) - st, wAt('انسدت', 5) - st + 0.8));
      sk.plugs.forEach((p) => p.scale.setScalar(0.01 + k));
      setSinusState(sk, k, 1.6 + 0.5 * Math.sin(t * 5) * k);
      runAir(sk, t, 0.5, true); runMucus(sk, t, k < 0.5);
      orbit(0.25, -0.05, lt, d, 2.4); xRender(); blit();
      label('انسداد الفتحات', 700, 370, ...screen(headPt(0.055, -0.085, 0.185), cam), eob(seg(lt, wAt('انسدت', 5) - st, wAt('انسدت', 5) - st + 0.3)));
      pill('التهاب وألم وجه', 540, 1170, eob(seg(lt, wAt('التهبت', 5) - st, wAt('التهبت', 5) - st + 0.3)), '#FF8A8A', 'rgba(12,14,20,0.8)', 54);
    } });
    cue(st, 'whoosh'); cue(wAt('انسدت', 5), 'thud', { gain: 0.6 }); cue(wAt('التهبت', 5), 'alarm', { dur: 0.7, gain: 0.4 }); }

  // S6 x-ray close: pressure, cheek + forehead pain
  { const st = cut(6);
    add({ id: 'S06', at: st, note: 'inflamed sinuses pulse, cheek/forehead pain pills', draw(lt, d, t, blit) {
      resetSkull();
      sk.plugs.forEach((p) => p.scale.setScalar(1));
      setSinusState(sk, 1, 2.0 + 0.6 * Math.sin(t * 5));
      sk.painGlow.material.opacity = 0.22 + 0.12 * Math.sin(t * 5);
      runAir(sk, t, 0.4, true); runMucus(sk, t, false);
      orbit(-0.15, 0.1, lt, d, 2.1, 1.25); xRender(); blit();
      label('ألم خد · Cheek pain', 300, 420, ...screen(headPt(-0.17, -0.16, 0.16), cam), eob(seg(lt, wAt('خد', 6) - st, wAt('خد', 6) - st + 0.3)));
      label('ألم جبهة · Forehead pain', 760, 340, ...screen(headPt(0.1, 0.14, 0.22), cam), eob(seg(lt, wAt('وجبهة', 6) - st, wAt('وجبهة', 6) - st + 0.3)));
      pill('التهاب جيوب مزعج', 540, 1180, eob(seg(lt, wAt('مزعج', 6) - st, wAt('مزعج', 6) - st + 0.3)), '#FF8A8A', 'rgba(12,14,20,0.8)', 54);
    } });
    cue(st, 'whoosh'); cue(wAt('خد', 6), 'pop', { gain: 0.5 }); cue(wAt('وجبهة', 6), 'pop', { gain: 0.5 }); }

  // S7 real: steam + saline ease congestion
  { const st = cut(7);
    add({ id: 'S07', at: st, note: 'real: steam bowl + saline bottle, relief pills', draw(lt, d, t, blit) {
      breathe(t, 0.8, 0.8);
      bottle.visible = lt > wAt('ومحلول', 7) - st;
      steamDots.forEach((s, i) => {
        s.visible = true;
        const u = (t * 0.35 + i / steamDots.length) % 1;
        s.position.set(0.05 + Math.sin(u * 6 + i) * 0.05, 1.05 + u * 0.45, -1.15);
        s.scale.setScalar(0.6 + u * 1.6); s.material.opacity = 0.55 * (1 - u);
      });
      cam.position.copy(lerpV(V3(0.3, 1.45, 2.3), V3(0.15, 1.32, 1.7), eio(lt / d))); cam.lookAt(0.05, 1.05, -0.8);
      E.render(K.scene, cam, { ...KLOOK, focus: cam.position.distanceTo(V3(0.05, 1.05, -0.8)) }); blit();
      pill('بخار', 300, 1150, eob(seg(lt, wAt('بخار', 7) - st, wAt('بخار', 7) - st + 0.3)), '#FFFFFF', 'rgba(12,14,20,0.8)', 54);
      pill('محلول ملحي', 780, 1150, eob(seg(lt, wAt('ومحلول', 7) - st, wAt('ومحلول', 7) - st + 0.3)), '#8FE8F5', 'rgba(12,14,20,0.8)', 54);
      pill('يخففان الاحتقان', 540, 330, eob(seg(lt, wAt('الاحتقان', 7) - st, wAt('الاحتقان', 7) - st + 0.3)), '#FFD43B', 'rgba(12,14,20,0.8)', 54);
    } });
    cue(st, 'whoosh'); cue(wAt('بخار', 7), 'bubbles', { dur: 1.2, gain: 0.4 }); cue(wAt('ومحلول', 7), 'pop', { gain: 0.5 }); }

  // S8 x-ray: fever + severe pain need a doctor
  { const st = cut(8);
    add({ id: 'S08', at: st, note: 'inflamed sinuses, warning + doctor pill', draw(lt, d, t, blit) {
      resetSkull();
      sk.plugs.forEach((p) => p.scale.setScalar(1));
      setSinusState(sk, 1, 2.1 + 0.5 * Math.sin(t * 6));
      sk.painGlow.material.opacity = 0.25 + 0.1 * Math.sin(t * 6);
      runAir(sk, t, 0.4, true); runMucus(sk, t, false);
      orbit(0.2, -0.1, lt, d, 2.4); xRender(); blit();
      warning(290, 380, eob(seg(lt, wAt('وحمى', 8) - st, wAt('وحمى', 8) - st + 0.3)) * 0.9);
      pill('حمى وألم شديد', 680, 360, eob(seg(lt, wAt('شديد', 8) - st, wAt('شديد', 8) - st + 0.3)), '#FF8A8A', 'rgba(12,14,20,0.8)', 54);
      pill('تقييم طبيب', 540, 1170, eob(seg(lt, wAt('طبيب', 8) - st, wAt('طبيب', 8) - st + 0.3)), '#FFD43B', 'rgba(12,14,20,0.8)', 58);
    } });
    cue(st, 'whoosh'); cue(wAt('وحمى', 8), 'alarm', { dur: 0.8, gain: 0.4 }); cue(wAt('طبيب', 8), 'pop', { gain: 0.6 }); }

  // S9 x-ray: sinuses resonate the voice
  { const st = cut(9);
    add({ id: 'S09', at: st, note: 'resonance rings expand from sinuses on رنينًا', draw(lt, d, t, blit) {
      resetSkull(); setSinusState(sk, 0, 2.0 + 0.4 * Math.sin(t * 4));
      const rk = eio(seg(lt, wAt('رنينا', 9) - st, wAt('رنينا', 9) - st + 0.5));
      sk.rings.forEach((r, i) => {
        const u = (t * 0.5 + i / 3) % 1;
        r.scale.setScalar(0.5 + u * 1.8); r.material.opacity = rk * 0.7 * (1 - u);
        r.rotation.x = Math.PI / 2.6;
      });
      runAir(sk, t, 0.9, true); runMucus(sk, t, true);
      orbit(-0.3, 0.05, lt, d); xRender(); blit();
      label('رنين الصوت · Voice resonance', 690, 370, ...screen(headPt(0.17, -0.16, 0.16), cam), eob(seg(lt, wAt('رنينا', 9) - st, wAt('رنينا', 9) - st + 0.3)));
      pill('صوت أجمل ووضوح', 540, 1170, eob(seg(lt, wAt('ووضوحا', 9) - st, wAt('ووضوحا', 9) - st + 0.3)), '#FFD43B', 'rgba(12,14,20,0.8)', 54);
    } });
    cue(st, 'whoosh'); cue(wAt('رنينا', 9), 'sparkle', { dur: 1.0, gain: 0.5 }); }

  // S10 x-ray: gate + chambers, one breathing team
  { const st = cut(10);
    add({ id: 'S10', at: st, note: 'nose channel + sinuses glow together, team pill', draw(lt, d, t, blit) {
      resetSkull(); setSinusState(sk, 0, 1.9 + 0.3 * Math.sin(t * 4));
      sk.noseTube.material.emissiveIntensity = 2.0;
      runAir(sk, t, 1.0, true); runMucus(sk, t, true);
      orbit(0.25, -0.15, lt, d, 2.7); xRender(); blit();
      label('بوابة هواء · Air gate', 300, 400, ...screen(headPt(0, -0.2, 0.26), cam), eob(seg(lt, wAt('بوابة', 10) - st, wAt('بوابة', 10) - st + 0.3)));
      label('غرف رنين · Resonance chambers', 730, 340, ...screen(headPt(0.1, 0.14, 0.22), cam), eob(seg(lt, wAt('رنين', 10) - st, wAt('رنين', 10) - st + 0.3)));
      pill('فريق تنفس واحد', 540, 1170, eob(seg(lt, wAt('فريق', 10) - st, wAt('فريق', 10) - st + 0.3)), '#8FE8F5', 'rgba(12,14,20,0.8)', 56);
    } });
    cue(st, 'whoosh'); cue(wAt('بوابة', 10), 'pop', { gain: 0.5 }); cue(wAt('فريق', 10), 'sparkle', { dur: 0.8, gain: 0.5 }); }

  // S11 x-ray: the duel ends in a draw
  { const st = cut(11);
    add({ id: 'S11', at: st, note: 'balanced glow, draw pill on بتعادل', draw(lt, d, t, blit) {
      resetSkull();
      const bal = 0.5 + 0.5 * Math.sin(t * 2.2);
      setSinusState(sk, 0, 1.7 + 0.4 * bal);
      sk.noseTube.material.emissiveIntensity = 1.7 + 0.4 * (1 - bal);
      runAir(sk, t, 0.9, true); runMucus(sk, t, true);
      orbit(-0.2, 0.2, lt, d, 2.8); xRender(); blit();
      pill('تعادل البوابة والغرف', 540, 330, eob(seg(lt, wAt('بتعادل', 11) - st, wAt('بتعادل', 11) - st + 0.3)), '#FFD43B', 'rgba(12,14,20,0.85)', 60);
      pill('نزال الأعضاء', 540, 1170, eob(seg(lt, wAt('الأعضاء', 11) - st, wAt('الأعضاء', 11) - st + 0.3)), '#FFFFFF', 'rgba(12,14,20,0.8)', 54);
    } });
    cue(st, 'whoosh'); cue(wAt('بتعادل', 11), 'sparkle', { dur: 0.9, gain: 0.6 }); }

  // S12 brand end over soft x-ray skull
  { const st = cut(12);
    add({ id: 'S12', at: st, note: 'brand end: subscribe pills over soft x-ray skull', draw(lt, d, t, blit) {
      resetSkull(); setSinusState(sk, 0, 1.7);
      runAir(sk, t, 0.7, true); runMucus(sk, t, false);
      orbit(-0.15, 0.15, lt, d, 3.1, 1.35); xRender({ bloom: 0.35 }); blit();
      pill('اشتركوا بالقناة', 540, 420, eob(seg(lt, 0.15, 0.4)), '#FFD43B', 'rgba(12,14,20,0.85)', 72);
      pill('تطبيق ميد برو', 540, 580, eob(seg(lt, 0.6, 0.85)), '#FFFFFF', 'rgba(12,14,20,0.85)', 72);
      pill('الرابط بالبايو', 540, 730, eob(seg(lt, 1.05, 1.3)), '#8FE8F5', 'rgba(12,14,20,0.85)', 60);
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'sparkle', { gain: 0.6 }); }

  return { shots: S, cues: CUES };
}
