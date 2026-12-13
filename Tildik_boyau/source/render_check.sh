#!/usr/bin/env bash
# Word құжаттарын PDF-ке айналдырып, беттерін суретке түсіру (тексеру үшін).
# Қолданылуы: bash render_check.sh <шығыс_қалта>
set -e
OUTDIR="$1"
SRC="$(cd "$(dirname "$0")/.." && pwd)"
SK=/root/.claude/skills/synced/83fa65ea-4e92-4f62-ade9-06d8c498e4e2_e35c793b-43e7-4121-ac13-40686e2941bc/docx
mkdir -p "$OUTDIR"
cd "$OUTDIR"
for f in "$SRC"/0*.docx; do
  b=$(basename "$f" .docx)
  cp "$f" "$b.docx"
  zip -d "$b.docx" '*/' >/dev/null 2>&1 || true
  python3 "$SK/scripts/office/soffice.py" --headless --convert-to pdf "$b.docx" >/dev/null 2>&1
  echo "$b: $(pdfinfo "$b.pdf" | grep Pages)"
  pdftoppm -jpeg -r 45 "$b.pdf" "$b-p"
done
