import React, {useEffect, useState} from "react";
import {
  AbsoluteFill, Audio, Img, Sequence, continueRender, delayRender,
  interpolate, spring, staticFile, useCurrentFrame, useVideoConfig,
} from "remotion";

/* caption-animation skill (s5 original): word-level timing tokens ->
   3-word pages -> per-word spring pop + single active-word accent ->
   9:16 safe-area burn-in. Wave13: active-word underline bar, scene dots
   at bottom, Med Pro pill with clear gap below captions, chips/cards. */

export type Props = {
  slug: string; title: string; series: string; seriesKey: string;
  coverQ: string; coverW: string; color: string;
  chips: string[][]; cards: string[][]; characters: string[];
  duration: number; paras: number[][]; paraOf: number[];
  words: {w: string; start: number; end: number}[]; voice: string;
};
const FPS = 30;
const GOLD = "#e8b64c"; const GOLD_HI = "#f7d488";
const IVORY = "#fdf6e9"; const MAROON = "#4a0e1e";
const clamp = {extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const};

type Token = {text: string; startMs: number; endMs: number; para: number};
function paginate(tokens: Token[], maxWords = 3) {
  const pages: {startMs: number; endMs: number; tokens: Token[]}[] = [];
  let cur: Token[] = [];
  const flush = () => {
    if (cur.length) pages.push({startMs: cur[0].startMs, endMs: cur[cur.length - 1].endMs, tokens: cur});
    cur = [];
  };
  for (const t of tokens) {
    if (cur.length && (cur.length >= maxWords || t.para !== cur[0].para)) flush();
    cur.push(t);
  }
  flush();
  for (let i = pages.length - 1; i > 0; i--) {
    if (pages[i].tokens.length === 1 && pages[i - 1].tokens[0].para === pages[i].tokens[0].para && pages[i - 1].tokens.length < 4) {
      pages[i - 1].tokens.push(pages[i].tokens[0]);
      pages[i - 1].endMs = pages[i].endMs;
      pages.splice(i, 1);
    }
  }
  return pages;
}

const Word: React.FC<{token: Token; nowMs: number}> = ({token, nowMs}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enter = (token.startMs / 1000) * fps;
  const p = spring({frame: frame - enter, fps, config: {damping: 12, mass: 0.6}});
  const active = nowMs >= token.startMs && nowMs < token.endMs;
  const scale = interpolate(p, [0, 1], [0.6, 1]) * (active ? 1.09 : 1);
  const under = active
    ? interpolate(nowMs, [token.startMs, token.endMs], [0, 100], clamp)
    : nowMs >= token.endMs ? 100 : 0;
  return (
    <span style={{display: "inline-flex", flexDirection: "column", alignItems: "center",
      transform: `scale(${scale}) translateY(${interpolate(p, [0, 1], [26, 0])}px)`,
      opacity: interpolate(p, [0, 1], [0.28, 1])}}>
      <span style={{color: active ? GOLD_HI : IVORY,
        textShadow: active ? "0 0 94px rgba(232,182,76,1), 0 0 195px rgba(232,182,76,.82), 0 5px 18px rgba(0,0,0,.65)" : "0 5px 18px rgba(0,0,0,.65)", background: active ? "radial-gradient(closest-side, rgba(232,182,76,.62), transparent)" : "none", borderRadius: 999, padding: "0 18px"}}>
        {token.text}
      </span>
      <span style={{height: 7, borderRadius: 4, marginTop: 2, width: `${under}%`,
        background: active ? GOLD : "rgba(232,182,76,.35)",
        boxShadow: active ? "0 0 16px rgba(232,182,76,.9)" : "none"}} />
      <span style={{height: 4, borderRadius: 2, marginTop: 4, width: `${under}%`,
        background: active ? "rgba(232,182,76,.65)" : "rgba(232,182,76,.2)",
        boxShadow: active ? "0 0 10px rgba(232,182,76,.7)" : "none"}} />
      <span style={{height: 3, borderRadius: 2, marginTop: 3, width: `${under}%`,
        background: active ? "rgba(232,182,76,.4)" : "rgba(232,182,76,.12)",
        boxShadow: active ? "0 0 8px rgba(232,182,76,.55)" : "none"}} />
    </span>
  );
};

const Captions: React.FC<{pages: ReturnType<typeof paginate>}> = ({pages}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const nowMs = (frame / fps) * 1000;
  const page = [...pages].reverse().find((pg) => nowMs >= pg.startMs - 60 && nowMs < pg.endMs + 420);
  if (!page) return null;
  const fadeIn = interpolate(nowMs, [page.startMs - 60, page.startMs + 120], [0, 1], clamp);
  const fadeOut = interpolate(nowMs, [page.endMs + 180, page.endMs + 420], [1, 0], clamp);
  return (
    <div style={{position: "absolute", left: 70, right: 70, top: 1180, height: 260,
      display: "flex", alignItems: "center", justifyContent: "center",
      opacity: Math.min(fadeIn, fadeOut)}}>
      <div dir="rtl" style={{display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "center",
        columnGap: 26, rowGap: 6, maxWidth: 900, padding: "28px 44px",
        background: "rgba(24,4,10,.58)", border: "1.5px solid rgba(232,182,76,.4)",
        borderRadius: 40, boxShadow: "0 24px 60px rgba(0,0,0,.45)",
        fontFamily: "Thmanyah, sans-serif", fontWeight: 700, fontSize: 84, lineHeight: 1.25}}>
        {page.tokens.map((t, i) => <Word key={i} token={t} nowMs={nowMs} />)}
      </div>
    </div>
  );
};

const Chip: React.FC<{children: React.ReactNode; gold?: boolean; delay?: number; from: number}> =
({children, gold, delay = 0, from}) => {
  const frame = useCurrentFrame();
  const p = spring({frame: frame - (from + delay) * FPS, fps: FPS, config: {damping: 12, mass: 0.7}});
  return (
    <span dir="rtl" style={{display: "inline-block", padding: "16px 40px", borderRadius: 999,
      fontFamily: "Thmanyah, sans-serif", fontWeight: 700, fontSize: 46,
      color: gold ? "#3a0a16" : GOLD_HI,
      background: gold ? "linear-gradient(150deg,#f2c96a,#c08a26)" : "rgba(232,182,76,.14)",
      border: "1.5px solid rgba(232,182,76,.55)",
      boxShadow: gold ? "0 20px 46px rgba(232,182,76,.4)" : "none",
      opacity: p, transform: `translateY(${(1 - p) * 44}px) scale(${0.8 + p * 0.2})`}}>
      {children}
    </span>
  );
};

const Card: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <div style={{background: "linear-gradient(160deg, rgba(255,244,220,.10), rgba(255,244,220,.03))",
    border: "1.5px solid rgba(232,182,76,.45)", borderRadius: 44,
    boxShadow: "0 34px 80px rgba(0,0,0,.5), inset 0 1px 0 rgba(255,240,210,.25)", ...style}}>
    {children}
  </div>
);

export const CaptionBatch: React.FC<Props> = (props) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const [handle] = useState(() => delayRender("fonts"));
  useEffect(() => {
    const loads = [
      new FontFace("Thmanyah", `url(${staticFile("fonts/thmanyahsans_bold.otf")})`, {weight: "700"}),
      new FontFace("Thmanyah", `url(${staticFile("fonts/thmanyahsans_medium.otf")})`, {weight: "500"}),
      new FontFace("ThmanyahSerif", `url(${staticFile("fonts/thmanyahserifdisplay_black.otf")})`),
    ];
    Promise.all(loads.map((f) => f.load().then((l) => document.fonts.add(l))))
      .then(() => continueRender(handle)).catch(() => continueRender(handle));
  }, [handle]);

  const tokens: Token[] = props.words.map((w, i) => ({
    text: w.w, startMs: w.start * 1000, endMs: w.end * 1000, para: props.paraOf[i] ?? 0,
  }));
  const pages = paginate(tokens);
  const sceneT = props.paras.map((p) => p[0]);
  let si = 0;
  for (let i = 0; i < sceneT.length; i++) if (t >= sceneT[i]) si = i;
  const from = sceneT[si];
  const enter = spring({frame: frame - from * FPS, fps: FPS, config: {damping: 14, mass: 0.9}});
  const pulse = 1 + Math.sin(t * 3.4) * 0.07; // wave13-fix g524 QA motion
  const idx = Math.min(3, Math.max(0, Math.floor((si - 2) / 2)));

  let visual: React.ReactNode = null;
  let kicker = props.series;
  if (si === 0) {
    visual = (
      <Card style={{width: 820, margin: "0 auto", padding: "48px 54px", boxSizing: "border-box", textAlign: "center"}}>
        <div style={{width: 290, height: 290, margin: "6px auto 18px", borderRadius: "50%",
          display: "flex", alignItems: "center", justifyContent: "center",
          background: `radial-gradient(circle at 50% 32%, ${props.color} 0%, #3d0c1a 78%)`,
          border: "3px solid rgba(232,182,76,.85)", boxShadow: "0 0 90px rgba(232,182,76,.35)",
          transform: `scale(${pulse})`}}>
          <span dir="rtl" style={{fontFamily: "Thmanyah, sans-serif", fontWeight: 700, fontSize: 64, color: IVORY, padding: "0 30px", lineHeight: 1.3}}>{props.coverW}</span>
        </div>
        <div dir="rtl" style={{fontFamily: "Thmanyah, sans-serif", fontWeight: 700, fontSize: 62, color: GOLD_HI}}>{props.coverQ}</div>
        <div dir="rtl" style={{display: "flex", justifyContent: "center", gap: 18, marginTop: 36, flexWrap: "wrap"}}>
          <Chip gold from={from} delay={0.7}>{props.characters[0]}</Chip>
          <Chip from={from} delay={1.05}>{props.characters[1]}</Chip>
        </div>
      </Card>
    );
  } else if (si === 1 || si === 10) {
    kicker = si === 1 ? props.series : "الخلاصة العملية";
    const ch = si === 1 ? props.chips[0] : props.chips[3];
    visual = (
      <div style={{textAlign: "center"}}>
        <div dir="rtl" style={{fontFamily: "Thmanyah, sans-serif", fontWeight: 700, fontSize: 92, color: IVORY, lineHeight: 1.3, padding: "0 80px"}}>{props.coverW}</div>
        <div dir="rtl" style={{display: "flex", flexDirection: "column", alignItems: "center", gap: 26, marginTop: 56}}>
          <Chip gold from={from} delay={0.5}>{ch[0]}</Chip>
          <Chip from={from} delay={1.1}>{ch[1]}</Chip>
          {si === 10 && <Chip from={from} delay={1.7}>{props.cards[3][1]}</Chip>}
        </div>
      </div>
    );
  } else if (si >= 2 && si <= 9 && si % 2 === 0) {
    visual = (
      <div style={{textAlign: "center"}}>
        <div style={{width: 240, height: 240, margin: "0 auto", borderRadius: "50%",
          display: "flex", alignItems: "center", justifyContent: "center",
          background: `radial-gradient(circle at 50% 32%, ${props.color} 0%, #3d0c1a 78%)`,
          border: "3px solid rgba(232,182,76,.85)", transform: `scale(${pulse})`}}>
          <span style={{fontFamily: "ThmanyahSerif, serif", fontSize: 130, color: GOLD_HI}}>{idx + 1}</span>
        </div>
        <div dir="rtl" style={{display: "flex", flexDirection: "column", alignItems: "center", gap: 26, marginTop: 54}}>
          <Chip gold from={from} delay={0.5}>{props.chips[idx][0]}</Chip>
          <Chip from={from} delay={1.1}>{props.chips[idx][1]}</Chip>
        </div>
      </div>
    );
  } else if (si >= 3 && si <= 9) {
    kicker = "النقاط الحاسمة";
    visual = (
      <Card style={{width: 840, margin: "0 auto", padding: "56px 54px", boxSizing: "border-box", textAlign: "center"}}>
        <div dir="rtl" style={{fontFamily: "Thmanyah, sans-serif", fontSize: 42, color: GOLD_HI}}>{props.cards[idx][0]}</div>
        <div dir="rtl" style={{fontFamily: "Thmanyah, sans-serif", fontWeight: 700, fontSize: 88, color: IVORY, lineHeight: 1.35, marginTop: 24}}>{props.cards[idx][1]}</div>
        <div dir="rtl" style={{marginTop: 44}}><Chip gold from={from} delay={0.9}>✓ {props.chips[idx][0]}</Chip></div>
      </Card>
    );
  } else if (si === 11) {
    kicker = "الحكم النهائي";
    visual = (
      <div style={{textAlign: "center"}}>
        <div dir="rtl" style={{fontFamily: "Thmanyah, sans-serif", fontWeight: 700, fontSize: 96, color: IVORY, lineHeight: 1.3, padding: "0 80px"}}>{props.coverW}</div>
        <div dir="rtl" style={{marginTop: 54}}><Chip gold from={from} delay={0.6}>اتفقنا ✓</Chip></div>
        <div dir="rtl" style={{display: "flex", justifyContent: "center", gap: 18, marginTop: 40, flexWrap: "wrap"}}>
          <Chip from={from} delay={1.0}>{props.characters[0]}</Chip>
          <Chip from={from} delay={1.3}>{props.characters[1]}</Chip>
        </div>
      </div>
    );
  } else {
    kicker = "";
    visual = (
      <div style={{textAlign: "center"}}>
        <Img src={staticFile("logo.png")} style={{width: 360, height: 360, borderRadius: 84,
          boxShadow: "0 44px 100px rgba(0,0,0,.6), 0 0 100px rgba(232,182,76,.3)",
          transform: `scale(${pulse})`}} />
        <div style={{fontFamily: "ThmanyahSerif, serif", fontSize: 104, color: IVORY, marginTop: 44}}>Med Pro</div>
        <div dir="rtl" style={{fontFamily: "Thmanyah, sans-serif", fontWeight: 700, fontSize: 76, color: GOLD_HI, marginTop: 18}}>اشتركوا بالقناة!</div>
        <div dir="rtl" style={{fontFamily: "Thmanyah, sans-serif", fontWeight: 700, fontSize: 62, color: IVORY, marginTop: 14}}>تابع قناة ميد برو</div>
        <div dir="rtl" style={{marginTop: 38}}><Chip gold from={from} delay={1.2}>التطبيق موجود في البايو</Chip></div>
      </div>
    );
  }

  return (
    <AbsoluteFill style={{background: `radial-gradient(130% 80% at 50% -10%, #711c33 0%, ${MAROON} 46%, #20050d 100%)`, overflow: "hidden"}}>
      {Array.from({length: 110}).map((_, i) => {
        const x = ((i * 263) % 1080) + Math.sin(t * 1.3 + i) * 46;
        const y = 1920 - (((i * 397) % 1920) + t * (58 + (i % 5) * 17)) % 1920;
        const r = 3 + (i % 5) * 2;
        return <div key={i} style={{position: "absolute", left: x, top: y, width: r, height: r, borderRadius: r, background: GOLD, opacity: 0.3 + (i % 4) * 0.13, boxShadow: "0 0 10px rgba(232,182,76,.8)"}} />;
      })}
      <div dir="rtl" style={{position: "absolute", top: 70, left: 0, right: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 20}}>
        <Img src={staticFile("logo.png")} style={{width: 86, height: 86, borderRadius: 22, border: "1.5px solid rgba(232,182,76,.6)"}} />
        <div>
          <div style={{fontFamily: "ThmanyahSerif, serif", fontSize: 46, color: IVORY, lineHeight: 1.05}}>Med Pro</div>
          <div style={{fontFamily: "Thmanyah, sans-serif", fontSize: 27, color: GOLD_HI}}>ميد برو وطني</div>
        </div>
      </div>
      {kicker && (
        <div dir="rtl" style={{position: "absolute", top: 205, left: 0, right: 0, textAlign: "center"}}>
          <span style={{fontFamily: "Thmanyah, sans-serif", fontWeight: 700, fontSize: 44, color: GOLD_HI, padding: "10px 38px", border: "1.5px solid rgba(232,182,76,.5)", borderRadius: 999, background: "rgba(24,4,10,.4)"}}>{kicker}</span>
        </div>
      )}
      <div style={{position: "absolute", top: si === 12 ? 250 : 330, left: 0, right: 0,
        opacity: enter, transform: `translateY(${(1 - enter) * 80}px)`}}>
        {visual}
      </div>
      <Captions pages={pages} />
      {/* wave13: Med Pro pill with clear gap below captions */}
      <div style={{position: "absolute", left: 0, right: 0, top: 1492, display: "flex", justifyContent: "center"}}>
        <span dir="rtl" style={{fontFamily: "Thmanyah, sans-serif", fontWeight: 700, fontSize: 32, color: IVORY,
          background: "rgba(109,20,46,.92)", border: "1.5px solid rgba(232,182,76,.65)",
          borderRadius: 999, padding: "10px 42px"}}>Med Pro • تابع قناة ميد برو</span>
      </div>
      <div style={{position: "absolute", left: 0, right: 0, bottom: 62, display: "flex", justifyContent: "center", gap: 14}}>
        {sceneT.map((_, i) => (
          <div key={i} style={{width: i === si ? 40 : 15, height: 15, borderRadius: 8, background: i === si ? GOLD : "rgba(253,246,233,.28)"}} />
        ))}
      </div>
      <div style={{position: "absolute", left: 0, right: 0, bottom: 0, height: 14, background: "rgba(253,246,233,.16)"}}>
        <div style={{height: "100%", width: `${(t / props.duration) * 100}%`, background: `linear-gradient(90deg,#b97f22,${GOLD_HI})`, boxShadow: "0 0 16px rgba(232,182,76,.8)"}} />
      </div>
      <Audio src={staticFile(props.voice)} />
      <Sequence from={Math.round(0.25 * FPS)} durationInFrames={20}><Audio src={staticFile("pop.mp3")} volume={0.3} /></Sequence>
      {sceneT.slice(1).map((s, i) => (
        <Sequence key={i} from={Math.max(0, Math.round((s - 0.25) * FPS))} durationInFrames={36}>
          <Audio src={staticFile("whoosh-fast.mp3")} volume={0.13} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
