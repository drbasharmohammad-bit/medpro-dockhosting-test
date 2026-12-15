// g595-kitchen-white-beans — Inside Out. 13 shots, reveals on Wd() word times.
// Cast: دكتور ميدبرو (M) · زقزوق heroine (F). X-ray subject: gut bacteria fermenting bean sugars.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, bigText } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const bg = () => { ctx.fillStyle = C.bg; ctx.fillRect(-300, -300, W + 600, H + 600); };

  // S0 hook: pot of white beans boiling with tomato + garlic
  {
    const st = cut(0), beans = Wd('فاصوليا', 0) - st, boil = Wd('يغلي', 0) - st;
    add({ id: 'S0', at: st, cam: [540, 780], note: 'bean pot steams on يغلي; heroine sniffs happily',
      draw(lt, d, t) {
        K.room();
        K.beanPot(400, 760, 1.15, t);
        K.woman({ x: 810, y: 900, s: 1.0, eyes: 'n', mouth: 'smile', look: -1, brow: 0.2 });
        K.pill('فاصوليا بيضاء', 400, 300, 58, C.ink, C.yellow, lt > beans ? eob(seg(lt, beans, beans + 0.3)) : 0);
        if (lt > boil) K.burst(400, 540, 2, clamp(1 - (lt - boil) * 1.2));
      } });
    cue(st + beans, 'pop'); cue(st + boil, 'bubbles', { dur: 1.4 });
  }

  // S1 doctor: protein + fiber, cheap (x-ray bean)
  {
    const st = cut(1), prot = Wd('بروتين', 1) - st, fiber = Wd('وألياف', 1) - st;
    add({ id: 'S1', at: st, cam: [540, 740], zoom: 0.2, note: 'x-ray giant bean; protein/fiber labels on their words',
      draw(lt, d, t) {
        K.xray(t);
        ctx.save(); ctx.translate(540, 720); ctx.rotate(Math.sin(lt * 1.5) * 0.06); ctx.translate(-540, -720);
        K.bean(540, 720, 3.4, 0.2); ctx.restore();
        K.tag('بروتين · Protein', 300, 330, 450, 640, 50, lt > prot ? eob(seg(lt, prot, prot + 0.3)) : 0);
        K.tag('ألياف · Fiber', 780, 330, 640, 640, 50, lt > fiber ? eob(seg(lt, fiber, fiber + 0.3)) : 0);
        K.pill('بسعر بسيط', 540, 1070, 58, C.leaf, C.white, lt > fiber + 0.3 ? eob(seg(lt, fiber + 0.3, fiber + 0.6)) : 0);
        K.doctor({ x: 880, y: 1040, s: 0.6, mouth: 'smile' });
      } });
    cue(st, 'whoosh'); cue(st + prot, 'pop'); cue(st + fiber, 'pop');
  }

  // S2 زقزوق: gas embarrasses me
  {
    const st = cut(2), gas = Wd('الغازات', 2) - st, emb = Wd('تفضحني', 2) - st;
    add({ id: 'S2', at: st, cam: [540, 780], note: 'heroine blushes; gas bubbles escape on الغازات',
      draw(lt) {
        K.room();
        K.woman({ x: 480, y: 880, s: 1.05, eyes: 'wide', brow: 1, mouth: 'o', frown: lt > emb });
        if (lt > gas) {
          for (let i = 0; i < 5; i++) {
            const ph = (lt * 0.8 + i * 0.2) % 1;
            ctx.save(); ctx.globalAlpha = 0.7 * (1 - ph); ctx.strokeStyle = C.leaf; ctx.lineWidth = 6;
            ctx.beginPath(); ctx.arc(640 + i * 34, 980 - ph * 260, 14 + i * 3, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
          }
        }
        K.pill('غازات!', 780, 380, 62, C.red, C.white, lt > gas ? eob(seg(lt, gas, gas + 0.3)) : 0);
        if (lt > emb) K.shockLines(480, 540, 200, clamp((lt - emb) * 5));
      } });
    cue(st, 'whoosh'); cue(st + gas, 'bubbles', { dur: 1.2 }); cue(st + emb, 'boing', { gain: 0.5 });
  }

  // S3 complex sugars fermented by gut bacteria → gas (x-ray gut)
  {
    const st = cut(3), sugar = Wd('سكريات', 3) - st, ferm = Wd('تخمرها', 3) - st, gas = Wd('غازا', 3) - st;
    add({ id: 'S3', at: st, cam: [540, 740], zoom: 0.18, note: 'x-ray gut: bacteria chomp sugar dots, gas bubbles rise on غازا',
      draw(lt, d, t) {
        K.xray(t);
        const gut = K.makeGut({ y0: 380, rows: 4 });
        gut.draw();
        for (let i = 0; i < 6; i++) {
          const u = (lt * 0.09 + i / 6) % 1;
          const [gx, gy] = gut.at(u);
          ctx.save(); ctx.translate(gx, gy); ctx.rotate(Math.sin(lt * 3 + i) * 0.4);
          ctx.beginPath(); ctx.arc(0, 0, 34, 0.5 + 0.3 * Math.abs(Math.sin(lt * 6 + i)), Math.PI * 2 - 0.5 - 0.3 * Math.abs(Math.sin(lt * 6 + i))); ctx.lineTo(0, 0); ctx.closePath();
          ctx.fillStyle = C.cyan; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
          ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(6, -16, 5, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        }
        for (let i = 0; i < 8; i++) {
          const u = (lt * 0.07 + i / 8) % 1;
          const [gx, gy] = gut.at(u);
          ctx.fillStyle = C.yellow; ctx.beginPath(); ctx.arc(gx + 30, gy - 34, 9, 0, Math.PI * 2); ctx.fill();
        }
        if (lt > gas) {
          for (let i = 0; i < 6; i++) {
            const ph = (lt * 0.7 + i * 0.17) % 1;
            ctx.save(); ctx.globalAlpha = 0.8 * (1 - ph); ctx.strokeStyle = C.leaf; ctx.lineWidth = 6;
            ctx.beginPath(); ctx.arc(300 + i * 90, 1020 - ph * 300, 16 + i * 2, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
          }
        }
        K.tag('سكريات معقدة · Oligosaccharides', 540, 240, 540, 360, 44, lt > sugar ? eob(seg(lt, sugar, sugar + 0.3)) : 0);
        K.pill('بكتيريا الأمعاء', 540, 1120, 56, C.ink, C.yellow, lt > ferm ? eob(seg(lt, ferm, ferm + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + sugar, 'pop'); cue(st + ferm, 'bubbles', { dur: 1.6 }); cue(st + gas, 'pop');
  }

  // S4 soak overnight, change water?
  {
    const st = cut(4), soak = Wd('أنقعها', 4) - st, water = Wd('ماء', 4) - st;
    add({ id: 'S4', at: st, cam: [540, 780], note: 'soak bowl with moon; heroine asks, ؟ on ماء',
      draw(lt) {
        K.room();
        K.soakBowl(400, 790, 1.5, eio(seg(lt, soak, soak + 1.0)) * 0.5);
        K.woman({ x: 810, y: 900, s: 1.0, eyes: 'wide', brow: 0.9, mouth: 'o', look: -1 });
        K.pill('نقع ليلي', 400, 320, 58, C.ink, C.yellow, lt > soak ? eob(seg(lt, soak, soak + 0.3)) : 0);
        if (lt > water) bigText('؟', 810, 340, 160, C.yellow, 0.1, eob(seg(lt, water, water + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + soak, 'plop'); cue(st + water, 'boing', { gain: 0.5 });
  }

  // S5 soaking reduces gas sugars + shortens cooking
  {
    const st = cut(5), red = Wd('يقلل', 5) - st, cook = Wd('الطهي', 5) - st;
    add({ id: 'S5', at: st, cam: [540, 760], note: 'sugar dots leave beans on يقلل; clock speeds on الطهي',
      draw(lt) {
        bg();
        K.soakBowl(420, 740, 1.35, eio(seg(lt, red, red + 1.2)));
        K.stopwatch(800, 500, 0.62, lt * (lt > cook ? 9 : 3));
        K.pill('سكريات أقل', 420, 330, 58, C.leaf, C.white, lt > red ? eob(seg(lt, red, red + 0.3)) : 0);
        K.pill('طهي أسرع', 800, 800, 56, C.ink, C.yellow, lt > cook ? eob(seg(lt, cook, cook + 0.3)) : 0);
        K.doctor({ x: 260, y: 1040, s: 0.55, mouth: 'smile' });
      } });
    cue(st, 'whoosh'); cue(st + red, 'sparkle', { dur: 1.0 }); cue(st + cook, 'tock', { gain: 0.8 });
  }

  // S6 increase gradually week by week?
  {
    const st = cut(6), grad = Wd('تدريجيا', 6) - st, week = Wd('أسبوعا', 6) - st;
    add({ id: 'S6', at: st, cam: [540, 780], note: 'week strip fills 1→4 on تدريجيا; bean pile grows',
      draw(lt) {
        K.room();
        const fill = lt > week ? 4 : lt > grad ? 2 : 1;
        K.weekStrip(540, 420, 1.0, fill);
        const n = 2 + Math.floor(eio(seg(lt, grad, grad + 1.4)) * 5);
        for (let i = 0; i < n; i++) K.bean(190 + (i % 3) * 140, 760 + Math.floor(i / 3) * 120, 1.0, i * 0.5);
        K.woman({ x: 740, y: 1080, s: 0.72, eyes: 'wide', brow: 0.7, mouth: 'o', look: -1 });
        K.pill('أسبوع بعد أسبوع', 540, 640, 54, C.ink, C.white, lt > week ? eob(seg(lt, week, week + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + grad, 'pop'); cue(st + week, 'pop');
  }

  // S7 gut adapts; fiber feeds good bacteria (x-ray)
  {
    const st = cut(7), adapt = Wd('تتعود', 7) - st, feed = Wd('تغذي', 7) - st;
    add({ id: 'S7', at: st, cam: [540, 740], zoom: 0.18, note: 'x-ray gut calm: happy bacteria, fewer bubbles after تتعود',
      draw(lt, d, t) {
        K.xray(t);
        const gut = K.makeGut({ y0: 380, rows: 4 });
        gut.draw();
        const calm = eio(seg(lt, adapt, adapt + 0.8));
        for (let i = 0; i < 6; i++) {
          const u = (lt * 0.06 + i / 6) % 1;
          const [gx, gy] = gut.at(u);
          ctx.save(); ctx.translate(gx, gy); ctx.rotate(Math.sin(lt * 2 + i) * 0.3);
          ctx.beginPath(); ctx.arc(0, 0, 30, 0.4 + 0.2 * Math.abs(Math.sin(lt * 4 + i)), Math.PI * 2 - 0.4 - 0.2 * Math.abs(Math.sin(lt * 4 + i))); ctx.lineTo(0, 0); ctx.closePath();
          ctx.fillStyle = C.cyan; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
          ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(5, -14, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        }
        if (lt > feed) K.burst(540, 640, 2.2, clamp(1 - (lt - feed) * 1.1));
        K.tag('بكتيريا نافعة · Good bacteria', 540, 240, 540, 360, 48, lt > feed ? eob(seg(lt, feed, feed + 0.3)) : 0);
        K.pill('أمعاء تتعود ✓', 540, 1120, 58, C.leaf, C.white, lt > adapt ? eob(seg(lt, adapt, adapt + 0.3)) : 0);
        ctx.save(); ctx.globalAlpha = calm; ctx.fillStyle = C.leaf; ctx.beginPath(); ctx.arc(920, 300, 16, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      } });
    cue(st, 'whoosh'); cue(st + adapt, 'pop'); cue(st + feed, 'sparkle', { dur: 1.0 });
  }

  // S8 serve with rice, lemon, parsley?
  {
    const st = cut(8), rice = Wd('أرز', 8) - st, lemon = Wd('وليمون', 8) - st;
    add({ id: 'S8', at: st, cam: [540, 780], note: 'plate assembles: beans, rice mound, lemon wedge on their words',
      draw(lt) {
        K.room();
        K.beanPlate(540, 600, 1.25);
        K.woman({ x: 540, y: 1120, s: 0.72, eyes: 'n', mouth: 'smile' });
        K.pill('أرز', 260, 540, 54, C.ink, C.white, lt > rice ? eob(seg(lt, rice, rice + 0.3)) : 0);
        K.pill('ليمون وبقدونس', 800, 540, 52, C.leaf, C.white, lt > lemon ? eob(seg(lt, lemon, lemon + 0.3)) : 0);
        if (lt > lemon) K.burst(540, 640, 2, clamp(1 - (lt - lemon) * 1.2));
      } });
    cue(st, 'whoosh'); cue(st + rice, 'pop'); cue(st + lemon, 'sparkle', { dur: 0.8 });
  }

  // S9 filling meal; vitamin C helps iron absorption (x-ray)
  {
    const st = cut(9), vit = Wd('وفيتامين', 9) - st, iron = Wd('حديدها', 9) - st;
    add({ id: 'S9', at: st, cam: [540, 740], zoom: 0.18, note: 'x-ray gut: iron dots absorbed faster with vitamin C sparkle',
      draw(lt, d, t) {
        K.xray(t);
        K.gutTube(730, t, 260);
        const speed = lt > vit ? 2.4 : 1.0;
        for (let i = 0; i < 8; i++) {
          const u = (lt * 0.12 * speed + i / 8) % 1;
          ctx.fillStyle = '#8A93A6'; ctx.beginPath(); ctx.arc(lerp(-40, 1120, u), 730 + Math.sin(u * 8 + t) * 30, 16, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = C.white; ctx.beginPath(); ctx.arc(lerp(-40, 1120, u) - 5, 724 + Math.sin(u * 8 + t) * 30, 5, 0, Math.PI * 2); ctx.fill();
        }
        K.tag('حديد · Iron', 330, 330, 330, 620, 52, lt > iron ? eob(seg(lt, iron, iron + 0.3)) : 0);
        K.tag('فيتامين ج · Vitamin C', 770, 330, 770, 620, 50, lt > vit ? eob(seg(lt, vit, vit + 0.3)) : 0);
        K.pill('امتصاص أفضل ✓', 540, 1070, 58, C.leaf, C.white, lt > iron ? eob(seg(lt, iron, iron + 0.3)) : 0);
      } });
    cue(st, 'whoosh'); cue(st + vit, 'sparkle', { dur: 1.0 }); cue(st + iron, 'pop');
  }

  // S10 soak + gradual + lemon = protein without embarrassment
  {
    const st = cut(10), soak = Wd('نقع', 10) - st, noemb = Wd('فضيحة', 10) - st;
    add({ id: 'S10', at: st, cam: [540, 780], note: 'heroine serves plate proudly; no gas bubbles, ✓ on فضيحة',
      draw(lt) {
        K.room();
        K.beanPlate(540, 600, 1.3);
        K.woman({ x: 540, y: 1120, s: 0.72, mouth: 'grin', eyes: 'n', brow: 0.1 });
        K.pill('نقع · تدرج · ليمون', 540, 340, 56, C.ink, C.yellow, lt > soak ? eob(seg(lt, soak, soak + 0.3)) : 0);
        K.pill('بلا فضيحة ✓', 540, 480, 60, C.leaf, C.white, lt > noemb ? eob(seg(lt, noemb, noemb + 0.3)) : 0);
        if (lt > noemb) K.burst(540, 600, 2.2, clamp(1 - (lt - noemb) * 1.2));
      } });
    cue(st, 'whoosh'); cue(st + soak, 'pop'); cue(st + noemb, 'sparkle', { dur: 0.9 });
  }

  // S11 خلاصة
  {
    const st = cut(11);
    const facts = [['انقع ليلًا', Wd('انقع', 11) - st], ['تدرج أسبوعيًا', Wd('وتدرج', 11) - st], ['غازات أقل', Wd('أقل', 11) - st]];
    add({ id: 'S11', at: st, cam: [540, 760], note: 'fact pills build under bean',
      draw(lt) {
        bg();
        K.bean(540, 460, 2.1, Math.sin(lt * 2) * 0.08);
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
        K.bean(540, 500, 2.3, Math.sin(lt * 2) * 0.08);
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
