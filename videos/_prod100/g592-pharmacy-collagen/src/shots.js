// g592-pharmacy-collagen — Inside Out. 13 shots, reveals on Wd() word times.
// Cast: دكتور ميدبرو (M) · زقزوق heroine (F). X-ray subject: skin layers / collagen fibers.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, bigText } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const bg = () => { ctx.fillStyle = C.bg; ctx.fillRect(-300, -300, W + 600, H + 600); };

  // S0 hook: pink collagen jar promises youth
  {
    const st = cut(0), jar = Wd('كولاجين', 0) - st, young = Wd('عشرينية', 0) - st;
    add({ id: 'S0', at: st, cam: [540, 780], note: 'collagen jar pops on كولاجين, sparkle promise on عشرينية',
      draw(lt) {
        K.room();
        const p = eob(seg(lt, jar, jar + 0.4));
        ctx.save(); ctx.translate(380, 720); ctx.scale(p, p); ctx.translate(-380, -720);
        K.collagenJar(380, 720, 1.15); ctx.restore();
        K.woman({ x: 800, y: 900, s: 1.0, eyes: lt > young ? 'wide' : 'n', brow: lt > young ? 1 : 0.2, mouth: lt > young ? 'o' : 'smile', look: -1 });
        if (lt > young) { K.burst(380, 520, 2.2, clamp(1 - (lt - young) * 1.2)); K.pill('بشرة عشرينية؟', 380, 300, 56, C.ink, C.yellow, eob(seg(lt, young, young + 0.3))); }
      } });
    cue(st + jar, 'pop'); cue(st + young, 'sparkle', { dur: 0.9 });
  }

  // S1 doctor: collagen builds skin/bone/tendon (x-ray skin)
  {
    const st = cut(1), prot = Wd('بروتين', 1) - st, skin = Wd('جلدك', 1) - st;
    add({ id: 'S1', at: st, cam: [540, 740], zoom: 0.2, note: 'x-ray skin layers, fibers glow on بروتين, label جلد وعظم ووتر',
      draw(lt, d, t) {
        K.xray(t);
        K.skinLayers(540, 720, 1.35, 0, eio(seg(lt, prot, prot + 0.6)));
        K.tag('الكولاجين · Collagen', 540, 300, 540, 600, 56, lt > prot ? eob(seg(lt, prot, prot + 0.3)) : 0);
        K.pill('جلد · عظم · وتر', 540, 1070, 58, C.ink, C.yellow, lt > skin ? eob(seg(lt, skin, skin + 0.3)) : 0);
        K.doctor({ x: 855, y: 1050, s: 0.62, mouth: 'smile', brow: 0.3 });
      } });
    cue(st, 'whoosh'); cue(st + prot, 'pop'); cue(st + skin, 'pop');
  }

  // S2 زقزوق: powder restores youth?
  {
    const st = cut(2), pow = Wd('مسحوق', 2) - st, youth = Wd('شباب', 2) - st;
    add({ id: 'S2', at: st, cam: [540, 780], note: 'heroine scoops powder, hopeful glow + ؟ on شباب',
      draw(lt) {
        K.room();
        K.woman({ x: 380, y: 880, s: 1.05, arm: K.armPose(K.ARM.down, K.ARM.mouth, eio(seg(lt, pow, pow + 0.5))), eyes: 'wide', brow: 0.8, mouth: 'o' });
        K.collagenJar(760, 700, 0.95);
        if (lt > youth) { bigText('؟', 760, 330, 180, C.yellow, 0.1, eob(seg(lt, youth, youth + 0.25))); K.burst(760, 330, 2, clamp(1 - (lt - youth) * 1.4)); }
      } });
    cue(st, 'whoosh'); cue(st + pow, 'pop'); cue(st + youth, 'boing', { gain: 0.6 });
  }

  // S3 digested to amino acids; evidence limited
  {
    const st = cut(3), dig = Wd('يهضم', 3) - st, ev = Wd('محدودة', 3) - st;
    add({ id: 'S3', at: st, cam: [540, 740], zoom: 0.18, note: 'x-ray gut: amino chain splits on يهضم; محدودة pill',
      draw(lt, d, t) {
        K.xray(t);
        K.gutTube(760, t, 240);
        K.aminoChain(540, 740, 1.25, eio(seg(lt, dig, dig + 1.2)));
        K.tag('أحماض أمينية · Amino acids', 540, 320, 540, 640, 52, lt > dig + 0.4 ? eob(seg(lt, dig + 0.4, dig + 0.7)) : 0);
        K.pill('أدلة محدودة', 540, 1080, 60, C.red, C.white, lt > ev ? eob(seg(lt, ev, ev + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + dig, 'slide', { dur: 1.0 }); cue(st + ev, 'pop');
  }

  // S4 from natural food?
  {
    const st = cut(4), food = Wd('طعامي', 4) - st;
    add({ id: 'S4', at: st, cam: [540, 780], note: 'heroine points at food icons, ؟ on طعامي',
      draw(lt) {
        K.room();
        K.woman({ x: 380, y: 900, s: 1.0, arm: K.armPose(K.ARM.down, K.ARM.point, eio(seg(lt, 0.2, 0.6))), finger: -0.2 + Math.sin(lt * 9) * 0.15, eyes: 'wide', brow: 0.9, mouth: 'o' });
        K.fishIcon(760, 520, 1.1); K.eggIcon(760, 760, 1.0);
        if (lt > food) bigText('؟', 760, 300, 170, C.yellow, -0.08, eob(seg(lt, food, food + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + food, 'boing', { gain: 0.5 });
  }

  // S5 protein foods + vitamin C help build
  {
    const st = cut(5), prot = Wd('بروتين', 5) - st, vit = Wd('وفيتامين', 5) - st;
    add({ id: 'S5', at: st, cam: [540, 760], note: 'foods build skin fibers on بروتين; vitamin C sparkle',
      draw(lt) {
        bg();
        K.fishIcon(300, 430, 1.0); K.eggIcon(540, 430, 0.95); K.bean(790, 430, 1.5, 0.4);
        K.skinLayers(540, 850, 1.15, 0, eio(seg(lt, prot, prot + 0.7)));
        K.pill('بروتين كافٍ', 300, 640, 54, C.ink, C.white, lt > prot ? eob(seg(lt, prot, prot + 0.3)) : 0);
        K.pill('فيتامين ج · Vitamin C', 770, 640, 50, C.leaf, C.white, lt > vit ? eob(seg(lt, vit, vit + 0.3)) : 0);
        if (lt > vit) K.burst(540, 850, 2.2, clamp(1 - (lt - vit) * 1.1));
      } });
    cue(st, 'whoosh'); cue(st + prot, 'pop'); cue(st + vit, 'sparkle', { dur: 0.9 });
  }

  // S6 sun + late nights break collagen?
  {
    const st = cut(6), sun = Wd('والشمس', 6) - st, brk = Wd('يكسران', 6) - st;
    add({ id: 'S6', at: st, cam: [540, 780], note: 'sun beats down, heroine worried, ؟ on يكسران',
      draw(lt) {
        K.room();
        K.sunIcon(320, 420, 1.3, 0.7 + 0.3 * Math.sin(lt * 6));
        K.woman({ x: 760, y: 900, s: 1.0, eyes: 'wide', brow: 1, mouth: 'o', look: -1 });
        if (lt > brk) { bigText('؟', 760, 340, 170, C.yellow, 0.1, eob(seg(lt, brk, brk + 0.25))); K.shockLines(760, 520, 180, clamp((lt - brk) * 5)); }
        K.pill('سهر', 320, 640, 56, C.ink, C.white, lt > sun ? eob(seg(lt, sun, sun + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + sun, 'pop'); cue(st + brk, 'boing', { gain: 0.5 });
  }

  // S7 UV + smoking accelerate wrinkles (x-ray fibers break)
  {
    const st = cut(7), uv = Wd('أشعة', 7) - st, smoke = Wd('والتدخين', 7) - st, wr = Wd('تجاعيد', 7) - st;
    add({ id: 'S7', at: st, cam: [540, 740], zoom: 0.18, note: 'x-ray skin fibers break progressively; wrinkle pill on تجاعيد',
      draw(lt, d, t) {
        K.xray(t);
        const brk = eio(seg(lt, uv, wr + 0.5));
        K.skinLayers(540, 740, 1.35, brk, 0);
        K.sunIcon(240, 330, 0.85, 1);
        K.tag('أشعة الشمس · UV', 240, 540, 340, 640, 48, lt > uv ? eob(seg(lt, uv, uv + 0.3)) : 0);
        K.pill('تجاعيد أسرع', 760, 330, 56, C.red, C.white, lt > wr ? eob(seg(lt, wr, wr + 0.3)) : 0);
        K.pill('التدخين', 770, 540, 52, C.ink, C.white, lt > smoke ? eob(seg(lt, smoke, smoke + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + uv, 'sizzle', { dur: 1.2, gain: 0.5 }); cue(st + smoke, 'pop'); cue(st + wr, 'slam', { gain: 0.6 });
  }

  // S8 sunscreen + sleep cheaper?
  {
    const st = cut(8), scr = Wd('واقي', 8) - st, cheap = Wd('أرخص', 8) - st;
    add({ id: 'S8', at: st, cam: [540, 780], note: 'sunscreen tube + moon-sleep heroine; price tag crossed jar',
      draw(lt) {
        K.room();
        K.sunscreen(340, 700, 1.1);
        K.woman({ x: 770, y: 900, s: 1.0, eyes: lt > cheap ? 'wide' : 'n', brow: 0.7, mouth: 'o', look: -1 });
        K.pill('نوم جيد', 770, 380, 56, C.ink, C.white, lt > scr + 0.4 ? eob(seg(lt, scr + 0.4, scr + 0.7)) : 0);
        if (lt > cheap) bigText('؟', 340, 330, 160, C.yellow, -0.08, eob(seg(lt, cheap, cheap + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + scr, 'pop'); cue(st + cheap, 'boing', { gain: 0.5 });
  }

  // S9 doctor: habits before expensive supplements
  {
    const st = cut(9), yes = Wd('نعم', 9) - st, hab = Wd('عادات', 9) - st;
    add({ id: 'S9', at: st, cam: [540, 760], note: 'doctor confirms; jar pushed aside, habit pills build',
      draw(lt) {
        bg();
        K.doctor({ x: 300, y: 920, s: 0.95, arm: K.armPose(K.ARM.down, K.ARM.point, eio(seg(lt, yes, yes + 0.4))), finger: lt > yes ? -0.2 + Math.sin(lt * 11) * 0.2 : null, mouth: 'smile', brow: 0.3 });
        const push = eio(seg(lt, hab, hab + 0.7));
        K.collagenJar(lerp(730, 880, push), 560, 0.8);
        ctx.save(); ctx.globalAlpha = push; K.redX(880, 560, 0.3, push); ctx.restore();
        K.pill('عادات ثابتة', 660, 880, 60, C.leaf, C.white, lt > hab ? eob(seg(lt, hab, hab + 0.3)) : 0);
        K.pill('قبل مكملات غالية', 660, 1010, 54, C.ink, C.yellow, lt > hab + 0.4 ? eob(seg(lt, hab + 0.4, hab + 0.7)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + yes, 'pop'); cue(st + hab, 'slide', { dur: 0.7 }); cue(st + hab + 0.4, 'pop');
  }

  // S10 summary: protein + vitamin + sun protection
  {
    const st = cut(10), prot = Wd('بروتين', 10) - st, prot2 = Wd('وحماية', 10) - st;
    add({ id: 'S10', at: st, cam: [540, 780], note: 'three icons assemble over glowing skin',
      draw(lt) {
        K.room();
        K.fishIcon(300, 360, 1.0); K.eggIcon(540, 360, 0.9); K.sunscreen(790, 360, 0.85);
        K.skinLayers(540, 600, 0.85, 0, 0.8 + 0.2 * Math.sin(lt * 4));
        K.pill('شباب بلا وعود', 540, 300, 62, C.leaf, C.white, lt > prot2 ? eob(seg(lt, prot2, prot2 + 0.3)) : 0);
        K.woman({ x: 540, y: 1140, s: 0.68, mouth: 'smile', eyes: 'n' });
      } });
    cue(st, 'whoosh'); cue(st + prot, 'pop'); cue(st + prot2, 'sparkle', { dur: 0.9 });
  }

  // S11 خلاصة pills
  {
    const st = cut(11);
    const facts = [['طعام كافٍ', Wd('طعام', 11) - st], ['نوم وواقي شمس', Wd('ونوم', 11) - st], ['قبل المسحوق', Wd('المسحوق', 11) - st]];
    add({ id: 'S11', at: st, cam: [540, 760], note: 'fact pills build under skin layers',
      draw(lt) {
        bg();
        K.skinLayers(540, 460, 1.15, 0, 0.7);
        facts.forEach(([txt, at], i) => {
          K.pill(txt, 540, 720 + i * 150, i === 2 ? 66 : 60, i === 2 ? C.leaf : C.ink, i === 2 ? C.white : C.yellow, lt > at ? eob(seg(lt, at, at + 0.3)) : 0);
        });
      } });
    cue(st, 'whoosh'); facts.forEach(([, at]) => cue(st + at, 'pop', { gain: 0.8 }));
  }

  // S12 end card
  {
    const st = cut(12), sub = Wd('اشتركوا', 12) - st, app = Wd('تطبيق', 12) - st;
    add({ id: 'S12', at: st, cam: [540, 760], zoom: 0.1, note: 'brand end card',
      draw(lt) {
        ctx.fillStyle = C.navy; ctx.fillRect(-300, -300, W + 600, H + 600);
        K.skinLayers(540, 500, 0.9, 0, 0.8);
        if (lt > sub) bigText('اشتركوا بالقناة', 540, 850, 118, C.yellow, 0, eob(seg(lt, sub, sub + 0.35)));
        if (lt > app) {
          bigText('تطبيق ميد برو', 540, 1000, 84, C.white, 0, eob(seg(lt, app, app + 0.3)));
          K.pill('الرابط بالبايو', 540, 1140, 60, C.yellow, C.ink, eob(seg(lt, app + 0.25, app + 0.55)));
        }
        K.pill('Med Pro', 540, 185, 56, C.yellow, C.ink, eob(seg(lt, 0.1, 0.45)));
      } });
    cue(st, 'whoosh'); cue(st + sub, 'pop'); cue(st + app, 'pop'); cue(st + app + 0.3, 'sparkle', { dur: 1.0, gain: 0.6 });
  }

  return { shots: S, cues: CUES };
}
