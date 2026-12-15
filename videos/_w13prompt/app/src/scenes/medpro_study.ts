// MED PRO — «ادرس مع ميد برو» hook (vertical 1080x1920 adaptation of prompt-to-motion).
// Every beat is cued by a spoken Arabic word (WT). Ivory/maroon/gold, no music (SFX only).
import * as THREE from 'three';
import type { Frame } from '../engine/scene';
import { W } from '../engine/gl';
import { ease, lerp, prog, pulse } from '../engine/util';
import { Stage } from '../kit/stage';
import { K, ST } from '../kit/camera';
import { WT, WE, LINE } from '../kit/words';
import { ShardCore, RadarFloor, dust, col, env, holoCard } from '../kit/world';

const SUBJECTS: [string, string][] = [
  ['قلبية', 'قلبية'], ['هضمية', 'هضمية'], ['غدية', 'غدية'],
  ['دموية', 'دموية'], ['نسائية', 'نسائية'], ['توليد', 'وتوليد'],
];
const CARD_A = [90, 150, 210, 270, 330, 30]; // ring angles, camera tracks each as named

function subjectFace(name: string, i: number) {
  return (c: CanvasRenderingContext2D, w: number, h: number) => {
    c.fillStyle = 'rgba(74,15,26,0.95)'; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(246,239,227,0.06)'; c.fillRect(0, 0, w, 84);
    c.font = '44px "ArSans-600"'; c.fillStyle = '#C9972B'; c.textAlign = 'left';
    c.fillText(`0${i + 1}`, 52, 60);
    c.textAlign = 'right'; c.fillStyle = 'rgba(246,239,227,0.65)';
    c.fillText('ادرس مع ميد برو', w - 52, 60);
    c.textAlign = 'center';
    let fs = 190; c.font = `${fs}px "Kufi-700"`;
    while (c.measureText(name).width > w - 140) { fs -= 6; c.font = `${fs}px "Kufi-700"`; }
    c.fillStyle = '#F6EFE3'; c.fillText(name, w / 2, h * 0.60);
    c.fillStyle = '#C9972B'; c.fillRect(w / 2 - 110, h * 0.74, 220, 9);
    c.textAlign = 'left';
  };
}

export default class MedproStudy extends Stage {
  core!: ShardCore;
  floor!: RadarFloor;
  dust!: THREE.Points;
  cards: { g: THREE.Group; mat: THREE.MeshBasicMaterial; frame: any; t: number }[] = [];

  build() {
    this.look = { bloom: 0.55, bloomThreshold: 1.35, bloomKnee: 0.5, bloomRadius: 0.8, halation: 0.06, vignette: 0.22, grain: 0.03, ca: 0.6 };
    this.core = new ShardCore(this.scene);
    this.floor = new RadarFloor(this.scene);
    this.dust = dust(this.scene);
    SUBJECTS.forEach(([name, word], i) => {
      const c = holoCard(2.05, 1.3, subjectFace(name, i), col('acid', 1.5));
      const p = ST(CARD_A[i]!, 4.3, 0.1);
      c.g.position.set(...p);
      c.g.lookAt(p[0] * 3, p[1], p[2] * 3);
      this.scene.add(c.g);
      this.cards.push({ ...c, t: WT(word) });
    });
    this.buildCamera();
    this.buildType();
  }

  buildCamera() {
    const Q = ease.inOutQuart, L = ease.linear, r = this.rig;
    const tForget = WT('وتنساها'), tMech = WT('الآلية'), tIntro = WT('ادرس');
    // hook: push in, crack on «وتنساها»
    r.add(K(0, 95, 23, 1.6, [0, -0.55, 0], 0, 42), K(tForget, 86, 14.5, 0.9, [0, -0.55, 0], 0, 45, ease.outCubic));
    r.add(K(tMech - 0.4, 80, 13.5, 0.8, [0, -0.55, 0], 0, 45, L));
    // intro: orbit wide as the core reassembles, numbers land
    r.add(K(tIntro + 0.3, 45, 15.5, 2.0, [0, -0.6, 0], 0, 46, Q), K(WT('المتصل'), 30, 14.5, 1.8, [0, -0.6, 0], 0, 46, L));
    // subjects: track each card on its word
    this.cards.forEach((c, i) => {
      const p = ST(CARD_A[i]!, 4.3 * 0.92, 0.1);
      r.add(K(c.t + 0.15, CARD_A[i]! - 2, 12.2, 0.7, p, 0, 45, Q));
      r.add(K((this.cards[i + 1]?.t ?? WE('وتوليد') + 0.5) - 0.15, CARD_A[i]! - 5, 11.8, 0.65, p, 0, 45, L));
    });
    // mechanism: crane up over the floor, chain pings
    r.add(K(WT('يبدأ') + 0.3, 10, 8.0, 10.5, [0, -1.6, 0], 0, 48, Q), K(WT('المتقطع'), -25, 8.6, 9.6, [0, -1.6, 0], 0, 48, L));
    // exam: close hero, slow orbit
    r.add(K(WT('ربط') + 0.3, 55, 12.5, 1.1, [0, -0.55, 0], 0, 45, Q), K(WT('الطلاب'), 38, 11.8, 1.0, [0, -0.55, 0], 0, 45, L));
    // confidence: push in on «فاهم»
    r.add(K(WT('هيك') + 0.3, 90, 14.5, 1.2, [0, -0.55, 0], 0, 45, Q), K(WT('فاهم') + 0.2, 88, 11.5, 0.9, [0, -0.55, 0], 0, 45, ease.outCubic));
    r.add(K(WT('حافظ') + 0.4, 86, 12, 1.0, [0, -0.55, 0], 0, 45, L));
    // cta/end: wide and calm
    r.add(K(WT('حمّل') + 0.3, 90, 16.5, 1.7, [0, -0.5, 0], 0, 45, Q),
          K(this.ctx.audio.duration, 94, 18.5, 1.9, [0, -0.5, 0], 0, 45, L));
  }

  buildType() {
    const u = this.ui, D = this.ctx.audio.duration, CX = W / 2;
    // hook
    u.kicker('تحفظ المعلومة اليوم…', CX, 300, WT('تحفظ'), WT('المشكلة') - 0.1, { align: 'center', size: 40, col: 'ash' });
    u.title([['وتنساها', 'signal']], CX, 420, 118, WT('وتنساها') - 0.05, WT('المشكلة') - 0.05, { align: 'center' });
    u.title([['يوم الامتحان؟', 'bone']], CX, 545, 100, WT('يوم') - 0.05, WT('المشكلة') - 0.05, { align: 'center' });
    u.kicker('المشكلة مو بذاكرتك', CX, 300, WT('المشكلة'), LINE('تحفظ').end + 0.35, { align: 'center', size: 40, col: 'ash' });
    u.title([['ما فهمت الآلية', 'signal']], CX, 460, 102, WT('فهمت') - 0.05, LINE('تحفظ').end + 0.35, { align: 'center' });
    this.punches.push([WT('وتنساها'), 0.03], [WT('الآلية'), 0.035]);
    this.flashes.push([WT('الآلية'), 0.14]);
    // intro
    u.kicker('ادرس مع ميد برو', CX, 280, WT('ادرس') - 0.1, LINE('ادرس').end + 0.35, { align: 'center', size: 44, col: 'signal' });
    u.title([['6 مواد كاملة', 'bone']], CX, 440, 112, WT('ست') - 0.05, WT('ومئتان') - 0.05, { align: 'center' });
    u.title([['237 درساً', 'signal']], CX, 460, 138, WT('ومئتان') - 0.05, LINE('ادرس').end + 0.35, { align: 'center' });
    u.body('شرحاً متصلاً يبني الفهم خطوة خطوة', CX, 545, 44, WT('الشرح') - 0.05, LINE('ادرس').end + 0.35, { align: 'center', col: 'ash' });
    this.punches.push([WT('ست'), 0.02], [WT('ومئتان'), 0.03]);
    // subjects
    u.kicker('ست مواد… شرح واحد متصل', CX, 280, WT('قلبية') - 0.1, LINE('قلبية').end + 0.35, { align: 'center', size: 40, col: 'signal' });
    this.cards.forEach((c) => this.punches.push([c.t, 0.012]));
    // mechanism
    u.kicker('كل درس يبدأ من الآلية', CX, 280, WT('كل') - 0.1, WT('كيف') - 0.1, { align: 'center', size: 42, col: 'signal' });
    u.title([['كيف يعمل الجسم؟', 'bone']], CX, 440, 90, WT('كيف') - 0.05, WT('ولماذا') - 0.05, { align: 'center' });
    u.title([['ولماذا يمرض؟', 'signal']], CX, 440, 96, WT('ولماذا') - 0.05, WT('وكيف') - 0.05, { align: 'center' });
    u.title([['وكيف تظهر الأعراض؟', 'bone']], CX, 440, 86, WT('وكيف') - 0.05, WT('فتترابط') - 0.05, { align: 'center' });
    u.body('فتترابط المعلومة… بدل الحفظ المتقطع', CX, 430, 52, WT('فتترابط') - 0.05, WE('المتقطع') + 0.35, { align: 'center', col: 'signal' });
    // exam
    u.pill('ربط مباشر بالامتحان', CX, 300, 40, WT('ربط') - 0.05, LINE('ومع').end + 0.35, { align: 'center', col: 'acid' });
    u.title([['ما الذي يُسأل عنه؟', 'bone']], CX, 480, 88, WT('ما', 1) - 0.05, WT('وكيف', 1) - 0.05, { align: 'center' });
    u.title([['وكيف يأتي السؤال؟', 'signal']], CX, 480, 90, WT('وكيف', 1) - 0.05, WT('وأين') - 0.05, { align: 'center' });
    u.title([['وأين يقع الطلاب؟', 'bone']], CX, 480, 92, WT('وأين') - 0.05, LINE('ومع').end + 0.35, { align: 'center' });
    // confidence
    u.kicker('هيك تدخل الامتحان واثقاً', CX, 300, WT('هيك') - 0.1, LINE('هيك').end + 0.35, { align: 'center', size: 42, col: 'ash' });
    u.title([['لأنك فاهم', 'signal']], CX, 450, 128, WT('لأنك') - 0.05, LINE('هيك').end + 0.35, { align: 'center' });
    u.title([['مو حافظ', 'bone']], CX, 585, 110, WT('مو', 2) - 0.05, LINE('هيك').end + 0.35, { align: 'center' });
    this.punches.push([WT('فاهم'), 0.035]);
    this.flashes.push([WT('فاهم'), 0.16]);
    // cta + end card
    u.title([['حمّل تطبيق', 'bone']], CX, 400, 112, WT('حمّل') - 0.05, WT('فالتطبيق') - 0.05, { align: 'center' });
    u.title([['ميد برو', 'signal']], CX, 530, 128, WT('ميد', 1) - 0.05, WT('فالتطبيق') - 0.05, { align: 'center' });
    u.body('وتابع قناتنا', CX, 635, 56, WT('وتابع') - 0.05, WT('فالتطبيق') - 0.05, { align: 'center', col: 'signal' });
    u.title([['Med Pro', 'signal']], CX, 430, 150, WT('فالتطبيق') - 0.05, D + 1, { align: 'center' });
    u.body('يتطوّر باستمرار ليكون رائداً', CX, 550, 50, WT('يتطوّر') - 0.05, D + 1, { align: 'center', col: 'bone' });
    u.body('على مستوى العالم', CX, 620, 50, WT('على') - 0.05, D + 1, { align: 'center', col: 'signal' });
    u.pill('حمّل التطبيق وتابع قناتنا', CX, 745, 38, WE('العالم') + 0.2, D + 1, { align: 'center', col: 'acid' });
    this.flashes.push([WT('رائداً'), 0.14]);
    this.hud = { from: 0.6, to: WT('حمّل') - 0.3 };
    this.captionsUntil = WE('العالم') + 0.3;
  }

  update(t: number, f: Frame) {
    const rms = f.a?.rms ?? 0;
    const tForget = WT('وتنساها'), tIntro = WT('ادرس'), tFahm = WT('فاهم');
    // core: whole -> cracks on «وتنساها» -> reassembles at intro -> calm glow to the end
    let ex = 0.36 * prog(t, tForget, tForget + 0.35, ease.outExpo);
    ex *= 1 - prog(t, tIntro - 0.2, tIntro + 1.4, ease.inOutCubic);
    ex = Math.max(ex, 0.12 * prog(t, WT('يبدأ'), WT('يبدأ') + 0.5) * (1 - prog(t, WT('فتترابط'), WT('فتترابط') + 1.2)));
    this.core.update(t, {
      explode: ex,
      glow: 0.85 + rms * 1.1 + 1.3 * pulse(t, WT('الآلية'), 0.3) + 1.3 * pulse(t, tFahm, 0.3) + 0.9 * pulse(t, WT('رائداً'), 0.4),
      glowScale: 0.9 + rms * 0.3,
      fade: 1,
      wire: 1 + 1.2 * pulse(t, tForget, 0.3),
      ringsIn: [0, 1, 2].map((i) => prog(t, 0.5 + i * 0.3, 2.2 + i * 0.3)),
    });
    // floor brightens for the mechanism crane shot; chain pings on the three questions
    this.floor.update(t, 0.55 + 0.7 * env(t, WT('يبدأ'), WE('المتقطع') + 0.6, 0.8, 0.8));
    this.floor.ping(0, -2, 1, WT('يعمل'));
    this.floor.ping(1, 0, 0, WT('يمرض'));
    this.floor.ping(2, 2, -1, WT('تظهر'), true);
    this.floor.ping(3, 0, 0, tFahm);
    this.dust.rotation.y = t * 0.02;
    // subject cards: pop on their word, stay through the line, fade before mechanism
    const t1 = LINE('قلبية').end + 0.7;
    this.cards.forEach((c, i) => {
      const v = env(t, c.t - 0.05, t1, 0.45, 0.5);
      const hot = prog(t, c.t - 0.05, c.t + 0.2) * (1 - 0.55 * prog(t, c.t + 1.0, c.t + 1.7));
      c.g.visible = v > 0.005;
      c.mat.opacity = v;
      c.frame.opacity = v;
      c.frame.color.copy(col('acid', 0.7 + 2.6 * hot));
      const s = lerp(0.55, 1, ease.outBack(prog(t, c.t - 0.05, c.t + 0.65))) * (1 + 0.05 * hot);
      c.g.scale.setScalar(s);
      void i;
    });
  }
}
