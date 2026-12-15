// MED PRO batch46 — prompt-to-motion original line, parametric scene.
// Every beat is cued by the spoken Arabic line timings (kit/words LINES);
// holo cards (chips/cards from data/cards.json) pop on their line, camera
// orbits station to station, Thmanyah fonts (brand Kufi/ArSans files replaced).
import * as THREE from 'three';
import type { Frame } from '../engine/scene';
import { W } from '../engine/gl';
import { ease, lerp, prog, pulse } from '../engine/util';
import { Stage } from '../kit/stage';
import { K, ST } from '../kit/camera';
import { LINES } from '../kit/words';
import { ShardCore, RadarFloor, dust, col, env, holoCard } from '../kit/world';
import CARDS from '@root/data/cards.json';

const D = CARDS as unknown as {
  coverW: string; coverQ: string; series: string;
  chips: [string, string][]; cards: [string, string][]; characters: [string, string];
};
const ITEMS: [string, string][] = [...D.chips, ...D.cards];
const CARD_A = [90, 135, 180, 225, 270, 315, 0, 45];

function cardFace(name: string, sub: string, i: number) {
  return (c: CanvasRenderingContext2D, w: number, h: number) => {
    c.fillStyle = 'rgba(74,15,26,0.95)'; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(246,239,227,0.06)'; c.fillRect(0, 0, w, 84);
    c.font = '44px "ArSans-600"'; c.fillStyle = '#C9972B'; c.textAlign = 'left';
    c.fillText(`0${i + 1}`, 52, 60);
    c.textAlign = 'right'; c.fillStyle = 'rgba(246,239,227,0.65)';
    c.fillText(D.series, w - 52, 60);
    c.textAlign = 'center';
    let fs = 150; c.font = `${fs}px "Kufi-700"`;
    while (c.measureText(name).width > w - 120 && fs > 60) { fs -= 6; c.font = `${fs}px "Kufi-700"`; }
    c.fillStyle = '#F6EFE3'; c.fillText(name, w / 2, h * 0.52);
    c.font = '64px "ArSans-600"'; c.fillStyle = '#F2C14E';
    c.fillText(sub, w / 2, h * 0.74);
    c.fillStyle = '#C9972B'; c.fillRect(w / 2 - 110, h * 0.84, 220, 9);
    c.textAlign = 'left';
  };
}

export default class MedproBatch46 extends Stage {
  core!: ShardCore;
  floor!: RadarFloor;
  dust!: THREE.Points;
  cards: { g: THREE.Group; mat: THREE.MeshBasicMaterial; frame: any; t: number }[] = [];

  build() {
    this.look = { bloom: 0.55, bloomThreshold: 1.35, bloomKnee: 0.5, bloomRadius: 0.8, halation: 0.06, vignette: 0.22, grain: 0.03, ca: 0.6 };
    this.core = new ShardCore(this.scene);
    this.floor = new RadarFloor(this.scene);
    this.dust = dust(this.scene);
    ITEMS.forEach(([name, sub], i) => {
      const c = holoCard(2.05, 1.3, cardFace(name, sub, i), col('acid', 1.5));
      const p = ST(CARD_A[i]!, 4.3, 0.1);
      c.g.position.set(...p);
      c.g.lookAt(p[0] * 3, p[1], p[2] * 3);
      this.scene.add(c.g);
      this.cards.push({ ...c, t: LINES[Math.min(i + 1, LINES.length - 1)]!.start });
    });
    this.buildCamera();
    this.buildType();
  }

  buildCamera() {
    const Q = ease.inOutQuart, L = ease.linear, r = this.rig;
    const t0 = LINES[0]!.start, tCta = LINES[12]!.start;
    r.add(K(0, 95, 23, 1.6, [0, -0.55, 0], 0, 42), K(t0 + 1.2, 86, 14.5, 0.9, [0, -0.55, 0], 0, 45, ease.outCubic));
    this.cards.forEach((c, i) => {
      const p = ST(CARD_A[i]!, 4.3 * 0.92, 0.1);
      r.add(K(c.t + 0.15, CARD_A[i]! - 2, 12.2, 0.7, p, 0, 45, Q));
      r.add(K((this.cards[i + 1]?.t ?? LINES[10]!.start) - 0.15, CARD_A[i]! - 5, 11.8, 0.65, p, 0, 45, L));
    });
    r.add(K(LINES[10]!.start, 55, 12.5, 1.1, [0, -0.55, 0], 0, 45, Q), K(LINES[11]!.start, 38, 11.8, 1.0, [0, -0.55, 0], 0, 45, L));
    r.add(K(tCta + 0.3, 90, 16.5, 1.7, [0, -0.5, 0], 0, 45, Q),
          K(this.ctx.audio.duration, 94, 18.5, 1.9, [0, -0.5, 0], 0, 45, L));
  }

  buildType() {
    const u = this.ui, Dd = this.ctx.audio.duration, CX = W / 2;
    u.kicker(D.series, CX, 280, LINES[0]!.start, LINES[1]!.start - 0.1, { align: 'center', size: 44, col: 'signal' });
    u.title([[D.coverW, 'bone']], CX, 440, 104, LINES[0]!.start, LINES[1]!.start - 0.1, { align: 'center' });
    u.body(D.coverQ, CX, 560, 52, LINES[0]!.start + 0.3, LINES[1]!.start - 0.1, { align: 'center', col: 'ash' });
    ITEMS.forEach(([name, sub], i) => {
      const t0 = LINES[i + 1]!.start, t1 = LINES[i + 2]!.start - 0.1;
      u.kicker(`${D.characters[i % 2]} — ${D.series}`, CX, 280, t0, t1, { align: 'center', size: 40, col: 'signal' });
      u.title([[name, 'bone']], CX, 440, 92, t0, t1, { align: 'center' });
      u.body(sub, CX, 550, 50, t0 + 0.25, t1, { align: 'center', col: 'ash' });
      this.punches.push([t0, 0.014]);
    });
    u.kicker('الخلاصة العملية', CX, 280, LINES[10]!.start, LINES[12]!.start - 0.1, { align: 'center', size: 42, col: 'signal' });
    u.title([[D.chips[3]![0], 'bone']], CX, 440, 96, LINES[11]!.start, LINES[12]!.start - 0.1, { align: 'center' });
    u.body(D.chips[3]![1], CX, 550, 52, LINES[11]!.start + 0.25, LINES[12]!.start - 0.1, { align: 'center', col: 'ash' });
    const tCta = LINES[12]!.start;
    u.title([['اشتركوا بالقناة!', 'signal']], CX, 420, 104, tCta, Dd + 1, { align: 'center' });
    u.title([['تابع قناة ميد برو', 'bone']], CX, 560, 96, tCta + 0.4, Dd + 1, { align: 'center' });
    u.body('التطبيق موجود في البايو — حمّل Med Pro', CX, 680, 48, tCta + 0.8, Dd + 1, { align: 'center', col: 'signal' });
    u.pill('Med Pro • تابع قناة ميد برو', CX, 800, 38, tCta + 1.0, Dd + 1, { align: 'center', col: 'acid' });
    this.flashes.push([tCta, 0.14]);
    this.hud = { from: 0.6, to: tCta - 0.3 };
    this.captionsUntil = Dd + 1;
  }

  update(t: number, f: Frame) {
    const rms = f.a?.rms ?? 0;
    const t0 = LINES[0]!.start, tCta = LINES[12]!.start;
    let ex = 0.30 * prog(t, t0, t0 + 0.6, ease.outExpo);
    ex *= 1 - prog(t, LINES[1]!.start, LINES[1]!.start + 1.4, ease.inOutCubic);
    this.core.update(t, {
      explode: ex,
      glow: 1.32 + rms * 2.05 + 1.2 * pulse(t, tCta, 0.4),
      glowScale: 0.9 + rms * 0.3,
      fade: 1,
      wire: 1 + 1.0 * pulse(t, t0, 0.4),
      ringsIn: [0, 1, 2].map((i) => prog(t, 0.16 + i * 0.11, 1.05 + i * 0.11)),
    });
    this.floor.update(t, 0.55 + 0.7 * env(t, LINES[1]!.start, LINES[11]!.end, 0.8, 0.8));
    this.floor.ping(0, -2, 1, LINES[2]!.start);
    this.floor.ping(1, 0, 0, LINES[5]!.start);
    this.floor.ping(2, 2, -1, LINES[8]!.start, true);
    this.dust.rotation.y = t * 0.02;
    const t1 = LINES[10]!.start + 0.5;
    this.cards.forEach((c) => {
      const v = env(t, c.t - 0.05, t1, 0.45, 0.5);
      const hot = prog(t, c.t - 0.05, c.t + 0.2) * (1 - 0.55 * prog(t, c.t + 1.0, c.t + 1.7));
      c.g.visible = v > 0.005;
      c.mat.opacity = v;
      c.frame.opacity = v;
      c.frame.color.copy(col('acid', 0.7 + 4.5 * hot));
      const s = lerp(0.55, 1, ease.outBack(prog(t, c.t - 0.05, c.t + 0.65))) * (1 + 0.05 * hot);
      c.g.scale.setScalar(s);
    });
  }
}
