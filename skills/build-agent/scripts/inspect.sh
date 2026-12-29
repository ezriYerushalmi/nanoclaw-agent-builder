#!/usr/bin/env bash
# Read-only inspection for the build-agent skill. Changes nothing, prints no secrets.
# It only READS files in the folders it finds: a folder may merely look like
# NanoClaw, so nothing inside one is ever executed (no bin/ncl, no git status).
# Usage: inspect.sh [nanoclaw-folder ...]
set -u

have() { command -v "$1" >/dev/null 2>&1; }
line() { printf '%s: %s\n' "$1" "$2"; }
version_of() { if have "$1"; then (cd / && "$@" 2>/dev/null </dev/null | head -n 1); else echo missing; fi; }

echo "== machine =="
os=$(uname -s)
case "$os" in
  Darwin)
    line os "macOS $(sw_vers -productVersion 2>/dev/null)"
    mem_mb=$(( $(sysctl -n hw.memsize 2>/dev/null || echo 0) / 1048576 ))
    ;;
  Linux)
    if grep -qi microsoft /proc/version 2>/dev/null; then line os "Linux (WSL)"; else line os Linux; fi
    mem_mb=$(( $(awk '/^MemTotal:/ {print $2}' /proc/meminfo 2>/dev/null || echo 0) / 1024 ))
    ;;
  *) line os "$os (unsupported: use macOS, Linux or WSL2)"; mem_mb=0 ;;
esac
line arch "$(uname -m)"
line memory_mb "$mem_mb"
line disk_free_mb "$(df -Pm "$HOME" 2>/dev/null | awk 'NR==2 {print $4}')"
line timezone "$(readlink /etc/localtime 2>/dev/null | sed 's|.*zoneinfo/||')"
line git "$(version_of git --version)"
line node "$(version_of node --version)"
line pnpm "$(version_of pnpm --version)"
line jq "$(version_of jq --version)"
line gh "$(version_of gh --version)"
if ! have docker; then line docker missing
elif docker info >/dev/null 2>&1; then line docker running
else line docker "installed, not reachable"; fi

# v2 has nanoclaw.sh; v1 keeps its messages in store/messages.db.
generation() {
  grep -q '"name": *"nanoclaw"' "$1/package.json" 2>/dev/null || return 1
  if [ -f "$1/nanoclaw.sh" ]; then echo v2
  elif [ -f "$1/store/messages.db" ]; then echo "v1 (needs migration)"
  else return 1; fi
}

# "<how it was found>|<folder>", most trustworthy first.
candidates() {
  for f in "$HOME"/Library/LaunchAgents/com.nanoclaw*.plist; do
    [ -f "$f" ] && sed -n '/<key>WorkingDirectory<\/key>/{n;s/.*<string>\(.*\)<\/string>.*/installed service|\1/p;}' "$f"
  done
  for f in "$HOME"/.config/systemd/user/nanoclaw*.service; do
    [ -f "$f" ] && sed -n 's/^WorkingDirectory=/installed service|/p' "$f"
  done
  for f in "$HOME"/.agent-builder/*/progress.md; do
    [ -f "$f" ] && sed -n 's/^Checkout: */saved build|/p' "$f"
  done
  for d in "$@"; do printf 'given folder|%s\n' "$d"; done
  for d in "$HOME/nanoclaw" "$HOME/nanoclaw-v2" "$HOME/v2/nanoclaw"; do printf 'usual place|%s\n' "$d"; done
  printf 'current folder only|%s\n' "$(git rev-parse --show-toplevel 2>/dev/null || pwd)"
}

echo
echo "== nanoclaw installs =="
found=0
seen="
"
while IFS='|' read -r how dir; do
  [ -n "$dir" ] && [ -d "$dir" ] || continue
  dir=$(cd "$dir" 2>/dev/null && pwd -P) || continue
  case "$seen" in *"
$dir
"*) continue ;; esac
  seen="$seen$dir
"
  gen=$(generation "$dir") || continue
  found=$((found + 1))
  line checkout "$dir"
  line "  found_by" "$how"
  line "  generation" "$gen"
  line "  version" "$(sed -n 's/.*"version": *"\([^"]*\)".*/\1/p' "$dir/package.json" | head -n 1)"
  if [ -f "$dir/data/v2.db" ] || [ -f "$dir/store/messages.db" ]; then line "  set_up" yes; else line "  set_up" no; fi
  # Reads this one non-secret setting only.
  line "  gateway" "$(sed -n 's/^NANOCLAW_GATEWAY_PROVIDER=//p' "$dir/.env" 2>/dev/null | tail -n 1)"
  if [ -S "$dir/data/ncl.sock" ]; then line "  service_socket" "present (confirm with: bin/ncl status)"; else line "  service_socket" absent; fi
  line "  channels" "$(sed -n "s|^import '\./\(.*\)\.js';.*|\1|p" "$dir/src/channels/index.ts" 2>/dev/null | tr '\n' ' ')"
  for g in "$dir"/groups/*/; do
    [ -d "$g" ] || continue
    plugins=""
    for p in "$g"plugins/*/; do [ -d "$p" ] && plugins="$plugins $(basename "$p")"; done
    line "  agent_folder" "$(basename "$g")${plugins:+ (from template:$plugins)}"
  done
  for t in "$dir"/templates/*/plugin.json "$dir"/templates/*/*/plugin.json; do
    [ -f "$t" ] && { t=${t#"$dir"/templates/}; line "  template" "${t%/plugin.json}"; }
  done
done <<LIST
$(candidates "$@")
LIST
[ "$found" -eq 0 ] && echo "none found"

echo
echo "== saved builds =="
builds=0
for d in "$HOME"/.agent-builder/*/; do
  [ -d "$d" ] || continue
  builds=$((builds + 1))
  line build "$(basename "$d")"
  [ -f "$d/progress.md" ] && sed -n -e 's/^\(Status: .*\)/  \1/p' -e 's/^\(Next: .*\)/  \1/p' "$d/progress.md"
done
[ "$builds" -eq 0 ] && echo "none"
[ -f "$HOME/agent-builder-intake/index.html" ] && line "question page" "prepared, answers not saved yet"
exit 0
