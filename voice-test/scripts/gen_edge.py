import asyncio, json, pathlib
import edge_tts

ROOT = pathlib.Path(__file__).resolve().parents[1]
DATA = json.loads((ROOT / "medical_lexicon.json").read_text(encoding="utf-8"))
OUT = ROOT / "out" / "edge"
OUT.mkdir(parents=True, exist_ok=True)

VOICES = {
    "dr_medpro": "ar-LB-RamiNeural",
    "umm_samer": "ar-SY-AmanyNeural",
}

async def synth(sentence):
    voice = VOICES[sentence["speaker"]]
    # Whole sentence in one call. Never split a sentence into lines:
    # line-by-line synthesis is what cut the speech and killed the intonation.
    comm = edge_tts.Communicate(sentence["tts"], voice, rate="-8%")
    path = OUT / f"{sentence['id']}.mp3"
    await comm.save(str(path))
    print("done", path.name, voice)

async def main():
    for s in DATA["sentences"]:
        await synth(s)

asyncio.run(main())
