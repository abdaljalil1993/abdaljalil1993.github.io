"""The Academy DSP helpers: plotting bridge + small signal-processing toolkit (numpy only)."""
import json as _json
import numpy as np

_figs = []
_MAX = 4000


def _arr(a):
    return np.asarray(a)


def _thin(x, y, n=_MAX):
    if len(y) > n:
        step = int(np.ceil(len(y) / n))
        x, y = x[::step], y[::step]
    return x, y


def _num(v):
    v = np.asarray(v, dtype=float)
    v = np.where(np.isfinite(v), v, 0.0)
    return [round(float(t), 6) for t in v]


import sys as _sys
_LOCAL = _sys.platform != 'emscripten'


def _mpl(fig):
    import matplotlib.pyplot as plt
    k = fig['kind']
    plt.figure(figsize=(8, 3.2) if k not in ('const',) else (4, 4))
    if k == 'line':
        for s in fig['series']:
            plt.plot(s['x'], s['y'], label=s.get('label') or None)
        if any(s.get('label') for s in fig['series']):
            plt.legend()
    elif k == 'stem':
        s = fig['series'][0]
        plt.stem(s['x'], s['y'])
    elif k == 'const':
        s = fig['series'][0]
        plt.scatter(s['x'], s['y'], s=4)
        plt.axis('equal')
    elif k == 'eye':
        for s in fig['series']:
            plt.plot(s['x'], s['y'], color='C0', alpha=0.25)
    elif k == 'water':
        plt.imshow(fig['z'], aspect='auto', cmap='viridis')
    plt.title(fig.get('title', ''))
    plt.xlabel(fig.get('xlabel', ''))
    plt.ylabel(fig.get('ylabel', ''))
    plt.grid(alpha=0.3)
    plt.show()


def _add(fig):
    if _LOCAL:
        _mpl(fig)
    else:
        _figs.append(fig)


def plot(*ys, x=None, title='', xlabel='', ylabel='', labels=None):
    """Line plot. A complex array is drawn as two lines: I (real) and Q (imag)."""
    series = []
    for k, y in enumerate(ys):
        y = _arr(y)
        xx = np.arange(len(y)) if x is None else _arr(x)
        name = labels[k] if labels and k < len(labels) else ''
        if np.iscomplexobj(y):
            a, b = _thin(xx, y.real)
            series.append({'x': _num(a), 'y': _num(b), 'label': (name + ' I').strip()})
            a, b = _thin(xx, y.imag)
            series.append({'x': _num(a), 'y': _num(b), 'label': (name + ' Q').strip()})
        else:
            a, b = _thin(xx, y)
            series.append({'x': _num(a), 'y': _num(b), 'label': name})
    _add({'kind': 'line', 'series': series, 'title': title, 'xlabel': xlabel, 'ylabel': ylabel})


def stem(y, x=None, title='', xlabel='', ylabel=''):
    y = _arr(y)
    if np.iscomplexobj(y):
        y = np.abs(y)
    xx = np.arange(len(y)) if x is None else _arr(x)
    xx, y = _thin(xx, y, 600)
    _add({'kind': 'stem', 'series': [{'x': _num(xx), 'y': _num(y)}], 'title': title, 'xlabel': xlabel, 'ylabel': ylabel})


def psd(x, fs=1.0, nfft=1024):
    """Averaged power spectrum (Welch, Hann window). Returns (freqs, power_dB)."""
    x = _arr(x).astype(complex)
    nfft = int(min(nfft, len(x)))
    w = np.hanning(nfft)
    segs = max(1, (len(x) - nfft) // (nfft // 2) + 1)
    acc = np.zeros(nfft)
    for i in range(segs):
        s = x[i * (nfft // 2): i * (nfft // 2) + nfft]
        if len(s) < nfft:
            break
        acc += np.abs(np.fft.fft(s * w)) ** 2
    acc = np.fft.fftshift(acc / segs / np.sum(w ** 2))
    f = np.fft.fftshift(np.fft.fftfreq(nfft, 1 / fs))
    return f, 10 * np.log10(acc + 1e-20)


def spectrum(x, fs=1.0, fc=0.0, nfft=1024, title=''):
    f, p = psd(x, fs, nfft)
    unit, div = ('Hz', 1)
    span = abs(fs) + abs(fc)
    if span >= 2e6:
        unit, div = 'MHz', 1e6
    elif span >= 2e3:
        unit, div = 'kHz', 1e3
    _add({'kind': 'line', 'series': [{'x': _num((f + fc) / div), 'y': _num(p), 'label': ''}],
          'title': title, 'xlabel': unit, 'ylabel': 'dB', 'fill': True})


def constellation(x, title='', ref=None):
    x = _arr(x).astype(complex)
    if len(x) > 3000:
        x = x[-3000:]
    fig = {'kind': 'const', 'series': [{'x': _num(x.real), 'y': _num(x.imag)}], 'title': title}
    if ref is not None:
        r = _arr(ref).astype(complex)
        fig['ref'] = {'x': _num(r.real), 'y': _num(r.imag)}
    _add(fig)


def eye(x, sps, title='', traces=80):
    x = _arr(x)
    y = x.real if np.iscomplexobj(x) else x
    L = 2 * int(sps)
    series = []
    start = L
    for k in range(traces):
        s = y[start + k * int(sps): start + k * int(sps) + L + 1]
        if len(s) < L + 1:
            break
        series.append({'x': list(range(L + 1)), 'y': _num(s)})
    _add({'kind': 'eye', 'series': series, 'title': title})


def waterfall(x, fs=1.0, nfft=256, title=''):
    x = _arr(x).astype(complex)
    rows = max(1, len(x) // nfft)
    step = max(1, rows // 160)
    z = []
    w = np.hanning(nfft)
    for r in range(0, rows, step):
        s = x[r * nfft:(r + 1) * nfft]
        if len(s) < nfft:
            break
        z.append(_num(np.round(10 * np.log10(np.abs(np.fft.fftshift(np.fft.fft(s * w))) ** 2 + 1e-12), 1)))
    _add({'kind': 'water', 'z': z, 'fs': float(fs), 'title': title})


def play(x, fs):
    """Audio player for a real signal (up to 8 seconds)."""
    x = _arr(x)
    if np.iscomplexobj(x):
        x = x.real
    x = x[:int(8 * fs)]
    step = max(1, int(fs // 16000))
    x = x[::step]
    m = np.max(np.abs(x)) or 1.0
    q = np.round(x / m * 32000).astype(np.int16)
    if _LOCAL:
        try:
            from IPython.display import Audio, display
            display(Audio(q, rate=int(fs / step)))
        except Exception:
            pass
        return
    import base64
    _figs.append({'kind': 'audio', 'fs': int(fs / step), 'pcm': base64.b64encode(q.tobytes()).decode()})


def _take():
    global _figs
    out = _json.dumps(_figs)
    _figs = []
    return out


# ---------------- DSP toolkit ----------------
def tone(f, fs, n, amp=1.0, phase=0.0):
    t = np.arange(int(n)) / fs
    return amp * np.exp(1j * (2 * np.pi * f * t + phase))


def awgn(x, snr_db, seed=None):
    x = _arr(x)
    rng = np.random.default_rng(seed)
    p = np.mean(np.abs(x) ** 2)
    n0 = p / (10 ** (snr_db / 10))
    if np.iscomplexobj(x):
        return x + np.sqrt(n0 / 2) * (rng.standard_normal(len(x)) + 1j * rng.standard_normal(len(x)))
    return x + np.sqrt(n0) * rng.standard_normal(len(x))


def firwin(numtaps, cutoff, fs=1.0):
    """Low-pass FIR by the windowed-sinc method (Hamming). cutoff in the same unit as fs."""
    n = np.arange(int(numtaps)) - (int(numtaps) - 1) / 2
    fc = cutoff / fs
    h = 2 * fc * np.sinc(2 * fc * n) * np.hamming(int(numtaps))
    return h / np.sum(h)


def lfilter(h, x):
    """Causal FIR filtering: same length as x (delay = (len(h)-1)/2 for a symmetric filter)."""
    return np.convolve(_arr(x), _arr(h))[:len(x)]


def freqz(h, n=512):
    H = np.fft.fftshift(np.fft.fft(_arr(h), n))
    f = np.fft.fftshift(np.fft.fftfreq(n))
    return f, 20 * np.log10(np.abs(H) + 1e-12)


def shift(x, f, fs):
    x = _arr(x)
    return x * np.exp(2j * np.pi * f * np.arange(len(x)) / fs)


def rrc(sps, beta=0.35, span=8):
    """Root-raised-cosine pulse, unit energy."""
    N = int(span * sps)
    t = (np.arange(N + 1) - N / 2) / sps
    h = np.zeros(len(t))
    for i, ti in enumerate(t):
        if abs(ti) < 1e-9:
            h[i] = 1 - beta + 4 * beta / np.pi
        elif beta > 0 and abs(abs(4 * beta * ti) - 1) < 1e-9:
            h[i] = beta / np.sqrt(2) * ((1 + 2 / np.pi) * np.sin(np.pi / (4 * beta)) + (1 - 2 / np.pi) * np.cos(np.pi / (4 * beta)))
        else:
            h[i] = (np.sin(np.pi * ti * (1 - beta)) + 4 * beta * ti * np.cos(np.pi * ti * (1 + beta))) / (np.pi * ti * (1 - (4 * beta * ti) ** 2))
    return h / np.sqrt(np.sum(h ** 2))


def text_to_bits(s):
    b = np.unpackbits(np.frombuffer(s.encode('utf-8'), dtype=np.uint8))
    return b.astype(int)


def bits_to_text(bits):
    bits = np.asarray(bits).astype(np.uint8)
    bits = bits[:len(bits) // 8 * 8]
    return np.packbits(bits).tobytes().decode('utf-8', errors='replace')


QPSK = np.array([1 + 1j, -1 + 1j, -1 - 1j, 1 - 1j]) / np.sqrt(2)   # Gray: 00, 01, 11, 10


def bits_to_qpsk(bits):
    b = np.asarray(bits).astype(int).reshape(-1, 2)
    i = 1 - 2 * b[:, 0]
    q = 1 - 2 * b[:, 1]
    return (i + 1j * q) / np.sqrt(2)


def qpsk_to_bits(sym):
    s = _arr(sym)
    return np.column_stack([(s.real < 0).astype(int), (s.imag < 0).astype(int)]).ravel()


def ber(a, b):
    a = np.asarray(a).astype(int)
    b = np.asarray(b).astype(int)
    n = min(len(a), len(b))
    return float(np.mean(a[:n] != b[:n])) if n else 1.0


# ---------------- SigMF-style recordings (in the virtual file system) ----------------
def save_sigmf(path, x, fs, fc=0.0, description=''):
    x = _arr(x).astype(np.complex64)
    x.tofile(path + '.sigmf-data')
    meta = {'global': {'core:datatype': 'cf32_le', 'core:sample_rate': fs, 'core:version': '1.0.0',
                       'core:description': description},
            'captures': [{'core:sample_start': 0, 'core:frequency': fc}], 'annotations': []}
    with open(path + '.sigmf-meta', 'w') as f:
        _json.dump(meta, f, indent=2)
    return meta


def load_sigmf(path):
    with open(path + '.sigmf-meta') as f:
        meta = _json.load(f)
    x = np.fromfile(path + '.sigmf-data', dtype=np.complex64)
    return x, meta


__all__ = ['np', 'plot', 'stem', 'psd', 'spectrum', 'constellation', 'eye', 'waterfall', 'tone', 'awgn',
           'firwin', 'lfilter', 'freqz', 'shift', 'rrc', 'text_to_bits', 'bits_to_text', 'QPSK',
           'bits_to_qpsk', 'qpsk_to_bits', 'ber', 'save_sigmf', 'load_sigmf', 'play']
