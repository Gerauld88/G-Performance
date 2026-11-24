# Publicité Power BI — BETHEL PERFORMANCES (45 s)

Film publicitaire motion design pour la formation **POWER BI — De la donnée à la décision**
(Brazzaville, du 3 au 8 décembre 2026).

## Livrables

| Fichier | Description |
|---|---|
| `rendu/BETHEL-PowerBI-Pub-45s-16x9.mp4` | Version principale 1920×1080, 30 i/s, H.264 High, AAC 320 kb/s, 45,000 s |
| `rendu/BETHEL-PowerBI-Pub-45s-9x16.mp4` | Version verticale 1080×1920 (statuts WhatsApp, Reels, TikTok, Shorts) |
| `public/audio/voix_off.wav` | Voix off seule, calée sur la chronologie (48 kHz / 24 bits) |
| `public/audio/vo/vo_01…06.wav` | Les six répliques de voix off séparées |
| `public/audio/musique.wav` | Musique originale seule |
| `public/audio/effets.wav` | Effets sonores seuls |
| `public/audio/mix.wav` | Mixage final (−14 LUFS, −1 dBTP), utilisé par la vidéo |
| `public/clips/*.mp4` | Plans retenus des rushes, stabilisés et étalonnés |
| `public/logo-bethel-performances.jpg` | Logo officiel, **fichier d'origine non modifié** |
| `public/logo-bethel-performances-recadre.png` | Même logo, simplement débarrassé de ses marges blanches (contenu, couleurs et proportions identiques) |

Le dossier `rendu/brut/` (ignoré par git) contient les sorties Remotion avant mastering.

## Structure du film

| Temps | Séquence | Contenu |
|---|---|---|
| 0–6 s | Le problème | Fragments de tableurs en 3D, travelling avant, convergence vers un point lumineux · « VOS DONNÉES CACHENT UN POTENTIEL IMMENSE. » |
| 6–13 s | La solution | Tableau de bord qui se construit en direct (KPI, courbe, anneau, villes du Congo), caméra 3D · titre « POWER BI — DE LA DONNÉE À LA DÉCISION » |
| 13–28 s | Le programme | 5 modules × 3 s, chacun avec son animation : import/nettoyage Power Query, schéma en étoile, tableau de bord filtré au clic, code DAX tapé en direct, publication et partage multi-appareils |
| 28–36 s | La promesse | Images réelles de la salle (vues d'ensemble où tous les participants sont visibles + vues formateur) · 4 arguments |
| 36–45 s | Le final | Logo officiel, toutes les informations commerciales, appel à l'action, signature, impact sonore final |

## Direction artistique

Couleurs **extraites du logo officiel** et utilisées partout (titres, graphiques, transitions) :

- Orange des barres : `#CC6600` (lueurs : `#E8862A`)
- Vert de la flèche : `#2A7B22` (lueurs : `#3FAE34`)
- Vert du texte : `#0A9A0A`
- Fond sombre : `#05070A` / `#0B0F14`

Le logo n'est jamais redessiné : le fichier d'origine est affiché tel quel, proportions verrouillées,
sur une carte blanche qui conserve ses couleurs exactes sur le fond sombre. Sa taille a été réduite à
la demande (230 px de large en 16:9, 330 px en 9:16).

Typographies (licence OFL, incluses via npm) : Montserrat (titres), Inter (textes), JetBrains Mono (données).

## Choix sur les rushes

- Retenus : rush `20260622_191035` (15–18,5 s vue d'ensemble ; 7,5–11 s formateur), rush `20260622_190112`
  (5,5–9 s formateur au tableau ; 14,5–18 s vue d'ensemble, plan de réserve), rush `20260622_185951`
  (5–8,5 s participants sur ordinateurs).
- Écartés : la fin du rush `185951` (caméra tournée vers le sol) et le clip `VID-20260630-WA0008`
  (banque d'images : intervenante et public ne correspondant pas à la consigne « professionnels africains »).
- Traitement : stabilisation (vidstab), débruitage, étalonnage contraste/couleurs, agrandissement Lanczos en 1080p.

## Audio et licences

- **Voix off** : synthèse neuronale **Kokoro-82M** (licence Apache-2.0 : usage commercial autorisé),
  voix masculine obtenue par mélange de styles (≈ 110 Hz, timbre grave et posé) et phonétisation française
  espeak-ng, avec prononciations imposées pour « Power BI », « DAX », « Bethel » (`scripts/voix_off.py`).
- **Musique et effets** : entièrement synthétisés par `scripts/audio.py` (aucun échantillon externe) :
  création originale, libre de droits. 120 BPM, la mineur → final en do majeur, calée sur chaque coupe.
- **Mixage** : traitement de voix (égalisation, compression), ducking de la musique sous la voix (≈ −9 dB),
  normalisation −14 LUFS / −1 dBTP (standard web et réseaux sociaux).

## Modifier et régénérer

Prérequis : Node 18+, Python 3.10+, ffmpeg (avec vidstab), un Chromium headless.

```bash
npm install
./scripts/installer_tts.sh                 # moteur de voix (une seule fois)

# 1. Textes / dates / prix à l'écran : src/scenes/*.tsx
#    Chronologie (début des scènes, des répliques, du bouton…) : src/timeline.json
# 2. Texte de la voix off : REPLIQUES dans scripts/voix_off.py, puis :
npm run voix
# 3. Musique, effets et mixage (relit timeline.json) :
npm run audio
# 4. Prévisualisation interactive :
npm run studio
# 5. Rendu + mastering des deux formats :
npm run rendu
# 6. Contrôle qualité automatique :
python3 scripts/verifier.py rendu/BETHEL-PowerBI-Pub-45s-16x9.mp4 --whisper <dossier_modele_whisper>
```

Rushes : placez les vidéos d'origine dans `rushes/` puis lancez `./scripts/decoupe_rushes.sh`
(les plans et réglages d'étalonnage sont en tête du script).

Chromium : `remotion.config.ts` pointe vers le Chromium headless de la machine de production ;
sur une autre machine, définissez `REMOTION_BROWSER=/chemin/vers/chrome` ou supprimez la ligne pour laisser
Remotion télécharger le sien.

## Contrôle qualité réalisé

`scripts/verifier.py` sur les deux versions finales :

- Technique : H.264 High, 30 i/s, 1350 images, **45,000 s**, AAC, −14,0 LUFS, crête −1,0 dBTP ✅
- Logo : fichier d'origine intact (empreinte SHA-256), proportions verrouillées ✅
- Voix off : les 6 répliques détectées par transcription Whisper au bon moment ; « Power BI », « DAX »,
  « dix heures », « réservez votre place », « Performances » reconnus dans le mixage final ✅
- Informations du carton final lues par OCR, dont le numéro **+242 05 377 90 64** ✅. L'OCR ne lit pas
  « FCFA » en 16:9 ni le bouton en 9:16 (texte gras sur dégradé) alors qu'il les lit dans l'autre format :
  contrôle visuel effectué, les deux sont présents et lisibles.
