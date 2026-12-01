#!/usr/bin/env bash
# Records every spoken line with a Piper voice into public/voice/<key>.mp3.
# Usage: scripts/make-voice.sh <path-to-voice.onnx> [length-scale]
# Needs: piper-tts (pip), ffmpeg. Only new or changed lines are recorded.
set -euo pipefail
MODEL="$1"; SCALE="${2:-1.15}"
cd "$(dirname "$0")/.."
OUT=public/voice; mkdir -p "$OUT"
TMP=$(mktemp -d)
node --experimental-strip-types --no-warnings scripts/voice-lines.ts > "$TMP/lines.json"
python3 - "$TMP/lines.json" "$OUT" > "$TMP/todo.tsv" <<'PY'
import json, os, sys
for l in json.load(open(sys.argv[1])):
    if not os.path.exists(os.path.join(sys.argv[2], l['key'] + '.mp3')):
        print(l['key'] + '\t' + l['text'])
PY
N=$(wc -l < "$TMP/todo.tsv"); echo "recording $N lines"
while IFS=$'\t' read -r key text; do
  printf '%s' "$text" | "${PIPER:-piper}" -m "$MODEL" -c "$MODEL.json" --length-scale "$SCALE" --sentence-silence 0.6 -f "$TMP/$key.wav" 2>/dev/null
  ffmpeg -nostdin -loglevel error -y -i "$TMP/$key.wav" -af "silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse" -ac 1 -ar 22050 -b:a 40k "$OUT/$key.mp3"
done < "$TMP/todo.tsv"
# remove clips no longer used
python3 - "$TMP/lines.json" "$OUT" <<'PY'
import json, os, sys
keep = {l['key'] + '.mp3' for l in json.load(open(sys.argv[1]))}
for f in os.listdir(sys.argv[2]):
    if f.endswith('.mp3') and f not in keep: os.remove(os.path.join(sys.argv[2], f))
PY
echo "$(ls "$OUT" | wc -l) clips, $(du -sh "$OUT" | cut -f1)"
rm -rf "$TMP"
