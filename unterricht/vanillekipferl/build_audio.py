# -*- coding: utf-8 -*-
"""Vertont jeden Satz einzeln (eSpeak NG + MBROLA de6) und erstellt
narration.wav sowie timeline.json (Szenen- und Satzzeiten)."""
import json, os, re, subprocess, sys, wave

sys.path.insert(0, os.path.dirname(__file__))
from scenes import SCENES

OUT = sys.argv[1] if len(sys.argv) > 1 else "build"
os.makedirs(OUT, exist_ok=True)
RATE = 22050
VOICE = os.environ.get("VOICE", "mb-de6")
SPEED = os.environ.get("SPEED", "128")

PAD_START, GAP, PAD_END = 0.8, 0.55, 1.3


def tts(text, path):
    t = re.sub(r"\s*–\s*", ", ", text).replace("⚠", "")
    subprocess.run(["espeak-ng", "-v", VOICE, "-s", SPEED, "-w", path + ".raw.wav", t], check=True)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", path + ".raw.wav",
                    "-af", "silenceremove=start_periods=1:start_threshold=-50dB,areverse,"
                           "silenceremove=start_periods=1:start_threshold=-50dB,areverse",
                    "-ar", str(RATE), "-ac", "1", path], check=True)
    os.remove(path + ".raw.wav")
    with wave.open(path) as w:
        return w.getnframes() / w.getframerate()


timeline, pieces, t = [], [], 0.0
for si, sc in enumerate(SCENES):
    start = t
    t += PAD_START
    lines = []
    for li, text in enumerate(sc["lines"]):
        spoken = sc.get("say", {}).get(li, text)
        p = os.path.join(OUT, f"s{si:02d}_{li:02d}.wav")
        d = tts(spoken, p)
        lines.append({"text": text, "start": round(t, 3), "end": round(t + d, 3)})
        pieces.append((t, p))
        t += d + (0.75 if sc["kind"] in ("ingredients", "tools") else GAP)
    t += PAD_END - GAP
    if sc["kind"] in ("intro", "finish"):
        t += 1.2
    timeline.append({**{k: v for k, v in sc.items() if k not in ("say",)},
                     "start": round(start, 3), "end": round(t, 3), "lines": lines})

total = t
# Gesamtspur zusammensetzen
import array
buf = array.array("h", [0] * int(total * RATE + RATE))
for st, p in pieces:
    with wave.open(p) as w:
        data = array.array("h", w.readframes(w.getnframes()))
    o = int(st * RATE)
    buf[o:o + len(data)] = data
with wave.open(os.path.join(OUT, "narration.wav"), "w") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE)
    w.writeframes(buf.tobytes())

json.dump({"duration": round(total, 3), "scenes": timeline},
          open(os.path.join(OUT, "timeline.json"), "w"), ensure_ascii=False, indent=1)
print(f"Gesamtdauer: {total:.1f} s, Szenen: {len(timeline)}")
