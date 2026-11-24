#!/usr/bin/env python3
"""Musique originale, effets sonores et mixage final de la publicité.

Tout est synthétisé ici (aucun échantillon externe) : la musique et les effets sont donc
des créations originales, libres de droits, utilisables commercialement sans restriction.

Entrées : src/timeline.json, public/audio/vo/vo_XX.wav (voir scripts/voix_off.py)
Sorties : public/audio/musique.wav, public/audio/effets.wav, public/audio/voix_off.wav,
          public/audio/mix.wav (mixage final normalisé -14 LUFS / -1 dBTP)

Usage : python3 scripts/audio.py
"""
import json, os, subprocess, tempfile
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt, sosfilt_zi, fftconvolve

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO = os.path.join(RACINE, "public", "audio")
SR = 48000
TL = json.load(open(os.path.join(RACINE, "src", "timeline.json")))
DUREE = TL["duree"]
N = int(DUREE * SR)
BPM = 120.0
BEAT = 60.0 / BPM
rng = np.random.default_rng(7)


# ----------------------------------------------------------------- outils DSP
def t_(n):
    return np.arange(n) / SR


def midi(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def note_num(nom):
    noms = {"C": 0, "C#": 1, "D": 2, "D#": 3, "E": 4, "F": 5, "F#": 6, "G": 7, "G#": 8, "A": 9, "A#": 10, "B": 11}
    return 12 * (int(nom[-1]) + 1) + noms[nom[:-1]]


def lp(x, fc, order=2):
    return sosfilt(butter(order, min(fc, SR * 0.45), "low", fs=SR, output="sos"), x, axis=0)


def hp(x, fc, order=2):
    return sosfilt(butter(order, fc, "high", fs=SR, output="sos"), x, axis=0)


def bp(x, f1, f2, order=2):
    return sosfilt(butter(order, [f1, min(f2, SR * 0.45)], "band", fs=SR, output="sos"), x, axis=0)


def lp_sweep(x, f_start, f_end, bloc=256):
    """Filtre passe-bas dont la fréquence évolue (exponentiellement) sur la durée du signal."""
    out = np.zeros_like(x)
    nb = int(np.ceil(len(x) / bloc))
    zi = None
    for i in range(nb):
        fc = f_start * (f_end / f_start) ** (i / max(1, nb - 1))
        sos = butter(2, min(fc, SR * 0.45), "low", fs=SR, output="sos")
        seg = x[i * bloc:(i + 1) * bloc]
        if zi is None:
            zi = sosfilt_zi(sos) * 0
        y, zi = sosfilt(sos, seg, zi=zi)
        out[i * bloc:(i + 1) * bloc] = y
    return out


def saw(f, n, detune=0.0, phase=0.0, fmax=9000):
    """Dent de scie à bande limitée (synthèse additive)."""
    t = t_(n)
    y = np.zeros(n)
    f = f * (1 + detune)
    k = 1
    while k * f < fmax and k < 60:
        y += ((-1) ** (k + 1)) * np.sin(2 * np.pi * k * f * t + phase * k) / k
        k += 1
    return y * (2 / np.pi)


def env_adsr(n, a, d, s, r):
    e = np.ones(n) * s
    na, nd, nr = int(a * SR), int(d * SR), int(r * SR)
    na = min(na, n); e[:na] = np.linspace(0, 1, na)
    nd = min(nd, n - na); e[na:na + nd] = np.linspace(1, s, nd)
    if nr > 0 and nr < n:
        e[-nr:] *= np.linspace(1, 0, nr)
    return e


def place(buf, sig, t0, gain=1.0, pan=0.0):
    """Ajoute un signal mono/stéréo dans un tampon stéréo à l'instant t0 (s)."""
    i0 = int(round(t0 * SR))
    if sig.ndim == 1:
        l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        sig = np.stack([sig * l * 1.414, sig * r * 1.414], 1)
    if i0 < 0:
        sig = sig[-i0:]; i0 = 0
    n = min(len(sig), len(buf) - i0)
    if n > 0:
        buf[i0:i0 + n] += sig[:n] * gain


def ir_reverb(duree=2.6, predelay=0.02, clair=6000):
    n = int(duree * SR)
    t = t_(n)
    ir = rng.standard_normal((n, 2)) * np.exp(-t * 6.9 / duree)[:, None]
    ir = lp(ir, clair)
    ir[: int(predelay * SR)] = 0
    return ir / np.sqrt((ir ** 2).sum(0)).max()


IR_HALL = ir_reverb(3.2, 0.03, 5000)
IR_ROOM = ir_reverb(0.45, 0.008, 7000)


def reverb(x, ir, wet):
    if x.ndim == 1:
        x = np.stack([x, x], 1)
    y = np.stack([fftconvolve(x[:, c], ir[:, c])[: len(x)] for c in range(2)], 1)
    return x * (1 - wet) + y * wet


def delay_pingpong(x, temps, fb=0.35, mix=0.3, rep=5):
    out = x.copy()
    d = int(temps * SR)
    for k in range(1, rep + 1):
        g = fb ** k * mix
        ch = k % 2
        out[d * k:, ch] += x[: len(x) - d * k, (ch + 1) % 2] * g
    return out


def norm(x, pk=0.9):
    return x / (np.abs(x).max() + 1e-9) * pk


# ----------------------------------------------------------- instruments
def pad_accord(notes, duree, cutoff=1800, voix=3):
    n = int(duree * SR)
    y = np.zeros((n, 2))
    for m in notes:
        for v in range(voix):
            det = (v - (voix - 1) / 2) * 0.006
            s = saw(midi(m), n, detune=det, phase=rng.uniform(0, 6.28), fmax=6000)
            pan = (v - (voix - 1) / 2) * 0.7
            l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
            y[:, 0] += s * l; y[:, 1] += s * r
    y = lp(y, cutoff, 2)
    e = env_adsr(n, min(0.6, duree / 3), 0.4, 0.85, min(0.8, duree / 3))
    return y * e[:, None] / (len(notes) * voix)


def pluck(f, duree=0.22, cutoff=3200):
    n = int(duree * SR)
    s = saw(f, n, fmax=8000) * 0.6 + np.sign(np.sin(2 * np.pi * f * t_(n))) * 0.25
    s = lp(s, cutoff)
    return s * np.exp(-t_(n) * 16)


def kick():
    n = int(0.5 * SR)
    t = t_(n)
    f = 45 + 110 * np.exp(-t * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = np.sin(ph) * np.exp(-t * 7.5)
    y[: int(0.004 * SR)] += rng.standard_normal(int(0.004 * SR)) * 0.25
    return np.tanh(y * 1.6) * 0.9


def clap():
    n = int(0.35 * SR)
    t = t_(n)
    b = rng.standard_normal(n)
    e = np.zeros(n)
    for k, dt in enumerate([0, 0.011, 0.022]):
        i = int(dt * SR)
        e[i:] += np.exp(-(t[: n - i]) * (60 if k < 2 else 14))
    return bp(b * e, 900, 5000) * 0.8


def hat(ouvert=False):
    n = int((0.25 if ouvert else 0.06) * SR)
    y = hp(rng.standard_normal(n), 7500) * np.exp(-t_(n) * (14 if ouvert else 70))
    return y * 0.5


def sub_bass(f, duree):
    n = int(duree * SR)
    t = t_(n)
    y = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(4 * np.pi * f * t)
    e = env_adsr(n, 0.005, 0.08, 0.7, 0.04)
    return np.tanh(y * e * 1.4) * 0.8


# ----------------------------------------------------------- effets sonores
def whoosh(duree=0.9, montant=True):
    n = int(duree * SR)
    x = rng.standard_normal(n)
    t = t_(n)
    f0, f1 = (300, 6000) if montant else (5000, 400)
    y = np.zeros(n)
    bloc = 512
    for i in range(0, n, bloc):
        fc = f0 * (f1 / f0) ** (i / n)
        y[i:i + bloc] = bp(x[i:i + bloc], fc * 0.6, fc * 1.6, 1)
    e = np.sin(np.pi * t / duree) ** 2
    pan = np.linspace(-0.6, 0.6, n)
    st = np.stack([y * e * np.cos((pan + 1) * np.pi / 4), y * e * np.sin((pan + 1) * np.pi / 4)], 1) * 1.4
    return reverb(st, IR_ROOM, 0.25)


def impact(force=1.0, duree=2.5):
    n = int(duree * SR)
    t = t_(n)
    f = 28 + 70 * np.exp(-t * 5)
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.6)
    bruit = lp(rng.standard_normal(n), 2500) * np.exp(-t * 9) * 0.6
    y = np.tanh((sub + bruit) * 1.5) * force
    return reverb(y, IR_HALL, 0.35)


def riser(duree=2.0):
    n = int(duree * SR)
    t = t_(n)
    x = rng.standard_normal(n)
    y = np.zeros(n)
    for i in range(0, n, 512):
        fc = 400 * (9000 / 400) ** (i / n)
        y[i:i + 512] = bp(x[i:i + 512], fc * 0.7, fc * 1.4, 1)
    f = 220 * 2 ** (2 * t / duree)
    ton = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.15
    e = (t / duree) ** 2.2
    return reverb((y * 0.8 + ton) * e, IR_HALL, 0.3)


def blip(f=1900, duree=0.09):
    n = int(duree * SR)
    t = t_(n)
    y = (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * f * 2.01 * t)) * np.exp(-t * 55)
    return reverb(y * 0.5, IR_ROOM, 0.3)


def tick_data(duree=0.03):
    n = int(duree * SR)
    return hp(rng.standard_normal(n), 3000) * np.exp(-t_(n) * 180) * 0.4


def shimmer(duree=2.5):
    n = int(duree * SR)
    t = t_(n)
    y = np.zeros(n)
    for m in [note_num("C6"), note_num("E6"), note_num("G6"), note_num("C7")]:
        y += np.sin(2 * np.pi * midi(m) * t + rng.uniform(0, 6)) * (0.5 + 0.5 * np.sin(2 * np.pi * 7 * t + m))
    y *= np.exp(-t * 1.5) * np.minimum(1, t / 0.05) * 0.12
    return reverb(y, IR_HALL, 0.5)


def swish_court(duree=0.35):
    return whoosh(duree, True) * 0.7


# ----------------------------------------------------------- musique
ACCORDS = {
    "Am": ["A2", "A3", "C4", "E4", "B4"],
    "F": ["F2", "F3", "A3", "C4", "E4"],
    "C": ["C3", "G3", "C4", "E4", "G4"],
    "G": ["G2", "G3", "B3", "D4", "A4"],
    "Csus": ["C3", "G3", "C4", "D4", "G4"],
}
ARP = {  # notes de l'arpège (motif sur 16 doubles-croches = 2 temps)
    "Am": ["A4", "C5", "E5", "A5", "E5", "C5", "B4", "C5"],
    "F": ["F4", "A4", "C5", "F5", "C5", "A4", "G4", "A4"],
    "C": ["C5", "E5", "G5", "C6", "G5", "E5", "D5", "E5"],
    "G": ["G4", "B4", "D5", "G5", "D5", "B4", "A4", "B4"],
    "Csus": ["C5", "D5", "G5", "C6", "G5", "D5", "C5", "D5"],
}


def grille():
    """Accord par mesure (2 s) — calé sur les scènes de timeline.json."""
    g = []  # (début, durée, accord)
    prog = ["Am", "F", "C", "G"]
    t = 0.0
    i = 0
    while t < DUREE - 0.01:
        if t < 6:
            acc = "Am"
        elif t >= 42 and t < 44:
            acc = ["F", "G"][int((t - 42) // 1)]
            g.append((t, 1.0, acc)); t += 1.0; continue
        elif t >= 44:
            g.append((t, DUREE - t, "C")); break
        else:
            acc = prog[i % 4]; i += 1
        d = 2.0 if t + 2 <= 42 else 42 - t
        if 12.0 <= t < 13.0:
            d = 1.0
        g.append((t, d, acc))
        t += d
    return g


def musique():
    pad = np.zeros((N + SR * 4, 2))
    arp = np.zeros_like(pad)
    bass = np.zeros_like(pad)
    drums = np.zeros_like(pad)
    G = grille()
    s2, s3, s4, s5 = 6.0, 13.0, 28.0, 36.0
    # --- pad
    for (t0, d, acc) in G:
        notes = [note_num(n) for n in ACCORDS[acc]]
        if t0 < s2:
            notes = [note_num("A2"), note_num("E3"), note_num("B3")]  # drone sombre
        cutoff = 700 if t0 < s2 else (1600 if t0 < s5 else 2400)
        if t0 >= 44:
            notes = [note_num(n) for n in ["C2", "C3", "G3", "C4", "E4", "G4", "C5"]]
            cutoff = 3000
        place(pad, pad_accord(notes, d + 0.6, cutoff), t0, 0.55 if t0 >= s2 else 1.1)
    pad = hp(pad, 120)
    pad = reverb(pad, IR_HALL, 0.35)
    # --- arpège (doubles-croches) à partir de S2 ; pause 36-38 (respiration) puis reprise
    for (t0, d, acc) in G:
        if t0 < s2 or t0 >= 44:
            continue
        motif = ARP[acc]
        pas = BEAT / 4
        k = 0
        tt = t0
        while tt < t0 + d - 1e-6:
            if not (s5 <= tt < s5 + 0.0):
                f = midi(note_num(motif[k % len(motif)]))
                ouverture = 1400 + 3000 * min(1, (tt - s2) / 7) if tt < s3 else 4200
                if tt >= s5:
                    ouverture = 2500 + 2500 * min(1, (tt - s5) / 6)
                g = 0.18 if tt < s3 else 0.22
                place(arp, pluck(f, 0.2, ouverture), tt, g, pan=0.35 if k % 2 else -0.35)
            tt += pas; k += 1
    arp = delay_pingpong(arp, BEAT * 0.75, fb=0.4, mix=0.35)
    arp = reverb(arp, IR_HALL, 0.2)
    # --- basse (croches) à partir de S3, et S2 en noires
    for (t0, d, acc) in G:
        if t0 < s2:
            continue
        root = note_num(ACCORDS[acc][0])
        if acc == "C" and t0 >= 44:
            place(bass, sub_bass(midi(note_num("C2")), 0.9), t0, 0.7)
            continue
        pas = BEAT if t0 < s3 else BEAT / 2
        if s5 <= t0 < s5 + 2:
            continue
        tt = t0
        while tt < t0 + d - 1e-6:
            place(bass, sub_bass(midi(root), pas * 0.9), tt, 0.55)
            tt += pas
    bass = lp(bass, 900)
    # --- batterie
    K, CL, HC, HO = kick(), clap(), hat(), hat(True)
    def battement(debut, fin, plein=True, clap_on=True):
        tt = debut
        b = 0
        while tt < fin - 1e-6:
            place(drums, K, tt, 0.85)
            if clap_on and b % 2 == 1:
                place(drums, CL, tt, 0.32)
            if plein:
                place(drums, HC, tt + BEAT / 2, 0.30, pan=0.3)
                place(drums, HC, tt + BEAT / 4, 0.12, pan=-0.3)
                place(drums, HC, tt + 3 * BEAT / 4, 0.12, pan=-0.3)
            else:
                place(drums, HC, tt + BEAT / 2, 0.18, pan=0.3)
            tt += BEAT; b += 1
    battement(s2 + 2.0, s3, plein=False, clap_on=False)
    battement(s3, s4, plein=True)
    battement(s4, s5 - 0.5, plein=True)
    battement(s5 + 2.0, 44.0, plein=True)
    # roulement / fill avant les grandes transitions
    for tf in [s3 - 0.5, s4 - 0.5, 44.0 - 0.5]:
        for j in range(4):
            place(drums, CL, tf + j * BEAT / 4, 0.15 + 0.06 * j)
    drums = reverb(drums, IR_ROOM, 0.15)
    # --- sidechain léger (pompe) sur pad/arpège au rythme du kick
    pompe = np.ones(len(pad))
    for tt in np.arange(s3, 44.0, BEAT):
        if s5 <= tt < s5 + 2:
            continue
        i = int(tt * SR)
        n = int(0.22 * SR)
        pompe[i:i + n] = np.minimum(pompe[i:i + n], 0.55 + 0.45 * np.linspace(0, 1, n) ** 0.7)
    pad *= pompe[:, None]
    arp *= (0.4 + 0.6 * pompe)[:, None]
    mus = pad * 0.9 + arp * 0.8 + bass * 0.9 + drums * 0.75
    mus = mus[: N + SR]
    # fondu d'entrée doux
    mus[: int(0.4 * SR)] *= np.linspace(0, 1, int(0.4 * SR))[:, None]
    return mus[:N]


def effets():
    fx = np.zeros((N + SR * 4, 2))
    M = TL["modules"]
    # S1 — données qui s'accumulent : ticks numériques de plus en plus denses
    for i in range(70):
        tt = 0.3 + (i / 70) ** 0.75 * 4.8
        place(fx, tick_data(), tt, 0.25 + 0.4 * i / 70, pan=rng.uniform(-0.8, 0.8))
    place(fx, riser(2.2), 3.8, 0.5)
    place(fx, whoosh(0.8, False), 5.25, 0.55)
    place(fx, impact(0.9), 6.0, 0.9)
    # S2 — KPI qui apparaissent, titre
    for k, tt in enumerate([7.0, 7.25, 7.5, 7.75]):
        place(fx, blip(1500 + 200 * k), tt, 0.35, pan=-0.5 + k * 0.33)
    place(fx, swish_court(), 8.2, 0.35)
    place(fx, whoosh(0.7), TL["s2_titre"] - 0.45, 0.5)
    place(fx, impact(0.55, 2.0), TL["s2_titre"], 0.6)
    # S3 — transitions entre modules + micro-sons
    for k, tt in enumerate(M):
        if k == 0:
            place(fx, whoosh(0.9), tt - 0.6, 0.55)
            place(fx, impact(0.5, 1.6), tt, 0.55)
        else:
            place(fx, whoosh(0.55), tt - 0.3, 0.5)
        for j in range(3):
            place(fx, blip(1700 + 250 * j, 0.07), tt + 0.9 + j * 0.35, 0.22, pan=0.4)
    # S4 — prises de vue réelles
    place(fx, whoosh(0.9), TL["plans_s4"][0] - 0.55, 0.5)
    for tt in TL["plans_s4"][1:]:
        place(fx, swish_court(0.4), tt - 0.18, 0.4)
    for tt in TL["plans_s4"]:
        place(fx, blip(2200, 0.06), tt + 0.35, 0.2)
    # S5 — final
    place(fx, riser(1.6), 34.4, 0.45)
    place(fx, impact(1.0, 3.0), 36.0, 1.0)
    place(fx, shimmer(2.5), 36.15, 0.6)
    for k, tt in enumerate([37.0, 37.45, 37.9, 38.35, 38.8, 39.25]):
        place(fx, blip(1600 + 120 * k, 0.07), tt, 0.25, pan=-0.4 + 0.16 * k)
    place(fx, swish_court(0.5), TL["s5_cta"] - 0.15, 0.45)
    place(fx, whoosh(0.6), TL["s5_signature"] - 0.3, 0.35)
    place(fx, impact(1.0, 2.0), TL["s5_final_hit"], 0.95)
    place(fx, shimmer(1.8), TL["s5_final_hit"] + 0.05, 0.8)
    return fx[:N]


def voix():
    vo = np.zeros((N + SR * 10, 2))
    for nom, t0 in TL["voix"].items():
        x, sr = sf.read(os.path.join(AUDIO, "vo", f"{nom}.wav"), dtype="float64")
        assert sr == SR
        place(vo, x, t0, 1.0)
    vo = vo[:N]
    # traitement voix : coupe-bas, chaleur, présence, compression, légère pièce
    with tempfile.TemporaryDirectory() as d:
        a, b = os.path.join(d, "a.wav"), os.path.join(d, "b.wav")
        sf.write(a, vo, SR, subtype="FLOAT")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", a, "-af",
                        "highpass=f=75,equalizer=f=140:t=q:w=1.0:g=2,equalizer=f=320:t=q:w=1.2:g=-2.5,"
                        "equalizer=f=3200:t=q:w=1.0:g=2.5,equalizer=f=9000:t=h:w=0.7:g=1.5,"
                        "acompressor=threshold=-22dB:ratio=3.5:attack=4:release=90:makeup=4dB,"
                        "alimiter=limit=0.9:level=disabled",
                        "-c:a", "pcm_f32le", b], check=True)
        vo, _ = sf.read(b, dtype="float64")
    return reverb(vo, IR_ROOM, 0.06)


def enveloppe(x, att=0.01, rel=0.35):
    e = np.abs(x).max(1) if x.ndim > 1 else np.abs(x)
    out = np.zeros_like(e)
    a, r = np.exp(-1 / (att * SR)), np.exp(-1 / (rel * SR))
    # suivi d'enveloppe vectorisé par blocs (rapide) : max glissant puis lissage
    bloc = 240
    m = np.repeat(e[: len(e) // bloc * bloc].reshape(-1, bloc).max(1), bloc)
    m = np.pad(m, (0, len(e) - len(m)), mode="edge")
    from scipy.ndimage import maximum_filter1d, uniform_filter1d
    m = maximum_filter1d(m, int(0.25 * SR))
    return uniform_filter1d(m, int(0.12 * SR))


def main():
    os.makedirs(AUDIO, exist_ok=True)
    print("Synthèse musique…")
    mus = norm(musique(), 0.8)
    print("Effets sonores…")
    fx = norm(effets(), 0.8)
    print("Voix off…")
    vo = voix()
    sf.write(os.path.join(AUDIO, "musique.wav"), mus, SR, subtype="PCM_24")
    sf.write(os.path.join(AUDIO, "effets.wav"), fx, SR, subtype="PCM_24")
    sf.write(os.path.join(AUDIO, "voix_off.wav"), norm(vo, 0.9), SR, subtype="PCM_24")
    # ducking : la musique baisse de ~9 dB quand la voix parle
    env = enveloppe(vo)
    env = np.clip(env / (env.max() + 1e-9) * 4, 0, 1)
    duck = 1 - 0.65 * env
    mix = vo * 1.0 + mus * 0.42 * duck[:, None] + fx * 0.5 * (1 - 0.35 * env)[:, None]
    # fondu de sortie sur les 0,25 dernières secondes
    nf = int(0.25 * SR)
    mix[-nf:] *= np.linspace(1, 0, nf)[:, None] ** 1.5
    with tempfile.TemporaryDirectory() as d:
        brut = os.path.join(d, "brut.wav")
        sf.write(brut, mix, SR, subtype="FLOAT")
        # normalisation loudness deux passes (standard diffusion web : -14 LUFS, -1 dBTP)
        r = subprocess.run(["ffmpeg", "-hide_banner", "-y", "-i", brut, "-af",
                            "loudnorm=I=-14:TP=-1.0:LRA=9:print_format=json", "-f", "null", "-"],
                           capture_output=True, text=True)
        js = json.loads(r.stderr[r.stderr.rfind("{"):])
        f = (f"loudnorm=I=-14:TP=-1.0:LRA=9:measured_I={js['input_i']}:measured_TP={js['input_tp']}:"
             f"measured_LRA={js['input_lra']}:measured_thresh={js['input_thresh']}:offset={js['target_offset']}:linear=true")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", brut, "-af", f + ",alimiter=limit=0.89:level=disabled",
                        "-ar", str(SR), "-c:a", "pcm_s24le", os.path.join(AUDIO, "mix.wav")], check=True)
    print("Mixage final → public/audio/mix.wav")


if __name__ == "__main__":
    main()
