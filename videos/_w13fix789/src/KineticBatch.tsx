import React from 'react';
import {
  AbsoluteFill, Audio, Easing, Img, Sequence, interpolate, spring,
  staticFile, useCurrentFrame,
} from 'remotion';

// kinetic-typography original line (s4): word-level split only (Arabic letters
// must not break), mask reveal / blur-in / clip-path wipe RTL / spring stagger,
// easeOutExpo cubic-bezier(0.16,1,0.3,1), reveals synced to voice word timings,
// word-by-word Arabic caption (4-word pages, current word gold).
// Wave4: scene dots bottom (y1838), progress bar, Med Pro pill gap above caption.
const FPS = 30;
const GOLD = '#E8B84B';
const GOLD2 = '#F6D98A';
const CREAM = '#FFF6E5';
const EASE = Easing.bezier(0.16, 1, 0.3, 1);

export type Props = {
  slug: string; title: string; series: string; seriesKey: string;
  coverQ: string; coverW: string; color: string;
  chips: string[][]; cards: string[][]; characters: string[];
  duration: number; paras: number[][]; paraOf: number[];
  words: { w: string; start: number; end: number }[]; voice: string;
};

const fontCss = `
@font-face { font-family: 'Thmanyah'; src: url(${staticFile('fonts/thmanyahsans_bold.otf')}); font-weight: 700; }
@font-face { font-family: 'Thmanyah'; src: url(${staticFile('fonts/thmanyahsans_medium.otf')}); font-weight: 500; }
@font-face { font-family: 'ThmanyahSerif'; src: url(${staticFile('fonts/thmanyahserifdisplay_black.otf')}); font-weight: 900; }
`;

type Reveal = 'mask' | 'blur' | 'wipe' | 'pop';
const REVEALS: Reveal[] = ['mask', 'blur', 'pop', 'wipe'];

export const KineticBatch: React.FC<Props> = (props) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const WORDS = props.words;
  const DUR = props.duration;
  const W = (i: number) => WORDS[i].start;
  const WE = (i: number) => Math.min(WORDS[i].end, i + 1 < WORDS.length ? WORDS[i + 1].start : DUR);
  const paraStartIdx: number[] = [];
  props.paraOf.forEach((p, i) => { if (paraStartIdx[p] === undefined) paraStartIdx[p] = i; });
  let si = 0;
  props.paras.forEach((p, i) => { if (t >= p[0]) si = i; });

  const Word: React.FC<{ i: number; size: number; reveal: Reveal; gold?: boolean; serif?: boolean }> =
    ({ i, size, reveal, gold, serif }) => {
      const start = W(i);
      const p = interpolate(t, [start, start + 0.5], [0, 1], {
        easing: EASE, extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
      });
      const sp = spring({ frame: frame - start * FPS, fps: FPS, config: { damping: 10, mass: 0.7, stiffness: 170 } });
      const active = t >= start && t <= WE(i) + 0.05;
      const base: React.CSSProperties = {
        display: 'inline-block', fontFamily: serif ? 'ThmanyahSerif' : 'Thmanyah',
        fontWeight: serif ? 900 : 700, fontSize: size, lineHeight: 1.35,
        color: active || gold ? GOLD2 : CREAM,
        textShadow: active ? '0 0 88px rgba(232,184,75,1), 0 0 165px rgba(232,184,75,0.7)' : '0 8px 34px rgba(0,0,0,0.5)',
        whiteSpace: 'nowrap',
      };
      let inner: React.ReactNode;
      if (reveal === 'mask') {
        inner = (
          <span style={{ display: 'inline-block', overflow: 'hidden', verticalAlign: 'bottom',
            paddingBottom: '0.34em', marginBottom: '-0.34em', paddingTop: '0.16em', marginTop: '-0.16em' }}>
            <span style={{ ...base, textShadow: active ? '0 0 34px rgba(232,184,75,0.55)' : 'none',
              transform: `translateY(${(1 - p) * 115}%) scale(${active ? 1.07 : 1})` }}>{WORDS[i].w}</span>
          </span>);
      } else if (reveal === 'blur') {
        inner = (<span style={{ ...base, opacity: p, filter: `blur(${(1 - p) * 14}px)`,
          transform: `translateY(${(1 - p) * 46}px) scale(${0.92 + p * 0.08 + (active ? 0.05 : 0)})` }}>{WORDS[i].w}</span>);
      } else if (reveal === 'wipe') {
        inner = (<span style={{ ...base, opacity: t >= start - 0.02 ? 1 : 0,
          clipPath: `inset(-20% 0 -20% ${(1 - p) * 105}%)`,
          transform: `scale(${active ? 1.07 : 1})` }}>{WORDS[i].w}</span>);
      } else {
        inner = (<span style={{ ...base,
          opacity: interpolate(sp, [0, 0.4], [0, 1], { extrapolateRight: 'clamp' }),
          transform: `translateY(${interpolate(sp, [0, 1], [90, 0])}px) scale(${interpolate(sp, [0, 1], [0.45, active ? 1.08 : 1])}) rotate(${interpolate(sp, [0, 1], [-5, 0])}deg)` }}>{WORDS[i].w}</span>);
      }
      return <span style={{ display: 'inline-block', margin: '0 12px' }}>{inner}</span>;
    };

  const Icon: React.FC<{ at: number }> = ({ at }) => {
    const p = spring({ frame: frame - at * FPS, fps: FPS, config: { damping: 12, mass: 0.8, stiffness: 150 } });
    const s = { fill: 'none', stroke: GOLD2, strokeWidth: 5.5, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
    const k = props.seriesKey;
    return (
      <div style={{ width: 226, height: 226, borderRadius: '50%',
        border: `3px solid rgba(232,184,75,0.65)`,
        background: 'radial-gradient(circle at 35% 30%, rgba(246,217,138,0.22), rgba(61,10,24,0.35) 70%)',
        boxShadow: '0 0 80px rgba(232,184,75,0.35), inset 0 0 50px rgba(232,184,75,0.15)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        opacity: interpolate(p, [0, 1], [0, 1]),
        transform: `scale(${interpolate(p, [0, 1], [0.5, 1])}) translateY(${Math.sin(t * 1.6) * 8}px)`,
        marginBottom: 44 }}>
        <svg width={126} height={126} viewBox="0 0 100 100">
          {k === 'market' && (<><circle cx={50} cy={58} r={30} {...s} /><path d="M50 28 C50 16 60 10 72 10 C72 22 62 28 50 28" {...s} stroke={GOLD} /></>)}
          {k === 'pharmacy' && (<><rect x={16} y={38} width={68} height={30} rx={15} {...s} transform="rotate(-24 50 53)" /><path d="M50 24 v18 M41 33 h18" {...s} stroke={GOLD} /></>)}
          {k === 'arena' && (<><path d="M26 16 h48 v18 c0 16 -10 26 -24 26 c-14 0 -24 -10 -24 -26 Z" {...s} /><path d="M26 24 C12 24 14 44 28 46 M74 24 C88 24 86 44 72 46 M50 60 v14 M34 86 h32 M42 74 h16 l4 12 h-24 Z" {...s} stroke={GOLD} /></>)}
          {k === 'myth' && (<><circle cx={50} cy={50} r={38} {...s} /><path d="M50 30 c10 0 14 6 14 12 c0 10 -14 10 -14 20" {...s} stroke={GOLD} /><circle cx={50} cy={74} r={3.5} fill={GOLD2} /></>)}
          {k === 'kitchen' && (<><path d="M22 42 h56 l-6 40 c-1 6 -6 8 -12 8 h-20 c-6 0 -11 -2 -12 -8 Z" {...s} /><path d="M16 42 h68 M38 30 c-4 -6 4 -8 0 -14 M58 30 c-4 -6 4 -8 0 -14" {...s} stroke={GOLD} /></>)}
          {k === 'body' && (<><path d="M50 86 C24 66 16 52 24 38 C30 27 50 28 50 42 C50 28 70 27 76 38 C84 52 76 66 50 86 Z" {...s} /><path d="M14 54 h22 l6 -12 l9 22 l6 -10 h29" {...s} stroke={GOLD} /></>)}
          {k === 'court' && (<><path d="M50 14 v62 M22 28 h56 M22 28 l-10 22 M22 28 l10 22 M6 50 a16 9 0 0 0 32 0 M78 28 l-10 22 M78 28 l10 22 M62 50 a16 9 0 0 0 32 0 M34 86 h32" {...s} /></>)}
          {k === 'era' && (<><circle cx={50} cy={50} r={38} {...s} /><path d="M50 50 L50 26 M50 50 L68 58" {...s} stroke={GOLD} /><circle cx={50} cy={50} r={4} fill={GOLD2} /></>)}
          {k === 'organ' && (<><circle cx={34} cy={50} r={24} {...s} /><circle cx={66} cy={50} r={24} {...s} stroke={GOLD} /><path d="M34 50 h32" {...s} /></>)}
          {k === 'redbutton' && (<><circle cx={50} cy={54} r={30} {...s} stroke="#FF9A8A" /><circle cx={50} cy={54} r={42} {...s} opacity={0.5} /><path d="M50 38 v20" {...s} stroke="#FF9A8A" /><circle cx={50} cy={68} r={3.5} fill="#FF9A8A" /></>)}
        </svg>
      </div>);
  };

  const particles = Array.from({ length: 120 }, (_, i) => ({
    x: (i * 2654435761) % 1080, y: (i * 40503) % 1920,
    r: 3 + ((i * 7) % 6), s: 26 + ((i * 13) % 48), o: 0.28 + ((i * 11) % 55) / 100,
  }));

  // caption: pages of 4 words within each paragraph
  const Caption: React.FC = () => {
    let cur = -1;
    for (let i = 0; i < WORDS.length; i++) if (t >= W(i)) cur = i;
    if (cur < 0) return null;
    const para = props.paraOf[cur];
    const paraStart = paraStartIdx[para];
    const paraEnd = para + 1 < paraStartIdx.length ? paraStartIdx[para + 1] : WORDS.length;
    const pageStart = paraStart + Math.floor((cur - paraStart) / 4) * 4;
    const page: number[] = [];
    for (let i = pageStart; i < Math.min(pageStart + 4, paraEnd); i++) page.push(i);
    return (
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 238, display: 'flex', justifyContent: 'center' }}>
        <div dir="rtl" style={{ display: 'flex', gap: 16, alignItems: 'center',
          background: 'rgba(26,3,10,0.72)', border: '2px solid rgba(232,184,75,0.45)',
          borderRadius: 999, padding: '16px 42px 24px', boxShadow: '0 18px 50px rgba(0,0,0,0.45)' }}>
          {page.map((i) => {
            const active = i === cur && t <= WE(i) + 0.25;
            const sp = spring({ frame: frame - W(i) * FPS, fps: FPS, config: { damping: 12, mass: 0.6, stiffness: 220 } });
            return (
              <span key={i} style={{ fontFamily: 'Thmanyah', fontWeight: 700, fontSize: 54, lineHeight: 1.3,
                color: active ? GOLD2 : 'rgba(255,246,229,0.92)',
                textShadow: active ? '0 0 30px rgba(232,184,75,0.8)' : 'none',
                display: 'inline-block', whiteSpace: 'nowrap', paddingBottom: 24, backgroundImage: active ? 'linear-gradient(90deg, #E8B84B, #E8B84B), linear-gradient(90deg, rgba(232,184,75,0.55), rgba(232,184,75,0.55)), linear-gradient(90deg, rgba(232,184,75,0.32), rgba(232,184,75,0.32))' : 'none', backgroundRepeat: 'no-repeat', backgroundPosition: 'right bottom, right 12px, right 21px', backgroundSize: active ? `${Math.min(100, Math.max(0, (t - W(i)) / Math.max(0.1, WE(i) - W(i)) * 100))}% 6px, ${Math.min(100, Math.max(0, (t - W(i)) / Math.max(0.1, WE(i) - W(i)) * 100))}% 3px, ${Math.min(100, Math.max(0, (t - W(i)) / Math.max(0.1, WE(i) - W(i)) * 100))}% 2px` : '0% 6px, 0% 3px, 0% 2px',
                transform: `scale(${active ? 1.12 : 1}) translateY(${interpolate(sp, [0, 1], [14, 0])}px)`,
                opacity: interpolate(sp, [0, 0.5], [0.38, 1], { extrapolateRight: 'clamp' }) }}>{WORDS[i].w}</span>);
          })}
        </div>
      </div>);
  };

  const sceneWords = (pi: number) => {
    const a = paraStartIdx[pi];
    const b = pi + 1 < paraStartIdx.length ? paraStartIdx[pi + 1] : WORDS.length;
    const idx: number[] = [];
    for (let i = a; i < b; i++) idx.push(i);
    const lines: number[][] = [];
    for (let i = 0; i < idx.length; i += 3) lines.push(idx.slice(i, i + 3));
    return lines;
  };
  const chipIdx = si >= 2 && si <= 9 ? (si - 2) >> 1 : -1;
  const logoP = spring({ frame: frame - props.paras[12][0] * FPS, fps: FPS, config: { damping: 11, mass: 0.9, stiffness: 160 } });

  return (
    <AbsoluteFill style={{ background: 'radial-gradient(120% 90% at 50% 18%, #7A1430 0%, #4A0E20 45%, #2A0510 100%)',
      fontFamily: 'Thmanyah', overflow: 'hidden' }}>
      <style>{fontCss}</style>
      <Audio src={staticFile(props.voice)} />
      {props.paras.map((p, i) => (
        <Sequence key={i} from={Math.round(p[0] * FPS)}>
          <Audio src={staticFile('whoosh_soft.wav')} volume={0.22} />
        </Sequence>
      ))}
      <Sequence from={Math.round(props.paras[12][0] * FPS)}>
        <Audio src={staticFile('stamp.wav')} volume={0.5} />
      </Sequence>
      {particles.map((pt, i) => (
        <div key={i} style={{ position: 'absolute', left: pt.x,
          top: ((pt.y - t * pt.s) % 1920 + 1920) % 1920,
          width: pt.r * 2, height: pt.r * 2, borderRadius: '50%',
          background: GOLD2, opacity: pt.o * (0.7 + 0.3 * Math.sin(t * 2 + i)),
          boxShadow: '0 0 14px rgba(246,217,138,0.8)' }} />
      ))}
      <div style={{ position: 'absolute', left: '50%', top: 150, width: 840, height: 1180,
        transform: 'translateX(-50%)', borderRadius: '420px 420px 36px 36px',
        border: '3px solid rgba(232,184,75,0.55)',
        background: 'linear-gradient(180deg, rgba(255,246,229,0.16), rgba(255,246,229,0.04))' }} />
      <div style={{ position: 'absolute', inset: 34, borderRadius: 40,
        border: '2px solid rgba(232,184,75,0.4)', pointerEvents: 'none' }} />
      <AbsoluteFill style={{ background: 'radial-gradient(90% 70% at 50% 45%, transparent 55%, rgba(10,1,4,0.55) 100%)' }} />

      {/* series + cover header */}
      <div dir="rtl" style={{ position: 'absolute', top: 86, left: 0, right: 0, textAlign: 'center' }}>
        <span style={{ background: 'rgba(125,31,45,0.92)', border: '2px solid rgba(232,184,75,0.8)',
          borderRadius: 999, padding: '10px 44px 16px', fontSize: 44, fontWeight: 700, color: CREAM }}>
          {props.series} • {props.coverW}
        </span>
      </div>

      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center',
        paddingLeft: 52, paddingRight: 52, paddingBottom: 430, paddingTop: 210 }}>
        {si === 12 ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <Img src={staticFile('logo.png')} style={{ width: 260, height: 260, objectFit: 'contain', marginBottom: 30,
              filter: 'drop-shadow(0 0 60px rgba(232,184,75,0.55))',
              opacity: interpolate(logoP, [0, 1], [0, 1]),
              transform: `scale(${interpolate(logoP, [0, 1], [1.9, 1])}) rotate(${interpolate(logoP, [0, 1], [-7, 0])}deg)` }} />
            {sceneWords(12).map((line, li) => (
              <div key={li} dir="rtl" style={{ textAlign: 'center' }}>
                {line.map((i) => <Word key={i} i={i} size={104} reveal="mask" gold={li === 0} serif={li === 0} />)}
              </div>
            ))}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <Icon at={props.paras[si][0] + 0.1} />
            {sceneWords(si).map((line, li) => (
              <div key={li} dir="rtl" style={{ textAlign: 'center' }}>
                {line.map((i, wi) => (
                  <Word key={i} i={i} size={line.length > 2 ? 96 : 112}
                    reveal={REVEALS[si % 4]} gold={wi === line.length - 1 && li === sceneWords(si).length - 1}
                    serif={li === 0 && wi === 0} />
                ))}
              </div>
            ))}
            {chipIdx >= 0 && (
              <div dir="rtl" style={{ marginTop: 54, display: 'flex', gap: 22 }}>
                {(si % 2 === 0 ? props.chips[chipIdx] : props.cards[chipIdx]).map((L, i) => {
                  const p = spring({ frame: frame - (props.paras[si][0] + 0.7 + i * 0.55) * FPS, fps: FPS,
                    config: { damping: 11, mass: 0.7, stiffness: 170 } });
                  return (
                    <span key={i} style={{ background: i === 0 ? 'rgba(125,31,45,0.95)' : 'rgba(255,246,229,0.94)',
                      color: i === 0 ? CREAM : '#47101f', border: '2px solid rgba(232,184,75,0.85)',
                      borderRadius: 999, padding: '14px 40px 20px', fontSize: 50, fontWeight: 700,
                      opacity: interpolate(p, [0, 1], [0, 1]),
                      transform: `scale(${interpolate(p, [0, 1], [0.4, 1])})` }}>{L}</span>);
                })}
              </div>
            )}
            <div style={{ width: 420 * interpolate(t, [props.paras[si][0] + 0.6, props.paras[si][0] + 1.3], [0, 1],
              { easing: EASE, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
              height: 5, borderRadius: 3, marginTop: 50,
              background: `linear-gradient(90deg, transparent, ${GOLD}, transparent)`,
              boxShadow: '0 0 26px rgba(232,184,75,0.7)' }} />
          </div>
        )}
      </AbsoluteFill>

      <Caption />

      {/* wave13: Med Pro pill (gap above caption) + scene dots bottom + progress */}
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 132, display: 'flex', justifyContent: 'center' }}>
        <span dir="rtl" style={{ background: 'rgba(125,31,45,0.92)', border: '2px solid rgba(232,184,75,0.8)',
          borderRadius: 999, padding: '8px 40px 13px', fontSize: 38, fontWeight: 700, color: CREAM }}>
          Med Pro • تابع قناة ميد برو
        </span>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 64, display: 'flex',
        justifyContent: 'center', gap: 24, alignItems: 'center' }}>
        {props.paras.map((_, i) => (
          <div key={i} style={{ width: i === si ? 22 : 13, height: i === si ? 22 : 13, borderRadius: '50%',
            background: i === si ? GOLD2 : 'rgba(255,246,229,0.45)',
            boxShadow: i === si ? '0 0 20px rgba(246,217,138,0.9)' : 'none' }} />
        ))}
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 14,
        background: 'rgba(255,246,229,0.18)' }}>
        <div style={{ width: `${Math.min(100, (t / DUR) * 100)}%`, height: '100%',
          background: `linear-gradient(90deg, ${GOLD}, ${GOLD2})`,
          boxShadow: '0 0 18px rgba(232,184,75,0.8)' }} />
      </div>
    </AbsoluteFill>
  );
};
