import React, {useEffect, useState} from 'react';
import {
  continueRender, delayRender, interpolate, spring, staticFile,
  useCurrentFrame, useVideoConfig,
} from 'remotion';

export type Word = {w: string; start: number; end: number; line: number};
export type LineT = {start: number; end: number; speaker: number};
export type Props = {
  duration: number;
  lines: LineT[];
  words: Word[];
  script: string[];
  coverW: string;
  coverQ: string;
  series: string;
  chips: [string, string][];
  cards: [string, string][];
  voice: string;
};

export const FPS = 30;
export const MAROON = '#5C1A24';
export const MAROON2 = '#7A2432';
export const GOLD = '#C9973F';
export const GOLD_D = '#8A6A28';
export const IVORY = '#FAF4E8';
export const RED = '#C0392B';
export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export const useFonts = () => {
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    const defs: [string, string, string][] = [
      ['ThmanyahSans', 'fonts/thmanyahsans_regular.otf', '400'],
      ['ThmanyahSans', 'fonts/thmanyahsans_medium.otf', '500'],
      ['ThmanyahSans', 'fonts/thmanyahsans_bold.otf', '700'],
      ['ThmanyahSerif', 'fonts/thmanyahserifdisplay_black.otf', '900'],
    ];
    Promise.all(defs.map(([family, file, weight]) => {
      const face = new FontFace(family, `url(${staticFile(file)})`, {weight});
      return face.load().then((f) => document.fonts.add(f));
    })).then(() => continueRender(handle)).catch(() => continueRender(handle));
  }, [handle]);
};

export const sceneAt = (t: number, lines: LineT[]): number => {
  if (t < lines[0].start) return 0;
  let s = 1;
  for (let i = 0; i < lines.length; i++) if (t >= lines[i].start) s = i + 1;
  return s;
};
export const sceneStart = (s: number, lines: LineT[]) => (s === 0 ? 0 : lines[s - 1].start);
export const ramp = (t: number, t0: number, dur: number) => interpolate(t, [t0, t0 + dur], [0, 1], clamp);
export const norm = (s: string) => s.replace(/[ً-ٰٟ]/g, '').replace(/[؟?!.,،؛:«»""]/g, '');
export const wordTime = (words: Word[], lines: LineT[], line: number, needle: string): number => {
  const w = words.find((x) => x.line === line && norm(x.w).includes(norm(needle)));
  return w ? w.start : lines[line].start + 0.5;
};
export const springAt = (frame: number, t0: number, damping = 14, stiffness = 130) =>
  Math.min(1, spring({frame: frame - Math.round(t0 * FPS), fps: FPS, config: {damping, stiffness}}));

export const Backdrop: React.FC = () => (
  <>
    <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 90% 55% at 50% 38%, #FFFDF6 0%, #FAF4E8 55%, #F3E9D2 100%)'}} />
    <div style={{position: 'absolute', left: 540, top: 700, width: 900, height: 900, marginLeft: -450, marginTop: -450, borderRadius: '50%', border: `3px solid ${GOLD}`, opacity: 0.16}} />
    <div style={{position: 'absolute', left: 540, top: 700, width: 660, height: 660, marginLeft: -330, marginTop: -330, borderRadius: '50%', border: `2px solid ${MAROON}`, opacity: 0.1}} />
  </>
);

export const Header: React.FC<{series: string}> = ({series}) => (
  <>
    <div style={{position: 'absolute', top: 44, right: 56, direction: 'rtl', fontSize: 34, fontWeight: 700, color: GOLD_D}}>{series}</div>
    <div style={{position: 'absolute', top: 44, left: 56, fontSize: 30, fontWeight: 700, color: MAROON, letterSpacing: 3}}>MED PRO</div>
  </>
);

export const CoverTitle: React.FC<{coverW: string; coverQ: string; fade: number; pillK: number}> = ({coverW, coverQ, fade, pillK}) =>
  fade > 0.01 ? (
    <div style={{position: 'absolute', top: 128, left: 0, right: 0, textAlign: 'center', opacity: fade}}>
      <div style={{fontFamily: 'ThmanyahSerif', fontWeight: 900, fontSize: 108, color: MAROON, direction: 'rtl', lineHeight: 1.25}}>{coverW}</div>
      <div style={{
        display: 'inline-block', marginTop: 22, padding: '14px 44px', borderRadius: 999,
        background: MAROON, color: '#FFF3D6', fontSize: 54, fontWeight: 700, direction: 'rtl',
        transform: `scale(${0.5 + 0.5 * pillK})`, opacity: pillK,
      }}>{coverQ}</div>
    </div>
  ) : null;

export const KeyTerm: React.FC<{text: string; k: number; left?: number; right?: number; top?: number}> = ({text, k, left = 336, right = 40, top = 120}) => (
  <div style={{
    position: 'absolute', top, left, right, textAlign: 'center',
    opacity: k, transform: `translateY(${(1 - k) * 46}px)`,
  }}>
    <div style={{fontFamily: 'ThmanyahSerif', fontWeight: 900, fontSize: 96, color: MAROON, direction: 'rtl', lineHeight: 1.3}}>{text}</div>
    <div style={{width: 180, height: 8, borderRadius: 4, background: GOLD, margin: '14px auto 0'}} />
  </div>
);

export const SceneCard: React.FC<{card: [string, string] | null; k: number}> = ({card, k}) =>
  card ? (
    <div style={{
      position: 'absolute', top: 1300, left: 0, right: 0, textAlign: 'center',
      opacity: k, transform: `translateY(${(1 - k) * 40}px)`,
    }}>
      <div style={{
        display: 'inline-block', background: '#FFFFFF', border: `3px solid ${GOLD}`,
        borderRadius: 30, padding: '22px 52px', boxShadow: '0 14px 40px rgba(92,26,36,0.13)', direction: 'rtl',
      }}>
        <div style={{fontSize: 62, fontWeight: 700, color: MAROON, lineHeight: 1.25}}>{card[0]}</div>
        <div style={{fontSize: 44, fontWeight: 500, color: '#7A5A3A', lineHeight: 1.35}}>{card[1]}</div>
      </div>
    </div>
  ) : null;

export const SummaryGrid: React.FC<{cards: [string, string][]; st: number}> = ({cards, st}) => {
  const frame = useCurrentFrame();
  return (
    <div style={{position: 'absolute', top: 1272, left: 70, right: 70, direction: 'rtl'}}>
      <div style={{display: 'flex', flexWrap: 'wrap', gap: 20, justifyContent: 'center'}}>
        {cards.map((c, i) => {
          const p = springAt(frame, st + 0.3 + i * 0.28, 13, 130);
          return (
            <div key={i} style={{
              width: 430, background: '#FFFFFF', border: `3px solid ${GOLD}`, borderRadius: 26,
              padding: '16px 24px', textAlign: 'center', boxShadow: '0 12px 34px rgba(92,26,36,0.12)',
              opacity: p, transform: `translateY(${(1 - p) * 44}px) scale(${0.85 + 0.15 * p})`,
            }}>
              <div style={{fontSize: 48, fontWeight: 700, color: MAROON, lineHeight: 1.25}}>{c[0]}</div>
              <div style={{fontSize: 36, fontWeight: 500, color: '#7A5A3A', lineHeight: 1.3}}>{c[1]}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const CTA: React.FC<{k: number; k2: number}> = ({k, k2}) => (
  <div style={{position: 'absolute', top: 290, left: 0, right: 0, textAlign: 'center'}}>
    <div style={{
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      width: 190, height: 190, borderRadius: 48, background: MAROON,
      boxShadow: '0 22px 60px rgba(92,26,36,0.3)',
      transform: `scale(${0.6 + 0.4 * k})`, opacity: k,
    }}>
      <span style={{fontFamily: 'ThmanyahSerif', fontWeight: 900, fontSize: 116, color: GOLD}}>M</span>
    </div>
    <div style={{fontFamily: 'ThmanyahSerif', fontWeight: 900, fontSize: 96, color: MAROON, direction: 'rtl', marginTop: 36, opacity: k2}}>اشتركوا بالقناة</div>
    <div style={{fontSize: 52, fontWeight: 700, color: GOLD_D, direction: 'rtl', marginTop: 14, opacity: k2}}>حمّلوا تطبيق ميد برو — الرابط بالبايو</div>
  </div>
);

export const Captions: React.FC<{props: Props; scene: number; t: number}> = ({props, scene, t}) => {
  const {lines, words} = props;
  const lineIdx = scene - 1;
  if (scene < 1 || scene === 13 || lineIdx < 0) return null;
  const fade = interpolate(t, [lines[lineIdx].start, lines[lineIdx].start + 0.25, lines[lineIdx].end + 0.35, lines[lineIdx].end + 0.6], [0, 1, 1, 0], clamp);
  if (fade <= 0.01) return null;
  const lineWords = words.filter((w) => w.line === lineIdx);
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: scene === 12 ? 1584 : 1520, opacity: fade}}>
      <div style={{
        background: 'rgba(92,26,36,0.93)', borderRadius: 30, padding: '30px 36px',
        boxShadow: '0 16px 44px rgba(92,26,36,0.25)', border: '2px solid rgba(201,151,63,0.55)',
        direction: 'rtl', display: 'flex', flexWrap: 'wrap', justifyContent: 'center',
        alignItems: 'center', rowGap: 10,
      }}>
        {lineWords.map((w, i) => {
          const active = t >= w.start && t < w.end + 0.08;
          const spoken = t >= w.end;
          return (
            <span key={i} style={{
              display: 'inline-block', margin: '0 7px', padding: '4px 14px', borderRadius: 16,
              fontSize: 56, fontWeight: 700, lineHeight: 1.45,
              color: active ? MAROON : spoken ? '#FFF6E5' : 'rgba(255,246,229,0.55)',
              background: active ? '#F5D98B' : 'transparent',
              transform: active ? 'scale(1.07)' : 'scale(1)',
            }}>{w.w}</span>
          );
        })}
      </div>
    </div>
  );
};

export const ProgressBar: React.FC = () => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  return (
    <div style={{position: 'absolute', left: 60, right: 60, bottom: 44, height: 10, borderRadius: 5, background: 'rgba(92,26,36,0.14)'}}>
      <div style={{height: '100%', borderRadius: 5, background: MAROON2, width: `${(frame / durationInFrames) * 100}%`}} />
    </div>
  );
};

export const PointerLine: React.FC<{from: [number, number]; to: [number, number]; k: number}> = ({from, to, k}) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  if (k <= 0.3) return null;
  return (
    <svg style={{position: 'absolute', inset: 0}} width="1080" height="1920" viewBox="0 0 1080 1920">
      <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]}
        stroke={GOLD} strokeWidth={6} strokeLinecap="round" strokeDasharray="3 16"
        strokeDashoffset={-frame * 2.2} opacity={0.9 * k} />
      <circle cx={to[0]} cy={to[1]} r={16 + 5 * Math.sin(t * Math.PI * 2 * 1.4)}
        fill="none" stroke={GOLD} strokeWidth={5} opacity={k} />
    </svg>
  );
};

export const NameTag: React.FC<{text: string; active: boolean; style: React.CSSProperties}> = ({text, active, style}) => (
  <div style={{
    position: 'absolute', padding: '8px 30px', borderRadius: 999,
    background: active ? GOLD : '#EFE6D2', color: MAROON, fontSize: 38, fontWeight: 700,
    direction: 'rtl', border: `2px solid ${MAROON}22`, ...style,
  }}>{text}</div>
);
