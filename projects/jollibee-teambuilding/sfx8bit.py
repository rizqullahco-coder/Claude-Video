"""8-bit game SFX, generated locally (numpy). Usage: python3 -I sfx8bit.py <out_dir>"""
import sys, wave
import numpy as np
SR = 48000; out = sys.argv[1]; rng = np.random.default_rng(11)
t_of = lambda d: np.arange(int(d * SR)) / SR
sq = lambda f, t: np.sign(np.sin(2 * np.pi * f * t))
def write(name, x):
    x = np.clip(x / (np.max(np.abs(x)) + 1e-9) * 0.85, -1, 1); x = np.stack([x, x], 1)
    with wave.open(f"{out}/{name}.wav", "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype("<i2").tobytes())
def seq(notes, step, decay=8):
    parts = []
    for f in notes:
        t = t_of(step); parts.append(sq(f, t) * np.exp(-t * decay) * 0.6)
    return np.concatenate(parts)
write("blip", seq([1320], 0.07, 20))
write("coin", seq([988, 1319], 0.09, 6))
write("levelup", seq([523, 659, 784, 1047, 1319, 1568], 0.075, 5))
write("select", seq([660, 880], 0.06, 12))
t = t_of(1.0); write("warn", sq(700 + 250 * np.sign(np.sin(2 * np.pi * 4 * t)), t) * 0.5 * np.minimum(1, (1.0 - t) * 6))
t = t_of(0.5); n = np.convolve(rng.standard_normal(len(t)), np.ones(10) / 10, "same"); write("whoosh", n * np.sin(np.pi * t / 0.5) ** 2)
t = t_of(0.35); f = 160 * np.exp(-t * 18) + 45; write("hit", np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9) + rng.standard_normal(len(t)) * np.exp(-t * 70) * 0.5)
t = t_of(0.6); write("score", np.concatenate([seq([1568 + 40 * i], 0.03, 30) for i in range(20)]))
write("win", np.concatenate([seq([523, 523, 523], 0.11, 6), seq([659, 784], 0.11, 6), seq([1047], 0.5, 3)]))
print("ok")
