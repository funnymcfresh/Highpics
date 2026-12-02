# -*- coding: utf-8 -*-
"""Setzt die ElevenLabs-Aufnahmen (audio/sNN.mp3) zu narration.wav zusammen
und erstellt timeline.json. Satzgrenzen: proportionale Schätzung nach
Zeichenzahl, eingerastet auf die nächstgelegene Sprechpause."""
import json, os, re, subprocess, sys, wave, array

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from scenes import SCENES

OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "build")
os.makedirs(OUT, exist_ok=True)
RATE = 44100
PAD_START, PAD_END = 0.7, 1.1


def decode(src, dst):
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", src, "-ar", str(RATE), "-ac", "1", dst], check=True)
    with wave.open(dst) as w:
        return w.getnframes() / w.getframerate()


def pauses(path):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", path, "-af", "silencedetect=noise=-35dB:d=0.18",
                        "-f", "null", "-"], capture_output=True, text=True).stderr
    st = [float(x) for x in re.findall(r"silence_start: ([0-9.]+)", r)]
    en = [float(x) for x in re.findall(r"silence_end: ([0-9.]+)", r)]
    return [(a, b) for a, b in zip(st, en)]


def line_times(lines, dur, ps):
    n = len(lines)
    inner = [(a, b) for a, b in ps if a > 0.15 and b < dur - 0.15]
    lead = next(((b) for a, b in ps if a <= 0.05), 0.0)
    tail = next((a for a, b in ps if b >= dur - 0.05), dur)
    w = [len(l) for l in lines]
    tot = sum(w)
    bounds, used, acc = [], set(), 0
    for i in range(n - 1):
        acc += w[i]
        est = lead + (tail - lead) * acc / tot
        best, bc = None, 1e9
        for k, (a, b) in enumerate(inner):
            if k in used or (bounds and (a + b) / 2 <= bounds[-1][1]):
                continue
            c = abs((a + b) / 2 - est) - 1.2 * (b - a)
            if c < bc:
                best, bc = k, c
        if best is not None and abs(sum(inner[best]) / 2 - est) < 3.0:
            used.add(best)
            bounds.append(inner[best])
        else:
            bounds.append((est, est))
    starts = [lead] + [b for a, b in bounds]
    ends = [a for a, b in bounds] + [tail]
    return list(zip(starts, ends))


timeline, pieces, t = [], [], 0.0
for si, sc in enumerate(SCENES):
    start = t
    t += PAD_START + (0.6 if sc["kind"] == "intro" else 0)
    src = os.path.join(HERE, "audio", f"s{si:02d}.mp3")
    wav = os.path.join(OUT, f"s{si:02d}.wav")
    d = decode(src, wav)
    lt = line_times(sc["lines"], d, pauses(wav))
    lines = [{"text": txt, "start": round(t + a, 3), "end": round(t + b, 3)} for txt, (a, b) in zip(sc["lines"], lt)]
    pieces.append((t, wav))
    t += d + PAD_END
    if sc["kind"] in ("ingredients", "tools"):
        t += 1.5  # Liste noch etwas stehen lassen
    if sc["kind"] in ("intro", "outro", "bake"):
        t += 1.5
    timeline.append({**{k: v for k, v in sc.items() if k != "tags"},
                     "start": round(start, 3), "end": round(t, 3), "lines": lines})

total = t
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
print(f"Gesamtdauer: {total:.1f} s")
for s in timeline:
    print(s["kind"], s["start"], s["end"], [(l["start"], l["end"]) for l in s["lines"]])
