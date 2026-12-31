"""Original epic trailer score, synthesized locally (numpy/scipy), timed to the 50 s 2026 -> 2027 clip.
Usage: python3 tools/epic_score.py out.wav
Cues (s): 5 boom (2026 rises) | 12.2 + 1.65*i word hits | 24 + 1.2*i countdown hits | 30.1-31 silent gap |
31 the drop (7 lands) | 37.5/39.9/42.3 soft hits | fade to 50."""
import sys, numpy as np
from scipy.signal import fftconvolve, butter, sosfilt

SR, DUR, BEAT = 44100, 50.0, 0.5
N = int(SR * DUR); L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(7)
t_all = np.arange(N) / SR
def note(n): return 440 * 2 ** ((n - 69) / 12)
def put(sig, t0, gl=1.0, gr=None):
    i = int(t0 * SR); j = min(N, i + len(sig))
    if j <= i: return
    L[i:j] += sig[: j - i] * gl; R[i:j] += sig[: j - i] * (gl if gr is None else gr)
def env(n, a, d):  # attack/decay envelope in seconds
    t = np.arange(n) / SR; e = np.minimum(1, t / max(a, 1e-4)); return e * np.exp(-t / d)
def lp(x, fc, order=2): return sosfilt(butter(order, fc, "low", fs=SR, output="sos"), x)
def hp(x, fc, order=2): return sosfilt(butter(order, fc, "high", fs=SR, output="sos"), x)
def saw(f, n, det=0.0):
    t = np.arange(n) / SR; out = 0
    for d in (-det, 0, det): out = out + 2 * ((t * f * (1 + d)) % 1) - 1
    return out / 3

def pad(notes, t0, dur, vol, fc=1800, a=1.2):
    n = int(dur * SR); s = sum(saw(note(m), n, 0.004) for m in notes) / len(notes)
    e = np.minimum(1, np.arange(n) / (a * SR)) * np.minimum(1, (n - np.arange(n)) / (0.6 * SR))
    s = lp(s * e, fc) * vol; put(s, t0, 1.0, 0.92); put(np.roll(s, 300), t0, 0.92, 1.0)

def boom(t0, vol=1.0, f0=90, f1=32, d=2.2):
    n = int(d * 1.6 * SR); t = np.arange(n) / SR; f = f1 + (f0 - f1) * np.exp(-t * 6)
    ph = 2 * np.pi * np.cumsum(f) / SR; s = np.sin(ph) * env(n, 0.002, d * 0.45)
    s += lp(rng.standard_normal(n), 900) * env(n, 0.001, 0.12) * 0.6
    put(np.tanh(s * 1.6) * vol, t0)

def braam(t0, root, vol=0.6, d=2.4, major=False):
    n = int(d * SR); ch = [root - 24, root - 12, root - 5, root, root + (4 if major else 3)]
    s = sum(saw(note(m), n, 0.006) for m in ch) / len(ch)
    x = np.tanh(s * 2.5); k = np.exp(-np.arange(n) / (0.5 * SR))  # filter opens then closes
    s = (lp(x, 2500) * k + lp(x, 700) * (1 - k)) * env(n, 0.02, d * 0.5)
    put(s * vol, t0, 1.0, 0.95)

def taiko(t0, vol=0.5):
    n = int(0.9 * SR); t = np.arange(n) / SR; f = 60 + 70 * np.exp(-t * 30)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.001, 0.22)
    s += lp(rng.standard_normal(n), 2500) * env(n, 0.0005, 0.03) * 0.5
    put(s * vol, t0)

def snare(t0, vol=0.25):
    n = int(0.25 * SR); s = hp(rng.standard_normal(n), 1200) * env(n, 0.0005, 0.05)
    put(s * vol, t0, 0.9, 1.0)

def tick(t0, vol=0.12):
    n = int(0.05 * SR); s = hp(rng.standard_normal(n), 3000) * env(n, 0.0002, 0.006); put(s * vol, t0)

def crash(t0, vol=0.35, d=3.0):
    n = int(d * SR); s = hp(rng.standard_normal(n), 4000) * env(n, 0.001, d * 0.35); put(s * vol, t0, 1.0, 0.85)

def swell(t0, t1, vol=0.4, rev=True):  # rising noise riser ending at t1
    n = int((t1 - t0) * SR); x = np.linspace(0, 1, n)
    s = hp(rng.standard_normal(n), 500) * x ** 2.5
    put(s * vol, t0)

def ostinato(t0, t1, notes, vol=0.12, step=0.125):
    k = 0; t = t0
    while t < t1 - 1e-6:
        n = int(step * 0.9 * SR); s = saw(note(notes[k % len(notes)]), n, 0.003) * env(n, 0.003, 0.06)
        put(lp(s, 3000) * vol, t, 0.8 if k % 2 else 1.0, 1.0 if k % 2 else 0.8); k += 1; t += step

D = 62  # D4
# 0-5: low drone
n = int(5.2 * SR); dr = (np.sin(2 * np.pi * note(D - 36) * t_all[:n]) + 0.5 * np.sin(2 * np.pi * note(D - 29) * t_all[:n]))
put(dr * np.linspace(0, 1, n) ** 1.5 * 0.35, 0)
swell(2.6, 5.0, 0.18)
# 5: boom as 2026 rises
boom(5.0, 1.0); crash(5.0, 0.18)
# 5-22: minor progression, 4 s per chord
prog_m = [[D - 12, D - 5, D, D + 3], [D - 16, D - 9, D - 4, D + 2], [D - 21, D - 14, D - 9, D - 5], [D - 14, D - 7, D - 2, D + 2]]
for k in range(4):
    pad(prog_m[k % 4], 5 + k * 4, 4.2, 0.3, 1400)
pad(prog_m[0], 21, 1.5, 0.12, 1200)
for k in range(int((24 - 5) / BEAT)): tick(5 + k * BEAT, 0.1 if k % 2 else 0.14)
# 12-22: drums + word hits
for k in range(int((22 - 12) / BEAT)):
    if k % 4 in (0, 3): taiko(12 + k * BEAT, 0.35)
for i in range(6): braam(12.2 + i * 1.65, D - 12 + (0, 0, 3, 5, 3, 0)[i], 0.32, 1.8); boom(12.2 + i * 1.65, 0.45, 70, 34, 1.2)
ostinato(14, 22, [D, D + 12, D + 3, D + 12, D + 5, D + 12, D + 3, D + 12], 0.12)
# 22-24: breath, just the clock and a low note
pad([D - 24, D - 12], 22, 2.2, 0.12, 600)
# 24-30.1: countdown, riser, accelerating roll
for i in range(5): boom(24 + i * 1.2, 0.55 + i * 0.08, 80, 34, 1.0); braam(24 + i * 1.2, D - 12 + i, 0.18 + i * 0.03, 1.1)
pad([D - 12, D - 5, D, D + 3], 24, 6.1, 0.12, 900)
n = int(6.1 * SR); tt = np.arange(n) / SR; fr = note(D - 12) * 2 ** (tt / 6.1 * 1.0)
put(np.sin(2 * np.pi * np.cumsum(fr) / SR) * (tt / 6.1) ** 2 * 0.18, 24)
swell(26.0, 30.1, 0.35)
t = 27.0; gap = 0.25
while t < 30.05: snare(t, 0.18 + (t - 27) * 0.05); t += gap; gap = max(0.05, gap * 0.9)
# 30.1-31: silence (cut everything already playing past 30.1 except a faint sub)
cut0, cut1 = int(30.1 * SR), int(31.0 * SR)
fade = np.linspace(1, 0, int(0.06 * SR))
for ch in (L, R):
    ch[cut0:cut0 + len(fade)] *= fade; ch[cut0 + len(fade):cut1] = 0
swell(30.55, 31.0, 0.25)  # reverse suck-in
# 31: THE DROP
boom(31.0, 1.3, 110, 30, 3.0); braam(31.0, D, 0.7, 3.2, major=True); crash(31.0, 0.45, 4.0); taiko(31.0, 0.7)
# 31-46: triumphant major progression D - A - Bm - G
prog_M = [[D - 12, D - 5, D, D + 4, D + 7], [D - 17, D - 10, D - 5, D + 1, D + 4], [D - 15, D - 8, D - 3, D, D + 2], [D - 19, D - 12, D - 7, D - 1, D + 2]]
for k in range(4): pad(prog_M[k], 31 + k * 4, 4.3, 0.5, 2600, 0.3)
pad(prog_M[0], 47, 3.0, 0.4, 2000, 0.2)
ostinato(31.5, 46, [D + 12, D + 7, D + 4, D + 7, D + 12, D + 16, D + 14, D + 7], 0.16)
for k in range(int((46 - 31.5) / BEAT)):
    tt = 31.5 + k * BEAT
    if k % 4 in (0, 2): taiko(tt, 0.65)
    if k % 4 == 2: snare(tt, 0.16)
for s0 in (37.5, 39.9, 42.3): boom(s0, 0.5, 75, 34, 1.2); crash(s0, 0.12, 2.0)
boom(46.0, 0.6, 70, 30, 2.0)

# reverb, master, fades
ir_n = int(2.6 * SR); ir = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / (0.55 * SR)); ir = lp(ir, 5000); ir /= np.abs(ir).sum() / 12
out = []
for ch in (L, R):
    wet = fftconvolve(ch, ir)[:N]; m = ch * 0.8 + wet * 0.35
    out.append(m)
st = np.stack(out, 1)
g = np.ones(N); g[int(47 * SR):] = np.linspace(1, 0, N - int(47 * SR)); st *= g[:, None]
st = np.tanh(st / (np.abs(st).max() + 1e-9) * 3.2) * 0.85  # glue/compress so the body sits closer to the hits
import wave
with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype(np.int16).tobytes())
print("wrote", sys.argv[1])
