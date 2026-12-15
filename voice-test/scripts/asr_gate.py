"""ASR gate: hear the generated audio and compare it word by word to the script.

A sentence passes only if every medical term in it is heard correctly.
Any failed sentence is reported and must be regenerated, never delivered.
"""
import difflib, json, pathlib, re, sys
from faster_whisper import WhisperModel

ROOT = pathlib.Path(__file__).resolve().parents[1]
DATA = json.loads((ROOT / "medical_lexicon.json").read_text(encoding="utf-8"))

def norm(s):
    s = re.sub(r"[\u064B-\u0652]", "", s)
    s = (s.replace("إ", "ا").replace("أ", "ا").replace("آ", "ا")
           .replace("ة", "ه").replace("ى", "ي").replace("ؤ", "و").replace("ئ", "ي"))
    return re.findall(r"[\u0627-\u064A]+", s)

medical = [norm(t["display"]) for t in DATA["terms"] if not t["display"].isascii()]

model = WhisperModel("small", device="cpu", compute_type="int8")
audio_dir = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "out" / "edge"
report = []
all_pass = True
for s in DATA["sentences"]:
    f = audio_dir / f"{s['id']}.mp3"
    if not f.exists():
        print(f"MISSING {f}")
        all_pass = False
        continue
    segs, _ = model.transcribe(str(f), language="ar")
    heard_text = " ".join(seg.text for seg in segs)
    ref, hyp = norm(s["display"]), norm(heard_text)
    sm = difflib.SequenceMatcher(a=ref, b=hyp)
    matched = sum(b.size for b in sm.get_matching_blocks())
    score = matched / max(len(ref), 1) * 100
    missing_terms = [" ".join(t) for t in medical
                     if t and all(w in ref for w in t) and not all(w in hyp for w in t)]
    passed = score >= 85 and not missing_terms
    all_pass = all_pass and passed
    print(f"{s['id']}: {matched}/{len(ref)} words ({score:.1f}%) "
          f"missing_terms={missing_terms} {'PASS' if passed else 'FAIL'}")
    print(f"   heard: {heard_text}")
    report.append({"id": s["id"], "score": score, "missing_terms": missing_terms,
                   "heard": heard_text, "pass": passed})

(ROOT / "out" / "asr_report.json").write_text(
    json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
print("GATE:", "PASS" if all_pass else "FAIL")
sys.exit(0 if all_pass else 1)
