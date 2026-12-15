import React from 'react';
import {AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Doctor, Zaqzouq, DocPose, ZaqPose} from './characters';
import {
  Props, FPS, MAROON, GOLD, GOLD_D, IVORY, RED, clamp,
  useFonts, sceneAt, sceneStart, ramp, wordTime, springAt,
  Backdrop, Header, CoverTitle, KeyTerm, SceneCard, SummaryGrid, CTA, Captions, ProgressBar, PointerLine, NameTag,
} from './shared';

const KEY_TERMS = [
  'ثمانية أكواب ماء', 'لا دليل علميًا', 'لا أحتاج الماء؟', 'الحاجة تختلف',
  'شربت كفاية؟', 'العطش دليلك', 'تُحسب ماء؟', 'كلها سوائل',
  'متى أشرب أكثر؟', 'تزداد الحاجة', 'لا رقم سحريًا', 'أُغلق ملف الأسطورة', '',
];
const DOC_POSE: DocPose[] = ['point', 'point', 'thinking', 'explain', 'thinking', 'point', 'thinking', 'explain', 'thinking', 'point', 'explain', 'point', 'celebrate'];
const DOC_EXPR = ['explain', 'firm', 'listen', 'explain', 'listen', 'explain', 'listen', 'smile', 'listen', 'explain', 'smile', 'smile', 'smile'] as const;

const Glass: React.FC<{fill: number; grey: number; k: number}> = ({fill, grey, k}) => (
  <svg viewBox="0 0 120 150" width="120" height="150" style={{opacity: k, transform: `scale(${0.6 + 0.4 * k})`}}>
    <path d="M 18 12 L 102 12 L 94 138 Q 60 146 26 138 Z" fill="#FFFFFF" stroke="#9FB6C4" strokeWidth={5} />
    <path d={`M 24 ${138 - fill * 108} L 96 ${138 - fill * 108} L 92 134 Q 60 141 28 134 Z`}
      fill={grey > 0.5 ? '#B9C4CC' : '#7FC4E8'} opacity={0.9} />
    <ellipse cx={60} cy={138 - fill * 108} rx={36} ry={5} fill={grey > 0.5 ? '#CBD6DD' : '#A8D8F2'} />
  </svg>
);

const IconLabel: React.FC<{label: string; k: number; children: React.ReactNode}> = ({label, k, children}) => (
  <div style={{textAlign: 'center', opacity: k, transform: `translateY(${(1 - k) * 30}px) scale(${0.8 + 0.2 * k})`}}>
    {children}
    <div style={{fontSize: 34, fontWeight: 700, color: MAROON, direction: 'rtl', marginTop: 6}}>{label}</div>
  </div>
);

export const PresenterG644: React.FC<Props> = (props) => {
  useFonts();
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const {lines, words} = props;
  const scene = sceneAt(t, lines);
  const st = sceneStart(scene, lines);
  const lineIdx = scene - 1;
  const speaker = lineIdx >= 0 ? lines[lineIdx].speaker : 0;
  const wt = (line: number, needle: string) => wordTime(words, lines, line, needle);

  const termK = springAt(frame, st, 15, 110);
  const cardK = springAt(frame, st + 0.35, 14, 120);
  const enterDoc = springAt(frame, 0.45, 16, 150);
  const enterZaq = springAt(frame, 0.65, 16, 150);
  const coverQ = springAt(frame, 0.65, 12, 140);
  const coverFade = interpolate(t, [lines[0].start - 0.15, lines[0].start + 0.45], [1, 0], clamp);
  const isCTA = scene === 13;
  const isSummary = scene === 12;

  // glasses: pop at L0 words, grey at L1 «دليل», fade 3 at L3 «تختلف», verdict fade L10
  const l0words = words.filter((w) => w.line === 0);
  const greyK = ramp(t, wt(1, 'دليل'), 0.4);
  const fade3 = ramp(t, wt(3, 'تختلف'), 0.6);
  const verdictFade = scene >= 11 ? ramp(t, lines[10].start, 0.6) : 0;
  const glassesVisible = scene >= 1 && scene <= 11;
  const glassK = (i: number) => {
    const base = springAt(frame, (l0words[i]?.start ?? lines[0].start + i * 0.4), 12, 150);
    const faded = i >= 5 ? 1 - 0.75 * fade3 : 1;
    return base * faded * (1 - 0.85 * verdictFade);
  };
  const stampX = ramp(t, wt(1, 'دليل'), 0.35);
  const claimWords = [wt(1, 'وقاعدة'), wt(1, 'الأكواب'), wt(1, 'الثمانية')];
  const factorK = [springAt(frame, wt(3, 'جسمك')), springAt(frame, wt(3, 'ونشاطك')), springAt(frame, wt(3, 'والطقس'))];
  const gaugeK = ramp(t, wt(5, 'العطش'), 0.7);
  const urineK = ramp(t, wt(5, 'الفاتح'), 0.6);
  const foodK = [springAt(frame, wt(6, 'والشاي')), springAt(frame, wt(6, 'والبطيخ')), springAt(frame, wt(6, 'والشوربة'))];
  const mergeK = ramp(t, wt(7, 'كلها'), 0.7);
  const needK = [springAt(frame, wt(9, 'الحر')), springAt(frame, wt(9, 'والرياضة')), springAt(frame, wt(9, 'والحمى')), springAt(frame, wt(9, 'والإسهال'))];
  const needBar = needK.reduce((a, b) => a + b, 0) / 4;
  const closedStamp = springAt(frame, wt(11, 'غلق'), 10, 160);

  const docPoseK = springAt(frame, lineIdx === 1 ? wt(1, 'الثمانية') : lineIdx === 5 ? wt(5, 'العطش') : st);
  const zaqVisible = scene === 0 || isCTA || speaker === 1;
  const zaqK = zaqVisible ? springAt(frame, st, 13, 140) : 0;

  const sceneCard: [string, string] | null =
    lineIdx === 0 ? ['ثمانية أكواب', 'يعدّها زقزوق بقلق'] :
    lineIdx === 1 ? props.cards[0] :
    lineIdx === 3 ? props.cards[1] :
    lineIdx === 5 ? props.cards[2] :
    lineIdx === 7 ? props.chips[3] :
    lineIdx === 9 ? props.cards[3] :
    lineIdx === 10 ? props.chips[0] :
    lineIdx === 11 ? ['اشرب بذكاء', 'لا بعدّ الأكواب'] : null;
  const summaryCards: [string, string][] = [props.chips[0], props.chips[1], props.chips[2], props.chips[3]];

  const DOC_TIP: [number, number] = [586, 806];
  let pointer: {to: [number, number]; k: number} | null = null;
  if (lineIdx === 0 || lineIdx === 1) pointer = {to: [337, 640], k: docPoseK};
  else if (lineIdx === 5) pointer = {to: [190, 1000], k: docPoseK};
  else if (lineIdx === 9) pointer = {to: [337, 1010], k: docPoseK};
  else if (lineIdx === 11) pointer = {to: [337, 800], k: docPoseK};

  const needleAngle = -70 + gaugeK * 95;

  return (
    <AbsoluteFill style={{background: IVORY, fontFamily: 'ThmanyahSans', overflow: 'hidden'}}>
      <Backdrop />
      <Header series={props.series} />
      <CoverTitle coverW={props.coverW} coverQ={props.coverQ} fade={coverFade} pillK={coverQ} />
      {scene >= 1 && !isCTA && <KeyTerm text={KEY_TERMS[lineIdx]} k={termK} left={40} right={470} />}

      {/* kinetic claim (L1) */}
      {lineIdx === 1 && (
        <div style={{position: 'absolute', top: 300, left: 40, width: 600, textAlign: 'center', direction: 'rtl'}}>
          {['قاعدة', 'الأكواب', 'الثمانية'].map((w, i) => {
            const k = springAt(frame, claimWords[i], 10, 170);
            return (
              <span key={w} style={{
                display: 'inline-block', margin: '0 10px', fontFamily: 'ThmanyahSerif', fontWeight: 900,
                fontSize: 92, color: i === 2 ? GOLD_D : MAROON, opacity: k,
                transform: `translateY(${(1 - k) * 40}px) scale(${0.7 + 0.3 * k})`,
              }}>{w}</span>
            );
          })}
        </div>
      )}

      {/* counter pill */}
      {glassesVisible && scene <= 10 && (
        <div style={{position: 'absolute', top: 396, left: 40, width: 600, textAlign: 'center'}}>
          <div style={{
            display: 'inline-block', padding: '10px 40px', borderRadius: 999, direction: 'rtl',
            background: stampX > 0.5 ? '#EFE6D2' : MAROON, color: stampX > 0.5 ? MAROON : '#FFF3D6',
            fontSize: 48, fontWeight: 700, border: `3px solid ${GOLD}`,
          }}>
            {fade3 > 0.5 ? 'العدد؟ يختلف!' : '٨ أكواب'}
            {stampX > 0.02 && (
              <svg width="52" height="52" viewBox="0 0 52 52" style={{verticalAlign: 'middle', marginRight: 12, opacity: stampX, transform: `scale(${1.6 - 0.6 * stampX})`}}>
                <circle cx={26} cy={26} r={23} fill="none" stroke={RED} strokeWidth={5} />
                <path d="M 15 15 L 37 37 M 37 15 L 15 37" stroke={RED} strokeWidth={6} strokeLinecap="round" />
              </svg>
            )}
          </div>
        </div>
      )}

      {/* glasses grid */}
      {glassesVisible && (
        <div style={{position: 'absolute', left: 70, top: 480, width: 534}}>
          {[0, 1].map((row) => (
            <div key={row} style={{display: 'flex', gap: 18, marginBottom: 30}}>
              {[0, 1, 2, 3].map((col) => {
                const i = row * 4 + col;
                return <Glass key={i} fill={0.85} grey={greyK} k={glassK(i)} />;
              })}
            </div>
          ))}
        </div>
      )}

      {/* L3 factors */}
      {lineIdx === 3 && (
        <div style={{position: 'absolute', left: 60, top: 870, width: 560, display: 'flex', justifyContent: 'space-between', direction: 'rtl'}}>
          <IconLabel label="جسمك" k={factorK[0]}>
            <svg width="110" height="110" viewBox="0 0 110 110"><circle cx={55} cy={28} r={16} fill={MAROON} /><path d="M 55 48 L 55 78 M 30 60 L 80 60 M 55 78 L 38 102 M 55 78 L 72 102" stroke={MAROON} strokeWidth={9} strokeLinecap="round" /></svg>
          </IconLabel>
          <IconLabel label="نشاطك" k={factorK[1]}>
            <svg width="110" height="110" viewBox="0 0 110 110"><polyline points="8,60 34,60 46,32 62,84 74,60 102,60" fill="none" stroke={GOLD_D} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" /></svg>
          </IconLabel>
          <IconLabel label="الطقس" k={factorK[2]}>
            <svg width="110" height="110" viewBox="0 0 110 110"><circle cx={42} cy={40} r={20} fill={GOLD} /><ellipse cx={68} cy={72} rx={30} ry={18} fill="#B9C4CC" /></svg>
          </IconLabel>
        </div>
      )}

      {/* L5 thirst gauge + urine scale */}
      {(lineIdx === 5 || lineIdx === 10) && (
        <>
          <div style={{position: 'absolute', left: 60, top: 880, width: 260, textAlign: 'center', opacity: lineIdx === 5 ? 1 : verdictFade}}>
            <svg width="260" height="170" viewBox="0 0 260 170">
              <path d="M 20 150 A 110 110 0 0 1 240 150" fill="none" stroke="#D9C6A5" strokeWidth={22} />
              <path d="M 20 150 A 110 110 0 0 1 240 150" fill="none" stroke={GOLD} strokeWidth={22} strokeDasharray={`${gaugeK * 346} 400`} />
              <line x1={130} y1={150} x2={130 + 86 * Math.sin((needleAngle * Math.PI) / 180)} y2={150 - 86 * Math.cos((needleAngle * Math.PI) / 180)} stroke={MAROON} strokeWidth={8} strokeLinecap="round" />
              <circle cx={130} cy={150} r={12} fill={MAROON} />
            </svg>
            <div style={{fontSize: 38, fontWeight: 700, color: MAROON, direction: 'rtl'}}>مقياس العطش</div>
          </div>
          <div style={{position: 'absolute', left: 370, top: 890, width: 260, textAlign: 'center', opacity: lineIdx === 5 ? 1 : verdictFade}}>
            <div style={{display: 'flex', gap: 6, direction: 'ltr'}}>
              {['#B97A1E', '#D29A2E', '#E4BC55', '#F2D98B', '#FAEFC4'].map((c, i) => (
                <div key={i} style={{
                  flex: 1, height: 74, borderRadius: 12, background: c,
                  border: i === 3 && urineK > 0.5 ? `5px solid ${MAROON}` : '2px solid rgba(92,26,36,0.25)',
                  transform: i === 3 ? `scale(${1 + 0.12 * urineK})` : 'scale(1)',
                }} />
              ))}
            </div>
            <div style={{fontSize: 38, fontWeight: 700, color: MAROON, direction: 'rtl', marginTop: 12}}>لون البول: أصفر فاتح ✓</div>
          </div>
        </>
      )}

      {/* L6/L7 food icons + merge bar */}
      {(lineIdx === 6 || lineIdx === 7) && (
        <>
          <div style={{position: 'absolute', left: 60, top: 860, width: 560, display: 'flex', justifyContent: 'space-between', direction: 'rtl'}}>
            <IconLabel label="الشاي" k={lineIdx === 7 ? 1 : foodK[0]}>
              <svg width="110" height="110" viewBox="0 0 110 110"><path d="M 18 44 L 82 44 L 76 88 Q 50 96 24 88 Z" fill="#FFFFFF" stroke="#9FB6C4" strokeWidth={5} /><ellipse cx={50} cy={44} rx={32} ry={7} fill="#B07A3F" /><path d="M 82 52 Q 100 58 88 76" fill="none" stroke="#9FB6C4" strokeWidth={5} /></svg>
            </IconLabel>
            <IconLabel label="البطيخ" k={lineIdx === 7 ? 1 : foodK[1]}>
              <svg width="110" height="110" viewBox="0 0 110 110"><path d="M 8 34 A 50 50 0 0 0 102 34 Z" fill="#3E9B4F" /><path d="M 18 34 A 40 40 0 0 0 92 34 Z" fill="#E85D75" /><circle cx={42} cy={52} r={4} fill="#2A1D16" /><circle cx={62} cy={60} r={4} fill="#2A1D16" /><circle cx={72} cy={46} r={4} fill="#2A1D16" /></svg>
            </IconLabel>
            <IconLabel label="الشوربة" k={lineIdx === 7 ? 1 : foodK[2]}>
              <svg width="110" height="110" viewBox="0 0 110 110"><path d="M 10 48 L 100 48 Q 94 92 55 92 Q 16 92 10 48 Z" fill="#FFFFFF" stroke="#9FB6C4" strokeWidth={5} /><ellipse cx={55} cy={48} rx={45} ry={8} fill="#E8A13C" /><path d="M 40 30 Q 44 20 40 12 M 62 30 Q 66 20 62 12" stroke="#B9C4CC" strokeWidth={5} fill="none" strokeLinecap="round" /></svg>
            </IconLabel>
          </div>
          {lineIdx === 7 && (
            <div style={{position: 'absolute', left: 60, top: 1050, width: 560}}>
              <div style={{height: 44, borderRadius: 22, background: 'rgba(92,26,36,0.12)', overflow: 'hidden'}}>
                <div style={{height: '100%', width: `${mergeK * 100}%`, background: '#7FC4E8', borderRadius: 22}} />
              </div>
              <div style={{fontSize: 36, fontWeight: 700, color: MAROON, direction: 'rtl', textAlign: 'center', marginTop: 10}}>سوائل يومك كلها تُحسب</div>
            </div>
          )}
        </>
      )}

      {/* L9 need raisers */}
      {lineIdx === 9 && (
        <>
          <div style={{position: 'absolute', left: 40, top: 850, width: 600, display: 'flex', justifyContent: 'space-between', direction: 'rtl'}}>
            <IconLabel label="الحر" k={needK[0]}>
              <svg width="100" height="100" viewBox="0 0 100 100"><circle cx={50} cy={50} r={20} fill={GOLD} />{[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <line key={a} x1={50 + 28 * Math.cos((a * Math.PI) / 180)} y1={50 + 28 * Math.sin((a * Math.PI) / 180)} x2={50 + 40 * Math.cos((a * Math.PI) / 180)} y2={50 + 40 * Math.sin((a * Math.PI) / 180)} stroke={GOLD} strokeWidth={6} strokeLinecap="round" />)}</svg>
            </IconLabel>
            <IconLabel label="الرياضة" k={needK[1]}>
              <svg width="100" height="100" viewBox="0 0 100 100"><circle cx={62} cy={18} r={11} fill={MAROON} /><path d="M 58 32 L 44 54 L 62 66 L 52 90 M 44 54 L 26 66 M 58 38 L 78 48" stroke={MAROON} strokeWidth={8} strokeLinecap="round" fill="none" /></svg>
            </IconLabel>
            <IconLabel label="الحمى" k={needK[2]}>
              <svg width="100" height="100" viewBox="0 0 100 100"><rect x={44} y={8} width={14} height={62} rx={7} fill="#FFFFFF" stroke="#9FB6C4" strokeWidth={4} /><circle cx={51} cy={80} r={13} fill={RED} /><rect x={48} y={26} width={6} height={48} fill={RED} /></svg>
            </IconLabel>
            <IconLabel label="الإسهال" k={needK[3]}>
              <svg width="100" height="100" viewBox="0 0 100 100"><path d="M 50 8 Q 78 44 78 64 A 28 28 0 1 1 22 64 Q 22 44 50 8 Z" fill="#7FC4E8" /></svg>
            </IconLabel>
          </div>
          <div style={{position: 'absolute', left: 60, top: 1050, width: 560}}>
            <div style={{height: 44, borderRadius: 22, background: 'rgba(92,26,36,0.12)', overflow: 'hidden'}}>
              <div style={{height: '100%', width: `${(0.35 + 0.65 * needBar) * 100}%`, background: RED, borderRadius: 22}} />
            </div>
            <div style={{fontSize: 36, fontWeight: 700, color: MAROON, direction: 'rtl', textAlign: 'center', marginTop: 10}}>حاجتك للماء تزداد</div>
          </div>
        </>
      )}

      {/* L11 case file + closed stamp */}
      {lineIdx === 11 && (
        <div style={{position: 'absolute', left: 70, top: 560, width: 540, textAlign: 'center'}}>
          <div style={{
            background: '#FFFFFF', border: `4px solid ${MAROON}`, borderRadius: 26, padding: '34px 30px',
            boxShadow: '0 18px 50px rgba(92,26,36,0.16)', direction: 'rtl', position: 'relative',
          }}>
            <div style={{fontSize: 40, fontWeight: 500, color: '#7A5A3A'}}>ملف الأسطورة رقم ٨</div>
            <div style={{fontFamily: 'ThmanyahSerif', fontWeight: 900, fontSize: 72, color: MAROON, marginTop: 8}}>ثمانية أكواب حتمًا؟</div>
            <div style={{
              position: 'absolute', left: '50%', top: '52%', transform: `translate(-50%,-50%) rotate(-14deg) scale(${1.7 - 0.7 * closedStamp})`,
              border: `7px solid ${RED}`, color: RED, borderRadius: 18, padding: '8px 44px',
              fontSize: 84, fontWeight: 900, opacity: closedStamp, background: 'rgba(255,255,255,0.75)',
            }}>أُغلق</div>
          </div>
        </div>
      )}

      {pointer && <PointerLine from={DOC_TIP} to={pointer.to} k={pointer.k} />}

      {/* presenter (right third) */}
      <div style={{
        position: 'absolute', right: 20, top: isCTA ? 760 : 540, width: 410, height: 615,
        opacity: enterDoc, transform: `translateX(${(1 - enterDoc) * 180}px) scale(${speaker === 0 || scene === 0 ? 1.03 : 0.98})`,
        transformOrigin: '50% 100%', filter: speaker === 0 || scene === 0 ? 'none' : 'saturate(0.85)',
      }}>
        <Doctor expr={DOC_EXPR[Math.max(0, lineIdx)]} pose={DOC_POSE[Math.max(0, lineIdx)]} poseK={docPoseK} active={speaker === 0 && scene > 0} frame={frame} fps={FPS} />
      </div>
      <NameTag text="محققة الأساطير" active={speaker === 0 && scene > 0} style={{right: 70, top: isCTA ? 1390 : 1170, opacity: enterDoc}} />

      {/* zaqzouq reaction pop-in */}
      {zaqK > 0.02 && (
        <>
          <div style={{
            position: 'absolute', left: 30, top: isCTA ? 820 : 1040, width: 220, height: 330,
            opacity: zaqK, transform: `translateY(${(1 - zaqK) * 60}px)`,
          }}>
            <Zaqzouq expr={lineIdx === 2 ? 'alarmed' : lineIdx >= 10 ? 'grin' : 'curious'} pose={lineIdx === 0 ? 'point' : isCTA ? 'celebrate' : 'idle'} poseK={zaqK} active={speaker === 1} frame={frame} fps={FPS} />
          </div>
          <NameTag text="زقزوق" active={speaker === 1} style={{left: 60, top: isCTA ? 1160 : 1380, opacity: zaqK, fontSize: 32, padding: '5px 22px'}} />
        </>
      )}

      {!isSummary && !isCTA && <SceneCard card={sceneCard} k={cardK} />}
      {isSummary && <SummaryGrid cards={summaryCards} st={st} />}
      {isCTA && <CTA k={termK} k2={cardK} />}
      <Captions props={props} scene={scene} t={t} />
      <ProgressBar />
      <Audio src={staticFile(props.voice)} volume={1} />
    </AbsoluteFill>
  );
};
