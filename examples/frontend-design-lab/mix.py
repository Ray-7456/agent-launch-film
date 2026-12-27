"""Mix discrete interaction events into the 40 s instrumental score."""
import numpy as np, json
from pathlib import Path
from scipy.signal import butter, sosfilt
from scipy.io.wavfile import read, write

cfg = json.loads(Path("src/events.json").read_text())
rng = np.random.default_rng(7456)
sr, pcm = read(Path("sound/score.wav"))
m = pcm.astype(float) / 32768
assert sr == 48000 and len(m) == sr * cfg["seconds"]
x = np.zeros_like(m)


def time(s):
    return np.arange(round(s * sr)) / sr


def noise(t, lo, hi):
    y = sosfilt(
        butter(2, [lo, hi], fs=sr, btype="band", output="sos"), rng.normal(0, 1, len(t))
    )
    return y / np.std(y)


def put(at, y, pan=0):
    i = round(at * sr)
    x[i : i + len(y)] += y[:, None] * np.sqrt([1 - pan, 1 + pan])


def click(at, a, pan, key=False):
    for delay, q in [(0, 1), (0.046, 0.52)]:
        t = time(0.08)
        f = rng.uniform(325, 465) * (1 + delay * 4) * (1 if key else 1.7)
        body = 0.78 * np.sin(2 * np.pi * t * f) * np.exp(-t * 142)
        y = (
            body
            + 0.48 * noise(t, 500, 3400) * np.exp(-t * 103)
            + 0.62 * noise(t, 2900, 9500) * np.exp(-t * 402)
        )
        put(at + delay, a * q * y * (1 - np.exp(-t * 1840)), pan)


def air(at, amp, d):
    t = time(d)
    u = t / d
    y = (
        0.50 * noise(t, 160, 790)
        + 0.23 * noise(t, 1400, 4800)
        + 0.37 * noise(t, 60, 185)
    ) * np.sin(np.pi * u) ** 3
    put(at - d * 0.48, amp * y, -0.53)
    put(at - d * 0.48 + 0.029, amp * y[::-1], 0.47)


def glass(at, f, amp, decay=0.15):
    t = time(decay * 5)
    z = sum(
        a * np.sin(t * 6.28318 * f * n) * np.exp(-t * (0.54 + n * 0.46) / decay)
        for a, n in [(1, 1), (0.28, 2.008), (0.16, 3.98), (0.09, 5.17)]
    )
    put(at, z * amp * (1 - np.exp(-580 * t)), 0.12)


for i, s in enumerate(cfg["typing"]):
    click(s, rng.uniform(0.045, 0.07), 0.2 * np.sin(i * 0.75), True)
for i, (key, s) in enumerate(cfg["clicks"].items()):
    if i < 4:
        click(s, 0.116, [0.45, 0.02, 0.48, 0][i])
    else:
        t = time(0.11)
        put(
            s,
            0.151
            * np.sin(6.28 * (137 * t + 1.2 * (1 - np.exp(-t * 66))))
            * np.exp(-t * 44),
            0.18,
        )
        click(s, 0.036, 0.24, True)
for s in cfg["turns"]:
    air(s, 0.014 if s != 23.98 else 0.021, 0.35 if s < 22 else 0.56)
for s in [1, 2, 2.5, 8.1, 8.24, 8.38, 18.56, 19.69, 20.99, 21.35, 21.62]:
    t = time(0.11)
    put(
        s,
        0.022 * noise(t, 340, 4800) * (1 - np.exp(-t * 176)) * np.exp(-t * 44),
        rng.uniform(-0.5, 0.5),
    )
for s, f, amp in [
    (11.66, 880, 0.031),
    (14.96, 660, 0.026),
    (23.48, 660, 0.042),
    (23.56, 990, 0.028),
    (32.03, 783.99, 0.066),
    (34.27, 783.99, 0.078),
    (34.4, 1174.66, 0.059),
]:
    glass(s, f, amp, 0.24 if s > 34 else 0.14)
timeline = np.arange(len(x)) / sr
gain = np.interp(
    timeline,
    [0, 3.8, 5, 19, 21, 23, 24, 26, 30, 34, 35.8, 36, 39.9],
    [1.13, 1.13, 0.91, 0.91, 0.96, 0.92, 0.53, 0.56, 0.48, 0.49, 0.65, 1, 1.03],
)
total = m * gain[:, None] + x
total = np.tanh(total * 1.78)
total *= 0.84 / np.max(abs(total))
write("public/master.wav", sr, np.int16(total * 32767))
