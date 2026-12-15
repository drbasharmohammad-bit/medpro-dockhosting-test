// Captions (Arabic patch): RTL word order (first word rightmost), ThmanyahSans 900, letterSpacing 0,
// one gold word per chunk (the * word in script caps), chunks of 1-3 words, centre screen (y 1340).
// Words are drawn one by one right-to-left so Arabic shaping inside each word stays intact.
import { ctx, clamp, lerp, seg, eob } from './lib.js';
import { T, lineWords } from './timing.js';

export const CAP = { y: 1340, size: 92, maxW: 960 };
let caps = [];
const norm = (w) => String(w).replace(/[ً-ٟ]/g, '').replace(/[^؀-ۿa-zA-Z0-9']+/g, '');

export function buildCaptions(script) {
  caps = [];
  script.lines.forEach((ln, i) => {
    const ws = lineWords(i); if (!ws.length) return;
    if (ln.caps) {
      let from = -1;
      ln.caps.split('|').map((c) => c.trim()).filter(Boolean).forEach((c) => {
        const words = c.split(/\s+/).filter(Boolean).map((w) => ({ txt: w.replace(/\*/g, ''), hi: w.startsWith('*') }));
        if (!words.length) return;
        if (!words.some((w) => w.hi)) words[words.length - 1].hi = true;
        const first = norm(words[0].txt);
        let idx = ws.findIndex((w, k) => k > from && (norm(w.w) === first || norm(w.w).startsWith(first) || first.startsWith(norm(w.w))));
        if (idx < 0) idx = Math.min(ws.length - 1, from + 1);
        from = idx;
        caps.push({ line: i, s: ws[idx].s - 0.03, words });
      });
    } else {
      for (let k = 0; k < ws.length; k += 2) {
        const words = ws.slice(k, k + 2).map((w, j, a) => ({ txt: w.w, hi: j === a.length - 1 }));
        caps.push({ line: i, s: ws[k].s - 0.03, words });
      }
    }
  });
  caps.forEach((c, k) => { const next = caps[k + 1], lineEnd = T.lines[c.line].end; c.e = next ? (next.s - lineEnd > 0.6 && next.line !== c.line ? lineEnd + 0.25 : next.s) : T.dur; });
  return caps;
}
export const captionList = () => caps.map((c) => ({ ...c, words: c.words.map((w) => ({ ...w })) }));

/** draw one caption text at x, y (kept for compatibility) */
export function captionText(text, x = 540, y = CAP.y, sc = 1) {
  const size = CAP.size;
  ctx.save(); ctx.font = `900 ${size}px ThmanyahSans`; ctx.letterSpacing = '0px'; ctx.direction = 'rtl';
  const fit = Math.min(1, CAP.maxW / ctx.measureText(text).width);
  ctx.translate(x, y); ctx.scale(sc * fit, sc * fit); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillText(text, 3, 9);
  ctx.lineWidth = 15; ctx.strokeStyle = '#0B0B10'; ctx.strokeText(text, 0, 0);
  ctx.fillStyle = '#FFFFFF'; ctx.fillText(text, 0, 0);
  ctx.restore();
}

export function drawCaption(t) {
  const c = caps.find((k) => t >= k.s && t < k.e); if (!c) return;
  const lt = t - c.s, sc = lt < 0.1 ? lerp(0.86, 1, eob(seg(lt, 0, 0.1))) : 1;
  const size = CAP.size;
  ctx.save();
  ctx.font = `900 ${size}px ThmanyahSans`; ctx.letterSpacing = '0px'; ctx.direction = 'rtl';
  const spaceW = ctx.measureText(' ').width;
  const widths = c.words.map((w) => ctx.measureText(w.txt).width);
  const total = widths.reduce((a, b) => a + b, 0) + spaceW * Math.max(0, c.words.length - 1);
  const fit = Math.min(1, CAP.maxW / total);
  ctx.translate(540, CAP.y); ctx.scale(sc * fit, sc * fit);
  ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.textAlign = 'right';
  let cursor = total / 2;                       // first word sits at the right edge (RTL)
  c.words.forEach((w, i) => {
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillText(w.txt, cursor + 3, 9);
    ctx.lineWidth = 16; ctx.strokeStyle = '#0B0B10'; ctx.strokeText(w.txt, cursor, 0);
    ctx.fillStyle = w.hi ? '#FFD43B' : '#FFFFFF'; ctx.fillText(w.txt, cursor, 0);
    cursor -= widths[i] + spaceW;
  });
  ctx.restore();
}
