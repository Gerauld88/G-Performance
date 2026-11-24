#!/usr/bin/env bash
# Installe le moteur de synthèse vocale Kokoro-82M (licence Apache-2.0, usage commercial autorisé)
# Les poids du modèle et les voix sont récupérés via npm, le moteur via PyPI.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p .tts && cd .tts
[ -f package.json ] || echo '{"name":"tts-local","private":true}' > package.json
npm i --no-save --ignore-scripts kokoro-q8-shards@1.0.0 kokoro-js@1.2.1 >/dev/null
cat node_modules/kokoro-q8-shards/kokoro-q8.part{0,1,2,3,4,5}.bin > kokoro-q8.onnx
echo "fbae9257e1e05ffc727e951ef9b9c98418e6d79f1c9b6b13bd59f5c9028a1478  kokoro-q8.onnx" | sha256sum -c -
python3 - <<'PY'
import numpy as np, glob, os
d={os.path.basename(f)[:-4]: np.fromfile(f,dtype=np.float32).reshape(510,1,256) for f in glob.glob('node_modules/kokoro-js/voices/*.bin')}
np.savez('voices.npz', **d); print(len(d), "voix installées")
PY
pip install --break-system-packages -q kokoro-onnx soundfile numpy scipy
