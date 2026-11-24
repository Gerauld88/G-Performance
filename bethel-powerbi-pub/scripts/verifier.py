#!/usr/bin/env python3
"""Contrôle qualité automatique d'une vidéo finale.

Vérifie : format/durée/codec, loudness, présence des informations commerciales (OCR sur
le carton final), numéro de téléphone exact, intégrité du fichier logo, synchronisation de la
voix off (transcription Whisper comparée à src/timeline.json).

Usage : python3 scripts/verifier.py rendu/BETHEL-PowerBI-Pub-45s-16x9.mp4 [--whisper CHEMIN_MODELE]
Dépendances : ffmpeg, tesseract-ocr (+ fra), faster-whisper (optionnel, pour la voix).
"""
import argparse, hashlib, json, os, re, subprocess, sys, tempfile, unicodedata

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TL = json.load(open(os.path.join(RACINE, "src", "timeline.json")))
SHA_LOGO = "ca2ec2bac5a7fbb6e2d4b30d45393e4d0d0c496a2cbac7eef30a1bb3753ef9cf"

INFOS = {
    "Formation Power BI": r"FORMATION\s*POWER\s*BI",
    "Dates 3 au 8 décembre 2026": r"3\s*AU\s*8\s*D[ÉE]CEMBRE\s*2026",
    "Horaires 18h00 – 20h00": r"18H00\s*.?\s*20H00",
    "10 heures de formation": r"10\s*HEURES\s*DE\s*FORMATION",
    "Présentiel": r"PR[ÉE]SENTIEL",
    "Tarif 25 000 FCFA": r"25\s*000\s*FCFA",
    "10 places uniquement": r"10\s*PLACES\s*UNIQUEMENT",
    "Adresse": r"127\s*RUE\s*LAGUET.{0,4}MOUNGALI.{0,4}BRAZZAVILLE",
    "WhatsApp +242 05 377 90 64": r"\+?\s*242\s*05\s*377\s*90\s*64",
    "Appel à l'action": r"R[ÉE]SERVEZ\s*VOTRE\s*PLACE\s*MAINTENANT",
    "Signature": r"TRANSFORMEZ\s*VOS\s*DONN[ÉE]ES\s*EN\s*D[ÉE]CISIONS",
}

ok_global = True


def res(nom, ok, detail=""):
    global ok_global
    ok_global &= ok
    print(f"  {'✅' if ok else '❌'} {nom}{(' — ' + detail) if detail else ''}")


def sh(*a):
    return subprocess.run(a, capture_output=True, text=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("--whisper", default=None)
    a = ap.parse_args()
    v = a.video
    print(f"\n=== Vérification : {v}")

    # 1. Technique
    pr = json.loads(sh("ffprobe", "-v", "error", "-show_format", "-show_streams", "-of", "json", v).stdout)
    vs = [s for s in pr["streams"] if s["codec_type"] == "video"][0]
    au = [s for s in pr["streams"] if s["codec_type"] == "audio"]
    d = float(pr["format"]["duration"])
    print("Technique")
    res("Codec H.264", vs["codec_name"] == "h264", vs.get("profile", ""))
    res("Résolution", (vs["width"], vs["height"]) in [(1920, 1080), (1080, 1920)], f"{vs['width']}×{vs['height']}")
    res("30 i/s", vs["r_frame_rate"] == "30/1")
    res("Durée ≤ 45 s", d <= 45.0005, f"{d:.3f} s")
    res("Piste audio AAC", bool(au) and au[0]["codec_name"] == "aac")
    lo = sh("ffmpeg", "-hide_banner", "-i", v, "-af", "ebur128=peak=true", "-f", "null", "-").stderr
    I = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", lo)[-1])
    P = float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", lo)[-1])
    res("Loudness web (-14 LUFS ±1)", abs(I + 14) <= 1, f"{I} LUFS")
    res("Crête ≤ -0,9 dBTP", P <= -0.9, f"{P} dBFS")

    # 2. Logo
    print("Logo")
    h = hashlib.sha256(open(os.path.join(RACINE, "public", "logo-bethel-performances.jpg"), "rb").read()).hexdigest()
    res("Fichier logo d'origine intact (SHA-256)", h == SHA_LOGO)
    src = open(os.path.join(RACINE, "src", "scenes", "S5Final.tsx")).read()
    res("Proportions verrouillées (1340/1502, objectFit contain)", "1340 / 1502" in src and "objectFit: 'contain'" in src)

    # 3. Informations commerciales (OCR sur la dernière image, agrandie)
    print("Informations commerciales (OCR du carton final)")
    # trois passes : texte clair sur fond sombre, texte orange (canal rouge), texte blanc sur orange
    passes = [
        "scale=iw*3:-1:flags=lanczos,format=gray,negate",
        "scale=iw*3:-1:flags=lanczos,extractplanes=r,negate",
        "scale=iw*3:-1:flags=lanczos,format=gray,lutyuv=y='if(gt(val,225),0,255)'",
    ]
    txt = ""
    with tempfile.TemporaryDirectory() as t:
        for k, vf in enumerate(passes):
            img = os.path.join(t, f"fin{k}.png")
            fmt = "gbrp" if "extractplanes" in vf else None
            sh("ffmpeg", "-v", "error", "-y", "-sseof", "-0.2", "-i", v, "-frames:v", "1",
               "-vf", vf if not fmt else vf.replace("extractplanes", f"format={fmt},extractplanes"), img)
            txt += " " + sh("tesseract", img, "-", "-l", "fra+eng", "--psm", "11").stdout
    norm = unicodedata.normalize("NFC", txt).upper().replace("\n", " ")
    norm = re.sub(r"\s+", " ", norm)
    for nom, motif in INFOS.items():
        res(nom, re.search(motif, norm) is not None)

    # 4. Voix off
    if a.whisper:
        print("Voix off (transcription Whisper du mixage final)")
        import numpy as np
        from faster_whisper import WhisperModel
        with tempfile.TemporaryDirectory() as t:
            w = os.path.join(t, "a.wav")
            sh("ffmpeg", "-v", "error", "-y", "-i", v, "-ac", "1", "-ar", "16000", w)
            import soundfile as sf
            x, _ = sf.read(w, dtype="float32")
        m = WhisperModel(a.whisper, device="cpu", compute_type="int8")
        segs, _ = m.transcribe(x, language="fr", beam_size=5, word_timestamps=True)
        mots = [(wd.start, wd.word.strip().lower()) for s in segs for wd in (s.words or [])]
        reperes = {
            "vo_01": "données", "vo_02": "découvrez", "vo_03": "importation",
            "vo_04": "formation", "vo_05": "décembre", "vo_06": "transform",
        }
        for vo, mot in reperes.items():
            t0 = TL["voix"][vo]
            trouves = [s for s, wd in mots if mot in wd and s >= t0 - 0.3]
            if trouves:
                ecart = trouves[0] - t0
                res(f"{vo} « {mot} » entendu à {trouves[0]:.2f} s (prévu ≥ {t0:.2f} s)", -0.3 <= ecart < 4.5)
            else:
                res(f"{vo} « {mot} »", False, "non détecté")
        texte = " ".join(wd for _, wd in mots)
        for cle in ["power bi", "dax", "dix heures|10 heures", "réservez votre place", "performances"]:
            res(f"Mot-clé audible : {cle}", re.search(cle, texte) is not None)

    print(f"\nRÉSULTAT : {'✅ CONFORME' if ok_global else '❌ À CORRIGER'}\n")
    return 0 if ok_global else 1


if __name__ == "__main__":
    sys.exit(main())
