import subprocess, time, os, json
os.makedirs("out", exist_ok=True)
JOBS = [
 ("male", "ref_male.wav", "أنا دكتور ميدبرو. اليوم نشرح إصابة الرباط المتصالب الأمامي في الركبة، وكيف نقيّمها بالفحص السريري والصور الشعاعية.", "أَنَا دكتور ميدبرو، وَإِصَابَةُ الرِّباطِ المُتَصَالِبِ الأَمَامِيِّ قَدْ تُسَبِّبُ انْصِبَابًا دَمَوِيًّا."),
 ("male", "ref_male.wav", "أنا دكتور ميدبرو. اليوم نشرح إصابة الرباط المتصالب الأمامي في الركبة، وكيف نقيّمها بالفحص السريري والصور الشعاعية.", "التَّمَزُّقُ يَحْدُثُ عَادَةً فِي جِسْمِ الرِّباطِ نَفْسِهِ، وَالانْقِلَاعُ العَظْمِيُّ غَيْرُ شَائِعٍ عِنْدَ البَالِغِينَ."),
 ("female", "ref_female.wav", "عندي سؤال يا دكتور. ركبتي تورمت بعد إصابة في الملعب، فهل هذا يعني أن الرباط مقطوع؟", "يَعْنِي كُلُّ إِصَابَةِ مُتَصَالِبٍ تَنْقَلِعُ مَعَهَا قِطْعَةُ عَظْمٍ؟"),
 ("female", "ref_female.wav", "عندي سؤال يا دكتور. ركبتي تورمت بعد إصابة في الملعب، فهل هذا يعني أن الرباط مقطوع؟", "وَعَلَامَةُ الجَارُورِ الإِيجَابِيَّةُ تَعْنِي عَدَمَ ثَبَاتٍ حَقِيقِيًّا فِعْلًا؟"),
]
report = []
for i, (spk, ref, ref_text, gen) in enumerate(JOBS):
    toml = f'''model = "Specialized"
dialect = "MSA"
ref_audio = "{ref}"
ref_text = "{ref_text}"
gen_text = "{gen}"
gen_file = ""
remove_silence = false
output_dir = "out"
output_file = "test{i}_{spk}.wav"
'''
    open(f"job{i}.toml", "w").write(toml)
    t0 = time.time()
    r = subprocess.run(["habibi-tts_infer-cli", "-c", f"job{i}.toml"], capture_output=True, text=True)
    dt = time.time() - t0
    out = f"out/test{i}_{spk}.wav"
    ok = os.path.exists(out)
    dur = 0
    if ok:
        try:
            dur = float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",out],capture_output=True,text=True).stdout.strip() or 0)
        except Exception:
            dur = 0
    report.append({"i": i, "speaker": spk, "gen_text": gen, "ok": ok, "synth_s": round(dt,1), "audio_s": round(dur,2), "rtf": round(dt/dur,2) if dur else None})
    print(report[-1], flush=True)
    if r.returncode != 0:
        print(r.stdout[-2000:], r.stderr[-2000:])
json.dump(report, open("out/report.json","w"), ensure_ascii=False, indent=1)
