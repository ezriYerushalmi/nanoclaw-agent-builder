#!/usr/bin/env bash
# Prepares the question page on this computer and opens it in the browser.
# Usage: open-intake.sh <questions-file> <fresh|existing> [already answered: name,people=team]
#        open-intake.sh --done    (answers saved: remove the page, so the next agent starts blank)
set -euo pipefail
umask 077

# Not a hidden folder: sandboxed browsers (Ubuntu's defaults) cannot open those.
page="$HOME/agent-builder-intake"
if [ "${1:-}" = --done ]; then
  rm -f "$page/index.html" "$page/questions.js" "$page/setup.js"
  rmdir "$page" 2>/dev/null || true
  exit 0
fi

questions=${1:-}
route=${2:-}
known=${3:-}
[ -f "$questions" ] || { echo "Questions file not found: $questions" >&2; exit 1; }
case "$route" in fresh | existing) ;; *) echo "Say fresh or existing." >&2; exit 1 ;; esac
case "$known" in *[!a-z,=-]*) echo "Already answered: use only ids and option values, like name,people=team." >&2; exit 1 ;; esac

here=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
mkdir -p "$page"
cp "$here/assets/intake/index.html" "$page/index.html"
[ "$questions" -ef "$page/questions.js" ] || cp "$questions" "$page/questions.js"
# Reopening the same page keeps what was already typed.
draft=$(sed -n 's/.*draft: "\([0-9]*\)".*/\1/p' "$page/setup.js" 2>/dev/null || true)
printf 'window.SETUP = { route: "%s", known: "%s", draft: "%s" };\n' "$route" "$known" "${draft:-$(date +%s)$$}" > "$page/setup.js"

file="$page/index.html"
echo "page: $file"
if command -v wslpath >/dev/null 2>&1; then echo "page in Windows: $(wslpath -w "$file")"; fi
if [ "${INTAKE_NO_OPEN:-}" = 1 ]; then echo "opened: no"
elif [ "$(uname -s)" = Darwin ]; then open "$file" && echo "opened: yes" || echo "opened: no"
elif command -v wslview >/dev/null 2>&1; then wslview "$file" && echo "opened: yes" || echo "opened: no"
elif [ -n "${DISPLAY:-}${WAYLAND_DISPLAY:-}" ] && command -v xdg-open >/dev/null 2>&1; then
  xdg-open "$file" >/dev/null 2>&1 && echo "opened: yes" || echo "opened: no"
else echo "opened: no"; fi
