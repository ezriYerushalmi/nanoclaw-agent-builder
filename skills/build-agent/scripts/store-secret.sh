#!/usr/bin/env bash
# Run by the USER in their own terminal, never by Claude.
# Saves one channel token in NanoClaw's .env without showing it or passing it
# on a command line. Usage: store-secret.sh <nanoclaw-folder> <KEY_NAME> [--replace]
set -euo pipefail
umask 077

dir=${1:-}
key=${2:-}
replace=${3:-}
[ -f "$dir/nanoclaw.sh" ] || { echo "Not a NanoClaw folder: $dir" >&2; exit 1; }
case "$key" in
  "" | [0-9]* | *[!A-Z0-9_]*) echo "The key name must look like TELEGRAM_BOT_TOKEN." >&2; exit 1 ;;
esac
case "$key" in
  NANOCLAW_* | ONECLI_* | IRON_* | ANTHROPIC_* | OPENAI_* | CLAUDE_*)
    echo "$key doesn't belong here. AI and service keys go in the credential gateway." >&2; exit 1 ;;
esac
[ -t 0 ] || { echo "Please run this yourself in a terminal window." >&2; exit 1; }
env_file="$dir/.env"
[ -L "$env_file" ] && { echo ".env is a link; edit the real file instead." >&2; exit 1; }
if [ "$replace" != --replace ] && grep -q "^$key=." "$env_file" 2>/dev/null; then
  echo "$key is already saved. Nothing changed. (Add --replace to change it.)"
  exit 0
fi

printf 'Paste the value for %s and press Enter (nothing will appear): ' "$key"
IFS= read -rs value
echo
case "$value" in
  "") echo "Nothing entered. Nothing changed." >&2; exit 1 ;;
  *[!A-Za-z0-9_:./+=@~-]*) echo "That has spaces or unusual characters, so nothing was changed. Copy it again. If it really looks like that, tell Claude (without pasting it)." >&2; exit 1 ;;
esac

tmp=$(mktemp "$dir/.env.tmp.XXXXXX")
trap 'rm -f "$tmp"' EXIT
if [ -f "$env_file" ]; then
  # awk also restores a missing final newline, so lines never run together.
  awk -v k="$key=" 'index($0, k) != 1' "$env_file" > "$tmp"
fi
printf '%s=%s\n' "$key" "$value" >> "$tmp"
mv "$tmp" "$env_file"
echo "Saved $key. You can go back to Claude now."
