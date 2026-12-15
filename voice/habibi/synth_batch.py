import subprocess, json, os, sys, re, time
import numpy as np
REFS = {"male": ("ref_male.wav", "أنا دكتور ميدبرو. اليوم نشرح إصابة الرباط المتصالب الأمامي في الركبة، وكيف نقيّمها بالفحص السريري والصور الشعاعية."),
        "female": ("ref_female.wav", "عندي سؤال يا دكتور. ركبتي تورمت بعد إصابة في الملعب، فهل هذا يعني أن الرباط مقطوع؟")}
def synth(spk, text, out):
    ref, ref_text = REFS[spk]
    toml = f'model = "Specialized"\ndialect = "MSA"\nref_audio = "{ref}"\nref_text = "{ref_text}"\ngen_text = "{text}"\ngen_file = ""\nremove_silence = false\noutput_dir = "tmp"\noutput_file = "{os.path.basename(out)}"\n'
    open("tmp_job.toml","w").write(toml)
    subprocess.run(["habibi-tts_infer-cli","-c","tmp_job.toml"], check=True, capture_output=True)
    os.rename(f"tmp/{os.path.basename(out)}", out)
def dur(p):
    return float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",p],capture_output=True,text=True).stdout.strip())
def load16(p):
    r = subprocess.run(["ffmpeg","-v","error","-i",p,"-ar","16000","-ac","1","-f","f32le","-"],capture_output=True)
    return np.frombuffer(r.stdout, dtype=np.float32)
DIAC = re.compile(r"[\u064B-\u0652\u0640]")
def normw(w):
    w = DIAC.sub("", w).replace("ة","ه").replace("ى","ي").replace("إ","ا").replace("أ","ا").replace("آ","ا")
    return re.sub(r"[^\w]","",w)
batch = json.load(open(sys.argv[1]))
from faster_whisper import WhisperModel
model = WhisperModel("medium", device="cpu", compute_type="int8")
os.makedirs("tmp", exist_ok=True)
summary = []
for vid in batch:
    slug = vid["slug"]; od = f"batch-out/{slug}"; os.makedirs(od, exist_ok=True)
    parts = []; t = 0.5; lines = []
    for i, sc in enumerate(vid["scenes"]):
        p = f"tmp/{slug}_{i}.wav"; synth(sc["speaker"], sc["tts"], p)
        d = dur(p); lines.append({"i": i, "text": sc["plain"], "start": round(t,3), "end": round(t+d,3)})
        parts.append((p, t)); t += d + 0.25
    total = t + 1.0
    # concat with silence offsets
    inputs = []; filt = []
    for k,(p,off) in enumerate(parts):
        inputs += ["-i", p]; filt.append(f"[{k}:a]adelay={int(off*1000)}:all=1[a{k}]")
    filt.append("".join(f"[a{k}]" for k in range(len(parts))) + f"amix=inputs={len(parts)}:normalize=0,apad=whole_dur={total:.2f},loudnorm=I=-16:TP=-1.5[out]")
    subprocess.run(["ffmpeg","-y","-v","error",*inputs,"-filter_complex",";".join(filt),"-map","[out]","-ar","44100",f"{od}/narration.wav"], check=True)
    # ASR align + gate
    segs, _ = model.transcribe(load16(f"{od}/narration.wav"), language="ar", beam_size=5, word_timestamps=True)
    hyp = []
    for s in segs:
        for w in (s.words or []): hyp.append((normw(w.word), w.start, w.end))
    words = []; matched = 0; total_w = 0
    hi = 0
    for li, ln in enumerate(lines):
        for w in ln["text"].split():
            total_w += 1; nw = normw(w); best = None
            for k in range(hi, min(hi+6, len(hyp))):
                if hyp[k][0] == nw: best = k; break
            if best is not None:
                matched += 1; words.append({"w": w, "line": li, "s": round(hyp[best][1],3), "e": round(hyp[best][2],3)}); hi = best+1
            else:
                words.append({"w": w, "line": li, "s": ln["start"], "e": ln["start"]+0.3})
    json.dump({"duration": round(total,3), "lines": lines}, open(f"{od}/lines.json","w"), ensure_ascii=False)
    json.dump(words, open(f"{od}/words.json","w"), ensure_ascii=False)
    gate = {"slug": slug, "matched": matched, "total": total_w, "pct": round(100*matched/max(total_w,1),1)}
    json.dump(gate, open(f"{od}/asr.json","w"), ensure_ascii=False)
    summary.append(gate); print(gate, flush=True)
json.dump(summary, open("batch-out/summary.json","w"), ensure_ascii=False)
