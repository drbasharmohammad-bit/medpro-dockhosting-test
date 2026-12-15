"""Generate the same 6 tashkeel sentences with tiny-voca-arabic (HF, CPU).

Best-effort comparison arm: any failure is reported, never fatal to the run.
"""
import json, pathlib, sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
DATA = json.loads((ROOT / "medical_lexicon.json").read_text(encoding="utf-8"))
OUT = ROOT / "out" / "voca"
OUT.mkdir(parents=True, exist_ok=True)

try:
    import soundfile as sf
    from transformers import pipeline
    tts = pipeline("text-to-speech", model="oddadmix/tiny-voca-arabic")
    for s in DATA["sentences"]:
        out = tts(s["tts"])
        path = OUT / f"{s['id']}.wav"
        sf.write(str(path), out["audio"][0], out["sampling_rate"])
        print("done", path.name)
    print("VOCA_OK")
except Exception as e:
    print("VOCA_FAILED:", type(e).__name__, str(e)[:500])
    sys.exit(0)
