import React, {useEffect, useState} from "react";
import {
  AbsoluteFill, Audio, Easing, Img, Sequence, continueRender, delayRender,
  interpolate, staticFile, useCurrentFrame, useVideoConfig,
} from "remotion";
import {loadFont} from "@remotion/fonts";

/* remotion-official skill (s6 original): Rise/Pop/CountUp/StatCard/BrandCard
   on ivory maroon/gold, paragraph captions highlighted word by word.
   Wave11: double counter-rotating gold/maroon rings around header logo, halo scene dots, scene dots at bottom, progress bar, Med Pro pill separated
   above captions, character BrandCards + chip StatCards. */

export type Props = {
  slug: string; title: string; series: string; seriesKey: string;
  coverQ: string; coverW: string; color: string;
  chips: string[][]; cards: string[][]; characters: string[];
  duration: number; paras: number[][]; paraOf: number[];
  words: {w: string; start: number; end: number}[]; voice: string;
};
const FPS = 30;
const MAROON = "#6e1423"; const MAROON2 = "#8c2438";
const GOLD = "#c9a227"; const IVORY = "#fbf6ec";
const INK = "#2b1a1a"; const MUTED = "#8a7a72";
const FONT = "Thmanyah, sans-serif";
const EASE = Easing.bezier(0.16, 1, 0.3, 1);
const clamp = {extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const};

const Rise: React.FC<{delay?: number; children: React.ReactNode; style?: React.CSSProperties}> =
({delay = 0, children, style}) => {
  const frame = useCurrentFrame(); const {fps} = useVideoConfig();
  return (
    <div style={{
      opacity: interpolate(frame, [delay * fps, (delay + 0.45) * fps], [0, 1], {easing: EASE, ...clamp}),
      translate: interpolate(frame, [delay * fps, (delay + 0.45) * fps], ["0px 70px", "0px 0px"], {easing: EASE, ...clamp}),
      ...style}}>{children}</div>
  );
};
const Pop: React.FC<{delay?: number; children: React.ReactNode; style?: React.CSSProperties}> =
({delay = 0, children, style}) => {
  const frame = useCurrentFrame(); const {fps} = useVideoConfig();
  return (
    <div style={{
      opacity: interpolate(frame, [delay * fps, (delay + 0.25) * fps], [0, 1], clamp),
      scale: interpolate(frame, [delay * fps, (delay + 0.55) * fps], [0.6, 1],
        {easing: Easing.spring({damping: 14, stiffness: 160}), ...clamp, output: "perceptual-scale"}),
      ...style}}>{children}</div>
  );
};
const CountUp: React.FC<{to: number; delay?: number}> = ({to, delay = 0}) => {
  const frame = useCurrentFrame(); const {fps} = useVideoConfig();
  const v = interpolate(frame, [delay * fps, (delay + 1.1) * fps], [0, to], {easing: EASE, ...clamp});
  return <span>{Math.round(v)}</span>;
};
const StatCard: React.FC<{value: number; label: string; delay: number; dark?: boolean}> =
({value, label, delay, dark}) => (
  <Pop delay={delay} style={{flex: 1}}>
    <div style={{background: dark ? MAROON : "#ffffff",
      border: `3px solid ${dark ? MAROON : "#eadfc8"}`, borderRadius: 36,
      padding: "40px 18px 34px", textAlign: "center",
      boxShadow: "0 24px 50px rgba(110,20,35,0.14)"}}>
      <div style={{fontSize: 96, fontWeight: 700, color: dark ? "#fff" : MAROON, lineHeight: 1.05}}>
        <CountUp to={value} delay={delay + 0.15} />
      </div>
      <div dir="rtl" style={{fontSize: 44, fontWeight: 700, color: dark ? GOLD : MUTED, marginTop: 8}}>{label}</div>
    </div>
  </Pop>
);
const BrandCard: React.FC<{name: string; sub: string; delay: number; fromLeft?: boolean}> =
({name, sub, delay, fromLeft}) => {
  const frame = useCurrentFrame(); const {fps} = useVideoConfig();
  return (
    <div style={{
      opacity: interpolate(frame, [delay * fps, (delay + 0.4) * fps], [0, 1], clamp),
      translate: interpolate(frame, [delay * fps, (delay + 0.6) * fps],
        [fromLeft ? "-420px 0px" : "420px 0px", "0px 0px"], {easing: EASE, ...clamp}),
      background: "#ffffff", border: "3px solid #eadfc8", borderRadius: 40,
      padding: "46px 26px 40px", textAlign: "center",
      boxShadow: "0 24px 50px rgba(110,20,35,0.14)", flex: 1}}>
      <div dir="rtl" style={{fontSize: 58, fontWeight: 700, color: MAROON, lineHeight: 1.25}}>{name}</div>
      <div dir="rtl" style={{fontSize: 40, color: MUTED, marginTop: 10, fontWeight: 500}}>{sub}</div>
    </div>
  );
};
const Kicker: React.FC<{text: string; delay?: number}> = ({text, delay = 0}) => (
  <Rise delay={delay}>
    <div dir="rtl" style={{background: MAROON, color: "#fff", fontSize: 44, fontWeight: 700,
      padding: "14px 44px", borderRadius: 999}}>{text}</div>
  </Rise>
);
const Headline: React.FC<{children: React.ReactNode; delay?: number; size?: number}> =
({children, delay = 0.1, size = 92}) => (
  <Rise delay={delay} style={{marginTop: 34}}>
    <div dir="rtl" style={{fontSize: size, fontWeight: 700, color: INK, textAlign: "center", lineHeight: 1.35}}>{children}</div>
  </Rise>
);

export const RemotionBatch: React.FC<Props> = (props) => {
  const frame = useCurrentFrame(); const {fps} = useVideoConfig();
  const t = frame / fps;
  const [handle] = useState(() => delayRender("Loading Thmanyah fonts"));
  useEffect(() => {
    Promise.all([
      loadFont({family: "Thmanyah", url: staticFile("fonts/thmanyahsans_regular.otf"), weight: "400"}),
      loadFont({family: "Thmanyah", url: staticFile("fonts/thmanyahsans_medium.otf"), weight: "500"}),
      loadFont({family: "Thmanyah", url: staticFile("fonts/thmanyahsans_bold.otf"), weight: "700"}),
    ]).then(() => continueRender(handle)).catch(() => continueRender(handle));
  }, [handle]);

  const sceneT = props.paras.map((p) => p[0]);
  let si = 0;
  for (let i = 0; i < sceneT.length; i++) if (t >= sceneT[i]) si = i;
  const from = sceneT[si];
  const idx = Math.min(3, Math.max(0, Math.floor((si - 2) / 2)));
  const drift = interpolate(frame, [0, props.duration * fps], [0, -60], clamp);

  let visual: React.ReactNode = null;
  if (si === 0) {
    visual = (<>
      <Kicker text={props.series} delay={from} />
      <Headline delay={from + 0.15} size={100}>{props.coverW} <span style={{color: MAROON}}>{props.coverQ}</span></Headline>
      <div style={{display: "flex", gap: 32, width: "100%", marginTop: 76}}>
        <BrandCard name={props.characters[0]} sub={props.chips[0][0]} delay={from + 0.8} fromLeft />
        <BrandCard name={props.characters[1]} sub={props.chips[0][1]} delay={from + 1.1} />
      </div>
      <Pop delay={from + 1.9} style={{marginTop: 56}}>
        <div style={{fontSize: 84, color: GOLD, fontWeight: 700, lineHeight: 1}}>▼</div>
      </Pop>
    </>);
  } else if (si === 1 || si === 10) {
    const ch = si === 1 ? props.chips[0] : props.chips[3];
    visual = (<>
      <Kicker text={si === 1 ? props.series : "الخلاصة العملية"} delay={from} />
      <Headline delay={from + 0.15}>{props.coverW}</Headline>
      <div style={{display: "flex", gap: 32, width: "100%", marginTop: 70}}>
        <StatCard value={si === 1 ? 1 : 4} label={ch[0]} delay={from + 0.7} dark />
        <StatCard value={si === 1 ? 2 : 5} label={ch[1]} delay={from + 1.1} />
      </div>
      <Rise delay={from + 1.8} style={{marginTop: 60, width: "100%"}}>
        <div dir="rtl" style={{background: "#fff", border: "3px solid #eadfc8", borderRadius: 36,
          padding: "36px 44px", fontSize: 52, fontWeight: 700, color: INK, textAlign: "center", lineHeight: 1.5}}>
          {si === 1 ? props.cards[0][1] : props.cards[3][1]} <span style={{color: GOLD}}>✓</span>
        </div>
      </Rise>
    </>);
  } else if (si >= 2 && si <= 9 && si % 2 === 0) {
    visual = (<>
      <Kicker text={props.series} delay={from} />
      <Headline delay={from + 0.15} size={84}>{props.chips[idx][0]}</Headline>
      <div style={{display: "flex", gap: 32, width: "100%", marginTop: 66}}>
        <StatCard value={idx + 1} label={props.chips[idx][0]} delay={from + 0.7} dark />
        <StatCard value={idx + 2} label={props.chips[idx][1]} delay={from + 1.1} />
      </div>
      <div style={{display: "flex", gap: 32, width: "100%", marginTop: 34}}>
        <BrandCard name={props.characters[0]} sub={props.cards[idx][0]} delay={from + 1.6} fromLeft />
        <BrandCard name={props.characters[1]} sub={props.cards[idx][1]} delay={from + 1.9} />
      </div>
    </>);
  } else if (si >= 3 && si <= 9) {
    const barW = interpolate(t, [from + 0.8, from + 2.2], [0, 100], {easing: EASE, ...clamp});
    visual = (<>
      <Kicker text="النقاط الحاسمة" delay={from} />
      <Headline delay={from + 0.15} size={84}>{props.cards[idx][0]}</Headline>
      <Rise delay={from + 0.6} style={{marginTop: 58, width: "100%"}}>
        <div style={{background: "#fff", border: "3px solid #eadfc8", borderRadius: 40,
          padding: "46px 50px", boxShadow: "0 24px 50px rgba(110,20,35,0.14)"}}>
          <div dir="rtl" style={{fontSize: 68, fontWeight: 700, color: MAROON, textAlign: "center", lineHeight: 1.4}}>{props.cards[idx][1]}</div>
          <div style={{marginTop: 38, height: 32, borderRadius: 999, background: "#efe4cd", overflow: "hidden", direction: "rtl"}}>
            <div style={{width: `${barW}%`, height: "100%", borderRadius: 999,
              background: `linear-gradient(90deg, ${GOLD}, ${MAROON2})`}} />
          </div>
          <div dir="rtl" style={{marginTop: 24, fontSize: 44, color: MUTED, fontWeight: 700, textAlign: "center"}}>
            {props.chips[idx][0]} • {props.chips[idx][1]} <span style={{color: GOLD}}>✓</span>
          </div>
        </div>
      </Rise>
    </>);
  } else if (si === 11) {
    visual = (<>
      <Kicker text="الحكم النهائي" delay={from} />
      <Headline delay={from + 0.15}>{props.coverW}</Headline>
      <Pop delay={from + 0.9} style={{marginTop: 64}}>
        <div dir="rtl" style={{background: MAROON, color: "#fff", fontSize: 64, fontWeight: 700,
          padding: "28px 80px", borderRadius: 999, boxShadow: "0 24px 50px rgba(110,20,35,0.35)"}}>اتفقنا ✓</div>
      </Pop>
      <div style={{display: "flex", gap: 32, width: "100%", marginTop: 60}}>
        <BrandCard name={props.characters[0]} sub={props.chips[3][0]} delay={from + 1.4} fromLeft />
        <BrandCard name={props.characters[1]} sub={props.chips[3][1]} delay={from + 1.7} />
      </div>
    </>);
  } else {
    visual = (<>
      <Pop delay={from + 0.15}>
        <Img src={staticFile("logo.png")} style={{width: 250, height: 250, borderRadius: 74,
          boxShadow: "0 36px 80px rgba(110,20,35,0.35)"}} />
      </Pop>
      <Headline delay={from + 0.6} size={84}>اشتركوا <span style={{color: MAROON}}>بالقناة!</span></Headline>
      <Rise delay={from + 1.3} style={{marginTop: 40}}>
        <div dir="rtl" style={{background: MAROON, color: "#fff", fontSize: 60, fontWeight: 700,
          padding: "26px 76px", borderRadius: 999, boxShadow: "0 24px 50px rgba(110,20,35,0.35)"}}>تابع قناة ميد برو</div>
      </Rise>
    </>);
  }

  // paragraph captions (s6 original): current para words, active highlighted
  const paraWords = props.words.filter((_, i) => props.paraOf[i] === si);

  return (
    <AbsoluteFill style={{fontFamily: FONT, background: IVORY, overflow: "hidden"}}>
      <div style={{position: "absolute", width: 760, height: 760, borderRadius: "50%",
        background: "#f3e3c3", top: -300 + drift, right: -260}} />
      <div style={{position: "absolute", width: 560, height: 560, borderRadius: "50%",
        background: "#f6e8d8", bottom: 300 - drift, left: -240}} />
      <div style={{position: "absolute", top: 0, left: 0, right: 0, height: 14,
        background: `linear-gradient(90deg, ${MAROON}, ${GOLD}, ${MAROON})`}} />
      <div style={{position: "absolute", top: 30, left: "50%", width: 150, height: 150, marginLeft: -330,
        borderRadius: "50%", border: `5px dashed ${GOLD}`, opacity: 0.85,
        rotate: `${(t * 40) % 360}deg`}} />
      <div style={{position: "absolute", top: 14, left: "50%", width: 182, height: 182, marginLeft: -346,
        borderRadius: "50%", border: `3px dotted ${MAROON}`, opacity: 0.7,
        rotate: `${(-t * 55) % 360}deg`}} />
      <div style={{position: "absolute", top: 52, left: 0, right: 0, display: "flex",
        justifyContent: "center", alignItems: "center", gap: 20}}>
        <Img src={staticFile("logo.png")} style={{width: 76, height: 76, borderRadius: 18}} />
        <div style={{fontSize: 52, fontWeight: 700, color: MAROON}}>Med Pro</div>
      </div>
      <div style={{position: "absolute", top: 185, left: 80, right: 80, bottom: 560,
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center"}}>
        {visual}
      </div>
      {/* wave5: Med Pro pill separated above captions */}
      <div style={{position: "absolute", left: 0, right: 0, bottom: 408, display: "flex", justifyContent: "center"}}>
        <span dir="rtl" style={{fontWeight: 700, fontSize: 32, color: "#fff",
          background: MAROON, border: `2px solid ${GOLD}`, borderRadius: 999, padding: "9px 42px"}}>
          Med Pro • تابع قناة ميد برو</span>
      </div>
      <div style={{position: "absolute", left: 60, right: 60, bottom: 165, height: 215,
        background: "rgba(255,255,255,0.94)", border: "3px solid #eadfc8", borderRadius: 36,
        padding: "26px 38px", boxShadow: "0 20px 44px rgba(110,20,35,0.16)",
        display: "flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box"}}>
        <div dir="rtl" lang="ar" style={{textAlign: "center", lineHeight: 1.6}}>
          {paraWords.map((w, i) => {
            const active = t >= w.start && t < w.end + 0.12;
            const past = t >= w.end + 0.12;
            return (
              <span key={i} style={{display: "inline-block", fontSize: paraWords.length > 12 ? 43 : 52, fontWeight: 700,
                padding: "2px 13px", margin: "3px 2px", borderRadius: 16,
                color: active ? "#ffffff" : past ? INK : "#b6a69c",
                background: active ? MAROON : "transparent", scale: active ? 1.1 : 1}}>
                {w.w}
              </span>
            );
          })}
        </div>
      </div>
      <div style={{position: "absolute", left: 0, right: 0, bottom: 62, display: "flex", justifyContent: "center", gap: 14}}>
        {sceneT.map((_, i) => (
          <div key={i} style={{width: i === si ? 40 : 15, height: 15, borderRadius: 8,
            background: i === si ? GOLD : "rgba(110,20,35,.25)", boxShadow: i === si ? "0 0 0 10px rgba(201,162,39,.45), 0 0 22px rgba(201,162,39,.8)" : "none"}} />
        ))}
      </div>
      <div style={{position: "absolute", left: 0, right: 0, bottom: 0, height: 14, background: "#efe4cd"}}>
        <div style={{height: "100%", width: `${(t / props.duration) * 100}%`,
          background: `linear-gradient(90deg, ${MAROON}, ${GOLD})`}} />
      </div>
      <Audio src={staticFile(props.voice)} volume={1} />
      <Audio from={Math.round(0.15 * FPS)} src={staticFile("stamp.wav")} volume={0.35} />
      {sceneT.slice(1).map((s, i) => (
        <Sequence key={i} from={Math.max(0, Math.round((s - 0.3) * FPS))} durationInFrames={40} layout="none">
          <Audio src={staticFile("whoosh_soft.wav")} volume={0.25} />
        </Sequence>
      ))}
      <Audio from={Math.round((sceneT[12] + 0.4) * FPS)} src={staticFile("chime.wav")} volume={0.28} />
    </AbsoluteFill>
  );
};
