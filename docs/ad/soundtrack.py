"""The ad's soundtrack, made from scratch (no samples): a 120 bpm electronic
track whose cuts land on the beat, with sound effects for the moments on
screen: a whoosh on each cut, a tick for every tap or click, keys while
search is typed, a riser into the end card and an impact on the logo.

    python3 soundtrack.py cues.json soundtrack.wav

cues.json comes from render3d.mjs (compose3d.html's window.CUES): the cut
times, taps, keys and when the logo comes up. Standard library only.
"""

import json
import math
import random
import struct
import sys
import wave

SR = 44100
BPM = 120
BEAT = 60 / BPM
BAR = 4 * BEAT
# Bars start at 1 s, so the cuts at 3, 5, 7 and 9 s fall on downbeats.
BAR0 = 1.0

cues = json.load(open(sys.argv[1]))
OUT = sys.argv[2]
TOTAL = cues['total']
N = int((TOTAL + 0.2) * SR)
random.seed(7)

L = [0.0] * N
R = [0.0] * N
VL = [0.0] * N  # reverb send
VR = [0.0] * N
DUCK = [1.0] * N  # sidechain from the kick


def add(samples, t, gain=1.0, pan=0.0, verb=0.0, duck=False):
    """Mixes a mono sound in at t seconds (pan -1..1)."""
    s0 = int(t * SR)
    gl = gain * math.cos((pan + 1) * math.pi / 4)
    gr = gain * math.sin((pan + 1) * math.pi / 4)
    for i, x in enumerate(samples):
        j = s0 + i
        if j < 0:
            continue
        if j >= N:
            break
        if duck:
            x *= DUCK[j]
        L[j] += x * gl
        R[j] += x * gr
        if verb:
            VL[j] += x * gl * verb
            VR[j] += x * gr * verb


def note_hz(n):
    """MIDI note to Hz."""
    return 440.0 * 2 ** ((n - 69) / 12)


def env(i, n, attack, release):
    a = int(attack * SR) or 1
    r = int(release * SR) or 1
    if i < a:
        return i / a
    if i > n - r:
        return max(0.0, (n - i) / r)
    return 1.0


def lowpass(xs, cutoff):
    """One-pole low-pass; cutoff may be a function of the sample index."""
    out, y = [], 0.0
    for i, x in enumerate(xs):
        c = cutoff(i) if callable(cutoff) else cutoff
        a = 1 - math.exp(-2 * math.pi * c / SR)
        y += a * (x - y)
        out.append(y)
    return out


def highpass(xs, cutoff):
    lp = lowpass(xs, cutoff)
    return [x - y for x, y in zip(xs, lp)]


def noise(n):
    return [random.uniform(-1, 1) for _ in range(n)]


def saw(f, n, detune=0.0):
    ph, out, inc = random.random(), [], f * (1 + detune) / SR
    for _ in range(n):
        out.append(2 * ph - 1)
        ph = (ph + inc) % 1
    return out


# ---- Instruments ---------------------------------------------------------------
def kick():
    n = int(0.42 * SR)
    out, ph = [], 0.0
    for i in range(n):
        t = i / SR
        f = 45 + 95 * math.exp(-t * 32)
        ph += 2 * math.pi * f / SR
        out.append(math.sin(ph) * math.exp(-t * 7.5) + (random.uniform(-1, 1) * math.exp(-t * 300) * 0.25))
    return out


def clap():
    n = int(0.28 * SR)
    xs = noise(n)
    out = []
    for i, x in enumerate(xs):
        t = i / SR
        burst = max(math.exp(-((t - d) if t >= d else 9) * 90) for d in (0, 0.011, 0.022))
        out.append(x * (burst * 0.8 + 0.35 * math.exp(-t * 16)))
    return highpass(lowpass(out, 5200), 900)


def hat(open_=False):
    n = int((0.16 if open_ else 0.05) * SR)
    xs = highpass(noise(n), 7000)
    k = 22 if open_ else 80
    return [x * math.exp(-(i / SR) * k) for i, x in enumerate(xs)]


def bass(n_midi, length):
    n = int(length * SR)
    f = note_hz(n_midi)
    raw = [a * 0.6 + b * 0.4 for a, b in zip(saw(f, n), saw(f, n, 0.004))]
    sub = [math.sin(2 * math.pi * f * i / SR) for i in range(n)]
    filt = lowpass(raw, lambda i: 300 + 1500 * math.exp(-i / SR * 14))
    return [(a * 0.7 + s * 0.6) * env(i, n, 0.004, 0.03) for i, (a, s) in enumerate(zip(filt, sub))]


def pad(notes, length, bright=1.0):
    n = int(length * SR)
    mix = [0.0] * n
    for m in notes:
        for d in (-0.006, 0.0, 0.007):
            for i, x in enumerate(saw(note_hz(m), n, d)):
                mix[i] += x
    filt = lowpass(mix, 900 * bright)
    g = 0.11 / len(notes)
    return [x * g * env(i, n, 0.45, 0.6) for i, x in enumerate(filt)]


def pluck(m, length=0.26):
    n = int(length * SR)
    f = note_hz(m)
    out = []
    for i in range(n):
        t = i / SR
        x = math.sin(2 * math.pi * f * t) + 0.35 * math.sin(4 * math.pi * f * t) + 0.12 * math.sin(6 * math.pi * f * t)
        out.append(x * math.exp(-t * 14) * min(1, i / 60))
    return out


def whoosh(length, lo, hi, rising=True):
    n = int(length * SR)
    def cut(i):
        k = i / n
        k = k if rising else 1 - k
        return lo * (hi / lo) ** k
    xs = lowpass(highpass(noise(n), 300), cut)
    return [x * math.sin(math.pi * i / n) ** 1.6 for i, x in enumerate(xs)]


def tick(f, length, decay):
    n = int(length * SR)
    return [(math.sin(2 * math.pi * f * i / SR) * 0.8 + random.uniform(-1, 1) * 0.2) * math.exp(-(i / SR) * decay) for i in range(n)]


def boom():
    n = int(2.6 * SR)
    out, ph = [], 0.0
    for i in range(n):
        t = i / SR
        f = 38 + 40 * math.exp(-t * 6)
        ph += 2 * math.pi * f / SR
        out.append(math.sin(ph) * math.exp(-t * 1.6))
    crash = lowpass(highpass(noise(n), 2500), lambda i: 9000 * math.exp(-i / SR * 1.2) + 600)
    return [a + c * 0.45 * math.exp(-(i / SR) * 1.9) for i, (a, c) in enumerate(zip(out, crash))]


def bell(notes, length):
    n = int(length * SR)
    out = [0.0] * n
    for m in notes:
        f = note_hz(m)
        for i in range(n):
            t = i / SR
            out[i] += (math.sin(2 * math.pi * f * t) + 0.25 * math.sin(2 * math.pi * f * 2.76 * t) * math.exp(-t * 3)) * math.exp(-t * 0.9)
    return [x / len(notes) * min(1, i / 200) for i, x in enumerate(out)]


# ---- The arrangement ---------------------------------------------------------------
# A minor: Am - F - C - G, a bar each.
CHORDS = [
    (45, [57, 60, 64, 71]),  # Am(add9-ish)
    (41, [53, 57, 60, 64]),  # Fmaj7
    (48, [55, 60, 64, 67]),  # C
    (43, [55, 59, 62, 67]),  # G
]
cuts = cues['cuts']
logo = cues.get('logo') or (TOTAL - 3)
DROP = cuts[1] if len(cuts) > 1 else 3.0  # the beat comes in on the first cut
BREAK = logo - 3.75  # drums out, riser up, into the end card
END_HIT = cuts[-1]

k_snd, c_snd, h_snd, ho_snd = kick(), clap(), hat(), hat(True)

# Kick (with sidechain), clap, hats.
t = DROP
while t < BREAK - 0.01:
    s = int(t * SR)
    for i in range(int(0.3 * SR)):
        if s + i < N:
            DUCK[s + i] = min(DUCK[s + i], 0.35 + 0.65 * (i / (0.3 * SR)) ** 0.7)
    add(k_snd, t, 0.95)
    beat_in_bar = round(((t - BAR0) % BAR) / BEAT)
    if beat_in_bar in (1, 3):
        add(c_snd, t, 0.5, 0.05, verb=0.25)
    add(h_snd, t + BEAT / 2, 0.22, 0.25)
    if beat_in_bar == 3:
        add(ho_snd, t + BEAT * 0.75, 0.12, -0.3)
    t += BEAT
# Sixteenth hats in the second half, for lift.
t = DROP + 4 * BAR
while t < BREAK - 0.01:
    add(h_snd, t + BEAT / 4, 0.1, -0.35)
    add(h_snd, t + 3 * BEAT / 4, 0.1, 0.35)
    t += BEAT

# Chords: pad all the way; bass and arpeggio once the beat is in.
add(pad(CHORDS[0][1], BAR0 + 0.5, 0.5), 0.0, 1.8, verb=0.35)  # under the opening
b = 0
while BAR0 + b * BAR < END_HIT - 0.01:
    t = BAR0 + b * BAR
    root, notes = CHORDS[b % 4]
    length = min(BAR, END_HIT - t)
    add(pad(notes, length + 0.5, 1.0 if t >= DROP - 0.01 else 0.6), t, 0.9 if t >= DROP - 0.01 else 1.7, verb=0.35)
    if DROP - 0.01 <= t < BREAK - 0.01:
        for k in range(8):  # eighth-note bass, ducked by the kick
            bt = t + k * BEAT / 2
            if bt < BREAK:
                add(bass(root - 12 if k % 2 else root, BEAT / 2 * 0.9), bt, 0.42, duck=True)
    arp = [notes[0] + 12, notes[2] + 12, notes[1] + 12, notes[3] + 12, notes[2] + 24, notes[3] + 12, notes[1] + 12, notes[2] + 12]
    steps = 16 if t >= DROP - 0.01 else 8
    for k in range(steps):
        at = t + k * BAR / steps
        if at >= END_HIT:
            break
        g = 0.16 if t >= DROP - 0.01 else 0.2 * (k + 1) / steps
        snd = pluck(arp[k % 8])
        add(snd, at, g, 0.45 if k % 2 else -0.45, verb=0.3)
        add(snd, at + 0.375, g * 0.35, -0.6 if k % 2 else 0.6, verb=0.3)  # dotted-eighth echo
    b += 1

# The end: a chord that holds under the end card, the logo's impact and bell.
add(pad([53, 57, 60, 64, 67], TOTAL - END_HIT + 0.3, 1.3), END_HIT, 1.0, verb=0.5)
add(bass(41, logo - END_HIT), END_HIT, 0.35)
add(k_snd, END_HIT, 0.8)
add(boom(), logo, 0.9, verb=0.35)
add(bell([69, 72, 76, 79], TOTAL - logo), logo, 0.32, verb=0.6)
add(hat(True), logo, 0.3, verb=0.5)

# ---- Sound effects ----------------------------------------------------------------
# Opening: the lid lifts (an airy rise) and settles (a soft thump).
add(whoosh(1.9, 180, 2600), 0.35, 0.4, -0.2, verb=0.3)
add(tick(70, 0.3, 14), 2.25, 0.5)
# A whoosh into every cut; the phone spinning in gets the big one.
for i, c in enumerate(cuts[1:], start=1):
    big = i == 1
    length = 0.55 if big else 0.32
    add(whoosh(length, 400, 6500 if big else 3800), c - length * 0.75, 0.3 if big else 0.14, 0.4 if i % 2 else -0.4, verb=0.2)
# A clap roll building over the last bar before the end card's hit.
roll = END_HIT - BAR / 2
k = 0
while roll + k * BEAT / 4 < END_HIT - 0.01:
    add(c_snd, roll + k * BEAT / 4, 0.12 + 0.05 * k, 0.0, verb=0.3)
    k += 1
# Eighth hats through the break, keeping it moving.
t = BREAK
while t < END_HIT - 0.01:
    add(h_snd, t + BEAT / 2, 0.15, 0.25)
    t += BEAT
# Riser into the end card.
add(whoosh(logo - BREAK, 150, 9000), BREAK, 0.32, verb=0.3)
n = int((logo - BREAK) * SR)
rise = [math.sin(2 * math.pi * (180 * (i / SR) + 0.5 * (900 / (logo - BREAK)) * (i / SR) ** 2)) * (i / n) ** 2 for i in range(n)]
add(rise, BREAK, 0.06, verb=0.4)
# Taps and clicks on the screens, and keys while search is typed.
for tp in cues['taps']:
    if tp < logo - 0.3:
        add(tick(1700, 0.05, 90), tp, 0.18, 0.1, verb=0.1)
for kt in cues['keys']:
    add(tick(2600 + random.uniform(-200, 200), 0.03, 160), kt, 0.11, random.uniform(-0.2, 0.2))


# ---- Reverb (Schroeder: four combs into two all-passes), then the master -----------
def reverb(xs, combs, gain=0.78):
    total = [0.0] * len(xs)
    for d in combs:
        buf = [0.0] * d
        lp, k = 0.0, 0
        for i, x in enumerate(xs):
            y = buf[k]
            lp = y * 0.6 + lp * 0.4  # damping
            buf[k] = x + lp * gain
            total[i] += y
            k = (k + 1) % d
    for d, g in ((556, 0.5), (441, 0.5)):
        buf = [0.0] * d
        k = 0
        for i, x in enumerate(total):
            b = buf[k]
            y = -x + b
            buf[k] = x + b * g
            total[i] = y
            k = (k + 1) % d
    return total


wl = reverb(VL, [1557, 1617, 1491, 1422])
wr = reverb(VR, [1580, 1640, 1514, 1445])
fade_from = TOTAL - 1.4
frames = bytearray()
peak = max(max(abs(a + b * 0.25) for a, b in zip(L, wl)), max(abs(a + b * 0.25) for a, b in zip(R, wr))) or 1.0
for i in range(N):
    t = i / SR
    g = min(1.0, t / 0.04) * (1.0 if t < fade_from else max(0.0, 1 - (t - fade_from) / 1.4) ** 1.5)
    out = []
    for dry, wet in ((L[i], wl[i]), (R[i], wr[i])):
        x = (dry + wet * 0.25) / peak * 1.25 * g
        x = math.tanh(x) * 0.89  # gentle limit, peaks about -1 dB
        out.append(int(max(-1, min(1, x)) * 32767))
    frames += struct.pack('<hh', *out)
with wave.open(OUT, 'wb') as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(bytes(frames))
print('wrote', OUT, f'{N / SR:.1f}s')
