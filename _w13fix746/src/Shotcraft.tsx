import React, {useEffect, useState} from 'react';
import {
  AbsoluteFill, Audio, Img, Sequence, continueRender, delayRender,
  interpolate, spring, staticFile, useCurrentFrame,
} from 'remotion';

// video-shotcraft original grammar (from s2-shotcraft), data-driven for batch59:
// spotlight-hero-card (hook) · deck-deal-flyin (cards) · gauge-readout ·
// logo-shrink-wordmark-lockup (outro). Burgundy + gold theatre, Thmanyah,
// word captions, scene dots at bottom (wave13), SFX only, no music.
export type Props = {
  slug: string; title: string; series: string; coverQ: string; coverW: string;
  color: string; chips: string[][]; cards: string[][]; duration: number;
  paras: number[][]; paraOf: number[];
  words: {w: string; start: number; end: number}[]; voice: string;
};
const FPS = 30;
const BG = '#3D1622', BG2 = '#7A2E40', GOLD = '#C9A227', CHAMP = '#E8C766';
const CREAM = '#FFF6E5', CARD = '#55202E', CARD2 = '#8A3A4C';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const easeInOut = (t: number) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

const useFonts = () => {
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    const faces = [
      ['ThmanyahSans', 'fonts/thmanyahsans_regular.otf', '400'],
      ['ThmanyahSans', 'fonts/thmanyahsans_medium.otf', '500'],
      ['ThmanyahSans', 'fonts/thmanyahsans_bold.otf', '700'],
      ['ThmanyahSerif', 'fonts/thmanyahserifdisplay_black.otf', '900'],
    ] as const;
    Promise.all(faces.map(async ([family, file, weight]) => {
      const face = new FontFace(family, `url(${staticFile(file)})`, {weight});
      await face.load(); document.fonts.add(face);
    })).then(() => continueRender(handle)).catch(() => continueRender(handle));
  }, [handle]);
};

const DUST = Array.from({length: 95}, (_, i) => ({
  x: (i * 2654435761) % 1080, y: (i * 40503) % 1920,
  r: 1.6 + ((i * 7) % 4), s: 10 + ((i * 13) % 26), o: 0.22 + ((i * 11) % 45) / 100,
}));
const Stage: React.FC = () => {
  const frame = useCurrentFrame(); const t = frame / FPS;
  const beamX = 540 + Math.sin(t / 7) * 120;
  return (
    <AbsoluteFill style={{background: BG, overflow: 'hidden'}}>
      <AbsoluteFill style={{background: `radial-gradient(950px 760px at 50% 720px, ${BG2} 0%, ${BG} 64%)`}} />
      {[0, 1].map((side) => (
        <div key={side} style={{position: 'absolute', top: 0, bottom: 0, width: 92,
          [side === 0 ? 'left' : 'right']: 0,
          background: 'repeating-linear-gradient(90deg, #7A2E40 0 14px, #4A1622 14px 30px, #94455A 30px 40px)',
          opacity: 0.85} as React.CSSProperties} />
      ))}
      <div style={{position: 'absolute', left: beamX - 380, top: -140, width: 760, height: 1220,
        background: 'linear-gradient(90deg, transparent, rgba(232,199,102,0.16) 30%, rgba(232,199,102,0.30) 50%, rgba(232,199,102,0.16) 70%, transparent)',
        clipPath: 'polygon(42% 0, 58% 0, 100% 100%, 0 100%)', opacity: 0.9}} />
      <div style={{position: 'absolute', left: beamX - 430, top: 1010, width: 860, height: 520, borderRadius: '50%',
        background: 'radial-gradient(closest-side, rgba(255,230,170,0.20), rgba(255,230,170,0.05) 58%, transparent 78%)'}} />
      {DUST.map((d, i) => (
        <div key={i} style={{position: 'absolute', left: d.x,
          top: (((d.y - t * d.s) % 1920) + 1920) % 1920, width: d.r * 2, height: d.r * 2,
          borderRadius: '50%', background: CHAMP, opacity: d.o}} />
      ))}
      <div style={{position: 'absolute', inset: 30, borderRadius: 44, border: '3px solid rgba(201,162,39,0.42)'}} />
      <div style={{position: 'absolute', inset: 46, borderRadius: 36, border: '1.5px solid rgba(232,199,102,0.20)'}} />
    </AbsoluteFill>
  );
};

const Title: React.FC<{cue: number; kicker?: string; children: React.ReactNode; size?: number; top?: number}> = ({cue, kicker, children, size = 92, top = 150}) => {
  const frame = useCurrentFrame();
  const p = spring({frame: frame - cue * FPS, fps: FPS, config: {damping: 14, stiffness: 90}});
  const tp = Math.min(1, Math.max(0, p));
  return (
    <div style={{position: 'absolute', top, left: 110, right: 110, textAlign: 'center',
      opacity: tp, transform: `translateY(${(1 - tp) * 56}px)`}}>
      {kicker && <div style={{fontFamily: 'ThmanyahSans', fontWeight: 700, fontSize: 42, color: GOLD, direction: 'rtl', marginBottom: 14}}>{kicker}</div>}
      <div style={{fontFamily: 'ThmanyahSerif', fontWeight: 900, fontSize: size, color: CREAM, direction: 'rtl', lineHeight: 1.32, textShadow: '0 8px 44px rgba(0,0,0,0.6)'}}>{children}</div>
      <div style={{margin: '24px auto 0', width: 340 * tp, height: 5, borderRadius: 3,
        background: `linear-gradient(90deg, transparent, ${GOLD}, ${CHAMP}, ${GOLD}, transparent)`}} />
    </div>
  );
};

const Deal: React.FC<{cue: number; x: number; y: number; w: number; h: number; rot?: number; children: React.ReactNode}> = ({cue, x, y, w, h, rot = 0, children}) => {
  const frame = useCurrentFrame();
  const fly = spring({frame: frame - cue * FPS, fps: FPS, config: {damping: 13, stiffness: 105, mass: 0.85}});
  const t = Math.min(1, Math.max(0, fly));
  const fromX = 540 - w / 2, fromY = 1640, tx = 1080 - x - w;
  const cx = fromX + (tx - fromX) * t;
  const cy = fromY + (y - fromY) * t - Math.sin(t * Math.PI) * 150;
  const scale = 0.5 + t * 0.5 + Math.sin(t * Math.PI) * 0.05;
  return (
    <div style={{position: 'absolute', left: cx, top: cy, width: w, height: h,
      opacity: frame < cue * FPS ? 0 : 1,
      transform: `scale(${scale}) rotate(${(1 - t) * -16 + rot}deg)`,
      borderRadius: 38, background: `linear-gradient(155deg, ${CARD2}, ${CARD})`,
      border: '2.5px solid rgba(232,199,102,0.62)', boxShadow: '0 24px 56px rgba(0,0,0,0.55)',
      padding: '32px 36px', boxSizing: 'border-box', overflow: 'hidden'}}>{children}</div>
  );
};

const Chip: React.FC<{cue: number; text: string; top: number; size?: number}> = ({cue, text, top, size = 52}) => {
  const frame = useCurrentFrame();
  const p = spring({frame: frame - cue * FPS, fps: FPS, config: {damping: 11, stiffness: 115}});
  const tp = Math.min(1, Math.max(0, p));
  return (
    <div style={{position: 'absolute', top, left: 0, right: 0, display: 'flex', justifyContent: 'center',
      opacity: tp, transform: `translateY(${(1 - tp) * 60}px) scale(${0.8 + tp * 0.2})`}}>
      <div style={{background: `linear-gradient(120deg, ${CHAMP}, ${GOLD})`, color: '#2A0E14',
        fontFamily: 'ThmanyahSans', fontWeight: 700, fontSize: size, direction: 'rtl',
        padding: '22px 56px', borderRadius: 999, boxShadow: '0 20px 56px rgba(201,162,39,0.42)', textAlign: 'center'}}>{text}</div>
    </div>
  );
};

const CardTitle: React.FC<{children: React.ReactNode; size?: number}> = ({children, size = 58}) => (
  <div style={{fontFamily: 'ThmanyahSans', fontWeight: 700, fontSize: size, color: CREAM, direction: 'rtl', textAlign: 'center', lineHeight: 1.3}}>{children}</div>
);
const CardSub: React.FC<{children: React.ReactNode; size?: number}> = ({children, size = 44}) => (
  <div style={{fontFamily: 'ThmanyahSans', fontWeight: 500, fontSize: size, color: 'rgba(255,246,229,0.86)', direction: 'rtl', textAlign: 'center', lineHeight: 1.4}}>{children}</div>
);
const CenterCol: React.FC<{children: React.ReactNode; gap?: number}> = ({children, gap = 16}) => (
  <div style={{height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap}}>{children}</div>
);

export const ShotcraftBatch: React.FC<Props> = (props) => {
  useFonts();
  const frame = useCurrentFrame(); const t = frame / FPS;
  const P = props.paras;
  const para = Math.min(12, Math.max(0, P.findIndex((p, i) => t < (P[i + 1] ? P[i + 1][0] : props.duration))));
  const group = para === 0 ? 0 : para <= 3 ? 1 : para <= 6 ? 2 : para <= 9 ? 3 : para <= 11 ? 4 : 5;
  const groupStart = [0, P[1][0], P[4][0], P[7][0], P[10][0], P[12][0]][group];
  const groupEnd = group < 5 ? [P[1][0], P[4][0], P[7][0], P[10][0], P[12][0]][group] : props.duration;
  const fade = Math.min(
    group === 0 ? 1 : interpolate(t, [groupStart - 0.12, groupStart + 0.18], [0, 1], clamp),
    group === 5 ? 1 : interpolate(t, [groupEnd - 0.32, groupEnd], [1, 0], clamp));
  // gauge sweep in group 3
  const sweep = interpolate(t, [P[7][0], P[7][0] + 0.8, P[8][0] + 0.4], [0, 1, 0.72], {...clamp, easing: easeInOut});
  // outro lockup
  const local = t - P[12][0];
  const shrink = interpolate(local, [0, 1.3], [4.4, 1], {...clamp, easing: easeInOut});
  const ringOpacity = interpolate(local, [0.1, 1.3], [1, 0], clamp);
  const logoOpacity = interpolate(local, [0.7, 1.5], [0, 1], clamp);
  // captions: pages of 4 words within a para
  const pages: number[][] = [];
  { let i = 0; while (i < props.words.length) {
      const np = props.paraOf.findIndex((p, j) => j > i && p !== props.paraOf[i]);
      const end = Math.min(i + 4, np === -1 ? props.words.length : np);
      pages.push(Array.from({length: end - i}, (_, k) => i + k)); i = end; } }
  const page = pages.find((pg, idx) => {
    const s = props.words[pg[0]].start - 0.05;
    const e = idx + 1 < pages.length ? props.words[pages[idx + 1][0]].start - 0.05 : props.words[props.words.length - 1].end + 0.6;
    return t >= s && t < e;
  });
  const sfxFiles = ['impact-cine.mp3', 'whoosh-fast.mp3', 'swoosh-quick.mp3', 'transition-snap.mp3',
    'pop.mp3', 'transition-soft.mp3', 'sparkle.mp3', 'swoosh-quick.mp3', 'pop.mp3',
    'transition-soft.mp3', 'sparkle.mp3', 'swoosh-quick.mp3', 'whoosh-fast.mp3'];
  return (
    <AbsoluteFill style={{background: BG, fontFamily: 'ThmanyahSans'}}>
      <Stage />
      <AbsoluteFill style={{opacity: fade}}>
        {group === 0 && (<>
          <Title cue={0.1} kicker={props.series} size={100} top={300}>
            <span style={{color: CHAMP}}>{props.coverW}</span><br />{props.coverQ}
          </Title>
          <Deal cue={0.5} x={240} y={820} w={600} h={420} rot={-1.5}>
            <CenterCol gap={18}>
              <div style={{width: 120, height: 120, borderRadius: 34, background: `linear-gradient(140deg, ${CHAMP}, ${GOLD})`,
                color: '#2A0E14', fontFamily: 'ThmanyahSans', fontWeight: 700, fontSize: 82,
                display: 'flex', alignItems: 'center', justifyContent: 'center'}}>؟</div>
              <CardTitle size={60}>{props.chips[0][0]}</CardTitle>
              <CardSub size={46}>{props.chips[0][1]}</CardSub>
            </CenterCol>
          </Deal>
          <Chip cue={P[0][1] - 1.2} text="الحقيقة بعد قليل" top={1380} />
        </>)}
        {group === 1 && (<>
          {[0,1,2].map((i)=>(<div key={i} style={{position:'absolute',left:290-i*14,top:1470+i*16,width:500,height:150,borderRadius:34,background:`linear-gradient(155deg, ${CARD2}, ${CARD})`,border:'2px solid rgba(232,199,102,0.35)',transform:`rotate(${-4+i*4}deg)`,opacity:0.55}} />))}
          <Title cue={P[1][0]} kicker={props.series} size={88} top={170}>{props.coverQ}</Title>
          {props.chips.slice(0, 3).map((c, i) => (
            <Deal key={i} cue={P[1 + i][0]} x={150} y={560 + i * 300} w={780} h={262} rot={i % 2 ? 0.8 : -0.8}>
              <CenterCol gap={10}><CardTitle size={62}>{c[0]}</CardTitle><CardSub size={48}>{c[1]}</CardSub></CenterCol>
            </Deal>
          ))}
        </>)}
        {group === 2 && (<>
          {[0,1,2].map((i)=>(<div key={i} style={{position:'absolute',left:290-i*14,top:1470+i*16,width:500,height:150,borderRadius:34,background:`linear-gradient(155deg, ${CARD2}, ${CARD})`,border:'2px solid rgba(232,199,102,0.35)',transform:`rotate(${-4+i*4}deg)`,opacity:0.55}} />))}
          <Title cue={P[4][0]} kicker="النقاط الحاسمة" size={92} top={170}>ماذا يقول <span style={{color: CHAMP}}>العلم؟</span></Title>
          {props.cards.slice(0, 3).map((c, i) => (
            <Deal key={i} cue={P[4 + i][0]} x={130} y={580 + i * 280} w={820} h={238} rot={i % 2 ? 0.7 : -0.7}>
              <div style={{height: '100%', display: 'flex', alignItems: 'center', gap: 28, direction: 'rtl'}}>
                <div style={{width: 92, height: 92, flexShrink: 0, borderRadius: '50%',
                  background: i === 1 ? 'rgba(255,246,229,0.14)' : `linear-gradient(140deg, ${CHAMP}, ${GOLD})`,
                  border: i === 1 ? '3px solid rgba(232,199,102,0.55)' : 'none',
                  color: i === 1 ? CHAMP : '#2A0E14', fontFamily: 'ThmanyahSans', fontWeight: 700, fontSize: 56,
                  display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{i === 1 ? '✗' : '✓'}</div>
                <div><CardTitle size={56}>{c[0]}</CardTitle><CardSub size={44}>{c[1]}</CardSub></div>
              </div>
            </Deal>
          ))}
        </>)}
        {group === 3 && (<>
          <Title cue={P[7][0]} kicker={props.series} size={90} top={170}>{props.chips[3][0]}<br /><span style={{color: CHAMP}}>{props.chips[3][1]}</span></Title>
          <Deal cue={P[7][0]} x={190} y={620} w={700} h={540} rot={-0.5}>
            <div style={{position: 'relative', width: '100%', height: '100%'}}>
              <svg width="620" height="450" viewBox="0 0 620 450" style={{position: 'absolute', left: 6, top: 0}}>
                <circle cx="310" cy="290" r="220" fill="none" stroke="rgba(255,246,229,0.16)" strokeWidth="34"
                  pathLength={1} strokeDasharray="0.75 1" transform="rotate(135 310 290)" strokeLinecap="round" />
                <circle cx="310" cy="290" r="220" fill="none" stroke={GOLD} strokeWidth="34"
                  pathLength={1} strokeDasharray={`${0.75 * sweep} 1`} transform="rotate(135 310 290)" strokeLinecap="round" />
                <g transform={`rotate(${-120 + sweep * 240} 310 290)`}>
                  <line x1="310" y1="290" x2="310" y2="130" stroke={CHAMP} strokeWidth="12" strokeLinecap="round" />
                </g>
                <circle cx="310" cy="290" r="26" fill={CHAMP} />
              </svg>
              <div style={{position: 'absolute', left: 0, right: 0, top: 320, textAlign: 'center',
                fontFamily: 'ThmanyahSerif', fontWeight: 900, fontSize: 104, color: CREAM}}>
                {Math.round(sweep * 100)}<span style={{color: CHAMP, fontSize: 68}}>%</span>
              </div>
            </div>
          </Deal>
          <Chip cue={P[9][0]} text={props.cards[3][0]} top={1280} size={50} />
        </>)}
        {group === 4 && (<>
          <Title cue={P[10][0]} kicker="الخلاصة" size={96} top={190}>{props.cards[3][0]}<br /><span style={{color: CHAMP}}>{props.cards[3][1]}</span></Title>
          {props.chips.map((c, i) => (
            <Deal key={i} cue={P[10][0] + i * 0.55} x={170} y={640 + i * 205} w={740} h={176} rot={i % 2 ? 0.6 : -0.6}>
              <CenterCol gap={4}><CardTitle size={50}>{c[0]} — {c[1]}</CardTitle></CenterCol>
            </Deal>
          ))}
        </>)}
        {group === 5 && (<>
          <div style={{position: 'absolute', left: 340, top: 200, width: 400, height: 400, borderRadius: '50%',
            border: `16px solid ${CHAMP}`, opacity: ringOpacity, transform: `scale(${shrink})`,
            boxShadow: '0 0 195px rgba(232,199,102,0.85), 0 0 0 8px rgba(232,199,102,0.45), 0 0 0 16px rgba(232,199,102,0.18)'}} />
          <div style={{position: 'absolute', left: 340, top: 200, width: 400, height: 400, borderRadius: 100,
            overflow: 'hidden', opacity: logoOpacity, border: '3px solid rgba(232,199,102,0.65)',
            boxShadow: '0 38px 100px rgba(0,0,0,0.62)'}}>
            <Img src={staticFile('logo-crop.png')} style={{width: 400, height: 400}} />
          </div>
          <Title cue={P[12][0] + 0.8} size={84} top={690}>اشتركوا بالقناة<br /><span style={{color: CHAMP}}>تابع قناة ميد برو</span></Title>
          <Chip cue={P[12][0] + 2.2} text="حمّل Med Pro — التطبيق في البايو" top={1120} size={54} />
        </>)}
      </AbsoluteFill>
      {page && (
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 150, display: 'flex', justifyContent: 'center', zIndex: 10}}>
          <div dir="rtl" style={{background: 'rgba(18,4,9,0.78)', border: '2px solid rgba(232,199,102,0.5)',
            borderRadius: 36, padding: '20px 36px 28px', maxWidth: 940, textAlign: 'center',
            boxShadow: '0 18px 50px rgba(0,0,0,0.5)'}}>
            {page.map((i) => {
              const active = t >= props.words[i].start && t <= props.words[i].end + 0.05;
              const spoken = t >= props.words[i].start;
              const p = spring({frame: frame - props.words[i].start * FPS, fps: FPS, config: {damping: 12, stiffness: 170, mass: 0.7}});
              return (
                <span key={i} style={{display: 'inline-block', margin: '0 9px', fontFamily: 'ThmanyahSans',
                  fontWeight: 700, fontSize: 56, lineHeight: 1.32,
                  color: active ? CHAMP : spoken ? CREAM : 'rgba(255,246,229,0.45)',
                  textShadow: active ? '0 0 60px rgba(232,199,102,1)' : 'none', paddingBottom: 22, backgroundImage: active ? 'linear-gradient(90deg, #E8C766, #E8C766), linear-gradient(90deg, rgba(232,199,102,0.55), rgba(232,199,102,0.55)), linear-gradient(90deg, rgba(232,199,102,0.32), rgba(232,199,102,0.32))' : 'none', backgroundRepeat: 'no-repeat', backgroundPosition: 'right bottom, right 12px, right 21px', backgroundSize: active ? `${Math.min(100, Math.max(0, (t - props.words[i].start) / Math.max(0.1, props.words[i].end - props.words[i].start) * 100))}% 6px, ${Math.min(100, Math.max(0, (t - props.words[i].start) / Math.max(0.1, props.words[i].end - props.words[i].start) * 100))}% 3px, ${Math.min(100, Math.max(0, (t - props.words[i].start) / Math.max(0.1, props.words[i].end - props.words[i].start) * 100))}% 2px` : '0% 6px, 0% 3px, 0% 2px',
                  transform: `scale(${interpolate(Math.min(1, Math.max(0, p)), [0, 1], [0.6, active ? 1.13 : 1])})`}}>
                  {props.words[i].w}
                </span>
              );
            })}
          </div>
        </div>
      )}
      {/* scene dots at bottom + progress (wave13) */}
      <div style={{position: 'absolute', bottom: 58, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 16, zIndex: 11}}>
        {P.map((_, i) => (
          <div key={i} style={{width: i === para ? 20 : 13, height: i === para ? 20 : 13, borderRadius: '50%',
            background: i === para ? CHAMP : 'rgba(255,246,229,0.4)',
            boxShadow: i === para ? '0 0 16px rgba(232,199,102,0.9)' : 'none'}} />
        ))}
      </div>
      <div style={{position: 'absolute', bottom: 0, left: 0, height: 12, width: `${Math.min(1, t / props.duration) * 1080}px`, background: GOLD, zIndex: 11}} />
      <Audio src={staticFile(props.voice)} volume={1} />
      {P.map((p, i) => (
        <Sequence key={i} from={Math.round(p[0] * FPS)} layout="none">
          <Audio src={staticFile(`audio/${sfxFiles[i]}`)} volume={0.32} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
