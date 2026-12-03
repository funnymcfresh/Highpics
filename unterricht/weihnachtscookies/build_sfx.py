# -*- coding: utf-8 -*-
"""Mischt die ElevenLabs-Geräusche (sfx/*.mp3) unter die Sprecherspur.
Eingabe: build/narration.wav + build/sfx.json ([zeit, name, lautstärke, schleifendauer]).
Ausgabe: build/mix.wav"""
import json, os, subprocess, sys, wave
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
B = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "build")
RATE = 44100


def decode(path):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", path, "-f", "s16le", "-ac", "1", "-ar", str(RATE), "-"],
                         check=True, capture_output=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768


def prep(x):
    # Stille am Anfang/Ende weg, Spitze auf 0.8, kurze Blenden gegen Knackser
    thr = np.abs(x).max() * 0.012
    idx = np.nonzero(np.abs(x) > thr)[0]
    x = x[max(0, idx[0] - 200): idx[-1] + 2000] if len(idx) else x
    x = x / (np.abs(x).max() + 1e-9) * 0.8
    f = min(len(x) // 4, int(.01 * RATE)); x[:f] *= np.linspace(0, 1, f); x[-f * 4:] *= np.linspace(1, 0, f * 4)
    return x


def loop(x, dur):
    n, xf = int(dur * RATE), int(.25 * RATE)
    out = np.zeros(n + len(x), np.float32); pos = 0
    ramp_in, ramp_out = np.linspace(0, 1, xf), np.linspace(1, 0, xf)
    while pos < n:
        seg = x.copy(); seg[:xf] *= ramp_in; seg[-xf:] *= ramp_out
        out[pos:pos + len(seg)] += seg; pos += len(seg) - xf
    out = out[:n]; fo = int(.3 * RATE); out[-fo:] *= np.linspace(1, 0, fo); out[:fo] *= np.linspace(0, 1, fo)
    return out


with wave.open(os.path.join(B, "narration.wav")) as w:
    nar = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
events = json.load(open(os.path.join(B, "sfx.json")))
snd = {n: prep(decode(os.path.join(HERE, "sfx", n + ".mp3"))) for n in sorted({e[1] for e in events})}

fx = np.zeros(len(nar) + RATE * 5, np.float32)
for t, name, gain, dur in events:
    s = loop(snd[name], dur) if dur else snd[name]
    i = int(t * RATE); fx[i:i + len(s)] += s[:len(fx) - i] * gain

# Ducking: Geräusche unter der Stimme etwas leiser
env = np.abs(nar)
k = int(.15 * RATE); env = np.convolve(env, np.ones(k) / k, mode="same")
duck = 1 - 0.45 * np.clip(env / 0.05, 0, 1)
fx[:len(nar)] *= duck
mix = fx[:len(nar)] + nar
pk = np.abs(mix).max()
if pk > .98: mix *= .98 / pk
with wave.open(os.path.join(B, "mix.wav"), "w") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE)
    w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
print(f"{len(events)} Geräusche gemischt:", {n: sum(1 for e in events if e[1] == n) for n in snd})
