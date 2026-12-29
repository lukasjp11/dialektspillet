"""Makes public/lyd/<id>.m4a: the recordings with "klip", the part that the game plays, at one loudness.

Run on a Mac (it uses afconvert): uv run --with numpy python tools/make_sounds.py <directory for the originals>
It makes only the files that are not in public/lyd/. It also prints "form", the loudness that the game draws, for each new file.
The times of "klip" in public/data/phrases.js are correct for the originals and the copies.
A long original has "del", the part that the game uses. Then the times start at that part.
"""
import json, os, subprocess, sys, tempfile, wave
from concurrent.futures import ProcessPoolExecutor
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RATE = 44100
STEP = RATE // 200
LOUDNESS = -14    # LUFS, as in ITU-R BS.1770. This is the usual level of music and video on the internet.
PEAK = 0.89

READ = 'global.window = {}; require(process.argv[1]); console.log(JSON.stringify(window.PHRASES.map((p) => [p.id, p.fra.original, p.klip.fra, p.klip.til, p.fra.del])))'


def weighted(x):
    """The K filter of BS.1770: the low tones of a recorder count less, as they do for the ear."""
    z = np.exp(-2j * np.pi * np.fft.rfftfreq(len(x)))
    spectrum = np.fft.rfft(x)
    high = 10 ** (3.999843853973347 / 20)
    band = high ** 0.4996667741545416
    for freq, quality, top in ((1681.974450955533, 0.7071752369554196, None), (38.13547087602444, 0.5003270373238773, (1, -2, 1))):
        k = np.tan(np.pi * freq / RATE)
        b = top or (high + band * k / quality + k * k, 2 * (k * k - high), high - band * k / quality + k * k)
        a = (1 + k / quality + k * k, 2 * (k * k - 1), 1 - k / quality + k * k)
        spectrum = spectrum * np.polyval(b[::-1], z) / np.polyval(a[::-1], z)
    return np.fft.irfft(spectrum, len(x))


def loudness(x):
    """LUFS. Pauses do not count."""
    x = weighted(x)
    size = RATE * 2 // 5
    power = np.array([(x[i:i + size] ** 2).mean() for i in range(0, len(x) - size + 1, size // 4)])
    power = power[power > 1e-7]
    return -0.691 + 10 * np.log10(power[power > power.mean() / 10].mean())


def limit(x):
    n = len(x) // STEP + 1
    peaks = np.array([np.abs(x[i * STEP:(i + 1) * STEP]).max(initial=0) for i in range(n)])
    gain = np.minimum(1, PEAK / np.maximum(peaks, 1e-6))
    gain = np.lib.stride_tricks.sliding_window_view(np.pad(gain, 4, 'edge'), 9).min(1)
    smooth = np.hanning(7) / np.hanning(7).sum()
    gain = np.convolve(np.pad(gain, 3, 'edge'), smooth, 'valid')
    return np.clip(x * np.interp(np.arange(len(x)), (np.arange(n) + 0.5) * STEP, gain), -0.95, 0.95)


def shape(x):
    rms = np.array([np.sqrt((part ** 2).mean()) for part in np.array_split(x, 64)])
    return ''.join(str(int(n)) for n in np.round(np.clip(rms / np.percentile(rms, 98), 0, 1) * 9))


def read(url, path):
    path += os.path.splitext(url)[1]
    if not os.path.exists(path):
        subprocess.run(['curl', '-sSf', '-L', '-m', '100', '-o', path, url], check=True)
    with tempfile.TemporaryDirectory() as tmp:
        wav = os.path.join(tmp, 'a.wav')
        subprocess.run(['afconvert', '-f', 'WAVE', '-d', f'LEI16@{RATE}', '-c', '1', path, wav], check=True)
        with wave.open(wav) as w:
            return np.frombuffer(w.readframes(w.getnframes()), dtype='<i2') / 32768


def make(job):
    name, url, start, stop, part, cache = job
    with tempfile.TemporaryDirectory() as tmp:
        loud = os.path.join(tmp, 'b.wav')
        x = read(url, os.path.join(cache, name))
        if part:
            x = x[int(part[0] * RATE):int(part[1] * RATE)]
        clip = slice(int(start * RATE), int(stop * RATE))
        before = loudness(x[clip])
        for _ in range(6):    # The limiter lowers the level a little each time.
            x = limit(x * 10 ** ((LOUDNESS - loudness(x[clip])) / 20))
        with wave.open(loud, 'wb') as w:
            w.setnchannels(1)
            w.setsampwidth(2)
            w.setframerate(RATE)
            w.writeframes((x * 32767).astype('<i2').tobytes())
        subprocess.run(['afconvert', '-f', 'm4af', '-d', 'aac', '-b', '64000', loud, os.path.join(ROOT, 'public', 'lyd', name + '.m4a')], check=True)
    return name, before, loudness(x[clip]), shape(x[clip]), shape(x)


if __name__ == '__main__':
    cache = sys.argv[1]
    os.makedirs(cache, exist_ok=True)
    os.makedirs(os.path.join(ROOT, 'public', 'lyd'), exist_ok=True)
    phrases = json.loads(subprocess.run(['node', '-e', READ, os.path.join(ROOT, 'public', 'data', 'phrases.js')], capture_output=True, text=True, check=True).stdout)
    with ProcessPoolExecutor(6) as pool:
        for name, before, after, clip, full in pool.map(make, [(*p, cache) for p in phrases if not os.path.exists(os.path.join(ROOT, 'public', 'lyd', p[0] + '.m4a'))]):
            print(f"{name:14} {before:6.1f} -> {after:6.1f} LUFS  klip '{clip}'  form '{full}'")
