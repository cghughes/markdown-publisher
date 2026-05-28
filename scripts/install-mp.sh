#!/usr/bin/env sh
set -eu

PROJECT_ROOT="$(CDPATH="" cd -- "$(dirname -- "$0")/.." && pwd)"
INSTALL_DIR="${MP_INSTALL_DIR:-/usr/local/bin}"
TARGET="${INSTALL_DIR}/mp"
NODE_BIN="${MP_NODE:-/usr/local/opt/node/bin/node}"
NPM_BIN="${MP_NPM:-/usr/local/opt/node/bin/npm}"

if [ ! -x "$NODE_BIN" ]; then
  NODE_BIN="$(command -v node)"
fi

if [ ! -x "$NPM_BIN" ]; then
  NPM_BIN="$(command -v npm)"
fi

"$NODE_BIN" -e "const [major, minor] = process.versions.node.split('.').map(Number); if (major < 20 || (major === 20 && minor < 17)) process.exit(1)" || {
  echo "mp requires Node.js 20.17.0 or newer. Set MP_NODE to a compatible node binary." >&2
  exit 1
}

if [ ! -d "$PROJECT_ROOT/node_modules" ]; then
  PATH="$(dirname "$NODE_BIN"):$PATH" "$NPM_BIN" install
fi

PATH="$(dirname "$NODE_BIN"):$PATH" "$NPM_BIN" run build

mkdir -p "$INSTALL_DIR"

cat > "$TARGET" <<EOF
#!/usr/bin/env sh
export MP_PROJECT_ROOT="$PROJECT_ROOT"
export PATH="$(dirname "$NODE_BIN"):\$PATH"
exec "$NODE_BIN" "$PROJECT_ROOT/dist/src/cli/index.js" "\$@"
EOF

chmod 755 "$TARGET"

echo "Installed mp to $TARGET"
echo "Run: mp --preview <file>.md"
