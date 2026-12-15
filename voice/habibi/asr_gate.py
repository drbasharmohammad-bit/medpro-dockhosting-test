import json, re, subprocess, numpy as np
from faster_whisper import WhisperModel
DIAC = re.compile(r"[\u064B-\u0652\u0640]")
def norm(s):
    s = DIAC.sub("", s)
    s = s.replace("ة","ه").replace("ى","ي").replace("إ","ا").replace("أ","ا").replace("آ","ا")
    s = re.sub(r"[^\w\s]"," ",s)
    return [w for w in s.split() if w]
def load(p):
    r = subprocess.run(["ffmpeg","-v","error","-i",p,"-ar","16000","-ac","1","-f","f32le","-"],capture_output=True)
    return np.frombuffer(r.stdout, dtype=np.float32)
model = WhisperModel("medium", device="cpu", compute_type="int8")
rep = json.load(open("out/report.json"))
out = []
for job in rep:
    if not job["ok"]: continue
    p = f"out/test{job['i']}_{job['speaker']}.wav"
    segs, info = model.transcribe(load(p), language="ar", beam_size=5)
    hyp = norm(" ".join(s.text for s in segs))
    ref = norm(job["gen_text"])
    matched = sum(1 for w in ref if w in hyp)
    out.append({"i": job["i"], "speaker": job["speaker"], "matched": matched, "total": len(ref), "hyp": " ".join(hyp)})
    print(out[-1], flush=True)
json.dump(out, open("out/asr.json","w"), ensure_ascii=False, indent=1)
