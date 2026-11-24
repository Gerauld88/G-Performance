#!/usr/bin/env python3
"""Génère la voix off française masculine de la publicité.

Moteur : Kokoro-82M (Apache-2.0) via kokoro-onnx, phonétisation espeak-ng (fr-fr).
Voix   : mélange de styles (timbre masculin grave + prosodie française native).
Sortie : public/audio/vo/vo_XX.wav (48 kHz) + public/audio/vo/durees.json

Usage : python3 scripts/voix_off.py
"""
import json, os, re, sys
import numpy as np
import soundfile as sf
from scipy.signal import resample_poly
from kokoro_onnx import Kokoro

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TTS = os.path.join(RACINE, ".tts")
SORTIE = os.path.join(RACINE, "public", "audio", "vo")

# ---- Texte de la voix off (modifiable) -------------------------------------
# Les mots entre accolades sont remplacés par une phonétique imposée (voir PHONETIQUE).
REPLIQUES = [
    ("vo_01", "Vos données représentent une véritable richesse. Mais savez-vous les transformer en décisions ?"),
    ("vo_02", "Découvrez {POWERBI} : la solution pour analyser, visualiser et piloter vos performances avec précision."),
    ("vo_03", "De l'importation des données à la modélisation, des tableaux de bord interactifs aux formules {DAX}, "
              "apprenez à construire et partager vos propres analyses."),
    ("vo_04", "Une formation pratique de dix heures, accessible aux débutants comme aux utilisateurs intermédiaires."),
    ("vo_05", "Du {TROIS_AU_HUIT} décembre, à Brazzaville. Dix places seulement. Réservez votre place maintenant !", 1.05),
    ("vo_06", "{BETHEL} Performances. Transformez vos données en décisions."),
]

# Prononciation francophone des termes techniques / noms propres
PHONETIQUE = {
    "POWERBI": "pˈawœʁ bˌiˈaj",
    "DAX": "dˈaks",
    "BETHEL": "betˈɛl",
    "TROIS_AU_HUIT": "tʁwˈa o ɥˈit",
}

# Voix : 55 % im_nicola + 20 % am_onyx + 25 % ff_siwis  (≈ 110 Hz, timbre chaud et posé)
MELANGE = {"im_nicola": 0.55, "am_onyx": 0.20, "ff_siwis": 0.25}
VITESSE = 1.0


def phonetiser(k, texte):
    morceaux = re.split(r"(\{[A-Z_]+\})", texte)
    out = []
    for m in morceaux:
        if not m:
            continue
        if m.startswith("{"):
            out.append(PHONETIQUE[m[1:-1]])
        else:
            p = k.tokenizer.phonemize(m, "fr-fr")
            p = re.sub(r"\((en|fr)\)", "", p)
            # conserver les espaces / ponctuations de bord pour un enchaînement naturel
            if m[:1] == " ":
                p = " " + p.lstrip()
            if m[-1:] == " ":
                p = p.rstrip() + " "
            out.append(p)
    return re.sub(r" +", " ", "".join(out)).strip()


def main():
    k = Kokoro(os.path.join(TTS, "kokoro-q8.onnx"), os.path.join(TTS, "voices.npz"))
    style = sum(w * k.voices[n] for n, w in MELANGE.items()).astype(np.float32)
    os.makedirs(SORTIE, exist_ok=True)
    durees = {}
    for nom, texte, *opt in REPLIQUES:
        ph = phonetiser(k, texte)
        audio, sr = k.create(ph, voice=style, speed=opt[0] if opt else VITESSE, is_phonemes=True)
        audio = resample_poly(audio, 2, 1).astype(np.float32)  # 24 kHz -> 48 kHz
        audio = audio / (np.abs(audio).max() + 1e-9) * 0.89
        sf.write(os.path.join(SORTIE, f"{nom}.wav"), audio, 48000, subtype="PCM_24")
        durees[nom] = round(len(audio) / 48000, 3)
        print(f"{nom}  {durees[nom]:5.2f} s  | {ph}")
    with open(os.path.join(SORTIE, "durees.json"), "w") as f:
        json.dump(durees, f, indent=2)


if __name__ == "__main__":
    sys.exit(main())
