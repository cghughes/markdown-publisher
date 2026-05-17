#!/usr/bin/env sh
set -eu

PROJECT_ROOT="$(CDPATH="" cd -- "$(dirname -- "$0")/.." && pwd)"
cd "$PROJECT_ROOT"

if [ -x /usr/local/opt/node/bin/node ]; then
  export PATH="/usr/local/opt/node/bin:$PATH"
fi

OUTPUT_DIR="${MP_QUICKSTART_OUTPUT_DIR:-examples/out/quickstart}"
rm -rf "$OUTPUT_DIR"
mkdir -p "$OUTPUT_DIR"

npm run lint
npm run build
npm run test
npm run test:browser

npm run dev -- export ./examples/sample.md --format pdf --output "$OUTPUT_DIR/sample.pdf"
npm run dev -- export ./examples/sample.md --format word --output "$OUTPUT_DIR/sample.docx"
npm run dev -- publish ./examples/sample.md --output "$OUTPUT_DIR/linkedin-images"

test -s "$OUTPUT_DIR/sample.pdf"
test -s "$OUTPUT_DIR/sample.docx"
test "$(find "$OUTPUT_DIR/linkedin-images" -name '*.png' -type f | wc -l | tr -d ' ')" = "2"

echo "Quickstart validation passed. Outputs written to $OUTPUT_DIR"
